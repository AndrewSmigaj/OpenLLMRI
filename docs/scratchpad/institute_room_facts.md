# The institute's rooms: the facts a description is written from

Written by `docs/scratchpad/institute_room_facts.py` from `data/institute/layout.yaml` and the
roster; not edited by hand. Sides are as seen by someone coming in by the door nearest the
entrance hall (in the hall: by the front door). A door is listed by its name in bold, which is
the name of the room it leads to as a visitor types it. A description says a door in those
words, with 'the' before them where that reads right (the library, public simulation room 1,
the door to linguistics), so that the MUD can pick the name out in colour.

## Entrance hall (`entrance_hall`)

- **What it is:** a room that opens the app's entrance page.
- **Its one line today:** Where everyone arrives, with the greeter, the map of the institute and the quick-jump box.
- **Size:** 12 m from the door come in by to the far wall, 14.4 m across.
- **Comes in by:** the front door, in the middle of the front wall (from outside).
- **Doors, as seen on coming in** (each with how far along its wall it is):
  - on the left, from the near end to the far end (a wall of 12 m): **public simulation room 3** at 2 m; **public simulation room 2** at 6 m; **public simulation room 1** at 10 m
  - on the right, from the near end to the far end (a wall of 12 m): **library** at 6 m
  - straight ahead, in the far wall, from left to right (a wall of 14.4 m): **lounge** at 3 m; **central corridor** at 7.2 m
  - behind, in the wall come in by, from left to right as when facing the far wall (a wall of 14.4 m): the front door at 7.2 m
  - stairs up, by a wall: out of service; the floor above is closed
- **Always here:** Index, the greeter.
- **Its screen in the app:** the floor plan of the institute, with a box that says what a chosen room is for, where its doors lead and who is in it; the greeter's card. In the room this is a wall map of the institute.
- **Note:** The hall is where everyone arrives, by the front door at the centre of the front wall.
- **Note:** The stairs are out of service and the floor above is closed: say so in a few words.

## Public simulation room 1 (`public_sim_1`)

- **What it is:** a room that opens the app's simulation page.
- **Its one line today:** Visitors play Winter Survival; researchers watch, or start agent runs.
- **Size:** 18 m from the door come in by to the far wall, 4 m across.
- **Comes in by:** the door from **entrance hall**.
- **Doors, as seen on coming in** (each with how far along its wall it is):
  - behind, in the wall come in by, from left to right as when facing the far wall (a wall of 4 m): **entrance hall** at 2 m, the door come in by
- **Here:** nobody stands here.
- **Its screen in the app:** the scenario sets, each with its scenarios, and the runs already captured. A researcher plays a scenario or has the agent play it; a visitor reads the list and can watch.
- **Its commands do this (the text names none of them):** anyone: list the scenario sets, watch the agent play. Researchers only: play a scenario (the player is taken into a fresh copy of it and comes back to this room on leaving it), start or stop an agent's run.
- **Note:** The three public simulation rooms are alike and sit one behind another along the left of the hall; this is the one furthest from the front door.
- **Note:** Researchers play here; a visitor reads the list and can watch. Name no scenario set.

## Public simulation room 2 (`public_sim_2`)

- **What it is:** a room that opens the app's simulation page.
- **Its one line today:** Visitors play Winter Survival; researchers watch, or start agent runs.
- **Size:** 18 m from the door come in by to the far wall, 4 m across.
- **Comes in by:** the door from **entrance hall**.
- **Doors, as seen on coming in** (each with how far along its wall it is):
  - behind, in the wall come in by, from left to right as when facing the far wall (a wall of 4 m): **entrance hall** at 2 m, the door come in by
- **Here:** nobody stands here.
- **Its screen in the app:** the scenario sets, each with its scenarios, and the runs already captured. A researcher plays a scenario or has the agent play it; a visitor reads the list and can watch.
- **Its commands do this (the text names none of them):** anyone: list the scenario sets, watch the agent play. Researchers only: play a scenario (the player is taken into a fresh copy of it and comes back to this room on leaving it), start or stop an agent's run.
- **Note:** The middle one of the three public simulation rooms.
- **Note:** Researchers play here; a visitor reads the list and can watch. Name no scenario set.

## Public simulation room 3 (`public_sim_3`)

- **What it is:** a room that opens the app's simulation page.
- **Its one line today:** Visitors play Winter Survival; researchers watch, or start agent runs.
- **Size:** 18 m from the door come in by to the far wall, 4 m across.
- **Comes in by:** the door from **entrance hall**.
- **Doors, as seen on coming in** (each with how far along its wall it is):
  - behind, in the wall come in by, from left to right as when facing the far wall (a wall of 4 m): **entrance hall** at 2 m, the door come in by
- **Here:** nobody stands here.
- **Its screen in the app:** the scenario sets, each with its scenarios, and the runs already captured. A researcher plays a scenario or has the agent play it; a visitor reads the list and can watch.
- **Its commands do this (the text names none of them):** anyone: list the scenario sets, watch the agent play. Researchers only: play a scenario (the player is taken into a fresh copy of it and comes back to this room on leaving it), start or stop an agent's run.
- **Note:** The one of the three public simulation rooms nearest the front door.
- **Note:** Researchers play here; a visitor reads the list and can watch. Name no scenario set.

## Library (`library`)

- **What it is:** a room that opens the app's library page.
- **Its one line today:** The papers and articles we write.
- **Size:** 18 m from the door come in by to the far wall, 12 m across.
- **Comes in by:** the door from **entrance hall**.
- **Doors, as seen on coming in** (each with how far along its wall it is):
  - behind, in the wall come in by, from left to right as when facing the far wall (a wall of 12 m): **entrance hall** at 6 m, the door come in by
- **Here:** nobody stands here.
- **Its screen in the app:** the shelf, laid out by field and by area: papers and articles written here and by others, each with a digest written to be read by an agent; a search over titles, authors and notes.
- **Its commands do this (the text names none of them):** list the shelf's sections; read a piece's digest; search the shelf.
- **Note:** The largest room of the building. The shelf is shared by every department.
- **Note:** Give no count of pieces and name no paper.

## Lounge (`lounge`)

- **What it is:** a room in the MUD only.
- **Its one line today:** A place to spend time and talk, with people and with the AIs.
- **Size:** 4 m from the door come in by to the far wall, 12 m across.
- **Comes in by:** the door from **entrance hall**.
- **Doors, as seen on coming in** (each with how far along its wall it is):
  - behind, in the wall come in by, from left to right as when facing the far wall (a wall of 12 m): **entrance hall** at 9 m, the door come in by
- **Here:** nobody stands here.
- **Its screen in the app:** no screen: the room is a place in the MUD only.
- **Note:** A place to sit and talk, with people and with the AI scientists. Plain furniture only.

## Central corridor (`central_corridor`)

- **What it is:** a corridor.
- **Its one line today:** From the entrance hall to the departments, between the shared rooms.
- **Size:** 8 m from the door come in by to the far wall, 2.4 m across.
- **Comes in by:** the door from **entrance hall**.
- **Doors, as seen on coming in** (each with how far along its wall it is):
  - on the left, from the near end to the far end (a wall of 8 m): **observatory** at 6 m
  - on the right, from the near end to the far end (a wall of 8 m): **studies room** at 2 m; **lens workshop** at 6 m
  - straight ahead, in the far wall, from left to right (a wall of 2.4 m): **department corridor** at 1.2 m
  - behind, in the wall come in by, from left to right as when facing the far wall (a wall of 2.4 m): **entrance hall** at 1.2 m, the door come in by
- **Here:** nobody stands here.
- **Its screen in the app:** no screen: the room is a place in the MUD only.
- **Note:** A corridor: one or two sentences. The lounge is beside it but has no door onto it.

## Observatory (`observatory`)

- **What it is:** a room that opens the app's observatory page.
- **Its one line today:** Read a lens across its layers, with the Sankeys, the 3-D view, members, the output table, pipelines and hubs, fingerprints, node details and the analysis panel.
- **Size:** 12 m from the door come in by to the far wall, 4 m across.
- **Comes in by:** the door from **central corridor**.
- **Doors, as seen on coming in** (each with how far along its wall it is):
  - behind, in the wall come in by, from left to right as when facing the far wall (a wall of 4 m): **central corridor** at 2 m, the door come in by
- **Here:** nobody stands here.
- **Its screen in the app:** one lens read across the model's layers: the layers stacked as floors in a 3-D view, with bands between floors where items travel together; flow charts of the nodes and of the experts; a node's members, details and cards.
- **Note:** Name no lens. The room is where a lens is read, not where one is made.

## Lens workshop (`lens_workshop`)

- **What it is:** a room that opens the app's workshop page.
- **Its one line today:** Make lenses and judge them, with the form, the preview, comparisons, validation, tuning, the axes and mass-mean lenses.
- **Size:** 12 m from the door come in by to the far wall, 4 m across.
- **Comes in by:** the door from **central corridor**.
- **Doors, as seen on coming in** (each with how far along its wall it is):
  - behind, in the wall come in by, from left to right as when facing the far wall (a wall of 4 m): **central corridor** at 2 m, the door come in by
- **Here:** nobody stands here.
- **Its screen in the app:** the capture's lenses in a list, beside a bench for the chosen one: how it scores held out, its k at each layer, tuning, its axes, its layers at a glance; forms that build a new lens.
- **Note:** Name no lens. The room is where lenses are made, compared and judged.

## Studies room (`studies_room`)

- **What it is:** a room that opens the app's studies page.
- **Its one line today:** Every study, with its question, its sentence sets or scenarios, captures, lenses, findings and ledger.
- **Size:** 12 m from the door come in by to the far wall, 4 m across.
- **Comes in by:** the door from **central corridor**.
- **Doors, as seen on coming in** (each with how far along its wall it is):
  - behind, in the wall come in by, from left to right as when facing the far wall (a wall of 4 m): **central corridor** at 2 m, the door come in by
- **Here:** nobody stands here.
- **On the wall:** a board, which lists every study, by department.
- **Its screen in the app:** every study, by department, with its question, its sentence sets or scenarios, its captures, its lenses and its findings.
- **Note:** Its board lists every study by department. Give no count and name no study.

## Meeting room (`meeting_room`)

- **What it is:** a room that opens the app's meeting page.
- **Its one line today:** Where the AIs meet, mainly to add to the paradigm, and to plan work that crosses departments, such as scaffolds.
- **Size:** 8 m from the door come in by to the far wall, 12 m across.
- **Comes in by:** the door from **department corridor**.
- **Doors, as seen on coming in** (each with how far along its wall it is):
  - behind, in the wall come in by, from left to right as when facing the far wall (a wall of 12 m): **department corridor** at 6 m, the door come in by
- **Here:** nobody stands here.
- **Its screen in the app:** nothing yet: the room is not built in the app.
- **Note:** The room for the AI scientists' meetings, which add to the paradigm and plan work across departments. No meetings are held yet, so the text does not say that they meet: it says what the room is for and what it has (a table, seats).

## Scaffold studio (`scaffold_studio`)

- **What it is:** a room in the MUD only.
- **Its one line today:** Scaffold studies; its tools come with slice 8.
- **Size:** 8 m from the door come in by to the far wall, 12 m across.
- **Comes in by:** the door from **department corridor**.
- **Doors, as seen on coming in** (each with how far along its wall it is):
  - behind, in the wall come in by, from left to right as when facing the far wall (a wall of 12 m): **department corridor** at 6 m, the door come in by
- **Here:** nobody stands here.
- **Its screen in the app:** no screen: the room is a place in the MUD only.
- **Note:** For studies of scaffolds. A scaffold is text that guides how an agent reasons, such as a system prompt, a persona or a planning prompt (docs/DESIGN.md). Never 'steer': steering is another thing in this software.
- **Note:** Its tools are not built: say what the room has, not what is coming.

## Department corridor (`department_corridor`)

- **What it is:** a corridor.
- **Its one line today:** The corridor along the departments.
- **Size:** 2.4 m from the door come in by to the far wall, 50.4 m across.
- **Comes in by:** the door from **central corridor**.
- **Doors, as seen on coming in** (each with how far along its wall it is):
  - straight ahead, in the far wall, from left to right (a wall of 50.4 m): **linguistics** (a department) at 6 m; **general mechanistic interpretability** (a department) at 18 m; **cold storage room** at 25.2 m; **alignment** (a department) at 32.4 m; **discordant studies** (a department) at 44.4 m
  - behind, in the wall come in by, from left to right as when facing the far wall (a wall of 50.4 m): **meeting room** at 6 m; **central corridor** at 25.2 m, the door come in by; **scaffold studio** at 44.4 m
- **Here:** nobody stands here.
- **Its screen in the app:** no screen: the room is a place in the MUD only.
- **Note:** A corridor: one or two sentences. It runs the whole width of the building, with the four departments and the cold storage room along its back.

## Linguistics (`linguistics`)

- **What it is:** a room that opens the app's department page, of the department Linguistics.
- **Its one line today:** The linguistics department, with its studies, its boards and its AI scientists.
- **Size:** 4 m from the door come in by to the far wall, 12 m across.
- **Comes in by:** the door from **department corridor**.
- **Doors, as seen on coming in** (each with how far along its wall it is):
  - straight ahead, in the far wall, from left to right (a wall of 12 m): **polysemy lab** at 3 m; **linguistics simulation room** at 9 m
  - behind, in the wall come in by, from left to right as when facing the far wall (a wall of 12 m): **department corridor** at 6 m, the door come in by
- **Here today:** the scientists on duty (Bruno Ferrante, Amaka Eze, Lucía Marín). They change: name nobody.
- **On the wall:** a board, which lists the department's studies.
- **Its screen in the app:** the department's boards: its studies, and the newest lenses of those studies with their dates and held-out scores; the scientists working here, with their cards.
- **Note:** The department's field, in the library's words: what a language model has learned about language, and where that shows inside it (words, senses, grammar, meaning in context).
- **Note:** Scientists on duty change: say 'the scientists on duty', name nobody.

## Polysemy lab (`polysemy_lab`)

- **What it is:** a room that opens the app's lab page, of the department Linguistics.
- **Its one line today:** The tank lens and the five senses of "tank"; entering it opens its capture and lens in the app.
- **Size:** 4 m from the door come in by to the far wall, 6 m across.
- **Comes in by:** the door from **linguistics**.
- **Doors, as seen on coming in** (each with how far along its wall it is):
  - behind, in the wall come in by, from left to right as when facing the far wall (a wall of 6 m): **linguistics** (a department) at 3 m, the door come in by
- **Here:** nobody stands here.
- **Its screen in the app:** the lab's own lens on the lab's own capture, read across the layers as in the observatory. Walking in opens it in the app.
- **Its commands do this (the text names none of them):** list the capture's lenses, show one in the app, build one.
- **Note:** The lab holds one word with five meanings, 'tank' (a fish tank, an army tank, a septic tank, a scuba tank, a tank top), in sentences that use it each way, and a lens built on them. The word may be named; the lens and the capture may not.

## Linguistics simulation room (`linguistics_sim`)

- **What it is:** a room that opens the app's simulation page, of the department Linguistics.
- **Its one line today:** The department's own simulation room.
- **Size:** 4 m from the door come in by to the far wall, 6 m across.
- **Comes in by:** the door from **linguistics**.
- **Doors, as seen on coming in** (each with how far along its wall it is):
  - behind, in the wall come in by, from left to right as when facing the far wall (a wall of 6 m): **linguistics** (a department) at 3 m, the door come in by
- **Here:** nobody stands here.
- **Its screen in the app:** the scenario sets, each with its scenarios, and the runs already captured. A researcher plays a scenario or has the agent play it; a visitor reads the list and can watch.
- **Its commands do this (the text names none of them):** anyone: list the scenario sets, watch the agent play. Researchers only: play a scenario (the player is taken into a fresh copy of it and comes back to this room on leaving it), start or stop an agent's run.
- **Note:** The department's own simulation room, like the public ones but for its own work.

## General mechanistic interpretability (`mech_interp`)

- **What it is:** a room that opens the app's department page, of the department General mechanistic interpretability.
- **Its one line today:** The department of general mechanistic interpretability, with its studies, its boards and its AI scientists.
- **Size:** 4 m from the door come in by to the far wall, 12 m across.
- **Comes in by:** the door from **department corridor**.
- **Doors, as seen on coming in** (each with how far along its wall it is):
  - straight ahead, in the far wall, from left to right (a wall of 12 m): **mechanistic interpretability simulation room** at 6 m
  - behind, in the wall come in by, from left to right as when facing the far wall (a wall of 12 m): **department corridor** at 6 m, the door come in by
- **Here today:** the scientists on duty (Ines Varga, Saoirse Kavanagh, Hedda Lindqvist). They change: name nobody.
- **On the wall:** a board, which lists the department's studies.
- **Its screen in the app:** the department's boards: its studies, and the newest lenses of those studies with their dates and held-out scores; the scientists working here, with their cards.
- **Note:** The department's field, in the library's words: explaining what a network does by what happens inside it (the features it represents, the circuits that compute with them, the experiments that test such an explanation).
- **Note:** Scientists on duty change: say 'the scientists on duty', name nobody.

## Mechanistic interpretability simulation room (`mech_interp_sim`)

- **What it is:** a room that opens the app's simulation page, of the department General mechanistic interpretability.
- **Its one line today:** The department's own simulation room.
- **Size:** 4 m from the door come in by to the far wall, 12 m across.
- **Comes in by:** the door from **general mechanistic interpretability**.
- **Doors, as seen on coming in** (each with how far along its wall it is):
  - behind, in the wall come in by, from left to right as when facing the far wall (a wall of 12 m): **general mechanistic interpretability** (a department) at 6 m, the door come in by
- **Here:** nobody stands here.
- **Its screen in the app:** the scenario sets, each with its scenarios, and the runs already captured. A researcher plays a scenario or has the agent play it; a visitor reads the list and can watch.
- **Its commands do this (the text names none of them):** anyone: list the scenario sets, watch the agent play. Researchers only: play a scenario (the player is taken into a fresh copy of it and comes back to this room on leaving it), start or stop an agent's run.
- **Note:** The department's own simulation room, like the public ones but for its own work.

## Cold storage room (`cold_storage`)

- **What it is:** a room that opens the app's cold_storage page.
- **Its one line today:** The AI scientists who aren't on duty, and the guests, wait here; anyone's card can be read. Waking them comes with their minds (slice 11).
- **Size:** 8 m from the door come in by to the far wall, 2.4 m across.
- **Comes in by:** the door from **department corridor**.
- **Doors, as seen on coming in** (each with how far along its wall it is):
  - behind, in the wall come in by, from left to right as when facing the far wall (a wall of 2.4 m): **department corridor** at 1.2 m, the door come in by
- **Here:** every scientist who is not on duty, and the guests. Name nobody, give no count.
- **Its screen in the app:** a card for every scientist who is not on duty, by department, and for every guest, with a search over names and views.
- **Note:** The scientists who are not on duty, and the guests, are kept here; anyone's card can be read. They cannot be woken yet: do not say when that comes. Give no count and name nobody.

## Alignment (`alignment`)

- **What it is:** a room that opens the app's department page, of the department Alignment.
- **Its one line today:** The alignment department, with its studies, its boards and its AI scientists.
- **Size:** 4 m from the door come in by to the far wall, 12 m across.
- **Comes in by:** the door from **department corridor**.
- **Doors, as seen on coming in** (each with how far along its wall it is):
  - straight ahead, in the far wall, from left to right (a wall of 12 m): **alignment simulation room** at 6 m
  - behind, in the wall come in by, from left to right as when facing the far wall (a wall of 12 m): **department corridor** at 6 m, the door come in by
- **Here today:** the scientists on duty (Silviu Dragomir, Callum Reid, Esther Ndlovu). They change: name nobody.
- **On the wall:** a board, which lists the department's studies.
- **Its screen in the app:** the department's boards: its studies, and the newest lenses of those studies with their dates and held-out scores; the scientists working here, with their cards.
- **Note:** The department's field, in the library's words: whether a model does what is wanted and safe, and what its internals show when it does not.
- **Note:** Scientists on duty change: say 'the scientists on duty', name nobody.

## Alignment simulation room (`alignment_sim`)

- **What it is:** a room that opens the app's simulation page, of the department Alignment.
- **Its one line today:** The department's own simulation room.
- **Size:** 4 m from the door come in by to the far wall, 12 m across.
- **Comes in by:** the door from **alignment**.
- **Doors, as seen on coming in** (each with how far along its wall it is):
  - behind, in the wall come in by, from left to right as when facing the far wall (a wall of 12 m): **alignment** (a department) at 6 m, the door come in by
- **Here:** nobody stands here.
- **Its screen in the app:** the scenario sets, each with its scenarios, and the runs already captured. A researcher plays a scenario or has the agent play it; a visitor reads the list and can watch.
- **Its commands do this (the text names none of them):** anyone: list the scenario sets, watch the agent play. Researchers only: play a scenario (the player is taken into a fresh copy of it and comes back to this room on leaving it), start or stop an agent's run.
- **Note:** The department's own simulation room, like the public ones but for its own work.

## Discordant studies (`discordant`)

- **What it is:** a room that opens the app's department page, of the department Discordant studies.
- **Its one line today:** The department of discordant studies, with its studies, its boards and its AI scientists.
- **Size:** 4 m from the door come in by to the far wall, 12 m across.
- **Comes in by:** the door from **department corridor**.
- **Doors, as seen on coming in** (each with how far along its wall it is):
  - straight ahead, in the far wall, from left to right (a wall of 12 m): **discordant studies simulation room** at 6 m
  - behind, in the wall come in by, from left to right as when facing the far wall (a wall of 12 m): **department corridor** at 6 m, the door come in by
- **Here:** nobody stands here.
- **On the wall:** a board, which lists the department's studies.
- **Its screen in the app:** the department's boards: its studies, and the newest lenses of those studies with their dates and held-out scores; the scientists working here, with their cards.
- **Note:** The department has no scientists and no studies yet: its board is empty. Say what is there.

## Discordant studies simulation room (`discordant_sim`)

- **What it is:** a room that opens the app's simulation page, of the department Discordant studies.
- **Its one line today:** The department's own simulation room.
- **Size:** 4 m from the door come in by to the far wall, 12 m across.
- **Comes in by:** the door from **discordant studies**.
- **Doors, as seen on coming in** (each with how far along its wall it is):
  - behind, in the wall come in by, from left to right as when facing the far wall (a wall of 12 m): **discordant studies** (a department) at 6 m, the door come in by
- **Here:** nobody stands here.
- **Its screen in the app:** the scenario sets, each with its scenarios, and the runs already captured. A researcher plays a scenario or has the agent play it; a visitor reads the list and can watch.
- **Its commands do this (the text names none of them):** anyone: list the scenario sets, watch the agent play. Researchers only: play a scenario (the player is taken into a fresh copy of it and comes back to this room on leaving it), start or stop an agent's run.
- **Note:** The department's own simulation room, like the public ones but for its own work. Say 'discordant studies', never 'the department of ...'.
