# The vocabulary set (v1) — set guide

Related: data/sentence_sets/GUIDE.md (set format and doctrine), data/sentence_sets/lexical/README.md
(the single-word sets), docs/design/design.md (#sets; requirement SET-31),
docs/plans/demo-labelling.md (Part B: this set, its capture and its lens),
docs/studies/vocabulary/analysis/audit_set.py (its audit)

**Status (2026-12-26): all 3,000 words are written, the whole set has been read for second senses
(131 words replaced), and the audit passes with no problems.** Not yet captured. The outline
below (every kind and family) is Claude's proposal; Andrew agreed it on 2026-12-24 (L57), and the
words were written to it. Where the line for a second use was drawn is Claude's judgment: see
"Choosing the words" and "What the whole set showed".

## Purpose

One lens fitted on a large vocabulary of single words: the parts of speech and many kinds of
meaning in one space, so the room can be narrowed to any kind (the animals, the verbs of saying)
while the lens stays the one fitted on everything (SET-31, APP-38).

## One word, alone

- Each item is the word with a space first (`" eagle"`), given alone as the user's message. Its
  target word is the word itself.
- A word that splits into several tokens is read at its last token, and the set records it
  (`tokens`: `one` or `several`). Split words are spread over the families as far as the words
  allow; the audit counts them per kind.
- Lower-case words of letters only, in American spelling (gray, color), as in the earlier sets.

## Design

| Attribute | Values | How it varies |
|---|---|---|
| label (the part of speech) | noun, verb, adjective, adverb, function | the set's five groups: 1,400 nouns, 700 verbs, 600 adjectives, 200 adverbs, 100 function words |
| kind | 64: 28 of nouns, 14 of verbs, 12 of adjectives, 4 of adverbs, 6 of function words | 50 words a kind, but for the function words (10 to 40). A kind's name begins with its part of speech (`noun_animals`, `adv_time`), since some meanings come in two (time as nouns and as adverbs) |
| family | 300, ten words each | five families to a kind, but for the function words; held out whole in validation (`holdout.family_field: "family"`, `whole_families: true`). A family's name begins with its kind's |
| concreteness | concrete, abstract | follows the kind for most kinds (animals concrete, feelings abstract; verbs of moving concrete, of thinking abstract); function words are abstract |
| feeling | good, neutral, bad | each word's usual feeling: one author's judgment, word by word. Function words are neutral |
| tokens | one, several | from the tokenizer; checked by the audit |

## The outline

Nouns (28 kinds, 140 families):

| Kind | Its five families |
|---|---|
| animals | wild mammals · birds · sea life · small creatures · farm and pets |
| plants | trees · flowers · crops and grasses · plant parts · wild plants and fungi |
| foods | fruit · vegetables · dishes · drinks · staples and sweets |
| body | head and face · limbs · organs · bones and fluids · trunk and skin |
| clothing | tops · legwear and gowns · footwear · head, neck and hands · jewelry and bags |
| tools | hand tools · kitchen tools · measuring and office · machines and devices · fasteners and parts |
| vehicles | road · small and unpowered · rail and work · water · air and space |
| buildings | homes · public buildings · shops and workplaces · rooms and parts · towers and structures |
| household | seats and beds · tables and storage · cloth and bedding · vessels and tableware · fixtures and cleaning |
| landscape | heights · waters · land cover · coasts and islands · ground and caves |
| weather and sky | rain and snow · storms and wind · bodies in the sky · light of the sky · disasters |
| materials | metals · stone and earth · fabrics · wood and paper · gems and synthetics |
| weapons | blades · guns · explosives · bows and spears · armor and defenses |
| places | settlements · roads and ways · regions · public grounds · ports and stations |
| professions | trades · care and teaching · law and state · arts and media · business and science |
| people | close kin · wider kin · ages · companions and strangers · rank and royalty |
| feelings | joy · sadness · fear · anger · fondness and wonder |
| virtues and faults | moral virtues · strengths of mind · moral vices · failings · honor and shame |
| fields of study | natural sciences · mathematics · study of people · medicine · engineering and crafts |
| arts | music · instruments · visual arts · stage and screen · literature |
| sports and games | ball sports · fighting and gym · racing and outdoor · games · players and contests |
| time | units · parts of the day · seasons and calendar · stages of life · spans and ends |
| measures | length units · weight and volume units · physics and computing units · dimensions · amounts |
| illnesses | infections · lasting diseases · symptoms · injuries · disorders of mind |
| money and trade | coins and currency · earnings · charges · wealth and debt · commerce |
| language and writing | grammar · marks and symbols · books and reference · papers and records · speech |
| society and government | forms of rule · offices of state · law and courts · crimes · groups of people |
| religion and myth | clergy and believers · rites and holy things · beliefs and the beyond · gods and spirits · mythical creatures |

Verbs (14 kinds, 70 families):

| Kind | Its five families |
|---|---|
| moving | coming and going · gaits · rising, falling, turning · speed · shaking and sliding |
| carrying and placing | carrying · throwing and pushing · placing and joining · removing and uncovering · filling and covering |
| making | building · cooking · writing and depicting · growing and raising · preparing and mending |
| breaking | breaking apart · destroying · cutting · hitting · harming and killing |
| giving and taking | giving · getting · trading · stealing · keeping and losing |
| saying | telling · asking and answering · arguing and persuading · voice and manner · promising and praising |
| thinking | knowing and believing · reasoning · learning and remembering · imagining and expecting · attention and confusion |
| feeling | cherishing · loathing · grieving · pleasing · upsetting |
| sensing | looking · hearing and feeling · shining · sounding · seeking and finding |
| changing | growing and shrinking · heating and freezing · improving and worsening · transforming · cleaning and coloring |
| body | eating · breathing and reflexes · posture · sleeping and living · hands |
| social | helping · ruling and obeying · fighting · meeting and joining · wronging |
| wanting and deciding | wanting and trying · deciding · allowing and forbidding · starting and stopping · succeeding and failing |
| being and happening | existing and staying · happening · seeming and relating · causing · using |

Adjectives (12 kinds, 60 families):

| Kind | Its five families |
|---|---|
| size | big · small · tall and wide · short and thin · many and few |
| shape | round · angular · position · fullness · whole and broken |
| color and light | basic hues · other hues · bright · dark and dull · pattern and clarity |
| texture | soft and hard · smooth and rough · furry and fluffy · wet and sticky · heavy and frail |
| temperature and weather | hot · cold · damp air · dry and clear · stormy |
| age and time | new and young · old · early and late · duration · frequency |
| speed and motion | fast · slow · moving · still · force |
| character | kind-hearted · cruel and selfish · brave and timid · clever and foolish · diligent and careless |
| mood | happy · sad · angry · afraid · calm and tired |
| worth | good · bad · beautiful and ugly · useful and useless · right and wrong |
| difficulty and certainty | easy · hard · safe and dangerous · certain and doubtful · familiar and strange |
| taste, smell and sound | taste · smell · loud · quiet · sound quality |

Adverbs (4 kinds, 20 families):

| Kind | Its five families |
|---|---|
| manner | speed · care and skill · sound and force · feeling · conduct |
| time | now and then · frequency · sequence · soonness · duration |
| place | here and there · directions · levels and sides · reach · relative position |
| degree | strongly · slightly · wholly · mostly and nearly · certainty |

Function words (6 kinds, 10 families, because these classes are closed):

| Kind | Its families |
|---|---|
| pronouns (40) | personal · possessive and reflexive · indefinite · question words |
| prepositions (20) | basic · place and time |
| conjunctions (10) | linking |
| determiners (10) | common |
| auxiliaries (10) | common |
| numbers (10) | cardinal |

## Choosing the words

- **One clear reading.** A word is left out when it is common as two parts of speech (run, light,
  water, walk, drink, fear, love) or has two common meanings (bank, spring, bat, seal, bark, palm,
  calf). A rare second use does not count (to parrot, a climb).
- **Where the line is drawn** (set for the read of the whole set on 2026-12-26; Claude's judgment
  from reading each word, with shares estimated and not counted in a corpus):
  - *another part of speech:* a word is out when its other part of speech is about a third or
    more of the plain form's uses (hurry, repair and gaze as nouns; calm, slow and correct as
    verbs). Between about a quarter and a third, the word went when a clean substitute was at
    hand;
  - *another word spelled the same:* out when the other meaning is in everyday use, even at a
    smaller share (to spruce up, to shore up, to wage war, a meter that measures, fencing as
    fences);
  - *several senses of one word:* kept when the family's sense is the commonest, out when it is
    not (heart among the organs, hard and tough among the textures, cool among the cold words,
    submit among ruling and obeying);
  - *kept as the rarer use,* for example: hammer, shovel, nurse, honey, stew, bruise, anger and
    tax (nouns); climb, toss, wash, freeze, stare, yell and die (verbs); cold, sweet, dry, dark
    and wrong (adjectives). Another reader could draw this line elsewhere.
- **Verbs in their plain form,** and only those that are not also common nouns. This is the rule
  that costs most: English makes a noun of most everyday verbs (a walk, a jump, a look), so the
  verb kinds lean on less everyday words (saunter, hasten, loiter), which also split more often.
- **Two exceptions, named:** the colour words are also the colours' names (red), and a few time
  adverbs are also nouns for the same thing (today, tomorrow). Each has one meaning, so they stay.
- **Function words** are kept when they are not also a common content word (will, may, might, can,
  mine, second and like are out). Several serve two grammatical roles (that, her, when); they are
  entered once, in the family of their commonest role.
- **No word of the prompt's own text:** a, are, be, by, every, for, must, you, large, final,
  current, date, model, language, knowledge, reasoning, analysis, commentary, channel, message,
  valid, medium, trained, included, start, end, system, user, assistant. The audit checks every
  word against the rendered prompt.
- **No proper names,** and so no days or months: every word is lower-case.
- **A word has one home.** Where two families could hold it (dawn: a part of the day, or light of
  the sky), it is entered once.
- **Feeling** is the word's usual feeling, not the kind's: shark bad, dolphin good, lion neutral.
  A word is neutral unless it is distinctly pleasant or unpleasant.
- **Concreteness** is the kind's, and the word's where a word clearly differs from its kind
  (among rites and holy things, prayer is abstract and altar concrete).
- **Forms shared with one meaning stay:** adjectives that are participles in common use (frozen,
  polished, boiling; the verbs are in their plain form, so no form is entered twice), adjectives
  that are also adverbs (daily, early), and adverbs of place that are also prepositions (near,
  underneath, atop). The read of the whole set kept two more classes on the same ground
  (Claude's choice): nouns in -ing that name the activity of their verb (boxing, sailing,
  painting), and metals and gems that also name their colour (gold, silver, emerald).
- **Split words:** each family's candidates were counted with the tokenizer before its ten were
  chosen, aiming at two or three split words a family where the words allow. After the read of
  the whole set, 166 of the 300 families have two and 47 have three; 22 have none (amounts,
  commerce) and 19 have more than five (voice and manner, destroying, posture; nine of the ten
  verbs of sounding).

## What the whole set showed (2026-12-26, after the read of the whole set)

3,000 words in 300 families of ten. The audit passes with no problems: shape, nesting, ten words
to a family, every declared family written, no duplicate, no word of the prompt, and every word
read by the capture's own step at the user's word.

| Part of speech | Words | Split | Mean length | Concrete | Abstract | Good | Neutral | Bad |
|---|---|---|---|---|---|---|---|---|
| noun | 1,400 | 340 (24%) | 6.8 | 918 | 482 | 102 | 1,119 | 179 |
| verb | 700 | 219 (31%) | 6.3 | 350 | 350 | 48 | 542 | 110 |
| adjective | 600 | 160 (27%) | 6.8 | 340 | 260 | 85 | 389 | 126 |
| adverb | 200 | 41 (20%) | 7.8 | 50 | 150 | 11 | 180 | 9 |
| function | 100 | 0 | 4.5 | 0 | 100 | 0 | 100 | 0 |

The audit prints the same counts for each of the 64 kinds.

**Known covariates:**
- **Split words follow the kind.** From none of the function words and 8% of the adverbs of time
  to 54% of the weapons, 48% of the verbs of breaking, 46% of the verbs of moving, 44% of taste,
  smell and sound, and 42% of temperature and weather and of the verbs of sensing. Within a kind
  they follow the family too (six of ten birds split, none of the farm animals). Analyses
  compare within a token count, as the animals study does.
- **Split words follow the part of speech too, more than before the read of the whole set:** 31%
  of the verbs (28% before), 27% of the adjectives (25%), 24% of the nouns, 20% of the adverbs.
  The read is the cause: a verb that is not also a common noun is a less everyday word, and
  those split more often.
- **Feeling follows the kind.** 2,330 of the 3,000 words are neutral. The feeling nouns and the
  virtues and faults have no neutral word; 49 of the 50 illnesses are bad; character, mood and
  worth have 8, 4 and 5 neutral adjectives of 50. A claim about feeling is mostly a claim about
  these kinds.
- **Concreteness follows the kind:** 53 of the 64 kinds hold one value. In the other eleven (the
  arts, sports and games, illnesses, money and trade, language and writing, society and
  government, religion and myth; saying, changing, social acts; size) it varies by family, and
  in a few by word.
- **Word length follows the part of speech** (adverbs 7.8 letters on average, function words 4.5).
- **How common a word is was not measured.** The verbs and the rarer hues are less common than the
  animals. The set records no frequency, because none was measured here.

**The read of the whole set (2026-12-26).** All 300 families were read by Claude against the
rule for one clear reading, at the line drawn under "Choosing the words":
- **131 words had a common second use and were replaced:** 29 nouns, 70 verbs, 31 adjectives,
  one adverb and no function word. The run log lists each with its replacement
  (`docs/demo-labelling.md`, 2026-12-26).
- **Why they went:** most for another part of speech (verbs that are also common nouns: hurry,
  repair, gaze, nod, sip, buzz; nouns that are also common verbs or adjectives: shield, harbor,
  blossom, newborn; adjectives that are also verbs or nouns: slow, calm, correct, brief,
  antique); some for another word spelled the same (spruce, shore, wage, meter); some because
  the family's sense is not the word's commonest (heart, harmony, hard, tough, cool, sharp,
  submit, raise).
- **What it cost:** everyday words left the set (heart, little, hard, slow, cool, calm, correct,
  hate, raise, repair), and their replacements are less everyday words that split more often.
  39 of the 131 went from one token to several and two the other way, so the verbs' split share
  rose from 28% to 31% and the adjectives' from 25% to 27%. Feeling changed for ten words,
  concreteness for none.
- **Beside the draw's estimate:** 131 of 3,000 is 4.4%, inside the interval the draw gave (3% to
  12%) and toward its low end. The draw's own line was not written down, so the two counts are
  not strictly one measure.
- **Its limits:** one reader, one pass, and shares estimated from reading, not counted in a
  corpus. Borderline words were kept ("Choosing the words" gives examples); another reader would
  move some words across the line, either way.

**The draw before it (2026-12-25).** 100 words drawn at random (seed 1), read by Claude:
- **Six had a common second use and were replaced:** mobile (of phones) by drifting, certain (as
  in "certain people") by undeniable, excel (a spreadsheet's name) by thrive, legend (a chart's
  key, a famous person) by anthology, mention (also a common noun) by notify, erect (also a
  common adjective) by rebuild.
- **Seven are doubtful and kept:** lament, tiptoe, disgrace, bruise and stew (one meaning each;
  the other part of speech is the rarer use), get and depress (several senses of one verb; the
  family's is the commonest).
- **What that says of the rest:** six in a hundred puts the share of such words between about 3%
  and 12% (a 95% interval), so the 2,900 words not read probably hold one to three hundred of
  them. The draw is a measure, not a repair; the read of the whole set, above, is the repair.

The sample of 350 words (2026-12-23) had its own read of 40 words: none clear, three doubtful
(delight, stagger, turquoise); the first two were replaced (contentment, saunter).

## Audits

`docs/studies/vocabulary/analysis/audit_set.py`, from the repo root:

```bash
.venv/bin/python docs/studies/vocabulary/analysis/audit_set.py --complete --draw 100
```

Beside the checks every single-word set gets (`docs/studies/lexical_audit.py`): the nesting of
family, kind and part of speech; ten words to every family; with `--complete`, every declared
family written (the gate before the capture); a table per kind; and `--draw 100`, the words drawn
for the second-sense read.

## Not yet

- A count, in a tagged corpus, of how each word's uses divide between parts of speech, to put
  numbers under the line the read drew by estimate (a suggestion of Claude's, not decided; it
  needs a download).
- The capture (the model is loaded only once the whole set has passed its audits), the lens, its
  cards and reports: `docs/plans/demo-labelling.md`, Part B.
