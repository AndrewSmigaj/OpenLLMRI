# Writing the institute's texts

Related: data/institute/layout.yaml (each room's two texts), data/institute/roster/ (the
characters' cards), docs/design/design.md "The app and its rooms" (the design),
docs/plans/new-app-step-11.md (the plan this guide was written for),
docs/testing/renders/institute.md (every room as the MUD prints it)

How a room's texts are written, for whoever writes or changes one: Claude, an agent, or later an
AI scientist. The voice is Andrew's (2026-12-29), and so is the rule that a description does
not say the exits over again (rule 5, 2026-12-30). The other rules, which make the voice
checkable, and the samples, are Claude's.

## A room has two texts

Both are in `data/institute/layout.yaml`, with the room.

- **`summary`**: one sentence saying what the room is for. The app shows it under the room's
  name and in the box beside the floor plan. It may name what the room's screen offers.
- **`description`**: one paragraph saying what the place is like and what is in it. The MUD
  prints it when someone walks in or types `look`. This guide is mostly about this one.

A room without a description falls back to its summary in the MUD.

## The voice

A description sits between a place one can picture and a plain account of what is there.

1. **It informs.** After reading it a visitor knows what the room is for, what is in it and
   who is there. Where its doors lead is the exits' line, which the MUD prints under it.
2. **It helps the reader see the room.** Where things stand, said in a few concrete words:
   the left wall, the far end, under the windows.
3. **It does not linger.** Every sentence carries a fact. No sentence is there for mood, and
   no word is one a reader would skip.
4. **It has none of the mannerisms of AI writing.** They are listed below, one by one.

Read a draft aloud. If a sentence could be cut and the visitor would know nothing less, cut it.

## The rules

1. **One paragraph.** Two to six sentences and at most 90 words. A corridor gets one or
   two sentences and at most 40 words. At least 12 words.
2. **Present tense, third person.** Never "you" or "your". It says what is there, and never
   what a reader feels, notices, hears or does.
3. **Only what the room has.** That is: the people who are always there (the greeter in the
   hall; elsewhere say "the scientists on duty" and never a name, since who is on duty
   changes); its board, if it has one; its doors; what its screen in the app shows, told as a
   thing in the room; and the building's own fabric: walls, floor, light, windows, plain
   furniture. Nothing is put in for colour that a visitor would try to look at and not find.
4. **No command.** The line under the description tells how to use the room's commands.
5. **The exits are said once.** The MUD lists a room's exits under its description, by the
   names a visitor types to walk there. So a description never names a room that one of its
   own doors leads to. It may say how many doors there are, where they stand and what kind of
   rooms are behind them: "three doors on the left lead to simulation rooms". A room with one
   door can leave the door out. The test of the layout rejects a description that names one
   of its own exits. A room that is not an exit may be named where it helps to place this one.
6. **Sides are told as seen by someone coming in** by the door nearest the entrance hall (in
   the hall: by the front door). Left, right, ahead and behind come from the floor plan,
   never from a guess. The sheet of facts for each room gives them.
7. **Nothing that goes out of date.** No counts of things that change (pieces on the shelf,
   scientists, studies), no dates, no lens, study, capture or scenario by name, nothing
   called new or coming.
8. **The app's own words** for its things: a lens, a layer, a node, a flow, a study, a
   scenario, a capture, a card, a board. One word for one thing, the same in every room.
9. **Plain marks.** Full stops and commas; a colon or a semicolon only where a sentence
   needs one. No dash used for an aside, no brackets, no quotation marks, no line break, no
   colour codes or other markup.

## Mannerisms to keep out

Each is a thing a writer or a reviewer can look for.

**Words.** The test of the layout rejects a description that uses any of these: you, your,
nestled, tapestry, testament, hum, hums, humming, bathed, whisper, whispers, beckons,
inviting, boasts, palpable, vibrant, bustling, labyrinth, sanctuary, haven, tranquil, serene,
timeless, ethereal, liminal, symphony, dance, dances, woven, weaves, delve, myriad, stark,
gleaming, pristine, meticulous, meticulously, sentinel, watchful, patiently, seems, seem,
appears, almost, somehow, perhaps, quietly, possibilities.

**Turns of phrase.**
- A room or a thing given a will or a feeling: it waits, welcomes, watches, invites,
  remembers, keeps its secrets.
- "Not this but that", "less a room than a ...", "more than just".
- Three adjectives or three phrases in a row for the rhythm of it.
- A dash or a colon that stages a reveal.
- A closing sentence that sums the room up or says what it means.
- Similes, and "as if" or "as though".
- Hedges: seems, appears, almost, somehow.
- An abstraction as the subject of a sentence: silence, stillness, purpose, attention,
  curiosity, a sense of anything.
- "Here" used to set a stage: "Here, ideas ...".
- Paired opposites for effect: old and new, order and chaos.
- Mood words standing where a fact should be: quiet, calm, soft, warm, gentle, used of a
  room that gives no reason for them.

**Verbs.** Prefer the plain ones: is, has, stands, hangs, opens, leads, runs, lines, fills.

## Samples

Claude's, in the voice; each room's own text is in the layout file.

- **A hall.** A tall hall with a glass front. Index, the greeter, stands in the middle beside
  a wall map of the institute. Three doors on the left lead to simulation rooms, where
  researchers play scenarios and anyone can watch. One door on the right and two in the far
  wall lead to the rest of the ground floor. The stairs by the wall are roped off.
- **A working room.** A long room kept dim so the display in the middle can be read: the open
  lens, drawn as a stack of floors, one for each layer, with bands between the floors where
  items travel together.
- **A corridor.** A short, wide corridor from the front of the building toward the
  departments. The shared research rooms open off it, one on the left and two on the right.

What the samples do: the first sentence gives the room's shape or light in a few words; the
rest says what is in it and what it is for. Doors, where they are said at all, come last, by
number and by side and never by name.

## Colour in the MUD

The layout's text is plain. The MUD colours a room when it shows it, by what each part is, so
the app and an agent read plain words (`mud/game/typeclasses/institute/rooms.py`, where the
colours are named in one place):

| Part | Colour |
|---|---|
| The room's name | bright cyan |
| The description | the terminal's own text colour |
| The exits' names; an exit's name inside a description too, which by rule 5 is only ever the stairs | yellow |
| The line on the room's commands | a quieter green, its commands in bright white |
| The labels of the lists (exits, people, things) | bright white |

Every line is folded at 78 characters as seen; colour codes take no room.

## The characters' cards

A card's fields and their rules are at the top of each roster file. A card is a view, not a
person: it says what the view asks, believes and doubts, and names the works it draws on. No
card says how a scientist looks or speaks; that comes with the scientists' minds.

## Changing a text

A text is a placeholder until it has had a pass; a draft is "changed (waiting for a
decision)"; a kept one is "changed (approved, with its date)". After a change:

1. The layout's test checks the rules a test can check (`backend/tests/test_institute.py`:
   one paragraph, the limits, plain marks, none of the listed words, none of the room's own
   exits named).
2. The MUD's server is restarted (`make -C mud restart`): it builds the institute from the
   file as it starts. Building alone, while the server runs, leaves the old text on screen.
3. `scripts/render_institute.py` walks the MUD as a guest and writes every room as printed,
   and the texts are read there, as printed, before anyone else reads them.
4. The page "Institute Descriptions" is built again (`docs/pages/build.py descriptions`): it
   shows each room's text with the look before and now.
