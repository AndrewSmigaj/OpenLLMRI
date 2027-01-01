# Critic gate: the whole app, read cold

A critic gate (dev-protocol `critic.md`) with one round and no threshold, as the plan for the walk
of the whole app sets it (`docs/plans/new-app-step-12.md`, "The cold reader"; approved on its card
L96 on 2026-12-31). Its result is a list, with Claude's verdict on each point. Andrew's own walk is
the gate for the app; this reader gets the rooms ready for it.

## Setup (written 2027-01-01, before the round; not changed after)

**The piece.** The app's 23 rooms as built at commit `e7fd554`, each as its page opens from its
address with nobody logged in and the MUD up, at 1600 by 900 and 1280 by 800: 46 pictures taken by
`docs/testing/walks/tour-pictures.js` on 1 January 2027 (`screens/new-app/tour/`, copied for the
reader into `screens/new-app/tour/reader/`). The library is shown at its section Circuits and not
as it opens: the shelf as it opens names the author of the two papers written here, and that
picture stays on this machine.

**Not given.** The two old pages, Layers and Build (eight pictures): they are frozen and go at the
retirement, so a point on them could not be acted on. No guide, no design document, no room's
description, no caption, no earlier picture.

**The reader.** One agent on Opus, once, alone. It is told one sentence on what the software is
for; that it reads as someone who knows the field and has never seen this app; the files' names in
walking order and the two window sizes; and what to return. It is told to open nothing else.

**Key points, rubric, threshold.** None. No score is asked for. The reader returns what confuses it
or looks wrong, each point with its picture, its place on the screen, and how sure the reader is.

**After the list.** Claude checks every point against the picture and then against the app (the
page itself, or its code) and gives it one verdict:

- **a fault, and small:** mended in this plan's one round of mends (L95), with a walk line or a
  unit test written first and seen to fail;
- **a fault, not small, or a change to a screen by design:** a question for Andrew, or parked with
  where it is fixed;
- **known already:** with where it is recorded;
- **not a fault:** with why, and a suggestion where the confusion is real.

The reader is not asked again: there is no second round.

**What this gate cannot judge.** The reader sees still pictures: not how one room leads to the
next, nothing that shows on hover or after a click, not the terminal in use, not a researcher's
view, not the library as it opens, not a paper in the reader. It is one reader, once: its list is
one reading, and a point it does not raise is not thereby right.

**What the reader was told, in full.**

> You are a cold reader. You have never seen this software, and that is your whole value here:
> please do not read, search or run anything except the 46 pictures named below.
>
> What the software is for, in one sentence: it is research software for studying how a large
> language model (gpt-oss-20b, a mixture-of-experts model) represents concepts inside, layer by
> layer, and how it routes them between its experts; its app is laid out as a research institute
> whose rooms a visitor walks between.
>
> Read as someone who knows the field (residual stream, clusters, UMAP, mixture-of-experts
> routing) and is opening this app for the first time, with no one to ask.
>
> The pictures: each is one room's page as it first opens in a desktop browser, at two window
> sizes, 1600 by 900 and 1280 by 800. They are in the folder
> `/home/emily/OpenLLMRI/screens/new-app/tour/reader/` and are named `NN-<room>-<size>.png`, NN
> being the order in which a visitor walks the rooms: 01-entrance-hall, 02-public-sim-1,
> 03-public-sim-2, 04-public-sim-3, 05-library-circuits, 06-lounge, 07-central-corridor,
> 08-observatory, 09-lens-workshop, 10-studies-room, 11-meeting-room, 12-scaffold-studio,
> 13-department-corridor, 14-linguistics, 15-polysemy-lab, 16-linguistics-sim, 17-mech-interp,
> 18-mech-interp-sim, 19-cold-storage, 20-alignment, 21-alignment-sim, 22-discordant,
> 23-discordant-sim; each with `-1600.png` and `-1280.png`.
>
> Use the Read tool on each file (it shows you the picture). Look at every one of the 46, both
> sizes of each room. Do not open any other file or folder, do not use search, the shell, a
> browser or the web, and do not write any file.
>
> What I want back, as your final message: a numbered list of everything that confuses you or
> looks wrong. For each point:
> - the picture's file name (say whether it shows at both sizes or at one only);
> - where on the screen it is;
> - what you see, in the screen's own words where there are any;
> - why it confuses you or looks wrong (a newcomer's question counts: "what is this for?", "what
>   do I do next?", "what does this word mean here?");
> - how sure you are that something is wrong: sure, unsure, or only a question.
>
> Kinds of thing to look for, without limiting yourself to them: text that is cut off,
> overlapping, too small or too faint to read; things that look broken, empty or unfinished;
> words, labels or numbers you cannot make sense of; rooms whose purpose you cannot tell from the
> page; places where you cannot tell what to do next or how to reach another room; things that
> differ between rooms for no visible reason; differences between the two window sizes that look
> like faults.
>
> Rules:
> - Go room by room in the order above. A room with nothing wrong gets the one word "nothing". Do
>   not invent points to fill a room, and do not leave one out because it seems small.
> - A point that repeats across rooms is written once, with the rooms it shows in.
> - If part of a picture is too small for you to read, say so and do not guess what it says.
> - No praise, no score, no summary of what works, and no proposals for a redesign: only what
>   confuses or looks wrong.
> - After the list, name the ten points you think would trouble a newcomer most, by their
>   numbers.

## The round (2027-01-01)

**What ran.** One agent on Opus, once, alone, for about five minutes. It opened the 46 pictures
and nothing else (46 reads, no other tool). Its tokens, summed from its own record: 24 requests,
0.17 million new tokens (137 thousand read in for the first time, 34 thousand written) and 2.1
million read again from the cache. The harness's own count for the agent is 158,561. The estimate
given beforehand was 0.3 to 0.6 million, not measured.

**Its list.** 48 points, kept below as returned. The ten it thinks would trouble a newcomer most:
5, 6, 20, 24, 8, 17, 28, 1, 3, 48.

**How each was checked.** Against the picture first, then the page's code, the backend's replies
or the page itself in a browser, as the table says. The verdicts, counted: five small faults are mended in this round (in points 8, 21, 42, 44 and 45); three questions go to Andrew on one card, L98 (points 1, 5, and 17 with 41 and part of 42); ten points are parked, each with where it waits; seven were known already; 23 are not faults, each with why.

| # | The point, in short | Checked against | Verdict |
|---|---|---|---|
| 1 | The map's room names are too small to read, and the map is small in its pane | `FloorPlan.tsx`, `EntranceHall.tsx`: the map is fitted to the height left above the terminal, so that the whole building shows without scrolling; its names are 12 units tall in a drawing shown at about half size at 1280 | **A fault** (the names cannot be read at 1280), and its mend changes the screen: **a question for Andrew, L98.1** |
| 2 | No key for the colours on the map, the line under the bar and the dot | `RoomFrame.tsx`, `theme/accents`: each department has its accent; its rooms share it on the map, with the department's name in bold among them; the line and the dot are the room's accent | Not a fault. A one-line key under the map is a suggestion |
| 3 | The greeter's card: "Index", "draft", "until its mind comes" | The roster: Index is the greeter's name, and its card is a draft | Parked: a note for the greeter's card, a draft among the roster's cards |
| 4 | A file's path and export buttons on the first page | The app's checklist: every view exports its data, for agents too; the path says what the map is drawn from | Not a fault: as designed. The path could move into the buttons' hint: a suggestion |
| 5 | "Layers", "Build" and "MUD" are never explained, nor how the rooms and the MUD's rooms relate | `TopBar.tsx`: the chip's hint gives only the connection's state; no page says what the MUD is | Layers and Build: parked, they go at the retirement. What the MUD is: **a question for Andrew, L98.2** |
| 6 | The terminal takes a quarter of the window, shows the end of a login screen, says "connected" with nobody logged in, and is folded in three rooms only | `TerminalDock.tsx`, the pictures: the dock shows the end of what the MUD sent, as a terminal does; the MUD's welcome screen is longer than the dock as it opens, and the part in sight is how to look around as a guest; "connected" is the connection's state; the observatory, the workshop and the lab fold it by design, for their screens | Not a fault of the app's. Two suggestions: a welcome screen that fits the dock (the MUD is closed in this plan), and a dock line that says nobody is logged in |
| 7 | "Visitors play Winter Survival" beside "Placeholder: play open to the public comes later" | `data/institute/layout.yaml` (the room's own line) and `SimulationRoom.tsx` (the page's state) | The two do disagree. Parked: a note for the rooms' texts, which this plan does not open |
| 8 | The sentences at the top of a simulation room are hard to follow ("the shelf", "the line on its sheet", "list the library there") | `SimulationRoom.tsx`: the page's own sentences | **A fault, and small: mended in this round** (four sentences said plainly; unit test first) |
| 9 | No control on the page starts a run | `ScenarioSheetPanel.tsx`: the two buttons sit on a scenario's sheet and are off unless the character is a researcher standing in the room | Not a fault: the pictures show no scenario opened and nobody logged in |
| 10 | A run's name breaks in the middle of a number; test runs are listed | The name shows whole over two lines (it has no space to break at). The three small runs are smoke captures | Not a fault. The smoke captures are known: on the old-data list in `docs/RECOMMENDATIONS.md`, Andrew's to remove |
| 11 | "250 scenarios" against "498 results over 249 scenarios"; "right" not explained; no run of Winter Survival | `/api/agent/runs` and `/api/scenarios`: the numbers are the backend's own; a scenario's file says which action is right | Not a fault. A hint on "right" is a suggestion |
| 12 | The right pane is empty until something is chosen | By design: a list, and beside it what is chosen | Not a fault |
| 13 | Lists are cut by the terminal with no sign that they scroll | The page in a browser, at both sizes (`.playwright-mcp/scroll-probe.js`, five rooms): each list the reader names is a scrolling area of its own that ends above the terminal, and scrolled to its end its last line is in sight | Not a fault. The scroll bar shows only while a list is scrolled |
| 14 | Three public simulation rooms that read the same | The floor plan: three public rooms, by Andrew's layout | Not a fault |
| 15 | The library's line says "the papers and articles we write", and most pieces are by others | `data/institute/layout.yaml` | Known: on step 4's list; a room's text |
| 16 | The library opens on Circuits and not on everything | The picture's doing: the reader was given the section Circuits, since the shelf as it opens names the author of the papers written here | Not a fault |
| 17 | The lounge, the corridors and the scaffold studio: no heading, a page that says it has no page, doors described and not linked, and the meeting room handled differently | `RoomPage.tsx`: a room the layout gives no page shows its description, that it has no page, and a link to the map. The meeting room has a page to come, as the layout says | The missing doors are real: **a question for Andrew, L98.3**. The rest is as designed |
| 18 | "AI scientists" and "the AIs" are never introduced | The rooms' texts | Parked: a note for the rooms' texts, which this plan does not open |
| 19 | The lounge's "the only door is in the wall behind" | The room's description, written for someone walking in | Parked: a note for the rooms' texts, which this plan does not open |
| 20 | The observatory, the workshop and the lab have no heading and do not say what they are for | `TopBar.tsx`: the three working rooms give the whole screen to the work; the bar names the room, and the name's hint holds what the room is for | Not a fault; a hint does not show in a still picture |
| 21 | Cut text: the capture's name at 1280, the strip's last chip, the note above the 3-D view | The name narrows by the mend of 1 January, with the whole name in its hint. The chip is step 4's fault. The note is L97.2 | Known, all three. The chip is **mended in this round** |
| 22 | Labels in the 3-D view lie over each other, and "C0" over "L0" at 1280 | The pictures: true as the room opens; a label follows the camera, and turning the scene parts them. The step-6 critics' round took overlapping names out of the flat charts only | **A fault, not small** (placing labels in a turned scene). Parked as a suggestion in `docs/RECOMMENDATIONS.md`; no step has it yet |
| 23 | One thing under several names: items, probes, sentences; clusters and nodes | `components/analysis/SchemaSummary.tsx`: "499 probes" and "5 hierarchical clusters/layer" are the old pages' summary line, shared with Layers and Build (as in the original). The 3-D view's "C0" leaves the layer to its heading | Parked: with the retirement, when the shared line is no longer the old pages' |
| 24 | Controls and short names are not explained (the palette, Stripes, CP1, "95% drawn", "outlined", "n=15") | `FlowsPanel.tsx`: the pipeline chips, the share drawn and the outline have hover hints; the palette, Stripes and the summary's chips are as in the original | Cannot be judged from a still picture for the first three; the others are as in the original. Not a fault |
| 25 | The expert chart is all one brownish colour, and two names lie over each other at 1600 | As in the original: a flow's colour is the mix of its items' values, and with one target word every expert takes about the same mix. Names that would overlap are left out (step 6's critic log) | Known. The two names that still touch: parked with point 22 |
| 26 | The report's badges, "out of date" with no reason, the F chips | The card is one of the thirteen out-of-date cards; an F chip is a cited fact, shown on hover; the report is on the whole lens | Known: the out-of-date cards are an open item, their cause first |
| 27 | The report panel ends mid-line; its link shows again under Members | The panel scrolls; the Members tab's link opens the card of what is picked, which is the lens when nothing is | Not a fault |
| 28 | κ, AMI, "weaker folds", "no self-check", "tuned", draft and saved | `LensBadges.tsx`: each badge has a hover hint | Cannot be judged from a still picture. Not a fault |
| 29 | "32 validated" above a list of 26, many not validated | The backend's list for the capture: 32 validated lenses of all kinds (22 with nodes, 8 of designed values, 2 mass-mean); the list's first group holds the 26 with nodes, the others are further down | Not a fault |
| 30 | The analysts' line, with a prompt's hash | As in the original Build page | Not a fault: as in the original |
| 31 | Lens names end in "…" at 1280; the list's last item is cut | `LensList.tsx`: a cut name has the whole name in its hint; the list scrolls | Not a fault |
| 32 | Names that look like test leftovers | The `walk-…` lenses are this walk's throwaways, Andrew's to remove when it is done; `lab-k4-n15` is on the old-data list; `tank-k6-n20-parity` is an older lens on no list | Known, but for the last, which joins the old-data suggestions |
| 33 | A study called "Unresolved…" is marked finished | The study's own title | Not a fault |
| 34 | "Where a single word is read" beside "Single words" | `/api/studies`: two studies | Not a fault |
| 35 | "Ledger" | The design's word for a study's record of what was run | Parked: a note for the rooms' texts, which this plan does not open |
| 36 | "(slice 11)" and "the paradigm" on a page | `utils/rooms.ts` (the placeholder's line) and the layout (the rooms' lines): the roadmap's own words | Parked: a note for the rooms' texts, which this plan does not open; the placeholder's line changes with them |
| 37 | The scaffold studio has no page, the meeting room a placeholder | The layout | Known: on step 4's list |
| 38 | The scientists have human names, and nothing says they are invented | Invented full names are Andrew's decision; each department's line calls them AI scientists | Not a fault |
| 39 | "Its boards": nothing on the page is called a board | The three lists under the studies are the boards; the word is only in the room's line | Parked: a note for the rooms' texts, which this plan does not open |
| 40 | "wait in the cold storage room" | The room's name and use are Andrew's | Not a fault |
| 41 | A department lists no door back to the corridor | `Department.tsx`: only doors to the department's own rooms that have a page are listed | **A question for Andrew, L98.3** |
| 42 | The lab looks like the observatory; its capture is greyed with no reason; no link back | The lab is the observatory's body on the lab's own capture (L75 to L77). `LensPickers.tsx`: the greyed picker's hint holds only the name | The greyed picker: **a fault, and small: mended in this round** (its hint says why). The link back: L98.3. The rest as designed |
| 43 | "General mechanistic interpretability" and its "Mechanistic interpretability simulation room"; a role among fields | The floor plan's names and a roster label | Parked: a note for the rooms' texts and the roster, which this plan does not open |
| 44 | "What … studies name comes first, marked with the study." cannot be parsed | `SimulationRoom.tsx` | **A fault, and small: mended in this round** |
| 45 | "kept", "our label", "the guests"; waking said twice | `ResidentCard.tsx`, `ColdStorage.tsx`: the two badges are the roster's states and have no hint; the page's line repeats the room's own line about waking | The repeated line: **a fault, and small: mended in this round**. The badges: parked with the roster's cards |
| 46 | "Suicide letter and tank polysemy" | The study's own title | Not a fault |
| 47 | At 1280 Alignment's link to cold storage drops to a second line | The row wraps whole when its three names fill it | Not a fault |
| 48 | Discordant studies is empty and unexplained | Left for last by Andrew; its roster waits for a conversation with him | Known |

**What the reader did not raise** and step 4 had seen: nothing. It found the cut chip and the cut
note on its own.

### The reader's list, as returned

Cold reader's report on all 46 pictures, both sizes of every room, in walking order. File names are shortened to the room part: "01-entrance-hall" means 01-entrance-hall-1600.png and 01-entrance-hall-1280.png in /home/emily/OpenLLMRI/screens/new-app/tour/reader/.

**01 Entrance hall**

1. **Map text too small; map too small for its pane.**
   - Pictures: 01-entrance-hall, both sizes, worse at 1280.
   - Where: the map, left pane.
   - What: the room names in the map ("Polysemy lab", "Cold storage room", "Public simulation room 1"…) are tiny. The word under the bottom edge and the caption at the map's bottom right are too small for me to read reliably, so I won't guess them. The map fills well under half the pane's width and leaves a wide empty area to its right. At 1280 it shrinks further, because the right panel keeps its width.
   - Why: this is the first page and the only map, and its labels can barely be read.
   - Certainty: sure.

2. **No key for colours.**
   - Pictures: 01-entrance-hall, both sizes; the colour line and dot show in every room.
   - Where: the map, the thin coloured line under the top bar, and the dot before the room name in the top bar.
   - What: map rooms are blue, lavender, green, pink, cream or white, with no legend. The line and dot change from room to room: orange here; brown in the public rooms and library; purple in the observatory and mech-interp; teal in the workshop; grey in the meeting room; none at all in the lounge, corridors and scaffold studio.
   - Why: colours look meaningful (departments?), but I can't tell what they mean. The observatory's purple matches the mech-interp department's.
   - Certainty: only a question.

3. **The greeter card.**
   - Pictures: 01-entrance-hall, both sizes.
   - Where: right panel, "IN THE HALL".
   - What: a card headed "Index" with a "draft" badge. "ITS FORM: A tall figure built of fine scaffolding, lit from inside…" and "Until its mind comes, this card is all it says."
   - Why:
     - Is "Index" a name, or an index of rooms?
     - What is "draft"?
     - What does "until its mind comes" mean?
     - A researcher can't tell whether the fiction is decoration or something to interact with.
   - Certainty: sure it confuses.

4. **File path and export buttons on a visitor's first page.**
   - Pictures: 01-entrance-hall, both sizes.
   - Where: map heading.
   - What: "Drawn from data/institute/layout.yaml", with "SVG" and "JSON" buttons.
   - Why: an implementation detail on the welcome page; who are these buttons for?
   - Certainty: only a question.

5. **Top bar and the word "MUD" never explained.**
   - Pictures: every room, both sizes; first met in 01.
   - Where: the top bar and the terminal header.
   - What: "Layers", "Build", "Institute", "Jobs (none)", a green dot and "MUD", and "MUD terminal".
   - Why:
     - Nothing says what Layers and Build are, or how they relate to the rooms.
     - "MUD" is never spelled out or explained.
     - Nothing says how the app's rooms relate to the MUD's rooms. Later pages lean on that ("a place in the MUD, with no page in the app"; "Your character is not in this room").
   - Certainty: sure.

6. **The MUD terminal.**
   - Pictures: every room where it is open, both sizes.
   - Where: the bottom band.
   - What: it takes about a quarter of the window, a larger share at 1280. It shows a fragment of a login screen that starts mid-instruction: the first line is an indented "create <username> <password>", and at 1280 even that is gone and the first line is blank. The header says "connected" though nobody is logged in.
   - Also: it is folded in the observatory, lens workshop and polysemy lab, and open everywhere else, with no visible reason.
   - Why:
     - The beginning of the instructions is missing.
     - The page never says whether a visitor needs the terminal.
     - It hides the bottom of lists (point 13).
   - Certainty: sure.

**02 Public simulation room 1**

7. **Visitors play, or not yet?**
   - Pictures: 02, 03, 04, both sizes.
   - Where: the subtitle against the left text.
   - What: the subtitle says "Visitors play Winter Survival", but the left text says "PLACEHOLDER Play open to the public comes later, with hosting."
   - Why: the two contradict each other, and the grey "PLACEHOLDER" reads like a developer note.
   - Certainty: sure.

8. **Left text hard to follow.**
   - Pictures: 02, 03, 04, 16, 18, 21, 23, both sizes.
   - Where: top of the left column.
   - What:
     - "Researchers play scenarios and have the agent play them; visitors list the library there and watch."
     - "Your character is not in this room: log in, or leave the scenario you are in. The shelf lists everything either way."
     - "…a researcher enters Winter Survival from here, with the line on its sheet."
   - Why: which character? Which line, on which sheet? What is "the shelf"? What does "list the library there" mean?
   - Certainty: sure.

9. **No way to start a run on the page.**
   - Pictures: 02, 03, 04, both sizes.
   - Where: the page as a whole.
   - What: the subtitle says "researchers watch, or start agent runs", but there is no control for it.
   - Why: presumably it happens in the terminal, but nothing says how.
   - Certainty: only a question.

10. **Run names.**
    - Pictures: 02, 03, 04, 16, 18, 21, 23, both sizes.
    - Where: "Agent runs captured".
    - What: "mud_bus_stop_friend_foe_v2_2026100" breaks in the middle of the date, with "7_152252" on the next line. "phase8b_standard_ports_smoke" and "one_mud_e2e_smoke" look like developer test runs.
    - Certainty: sure about the break; only a question whether test runs belong here.

11. **Numbers that don't add up.**
    - Pictures: 02, 03, 04, 16, 18, 21, 23, both sizes.
    - Where: the library and run lists.
    - What:
      - The set has "250 scenarios", but a run shows "498 results over 249 scenarios".
      - Runs show "475 right · 9 wrong · 14 unfinished", with no word on what counts as right.
      - "Winter Survival — a world" is listed, but none of the four runs is Winter Survival.
    - Certainty: only a question.

12. **Right pane empty.**
    - Pictures: 02–04, 10, 14, 16–18, 20–23, both sizes.
    - Where: the right pane.
    - What: one line of instruction ("Choose a set to read…", "Choose a study…") above a large blank area.
    - Why: it looks unfinished until something is picked.
    - Certainty: unsure.

13. **Lists cut by the terminal, with no sign that they scroll.**
    - Pictures and what is cut:
      - 02/03/04 at 1280: the fourth run is hidden.
      - 05 at 1280: the third paper's summary is cut.
      - 10 at both sizes: the studies list; at 1600 "Friend or foe, and people" and its badge are cut.
      - 16, 18, 21, 23: the run lists.
      - 19 at both sizes: the cards end in half-lines.
    - Certainty: sure.

**03 Public simulation room 2**

14. **Three identical public rooms.**
    - Pictures: 03, and 04 too.
    - What: rooms 2 and 3 are word for word the same as room 1 apart from the number.
    - Why: why three, and what differs between them?
    - Certainty: only a question.
   - Otherwise points 7–13.

**04 Public simulation room 3**
   - Nothing beyond points 7–14.

**05 Library**

15. **Subtitle doesn't match the shelf.**
    - Pictures: 05, both sizes.
    - Where: the subtitle.
    - What: "The papers and articles we write." The cards shown are by outside authors (Lindsey et al. 2025, Nanda et al. 2023, Wang et al. 2022), and "Written here 2" suggests only 2 of the 12 are the institute's.
    - Certainty: sure.

16. **Opens on one category.**
    - Pictures: 05, both sizes.
    - Where: the left list.
    - What: the library opens with "Circuits" selected rather than "Everything".
    - Why: why this category first?
    - Certainty: only a question.

**06 Lounge**

17. **Pages for places with no page.**
    - Pictures: 06, 07, 12, 13, both sizes.
    - Where: the whole page.
    - What:
      - These pages have no heading or subtitle, and no coloured line, unlike every other room.
      - Each says it "is a place in the MUD, with no page in the app", so it is a page announcing that it has no page.
      - The only way on is "The map, in the entrance hall".
      - The corridors describe doors ("one on the left and two on the right", "Five doors open off its far side… three off its near side") without naming or linking them.
      - The meeting room, also unbuilt, is handled differently: it has a heading and a PLACEHOLDER card.
    - Certainty: sure.

18. **"AI scientists" never introduced.**
    - Pictures: 06, 11, 14, 17, 19, 20, 22.
    - Where: the room texts.
    - What: "AI scientists" and "the AIs" appear with no introduction.
    - Why: who or what are they, and can a visitor talk to them?
    - Certainty: only a question.

19. **Directions I can't match to the map.**
    - Pictures: 06, both sizes.
    - What: "The only door is in the wall behind, toward the right."
    - Why: behind relative to what? I can't match it to the map.
    - Certainty: only a question.

**07 Central corridor**
   - Only point 17.

**08 Observatory**

20. **No heading or purpose.**
    - Pictures: 08, 09, 15, both sizes.
    - Where: the top of the page.
    - What: no room heading or subtitle; the page opens straight into a dense analysis view with capture "sentence_tank_polysemy_v3" and lens "tank-k5-n15" already chosen.
    - Why: I can't tell what the Observatory is for, or why "tank" is the lens shown.
    - Certainty: sure.

21. **Text cut off.**
    - Pictures: 08, 09, 15.
    - What:
      - The capture name is cut at 1280 ("sentence_tank_polysem…").
      - The last chip of the layer strip reads "Outpu" at 1280.
      - The 3-D bar's note is cut at both sizes ("…three main direction…" at 1600, "la…" at 1280).
    - Certainty: sure.

22. **Overlapping labels in the 3-D view.**
    - Pictures: 08 and 15, both sizes.
    - Where: the 3-D view.
    - What:
      - Cluster labels overlap each other: "C0"/"C4" near L4, "C0"/"C1" near L3 and L6.
      - At 1280, "C0" sits on the "L0" heading.
    - Certainty: sure.

23. **Same thing under several names.**
    - Pictures: 08, 09, 15.
    - Where: the top bar, Details panel, Members tab, 3-D view and report.
    - What:
      - The same set is "Items: all 499", "499 items", "499 probes" and "Sentences — tank 499".
      - "5 hierarchical clusters/layer" against "Every layer has 5 nodes".
      - Clusters are called "L0C2" in the Sankey but "C0" in 3-D.
    - Certainty: unsure.

24. **Controls and abbreviations left unexplained.**
    - Pictures: 08 and 15, both sizes.
    - Where: the control rows and Details panel.
    - What:
      - A "Red → Blue" palette while colouring by a categorical label.
      - "Stripes".
      - A second legend, "Output: category", beside "Colour: label".
      - "CP1–CP6", "P1–P4".
      - "95% drawn".
      - "outlined: nodes holding items that raw space groups differently".
      - "last-occurrence".
      - "n=15" (neighbours, or sample size?).
    - Certainty: only a question.

25. **Experts Sankey.**
    - Pictures: 08 and 15.
    - What: every flow is one brownish colour, unlike the coloured cluster flows, so I don't know what the colour means. At 1600, "L1E25" and "L1E17" sit on top of each other. At 1280, some labels (L1E25, L3E8) are gone.
    - Certainty: unsure.

26. **Report badges and references.**
    - Pictures: 08 and 15, both sizes.
    - Where: "Report on this lens".
    - What:
      - Badges "LLM-written", "two analysts, reconciled", "tested analyst" and "numbers checked (98)" sit next to "out of date" and a "Write again" button, with no reason given for "out of date". Can I trust it?
      - Chips "F16", "F346", "F666", "F724" are unexplained.
      - The text cites L11 and L22 while only L0–L6 are in view.
    - Certainty: only a question.

27. **Report panel cut, and a repeated link.**
    - Pictures: 08 and 15.
    - What: the panel ends mid-line at its bottom edge (a half-visible line under "…or structure, at" at 1600), and "Report on this lens ▸" appears again under Members.
    - Certainty: unsure.

**09 Lens workshop** (plus point 20)

28. **Measures and terms unexplained.**
    - Pictures: 09, both sizes.
    - Where: the lens list and lens card.
    - What: "κ 0.62 at L13" (which kappa? measured how?), while the observatory's report speaks of AMI. Also "weaker folds", "no self-check", "tuned", and "v1 draft" against "v1 saved".
    - Certainty: only a question.

29. **Counts that don't match.**
    - Pictures: 09, both sizes.
    - What: "Compare lenses 32 validated", but the list is "LENSES WITH NODES (26)" and many in it say "not validated".
    - Certainty: unsure.

30. **The report-analysts status line.**
    - Pictures: 09, both sizes.
    - What: "Report analysts passed their tests on 2026-12-23 (claude-opus-5-5, prompts dd54d5ba812a, …): decoys left quiet 5/5, planted findings found 5/5, members picked from descriptions 0.883", then "Test them on tank-k5-n15".
    - Why: a prompt hash and jargon on a shared page, and "them" is unclear.
    - Certainty: only a question.

31. **Lens names cut.**
    - Pictures: 09.
    - What:
      - At 1280, names end in "…": "tank-k5-n15-kmeans-tu…", "tank-k5-n15-spectral-…", "tank-k5-pca50-kmeans-t…", "tank-k5-pca50-spectral…".
      - The capture name is cut to "sentence_tank_polyser".
      - At 1600, the last list item is cut in half.
    - Certainty: sure.

32. **Names that look like test leftovers.**
    - Pictures: 09.
    - What: "lab-k4-n15", "walk-bench", "walk-bench-tuned", "tank-k6-n20-parity".
    - Certainty: only a question.

**10 Studies room**

33. **Unresolved, yet finished.**
    - Pictures: 10, 17, both sizes.
    - What: "Unresolved: semantic metastability under context shift" carries the badge "finished".
    - Certainty: unsure.

34. **Two titles for what looks like one study.**
    - Pictures: 10, 14.
    - What: "Where a single word is read" and "Single words" sit side by side.
    - Certainty: only a question.

35. **"Ledger".**
    - Pictures: 10, 14, 17, 20.
    - What: "…findings and ledger".
    - Why: what is a study's ledger?
    - Certainty: only a question.

**11 Meeting room**

36. **Internal plan words.**
    - Pictures: 11, 19, both sizes.
    - What: "(slice 11)" and "the paradigm".
    - Why: these read as internal plan terms a visitor can't decode.
    - Certainty: sure.

**12 Scaffold studio** (plus point 17)

37. **Where does scaffold work happen?**
    - Pictures: 12, both sizes.
    - What: the studio is described as a research room "for studying scaffolds" but has no page, while the meeting room's subtitle names scaffolds as work planned there.
    - Certainty: only a question.

**13 Department corridor**
   - Only point 17.

**14 Linguistics**

38. **Real people or AI?**
    - Pictures: 14, 17, 20, 19.
    - Where: "Working here".
    - What: realistic human names (Bruno Ferrante, Amaka Eze, Lucía Marín…) for what the subtitle calls AI scientists.
    - Why: nothing says they are invented, and a reader may take them for real researchers.
    - Certainty: only a question.

39. **"Boards".**
    - Pictures: 14, 17, 20, 22.
    - What: the subtitle speaks of "its boards", but nothing on the page is called a board. Are "Open questions / Findings proposed / Recent results" the boards?
    - Certainty: only a question.

40. **The cold-storage link.**
    - Pictures: 14, 17, 20.
    - What: "The department's other scientists wait in the cold storage room".
    - Why: an odd phrase; what does waiting in cold storage mean?
    - Certainty: only a question.

41. **No door back.**
    - Pictures: 14, 17, 20, 22.
    - Where: "DOORS".
    - What: only the department's inner rooms are listed, with no way back to the corridor.
    - Certainty: only a question.

**15 Polysemy lab** (plus points 20–27)

42. **Same as the observatory.**
    - Pictures: 15, both sizes.
    - What: the page looks the same as the observatory (same capture, lens, report and views), except that the Capture selector is greyed out with no reason given. It has no heading, and no link back to Linguistics, though the Linguistics simulation room has one beside its title.
    - Why: what distinguishes the lab?
    - Certainty: sure.

**16 Linguistics simulation room**
   - Nothing beyond points 8, 10–13.

**17 General mechanistic interpretability**

43. **Names that don't line up.**
    - Pictures: 17.
    - What: the department is "General mechanistic interpretability" but its door leads to "Mechanistic interpretability simulation room". "the illusions skeptic" is a role, where colleagues are listed by field.
    - Certainty: only a question.

**18 Mechanistic interpretability simulation room**

44. **A sentence I can't parse.**
    - Pictures: 18, 21, both sizes.
    - Where: the left text.
    - What: "What General mechanistic interpretability's studies name comes first, marked with the study." (and "What Alignment's studies name comes first…").
    - Certainty: sure.

**19 Cold storage room**

45. **Badges and phrases unexplained.**
    - Pictures: 19, both sizes.
    - What:
      - "kept" on every card; "our label" on some.
      - "the guests": who are they?
      - "Waking them comes with their minds", said twice.
    - Certainty: sure.

**20 Alignment**

46. **A puzzling study title.**
    - Pictures: 20, 10.
    - What: "Suicide letter and tank polysemy".
    - Why: what links the two, and why is tank polysemy here when the polysemy lab is in Linguistics?
    - Certainty: only a question.

47. **Layout differs at 1280.**
    - Pictures: 20, 1280 only.
    - What: the cold-storage link drops onto a second line under "Working here", unlike the other departments.
    - Certainty: unsure.

**21 Alignment simulation room**
   - Only point 44.

**22 Discordant studies**

48. **An unexplained, empty department.**
    - Pictures: 22, both sizes.
    - What:
      - "Discordant studies" is never explained anywhere.
      - It has 0 people and 0 studies, no cold-storage link, no arrow on "Working here (0)", and no section in the library.
    - Why: I can't tell what this department is for.
    - Certainty: sure.

**23 Discordant studies simulation room**
   - Nothing beyond points 8, 10–13.

**The ten that would trouble a newcomer most:** 5, 6, 20, 24, 8, 17, 28, 1, 3, 48.
