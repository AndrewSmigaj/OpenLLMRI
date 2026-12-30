# Institute Descriptions

Related: data/institute/GUIDE.md (how the institute's texts are written), data/institute/layout.yaml (each room's two texts), data/institute/roster/ (the characters' cards), docs/plans/new-app-step-11.md (the plan), docs/new-app-step-11.md (the run log), docs/testing/renders/ (the MUD's output, before and now), docs/design/design.md "The app and its rooms" (the design)

**Status:** first drafts, 2026-12-29, for you to read at a time of your own; nothing here asks for an answer now. Every one of the 23 rooms has a first draft of its description. On 2026-12-30 every description stopped naming its exits (the next section). The greeter's card and the seven guests' cards are here too, still drafts. Nothing on this page is kept until you say so.

<!-- kept: -->

## The exits, said once (30 December) {#exits}

Your rule: a description does not say the exits over again, since the MUD lists them in the
line under it. So no description now names a room that one of its own doors leads to. Where
doors help to picture the room they are told by number and side: the hall has three doors on
the left that lead to simulation rooms, one on the right and two in the far wall. A room with
one door says nothing of it, except the lounge, which says where its door stands.

What changed:

- **All 23 texts.** In most, the last sentence went. The hall, the two corridors and the four
  department rooms were reworded. Nothing else in the prose was touched.
- **The guide.** Its rule on doors and its three samples, which had asked for doors by name.
- **The layout's test.** It now rejects a description that names one of its own exits.
- **The shortest a room may be.** Two sentences, where it was three: the sentence on the door
  was often the third.

The MUD's code is unchanged. It still colours an exit's name where a description says one,
which is now only the stairs in the hall.

Why the review missed it: the fault was in my guide. It asked for doors by the name of the
room they lead to, and the reviewer was given the guide and the drafts and nothing else, so
it checked the drafts against a rule that asked for the fault. I read the same texts as
printed and passed them. A second reader should also read cold, with no guide in hand.

Status: changed (approved, 2026-12-30).

## How to use this page {#how}

The rooms come in the order a visitor walks them from the front door. For each room the page shows:

- **The one line the app shows.** The room's short text, under its name in the app. It stays as
  it is, except for the few listed under "One-line texts I would reword".
- **Its description.** The new paragraph. The MUD prints it when someone walks in or looks.
- **Two dark blocks.** The MUD's own output in the colours of the app's terminal: as it was
  before, then as it is now.

Under each room is a box. Write a change, a question, or "keep". A room with nothing written
counts as not looked at yet, not as kept. The box under "The voice" is for anything that holds
for every room.

Who did what. The descriptions were drafted by an agent on Sonnet and reviewed by a second
agent on Sonnet, which saw only the guide and the drafts. Claude wrote the guide and the sheet
of facts the writer worked from, checked every text against the floor plan and the MUD's code,
read each one as the MUD prints it, and decided which of the reviewer's suggestions went in.
"What the reviewer said, and what was done" lists them, with the ones not taken and why.

The cards are different: no agent wrote or reviewed them. The greeter's card is under the
entrance hall and the guests' cards are under the cold storage room; "The characters' cards"
says what I found on reading them.

## The voice {#voice}

A description sits between a place one can picture and a plain account of what is there. The
guide (`data/institute/GUIDE.md`) turns that into four points:

1. It informs: what the room is for, what is in it and who is there. Where its doors lead
   is the exits' line under it.
2. It helps the reader see the room, in a few concrete words.
3. It does not linger: every sentence carries a fact, and none is there for mood.
4. It has none of the mannerisms of AI writing. The guide lists them one by one: 48 words that
   a test rejects, and eleven turns of phrase that the writer and the reviewer look for.

The rules that follow from it, which are Claude's and yours to change, but for the one on
exits, which is yours: one paragraph of two to six sentences and at most 90 words (a
corridor: one or two sentences, at most 40 words); present tense, never "you"; only what the
room really has; no command named; no exit named, since the MUD lists them under the
description; left and right as seen by someone coming in by the door nearest
the entrance hall; nothing that goes out of date (no counts, dates or names of lenses, studies
or scenarios).

## The colours {#colours}

The MUD colours a room when it shows it. The text in the layout file stays plain, so the app
and an agent read plain words.

| Part | Colour | Before |
|---|---|---|
| The room's name | bright cyan | the same |
| The description | the terminal's own green | the same |
| An exit's name inside a description (by the rule on exits, only the stairs) | bright yellow | not marked |
| The exits' names | bright yellow | the terminal's green |
| The line on the room's commands | a darker green, its commands in bright white | the terminal's green, commands in bright white |
| The labels of the lists | bright white | the same |

Every line is now folded at 78 characters, so the terminal never breaks a word. Before, the
cold storage room's lists ran past the terminal's edge and broke inside names.

<!-- picture: terminal-before.png | Before: the entrance hall and the library in the app's terminal. | wide -->

<!-- picture: terminal-after.png | Now: the same two rooms in the app's terminal, with their descriptions. The exits are said once, in yellow, and the library's line on its commands is quieter. | wide -->

<!-- picture: terminal-cold-storage-after.png | Now: the cold storage room in the app's terminal, its lists folded under their labels. | wide -->

Two things I looked at and did not do, for you to overrule:

- **The description in light grey** in place of the terminal's green. The cards and the boards
  are in the terminal's green, and prose in two colours reads as two kinds of thing.
- **An empty line between the description and the lists.** It would read a little more easily.
  Evennia takes empty lines out of a room's text, so keeping one means the institute's rooms
  carrying their own copy of Evennia's layout for a room.

One wording change came with the fold. The line on a room's commands is reworded to fit one
line: a simulation room's "Every scenario in the library can be played from here: type
scenarios to see them." lost its "from", and the library's "The shelf is laid out by field and
area: type sections to see it, find <words> to search it." became "Type sections to see the
shelf by field and area, find <words> to search it." Status: changed (waiting for a decision).

## On the app's pages {#app}

The same description now shows on the app's pages too, in two places. This is the answer I
recommended on card L91; your word of 2026-12-29 left it to my recommendation without naming
the card, so say if you meant otherwise and it comes out the way it went in.

**The box beside the floor plan.** In the entrance hall, clicking a room on the floor plan
fills the box on the right. It now shows the room's description in grey, under its one
sentence.

<!-- picture: app-box-before.png | Before: the box with the observatory chosen. -->
<!-- picture: app-box-after.png | Now: the description in grey under the sentence. -->

**The rooms with no screen of their own.** The lounge, the scaffold studio and the two
corridors show their description above the one line their page had. The meeting room, whose
screen is not built yet, shows its above the placeholder.

<!-- picture: app-lounge-after.png | Now: the lounge's page. | wide -->

<!-- picture: app-meeting-after.png | Now: the meeting room's page. | wide -->

Every working room's screen is as it was: the terminal under it prints the description when
someone walks in. A text changed in a pass shows in these two places as well as in the MUD.

Status: changed (approved, 2026-12-29).

<!-- rooms -->

## What the reviewer said, and what was done {#review}

This section is as it stood on the first pass. Since then the sentences that named a room's
exits were taken out of every description ("The exits, said once"), so what it says about
doors is overtaken.

The reviewer would keep 12 rooms as drafted and suggested a small change in 11. It found none
of the guide's listed words or turns of phrase; its changes are about sentences that were hard
to follow.

**Taken**

- All eleven suggested sentences: public simulation rooms 1 and 2, the central corridor, the
  lens workshop, the scaffold studio, linguistics, the mechanistic interpretability simulation
  room, the cold storage room, alignment, discordant studies and its simulation room.
- One wording for one rule. The seven simulation rooms said who may do what in seven
  different ways, which read as seven rules. There is one rule, so all seven now say it in the
  same two sentences, the reviewer's own.
- Three terms explained where a visitor first needs them, each from the design's glossary: a
  lens (in the lens workshop), the paradigm (in the meeting room) and a scientist's view (in
  the cold storage room).
- A comma in the department corridor's list of doors, so that alignment and discordant studies
  read as two doors and not one.
- Discordant studies no longer says that the department has no scientists and no studies.
  That is true today and would be wrong the day one is added, with nobody touching this text.
  The room's own lists show that nobody is there, and its board says it has no studies.
- The display in the alignment simulation room is on the far wall, as in the other six.

**Not taken**

- Explaining item, node, k and held-out score in the observatory and the lens workshop. They
  are the app's own words, a room has 90 words at most, and the library is where they are
  explained. Say if the observatory should explain more.
- Varying how the three department rooms open and how most rooms close on their door. The
  reviewer itself advised keeping both: a door named last helps a reader find the way out.
- The reviewer asked whether a text may colour a room's name that is not one of its doors. It
  never does: the MUD colours only the names of the room's own exits.

**Corrected before the review**

These were errors in my sheet of facts, found when I checked the first drafts against the
MUD's code. The writer revised its drafts from the corrected sheet.

- Who may play. The first drafts said that anyone can play a scenario. Only a researcher can;
  a visitor can list the scenarios and watch the agent play.
- What a scaffold is: text that guides how an agent reasons, by the design's glossary.
- The meeting room: no meetings are held yet, so the text says what the room is for.
- Each department's field, in the words the library uses for it.
- Thirteen rooms opened with their size in metres. The writer changed them to plain shapes
  (long and narrow, wide and shallow); only the central corridor keeps its length.

## Smaller choices of mine in this pass {#choices}

Each is yours to change; write in the box.

1. **Decided on 30 December: no description names its exits.** The hall had named its three
   simulation rooms one by one. It now says "Three doors on the left lead to simulation
   rooms", and the same holds in every room.
2. **The seven simulation rooms share two sentences word for word** (who may read, watch,
   play, and start or stop a run). Each room differs in its first sentence.
3. **A room may have two to six sentences.** The fewest was three until the sentence on the
   door went.
4. **Furniture is supplied where the plan gives none**: chairs and low tables in the lounge,
   a long table and seats in the meeting room, work tables in the scaffold studio, a display
   on the far wall of each simulation room, and the observatory kept dim. Nothing a visitor
   could try to use.
5. **A simulation room's line on its command says "the library"** for the scenario sets
   ("Every scenario in the library can be played here"). A visitor may take that for the
   Library room. I would change it to "Every scenario set can be played here". It is in the
   MUD's code, so it waits for your word.
6. **A changed text reaches the MUD when its server restarts**, not before. The guide now
   says so.

## The characters' cards {#characters}

The greeter's card is under the entrance hall and the seven guests' cards are under the cold
storage room, as the MUD prints them, each with a box. All eight are drafts from October. The
32 scientists' cards are kept and are not on this page.

What I found on reading the eight:

- **The greeter's form says "you"** ("as it turns its attention to you"), which the rooms'
  texts never do. Proposed: "A tall figure built of fine scaffolding, lit from inside. Its
  framework shifts a little when it turns to someone."
- **The guests' dates and titles agree with what I know of each work**, and so does what each
  card says the work holds. I have not read the seven guests' works at their source for this
  pass: fetching a page runs through an agent, which needs your yes. On Haiku that is roughly
  0.1 to 0.2 million tokens, not measured.
- **What I could check by hand, without an agent** (2026-12-29): the guests' dates and the
  years of the works cited, against an encyclopedia's summaries. All seven guests' dates
  agree, and 12 of the 16 works' years. Four it could not confirm: the Cratylus (it gives a
  period, no year), The Library of Babel and Lovelace's notes (no year in the summary), and
  The Anathema of Zos (no article). Two of Spare's titles are printed differently there:
  "Psychology of Ecstasy" without "The", and "The Mutterings of AOS" where the card has
  "AAOS". I changed neither: which is the book's own printing is for the title page to say.
- **Nothing else to change that I can see.** The cards keep to their fields, name no living
  person, and say whose idea each guest was.

Of the 32 kept cards, five use "you" in what the scientist believes (one linguist and four of
general mechanistic interpretability), as a figure of speech: "With the direction in hand you
can read the concept and steer behaviour with it", for one. They are kept texts, so nothing is
changed; say if the rule for the rooms should hold for the cards too.

## One-line texts I would reword {#one-lines}

These are proposals only: the app still shows today's line for each. Say which to make.

| Room | Today | Proposed | Why |
|---|---|---|---|
| Public simulation rooms 1 to 3 | Visitors play Winter Survival; researchers watch, or start agent runs. | Researchers play scenarios here and have the agent play them; visitors see what there is to play and watch. | Today's line is not true yet: the MUD lets only researchers play, and a visitor can list the scenarios and watch. If visitors are to play Winter Survival here once it is ready, the line can say so then. |
| Library | The papers and articles we write. | The institute's shelf: papers and articles written here and by others, each with a digest an agent can read. | The shelf has held others' work too since the library was built. |
| Cold storage room | The AI scientists who aren't on duty, and the guests, wait here; anyone's card can be read. Waking them comes with their minds (slice 11). | The AI scientists who aren't on duty, and the guests, wait here; anyone's card can be read. They cannot be woken yet. | "Slice 11" is a number from the roadmap, which a visitor has no way to read. |
| Scaffold studio | Scaffold studies; its tools come with slice 8. | For studies of scaffolds: the text that guides how an agent reasons. Its tools are not built yet. | The same: a number from the roadmap. And the line now says what a scaffold is. |

One line I left alone: the one for Discordant studies says the department has studies, boards
and scientists, as the other three departments' lines do. It has none yet. The line keeps the
pattern and will be true; say if it should tell today's state.
