# Open LLMRI — Frontend

React + Vite + TypeScript app for reading lenses on gpt-oss-20b's internal states: cluster and
expert flows over every layer, validation, node details and LLM-written reports, with the MUD's
terminal docked below. The shell (`MUDApp.tsx`) holds two workspaces, Layers (`/layers`) and Build
(`/build`), and the institute's rooms (`/rooms/<room id>`, from `data/institute/layout.yaml`): the
new app, built room by room beside the two workspaces until it takes over their jobs.

## Layout

```
src/
├── App.tsx, main.tsx            # The routes: the shell with /layers, /build and /rooms/<room id>
├── pages/
│   ├── MUDApp.tsx               # The shell: top bar, a workspace, the MUD terminal's dock, the event stream
│   ├── LayersWorkspace.tsx      # Layers: both charts over every layer, the details panel, the lower tabs
│   ├── BuildWorkspace.tsx       # Build: the lens form, mass-mean lenses, validation, versions, reports
│   ├── RoomPage.tsx             # A room of the institute: its frame around its body
│   └── EntranceHall.tsx         # The entrance hall: the map of the institute
├── components/
│   ├── shell/                   # TopBar, JumpBox, LensPickers, JobsMenu, TerminalDock, the shell's context
│   ├── controls/                # The control kit on Radix UI: Button, Toggle, Slider, Tabs, FoldingPanel, Popover
│   ├── rooms/                   # RoomFrame (a room's accent and header), RoomPlaceholder
│   ├── institute/               # FloorPlan, RoomDetails (the map)
│   ├── layers/                  # LayerCharts, LayerStrip, colour controls and legend, DetailsPanel,
│   │                            #   NodeDetails, FingerprintPanel, LowerTabs, LegacyReports
│   ├── lenses/                  # LensForm, LensVersions, LensBadges, LensValidation, LensReport,
│   │                            #   AnalystStatus, the mass-mean form, results and details, JobProgress
│   ├── analysis/                # AnalysisReport, CardBody, CardQuestions, CitedText (the LLM cards);
│   │                            #   ContextSensitiveCard, SchemaSummary, WindowAnalysis
│   ├── charts/                  # AllLayerSankeyView, SankeyChart, SteppedTrajectoryPlot (3-D)
│   ├── common/                  # ExportMenu, PanelErrorBoundary, Tokens
│   └── terminal/MUDTerminal.tsx # The embedded MUD client
├── hooks/                       # The view state (in the URL), lens flows, context, details, marks and
│                                #   members, cards, jobs, the event stream, the MUD connection
├── color/                       # OKLab mixing, colour schemes and the legend (unit-tested)
├── theme/                       # The design tokens (tokens.css) and each room's accent (accents.ts)
├── api/client.ts                # The typed API client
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
- **Visitors read only;** a lab room in the MUD locks the capture it shows.
- **Each room has its accent** (`theme/accents.ts`), set as CSS variables on its frame, so the
  design tokens and the control kit inside take its colour; the colours that carry data are the
  same in every room.
- **Tests:** pure modules are tested on Node; components are tested on jsdom with Testing Library
  (a file starting `// @vitest-environment jsdom` and importing `src/test/dom.ts`).
