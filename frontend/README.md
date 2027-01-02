# Open LLMRI — Frontend

React + Vite + TypeScript app for reading lenses on gpt-oss-20b's internal states. The app is the
institute: every room of `data/institute/layout.yaml` has its address, `/rooms/<room id>`, inside
one shell (`MUDApp.tsx`) with the top bar above and the MUD's terminal docked below. The
observatory reads a lens (cluster and expert flows over every layer, the 3-D view, node details,
LLM-written reports); the lens workshop builds, validates, tunes and compares lenses; the
departments, the lab, the simulation rooms, the studies room, the cold storage room and the library
have pages of their own. The app opens on the entrance hall.

## Layout

```
src/
├── App.tsx, main.tsx            # The routes: the shell with /rooms/<room id>; anything else leads to the hall
├── pages/
│   ├── MUDApp.tsx               # The shell: top bar, a room's page, the MUD terminal's dock, the event stream
│   ├── RoomPage.tsx             # A room of the institute: its frame around the page its kind opens
│   ├── EntranceHall.tsx         # The entrance hall: the map of the institute
│   ├── Observatory.tsx          # The observatory: a lens read over every layer
│   ├── Workshop.tsx             # The lens workshop: the capture's lenses, and a bench for the chosen one
│   ├── Department.tsx, Lab.tsx  # A department's boards; a lab, which reads its own capture
│   ├── SimulationRoom.tsx       # A simulation room: the scenario library and the agent's runs
│   ├── StudiesRoom.tsx, ColdStorage.tsx, Library.tsx
│   └── Moved.tsx                # The old pages' addresses (/layers, /build): they lead to the two rooms
├── components/
│   ├── shell/                   # TopBar, JumpBox, LensPickers, JobsMenu, TerminalDock, the shell's context
│   ├── controls/                # The control kit on Radix UI: Button, Toggle, Slider, Segmented, Tabs,
│   │                            #   FoldingPanel, Popover
│   ├── rooms/                   # RoomFrame (a room's accent and header), Doors, RoomPlaceholder
│   ├── institute/               # FloorPlan, RoomDetails (the map); Boards, WorkingHere, ResidentCard
│   ├── observatory/             # LensReading and its panels: the flows, the 3-D space, the tables, the
│   │                            #   network, the details side, the view's bar
│   ├── workshop/                # LensList, LensBench, the new-lens forms, the one-layer preview, the layers
│   │                            #   at a glance, tuning, versions
│   ├── layers/                  # Parts the observatory's panels share: ColourLegend, LayerStrip, NodeDetails,
│   │                            #   FingerprintPanel, RoutesPanel, ItemPath, LegacyReports
│   ├── lenses/                  # Parts the workshop's bench shares: LensBadges, LensValidation, LensAxes,
│   │                            #   LensCompare, LensTuning, LensReport, AnalystStatus, the results of
│   │                            #   mass-mean axes and of designed values, JobProgress
│   ├── analysis/                # AnalysisReport, CardBody, CardQuestions, CitedText (the LLM cards);
│   │                            #   ContextSensitiveCard, SchemaSummary, WindowAnalysis
│   ├── simulation/, library/, studies/, reading/
│   │                            # The simulation rooms', the library's and the studies room's panels; the
│   │                            #   Markdown reader
│   ├── charts/                  # AllLayerSankeyView, SankeyChart, TrajectorySpace (3-D)
│   ├── common/                  # ExportMenu, PanelErrorBoundary, Tokens
│   └── terminal/MUDTerminal.tsx # The embedded MUD client
├── hooks/                       # The view state (in the URL), lens flows, context, details, marks and
│                                #   members, cards, jobs, the event stream, the MUD connection
├── color/                       # OKLab mixing, colour schemes and the legend (unit-tested)
├── theme/                       # The design tokens (tokens.css) and each room's accent (accents.ts)
├── api/client.ts, pageScope.ts  # The typed API client, as the page's and as the frame's own (below)
├── types/                       # Its types (lens, cards, api, evennia, institute)
├── test/dom.ts                  # Set-up for the component tests, which run on jsdom
└── utils/                       # Selections and card ids, layer geometry, exports with recipes, lab presets,
                                 #   the map, room addresses, the jump box's reading
```

## Running

```bash
npm ci
npm run dev     # http://localhost:5173
npm run lint && npx tsc -b && npm run test && npm run build   # what CI runs
```

The backend is expected at `http://localhost:8000/api`, and only accepts browser calls from the
app's origin (`APP_ORIGINS` in the root `.env`).

WSL2 note: `vite.config.ts` enables `usePolling: true` for file watching, so changes appear
without a refresh.

## Conventions

- **The view's state lives in the URL** (capture, lens, layer, zoom, colours, rank, selection,
  tab), so links, commands and exported figures share it.
- **The app listens to the backend's event stream:** `show` commands open a view, `job` events
  keep jobs current, `lens` events make views re-read what changed. Nothing polls while it's open.
- **Every chart exports** its picture and its data, each carrying its recipe.
- **Visitors read only;** a lab's page keeps the capture it shows.
- **A room that is left ends the reads its page has out.** A room's page asks the backend through
  `apiClient`, whose reads end when the room changes (`api/pageScope.ts`); writes never end. The
  frame (the bar, the pickers, the jump box, the jobs, the institute's layout) asks through
  `frameClient`, which lasts as long as the app.
- **Each room has its accent** (`theme/accents.ts`), set as CSS variables on its frame, so the
  design tokens and the control kit inside take its colour; the colours that carry data are the
  same in every room.
- **Tests:** pure modules are tested on Node; components are tested on jsdom with Testing Library
  (a file starting `// @vitest-environment jsdom` and importing `src/test/dom.ts`).
