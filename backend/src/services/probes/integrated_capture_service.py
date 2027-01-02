#!/usr/bin/env python3
"""
IntegratedCaptureService — thin facade over SessionManager, ProbeProcessor,
and CaptureOrchestrator.

Public API is unchanged: same methods, same signatures. All existing callers
(routers, experiments endpoint) continue working without modification.
"""

import gc
import logging
from pathlib import Path
from typing import TYPE_CHECKING, Any, Dict, List, Optional, Tuple, Union, cast

import torch

from core.parquet_writer import BatchWriter, gather_parts
from services.probes.capture_orchestrator import CaptureOrchestrator
from services.probes.probe_ids import generate_probe_id
from services.probes.probe_processor import ProbeCapture, ProbeProcessor
from services.probes.recipe import build_recipe, model_record, prompt_record
from services.probes.sequences import SEQUENCES_FILE, PassRecord, pass_record, passes_on_disk

# Sub-components
from services.probes.session_manager import SessionManager, SessionState, SessionStatus

# Schema imports needed by SessionBatchWriters
from utils.memory_utils import cleanup_gpu_memory

if TYPE_CHECKING:
    from transformers import PreTrainedModel, PreTrainedTokenizerBase

    from adapters.base_adapter import ModelAdapter
    from schemas.capture_manifest import CaptureManifest
    from schemas.embedding import EmbeddingRecord
    from schemas.residual_stream import ResidualStreamState
    from schemas.routing import RoutingRecord
    from schemas.tokens import ProbeRecord
    from utils.wordnet_mining import WordNetMiner

logger = logging.getLogger(__name__)


# The files that hold a row (or a row a layer) for every item, in the order they are flushed and
# gathered: the vectors first and the token rows last. An item exists for a reader once its token
# row does, so a capture cut off between two of these leaves vectors no reader asks for, and never
# a token row without its vectors.
ITEM_FILES = ("routing.parquet", "embeddings.parquet", "residual_streams.parquet", "tokens.parquet")
# Every file of a capture, in that order: a pass's row (its token ids) goes out before the token
# rows of its items.
CAPTURE_FILES = ITEM_FILES[:-1] + (SEQUENCES_FILE, ITEM_FILES[-1])


def gather_capture(session_dir: Path) -> Dict[str, int]:
    """Gather the parts a capture left in its folder into its files (a capture that was cut off, or
    one about to be taken up again). Returns the rows gathered into each file."""
    return {name: gather_parts(session_dir / name) for name in CAPTURE_FILES}


class SessionBatchWriters:
    """A capture's writers, flushed together. Each writes parts while the capture runs; closing
    them gathers the parts into the files readers know."""

    def __init__(self, session_id: str, data_lake_path: str, batch_size: int = 1000):
        self.session_id = session_id
        self.session_dir = Path(data_lake_path) / session_id
        self.session_dir.mkdir(parents=True, exist_ok=True)
        self.batch_size = batch_size

        # The writers never flush by themselves: they flush together, between items, so that
        # part n of each of the items' files holds the same items.
        (self.routing_writer, self.embedding_writer, self.residual_stream_writer, self.passes_writer,
         self.tokens_writer) = (BatchWriter(self.session_dir / name, batch_size=None) for name in CAPTURE_FILES)
        self._writers = (self.routing_writer, self.embedding_writer, self.residual_stream_writer,
                         self.passes_writer, self.tokens_writer)
        self.next_pass = passes_on_disk(self.session_dir)  # goes on where a capture taken up again stopped

        self.writers_active = True

    def write_pass(self, record: PassRecord) -> None:
        """A pass's row, before its first item's rows: whenever an item is on disk, so are the
        token ids of its pass."""
        if not self.writers_active:
            raise RuntimeError("Writers have been closed")
        self.passes_writer.add_record(record)
        self.next_pass = record.pass_index + 1

    def write_probe_data(self, probe_data: ProbeCapture) -> None:
        if not self.writers_active:
            raise RuntimeError("Writers have been closed")
        try:
            self.tokens_writer.add_record(probe_data.probe_record)
            r: Union['RoutingRecord', 'EmbeddingRecord', 'ResidualStreamState']
            for r in probe_data.routing_records:
                self.routing_writer.add_record(r)
            for r in probe_data.embedding_records:
                self.embedding_writer.add_record(r)
            for r in probe_data.residual_stream_records:
                self.residual_stream_writer.add_record(r)
        except Exception as e:
            logger.error(f"Failed to write probe {probe_data.probe_id}: {e}")
            raise
        if max(len(writer.records) for writer in self._writers) >= self.batch_size:
            self.flush_all()

    def flush_all(self) -> None:
        """Write a part of every file, in the files' order (the token rows last)."""
        if not self.writers_active:
            return
        for writer in self._writers:
            writer.flush()

    def close_all(self) -> None:
        """Write what is left and gather each file's parts into the file readers know."""
        if not self.writers_active:
            return
        for writer in self._writers:
            writer.close()
        self.writers_active = False
        logger.debug(f"Closed all batch writers for session {self.session_id}")


class IntegratedCaptureService:
    """
    Facade coordinating session management, probe processing, and model capture.

    Delegates to:
      - SessionManager: session lifecycle (create, track, restore, finalize, abort)
      - ProbeProcessor: tokenization and schema conversion
      - CaptureOrchestrator: model inference, hooks, GPU memory
    """

    def __init__(self, model: 'PreTrainedModel', tokenizer: 'PreTrainedTokenizerBase',
                 layers_to_capture: Optional[List[int]] = None,
                 *, data_lake_path: str, batch_size: int = 1000,
                 wordnet_miner: Optional['WordNetMiner'] = None,
                 adapter: Optional['ModelAdapter'] = None,
                 model_dir: Optional[Path] = None):
        self.adapter = adapter
        self.model_dir = model_dir  # the model's folder, for the recipe; None for a stand-in
        self._model_record: Optional[Dict[str, Any]] = None
        self._model_dtype = str(getattr(model, "dtype", "")).replace("torch.", "") or None

        if layers_to_capture is None:
            layers_to_capture = adapter.layers_range() if adapter else list(range(24))

        topology = adapter.topology if adapter else None

        # Prompt-format provenance: label + chat-template hash. Harmony is the only
        # format in use; the hash detects template upgrades that invalidate calibrations.
        import hashlib
        template = getattr(tokenizer, "chat_template", None)
        prompt_format = (
            f"harmony@{hashlib.sha256(template.encode()).hexdigest()[:12]}"
            if template else "unknown"
        )

        self.session_mgr = SessionManager(
            data_lake_path=data_lake_path,
            batch_size=batch_size,
            layers_to_capture=layers_to_capture,
            model_name=topology.model_name if topology else "gpt-oss-20b",
            num_experts=topology.num_experts if topology else 0,
            num_layers=topology.num_layers if topology else 0,
            hidden_size=topology.hidden_size if topology else 0,
            prompt_format=prompt_format,
        )
        self.processor = ProbeProcessor(tokenizer, adapter, layers_to_capture)
        self.orchestrator = CaptureOrchestrator(model, tokenizer, adapter, layers_to_capture)
        self.session_writers: Dict[str, SessionBatchWriters] = {}

        logger.info(f"IntegratedCaptureService initialized for layers {layers_to_capture}")

    # --- Property delegates for router compatibility ---
    @property
    def data_lake_path(self) -> str:
        return self.session_mgr.data_lake_path

    @property
    def sessions_dir(self) -> Path:
        return self.session_mgr.sessions_dir

    @property
    def active_sessions(self) -> Dict[str, SessionStatus]:
        return self.session_mgr.active_sessions

    def create_sentence_session(
        self, session_name: str, total_probes: int, target_word: str,
        labels: List[str], experiment_id: Optional[str] = None,
        sentence_set_name: Optional[str] = None,
        holdout: Optional[Dict[str, Any]] = None,
        recipe: Optional[Dict[str, Any]] = None,
    ) -> str:
        session_id = self.session_mgr.create_session(
            session_name, total_probes, target_word, labels, experiment_id, sentence_set_name, holdout, recipe
        )
        self.session_writers[session_id] = SessionBatchWriters(
            session_id, self.session_mgr.data_lake_path, self.session_mgr.batch_size
        )
        return session_id

    def get_session_status(self, session_id: str) -> SessionStatus:
        return self.session_mgr.get_session_status(session_id)

    def capture_recipe(
        self, *, model_identity: str, pin_date: Optional[str], decoding: Dict[str, Any],
        places: List[Dict[str, Any]], developer_message: Optional[str] = None,
        token_sets: Optional[Dict[str, List[str]]] = None, capture_set: Optional[Dict[str, Any]] = None,
        carrier: Optional[str] = None, started_by: Optional[str] = None, job: Optional[str] = None,
    ) -> Dict[str, Any]:
        """The recipe of a capture about to be made with this model (services/probes/recipe.py).
        The model's files are looked at once, the first time."""
        if self._model_record is None:
            self._model_record = model_record(self.model_dir, self.session_mgr.model_name, self._model_dtype)
        return build_recipe(
            model=self._model_record,
            prompt=prompt_record(self.session_mgr.prompt_format, model_identity=model_identity,
                                 pin_date=pin_date, developer_message=developer_message),
            decoding=decoding, places=places, token_sets=token_sets, capture_set=capture_set,
            carrier=carrier, started_by=started_by, job=job)

    # ====================================================================
    # NEW UNIFIED PRIMITIVES (capture_step + generate)
    #
    # These replace capture_probe and probe_tick. Callers tokenize their
    # own input via apply_chat_template (the input shape — a single message
    # or a messages list — is intrinsic to each caller), then call these
    # primitives.
    #
    # capture_step semantics:
    #   - target_occurrence="last": one ProbeRecord per target_word at the
    #     last in-window occurrence (sentence-experiment)
    #   - target_occurrence="all": one ProbeRecord per (target_word, occurrence)
    #     for every in-window occurrence (agent loop, /agent/generate)
    #   - target_position_window=(min, max): restrict target search
    #   - prompt_token_count > 0: positions >= count get capture_type="generation"
    #     (overrides metadata.capture_type for those records). Lets agent
    #     do prompt+generation labeling in one forward pass.
    #   - capture_static_substring: extra residuals at every token of the
    #     substring's last occurrence; only valid with target_occurrence="last".
    #   - target_char_offset is computed from input_text + occurrence_idx and
    #     populated on EVERY record (was previously probe_tick-only — caused
    #     last_occurrence_only filter to "always keep" sentence/temporal records).
    #     With a stored text (metadata input_text) found in the sequence, the offset
    #     is read from the token position inside it; counting is the fallback.
    #   - split_words: a target whose one-token forms aren't in the sequence is
    #     looked for as a run of tokens and read at its last token, with
    #     target_token_count recorded (the sentence route; agent captures don't ask).
    #   - a pass that writes a record also writes its own row to sequences.parquet:
    #     its token ids, where the prompt ends, and from metadata its run ("run", or
    #     a sentence run's "sequence_id") and its step ("step", or "turn_id", or
    #     "sentence_index").
    # ====================================================================

    def capture_step(
        self,
        session_id: str,
        token_ids: List[int],
        target_words: List[str],
        *,
        past_kv: Optional[object] = None,
        use_cache: bool = False,
        capture_static_substring: Optional[str] = None,
        target_position_window: Optional[Tuple[int, int]] = None,
        target_occurrence: str = "last",
        prompt_token_count: int = 0,
        metadata: Optional[Dict[str, Any]] = None,
        logit_token_sets: Optional[Dict[str, List[str]]] = None,
        split_words: bool = False,
    ) -> Tuple[List['ProbeRecord'], Optional[object]]:
        """One capture forward pass with hooks ON; finds target words; writes
        ProbeRecord(s); returns (records, new_past_kv)."""
        if metadata is None:
            metadata = {}
        if target_occurrence not in ("last", "all"):
            raise ValueError(f"target_occurrence must be 'last' or 'all', got {target_occurrence!r}")
        if capture_static_substring and target_occurrence != "last":
            raise ValueError("capture_static_substring requires target_occurrence='last'")

        # Session + writers
        self.session_mgr.validate_active_session(session_id)
        if session_id not in self.session_writers:
            self.session_writers[session_id] = SessionBatchWriters(
                session_id, self.session_mgr.data_lake_path, self.session_mgr.batch_size
            )

        # Hooks lazy
        self.orchestrator.initialize_hooks(session_id)

        # Substring positions (validated before forward pass)
        extra_positions: Optional[List[int]] = None
        if capture_static_substring:
            extra_positions = self.processor.find_substring_token_range(
                token_ids, capture_static_substring
            )
            if extra_positions is None:
                raise ValueError(
                    f"capture_static_substring '{capture_static_substring}' not found "
                    f"in tokenized input ({len(token_ids)} tokens)"
                )

        # Forward pass
        self.orchestrator.clear_captured_data()
        input_tensor = torch.tensor([token_ids], device=self.orchestrator.model.device)
        outputs, new_past_kv = self.orchestrator.run_forward_pass(
            input_tensor, past_kv, use_cache
        )
        routing_data, embedding_data, residual_data = self.orchestrator.get_captured_data()

        # Optional next-token logprobs at the final input position (the pre-generation
        # distribution when the input ends with the harmony generation prompt).
        first_token_logprobs = None
        if logit_token_sets:
            try:
                logprobs = torch.log_softmax(outputs.logits[0, -1, :].float(), dim=-1)
                first_token_logprobs = {}
                for set_name, tok_strings in logit_token_sets.items():
                    vals = {}
                    for s in tok_strings:
                        ids = self.processor.tokenizer.encode(s, add_special_tokens=False)
                        if ids:
                            vals[s] = round(float(logprobs[ids[0]]), 6)
                    first_token_logprobs[set_name] = vals
            except Exception as e:
                logger.warning(f"logit_token_sets computation failed: {e}")

        # input_text: the decoded sequence, unless the caller stores another text (a sentence, a
        # prompt without its template); offsets into such a text count the word's occurrences.
        decoded = cast(str, self.processor.tokenizer.decode(token_ids, skip_special_tokens=True))
        override = metadata.get("input_text")
        input_text = override or decoded

        def _char_offset(text: str, word: str, occurrence_idx: int) -> Optional[int]:
            start = 0
            tlow, wlow = text.lower(), word.lower()
            for i in range(occurrence_idx + 1):
                pos = tlow.find(wlow, start)
                if pos == -1:
                    return None
                if i == occurrence_idx:
                    return pos
                start = pos + 1
            return None

        stored_at = decoded.rfind(override) if override else -1  # the stored text inside the sequence

        def _offset_in_stored_text(pos: int, word: str) -> Optional[int]:
            # The captured occurrence, placed from its token position, so an earlier look-alike
            # ("Tanks" before "tank") can't move it. None when it falls outside the stored text.
            at = self.processor.target_char_offset(token_ids, pos, word, decoded)
            if at is None or stored_at < 0 or not stored_at <= at <= stored_at + len(input_text) - len(word):
                return None
            return at - stored_at

        writers = self.session_writers[session_id]
        step = next((metadata[key] for key in ("step", "turn_id", "sentence_index")
                     if metadata.get(key) is not None), None)
        this_pass = pass_record(
            writers.next_pass, token_ids, prompt_tokens=prompt_token_count or len(token_ids),
            run=metadata.get("run") or metadata.get("sequence_id"), step=step,
            places={"static": extra_positions} if extra_positions else None)

        records = []
        first_record_for_call = True  # extra_positions attaches to first record only

        for target_word in target_words:
            # Find ALL occurrences first (gives us absolute occurrence_idx for char_offset)
            all_positions = self.processor.find_all_word_token_positions(token_ids, target_word)
            token_counts: Dict[int, int] = {}
            if not all_positions and split_words:
                split = self.processor.find_split_word_positions(token_ids, target_word)
                all_positions = [(pos, tid) for pos, tid, _ in split]
                token_counts = {pos: n for pos, _, n in split}
            if not all_positions:
                logger.debug(f"Target word '{target_word}' not found in token_ids")
                continue

            indexed = list(enumerate(all_positions))  # [(abs_idx, (pos, tid)), ...]

            # Apply window filter
            if target_position_window is not None:
                min_pos, max_pos = target_position_window
                indexed = [(i, (p, t)) for i, (p, t) in indexed if min_pos <= p < max_pos]

            if not indexed:
                continue

            # Pick last or all
            if target_occurrence == "last":
                indexed = indexed[-1:]

            for abs_idx, (pos, token_id) in indexed:
                # capture_type: per-position override for prompt/generation labeling
                cap_type = metadata.get("capture_type")
                if prompt_token_count > 0 and pos >= prompt_token_count:
                    cap_type = "generation"

                if override:
                    char_offset = _offset_in_stored_text(pos, target_word)
                    if char_offset is None:
                        char_offset = _char_offset(input_text, target_word, abs_idx)
                else:
                    char_offset = self.processor.target_char_offset(
                        token_ids, pos, target_word, decoded
                    )
                    if char_offset is None:
                        char_offset = _char_offset(decoded, target_word, abs_idx)

                probe_id = generate_probe_id()
                probe_data = self.processor.convert_to_schemas(
                    probe_id=probe_id, session_id=session_id,
                    input_text=input_text, target_word=target_word,
                    target_token_id=token_id, target_token_position=pos,
                    total_tokens=len(token_ids),
                    routing_data=routing_data, embedding_data=embedding_data,
                    residual_stream_data=residual_data,
                    experiment_id=metadata.get("experiment_id"),
                    sequence_id=metadata.get("sequence_id"),
                    sentence_index=metadata.get("sentence_index"),
                    label=metadata.get("label"),
                    label2=metadata.get("label2"),
                    categories=metadata.get("categories"),
                    transition_step=metadata.get("transition_step"),
                    turn_id=metadata.get("turn_id"),
                    scenario_id=metadata.get("scenario_id"),
                    capture_type=cap_type,
                    target_char_offset=char_offset,
                    extra_positions=extra_positions if first_record_for_call else None,
                    first_token_logprobs=first_token_logprobs,
                    target_token_count=token_counts.get(pos, 1),
                )
                # Optional: attach generated_text (caller-supplied via metadata)
                gen_text = metadata.get("generated_text")
                if gen_text is not None:
                    probe_data.probe_record.generated_text = gen_text

                if first_record_for_call:
                    writers.write_pass(this_pass)  # only a pass that keeps states has a row
                writers.write_probe_data(probe_data)
                self.session_mgr.record_probe_success(session_id)
                records.append(probe_data.probe_record)
                first_record_for_call = False

        # GPU cleanup — prevents allocator fragmentation accumulating across many probes
        del input_tensor, outputs
        gc.collect()
        cleanup_gpu_memory()

        return records, new_past_kv

    def generate(
        self,
        token_ids: List[int],
        max_new_tokens: int,
        *,
        attention_mask: Optional[torch.Tensor] = None,
        skip_special_tokens: bool = True,
        do_sample: bool = False,
        temperature: float = 1.0,
        top_p: float = 1.0,
        seed: Optional[int] = None,
    ) -> Tuple[str, List[int]]:
        """Generation forward pass with hooks OFF. Returns (text, generated_ids).
        Wraps orchestrator.generate_continuation_with_ids; lifts hook
        management responsibility into the service tier so callers don't
        need to know about it."""
        input_tensor = torch.tensor([token_ids], device=self.orchestrator.model.device)
        text, gen_ids = self.orchestrator.generate_continuation_with_ids(
            input_tensor,
            max_new_tokens=max_new_tokens,
            attention_mask=attention_mask,
            skip_special_tokens=skip_special_tokens,
            do_sample=do_sample, temperature=temperature, top_p=top_p, seed=seed,
        )
        del input_tensor
        gc.collect()
        cleanup_gpu_memory()
        return text, gen_ids

    # ====================================================================
    # END NEW PRIMITIVES
    # ====================================================================

    def finalize_session(self, session_id: str) -> 'CaptureManifest':
        if session_id not in self.session_mgr.active_sessions:
            raise ValueError(f"Session {session_id} not active")

        try:
            if session_id in self.session_writers:
                self.session_writers[session_id].close_all()
                del self.session_writers[session_id]

            manifest = self.session_mgr.finalize_session(session_id)
            self.orchestrator.cleanup_hooks()
            return manifest

        except Exception as e:
            if session_id in self.session_mgr.active_sessions:
                status = self.session_mgr.active_sessions[session_id]
                status.state = SessionState.FAILED
                status.error_message = str(e)
            logger.error(f"Failed to finalize session {session_id}: {e}")
            raise

    def abort_session(self, session_id: str) -> None:
        self.session_mgr.abort_session(session_id)
        if session_id in self.session_writers:
            self.session_writers[session_id].close_all()
            del self.session_writers[session_id]
        self.orchestrator.cleanup_hooks()
