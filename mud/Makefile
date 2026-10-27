# Winter Survival MUD — developer entry points. Everything runs through Docker.
# The torch bot-agent is the one exception: it runs on the host (see agent/).
# The host-fast gates (lint, test-host) also run without Docker, for a tight inner loop.

SCENARIO ?= smoketest
# Compose reads this folder's .env and, for the MUD's host ports, the repo root's .env.
DC = docker compose $(if $(wildcard .env),--env-file .env) $(if $(wildcard ../.env),--env-file ../.env)

.PHONY: help build init migrate accounts up up-d down restart logs probes render-scenes \
        load-scenario institute test test-host lint fuzz test-int validate verify \
        reset-db shell agent

help:
	@echo "Winter Survival MUD make targets:"
	@echo "  build          build the evennia image"
	@echo "  init           scaffold the Evennia game dir (one-time)"
	@echo "  migrate        run DB migrations against Postgres"
	@echo "  accounts       create admin + bot accounts (idempotent)"
	@echo "  up / up-d      run the server (foreground / detached)"
	@echo "  down           stop the stack"
	@echo "  restart        reload the running server"
	@echo "  logs           follow the evennia logs"
	@echo "  load-scenario  load a scenario (SCENARIO=smoketest)"
	@echo "  institute      bring the institute in step with data/institute/layout.yaml (also at every start)"
	@echo "  test           run the pure sim/ unit tests in Docker (no DB)"
	@echo "  test-host      run the pure tests + gates on the HOST (no Docker; fast loop)"
	@echo "  lint           host gates: pure-core + no-raw-writes + no-raw-output (propagator) + doc-consistency"
	@echo "  test-int       run the Evennia integration tests"
	@echo "  validate       the §44 content lint over the scenario tables (SCENARIO=winter_survival)"
	@echo "  probes         run the probe corpus: every pass probe green, BASELINE never drops"
	@echo "  render-scenes  render every zone/object/probe to docs/review/ for READING"
	@echo "  fuzz           run the solvability-fuzz harness"
	@echo "  verify         gates + compose config + validate + probes + tests"
	@echo "  reset-db       DESTROY the Postgres volume and start fresh"
	@echo "  shell          open an Evennia/Django shell"
	@echo "  agent          run the scripted bot against the running server"

build:
	$(DC) build

# One-time scaffold. Uses `docker run` (not compose) so the ./game:/usr/src/game
# volume isn't auto-created empty first (which would make `--init game` refuse).
# Mounts the repo root at /host and creates ./game there.
init:
	docker run --rm -v "$(CURDIR)":/host -w /host --entrypoint evennia llmri-mud-evennia:latest --init game

migrate:
	$(DC) run --rm evennia evennia migrate

# Superuser (Account #1) is created over a pty (Evennia's non-TTY createsuperuser
# loops forever); needs host python + pexpect (`pip install pexpect`). The bot
# account is then created via the shell, which works once Account #1 exists.
accounts:
	python3 scripts/create_superuser.py
	cat scripts/bootstrap_accounts.py | $(DC) run --rm -T --entrypoint evennia evennia shell

up:
	$(DC) up

up-d:
	$(DC) up -d

down:
	$(DC) down

# Restart the container: `evennia reload` inside it races the old server for its internal port
# (4005) and can leave no server running. Connected clients drop and reconnect.
restart:
	$(DC) restart evennia

logs:
	$(DC) logs -f evennia

# NOTE: the engine, scenarios and bot harness aren't built yet (see
# PLAN.md). These targets are the intended dev
# interface; they degrade gracefully until there's something to run.

# Loads a scenario once one exists. When you author world/scenarios/<name>/build.py,
# the loader call below becomes live (it's the documented invocation).
institute:
	@echo "from world.institute.build import build; build(); print('built the institute')" \
		| $(DC) run --rm -T --entrypoint evennia evennia shell

load-scenario:
	@echo "from world.scenarios.$(SCENARIO).build import build; build(); print('loaded scenario: $(SCENARIO)')" \
		| $(DC) run --rm -T --entrypoint evennia evennia shell

# Pure unit tests: no Postgres, no Evennia boot. Tolerates 'no tests collected' (exit 5).
test:
	@$(DC) run --rm --no-deps evennia pytest -q tests/sim tests/staged; ec=$$?; \
	if [ $$ec -eq 5 ]; then echo "(no sim tests yet — see game/tests/README.md)"; else exit $$ec; fi

# Host-fast gates (no Docker, stdlib only): the functional-core boundary/determinism
# gate and the no-raw-writes gate (DR-10/DR-12). Milliseconds; safe to run constantly.
lint:
	python3 tools/lints/check_pure_core.py
	python3 tools/lints/check_no_raw_writes.py
	python3 tools/lints/check_no_raw_output.py
	python3 tools/lints/check_docs.py
	python3 tools/lints/test_gates.py   # each gate still catches a planted violation, in scope only

# Host-fast pure tests + gates (no Docker). The full pure suite also runs in Docker
# via `make test`; this is the tight inner loop when host python has pytest.
test-host: lint
	@if PYTHONPATH=game python3 -c "import pytest" >/dev/null 2>&1; then \
	  PYTHONPATH=game python3 -m pytest -q -p no:django game/tests/sim game/tests/staged; ec=$$?; \
	  if [ $$ec -eq 5 ]; then echo "(no sim tests yet — see game/tests/README.md)"; else exit $$ec; fi; \
	else echo "host pytest not installed — gates passed; run 'make test' for the full pure suite in Docker"; fi

# Build-time tools (offline; never runtime).
fuzz:
	python3 tools/fuzz.py $(SCENARIO)

# Integration tests run through Evennia's own test runner (creates a throwaway test DB).
# Evennia exits 0 when it cannot start, so the run must also report its tests: a "Ran N tests"
# line and "OK". The output streams through tee; Evennia's exit code is kept in a file.
test-int:
	@log=$$(mktemp); ecf=$$(mktemp); \
	{ $(DC) run --rm evennia evennia test --settings settings tests.integration; echo $$? > $$ecf; } 2>&1 | tee $$log; \
	ec=$$(cat $$ecf); \
	if grep -Eq '^Ran [1-9][0-9]* tests? in' $$log && grep -q '^OK' $$log; then ran=yes; else ran=no; fi; \
	rm -f $$log $$ecf; \
	if [ "$$ec" != 0 ]; then exit $$ec; fi; \
	if [ "$$ran" != yes ]; then echo "test-int: FAILED: Evennia exited 0 but reported no test run."; exit 1; fi

CONTENT_SCENARIO ?= winter_survival

validate:
	PYTHONPATH=game python3 -m world.sim.validation $(CONTENT_SCENARIO)

probes:
	PYTHONPATH=game python3 tools/probes.py $(CONTENT_SCENARIO) --todo

render-scenes:
	PYTHONPATH=game python3 tools/render_scenes.py $(CONTENT_SCENARIO)

verify: lint
	$(DC) config -q
	$(MAKE) validate
	$(MAKE) probes
	$(MAKE) test
	@echo "verify: gates + compose config + validate + probes + tests OK."

reset-db:
	$(DC) down -v

shell:
	$(DC) run --rm evennia evennia shell

# The bot harness isn't built yet (only the brain interface exists).
agent:
	@echo "Bot harness not built yet — only the interface exists (agent/brains/base.py)."
	@echo "See agent/README.md for the plan."
