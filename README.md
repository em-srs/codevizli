# codevizli

codevizli is an interactive, browser-based learning platform for algorithms, object-oriented programming, PostgreSQL, and computer-network protocols.

**Live deployment:** [https://codevizli.sunnyrajrvr.workers.dev/](https://codevizli.sunnyrajrvr.workers.dev/)

The application runs entirely in the browser. Code execution and SQL databases are local to the visitor's device; no source code or query data is sent to a server by the app.

## Features

- **Algorithm visualizers** - step through 21 sorting, searching, graph, data-structure, backtracking, and recursion lessons.
- **OOP visualizer** - explore 16 guided Java and C++ lessons with conceptual class relationships, object state, references, and call stacks.
- **Code playground** - trace JavaScript and Python code line by line, inspect variables and call stacks, and control playback speed.
- **PostgreSQL visualizer** - run SQL against a temporary PGlite/PostgreSQL database and inspect each clause of a `SELECT` query.
- **Protocol explorer** - browse 39 protocols, animate network exchanges, switch between network and sequence diagrams, and inspect packet fields.
- **Saved progress** - bookmark lessons and mark them complete.
- **Editable graph inputs** - paste or generate graph data for graph lessons.
- **Theme support** - persist light/dark theme preferences locally.
- **Keyboard controls** - support playback and navigation shortcuts in the playground and protocol explorer.
- **Privacy-oriented design** - drafts, saved lessons, progress, and theme settings use browser storage.

## Live routes

| Route | Page |
| --- | --- |
| `/` | Home |
| `/algorithms` | Algorithm and protocol lesson library |
| `/algorithms?category=sorting` | Filter the library by topic |
| `/algorithms?filter=saved` | Saved lessons |
| `/algorithms?filter=done` | Completed lessons |
| `/visualizer/<lesson-id>` | Individual algorithm visualizer |
| `/oop` | Object-oriented programming visualizer |
| `/oop?lesson=virtual` | Open a specific OOP lesson |
| `/playground` | JavaScript and Python code playground |
| `/sql` | SQL-only workspace |
| `/sql?tab=guide` | SQL workspace guide |
| `/protocols` | Protocol Visualizer |
| `/protocols?lesson=http` | Open a specific protocol lesson |

Routes are handled in the React entry point. A static deployment must serve `index.html` for unknown paths or route requests.

## Technology

- React 19
- TypeScript 5
- Vite 7
- Tailwind CSS 4
- CodeMirror 6
- Phosphor Icons
- QuickJS (WebAssembly) for isolated JavaScript execution
- Pyodide for in-browser Python execution
- PGlite for an in-browser PostgreSQL-compatible database
- pgsql-ast-parser for SQL phase reconstruction
- Babel for JavaScript instrumentation and tracing
- Cloudflare Workers for the live deployment

## How it works

### Algorithm visualizers

The lesson catalog describes each algorithm's title, topic, difficulty, complexity, and summary. Algorithm implementations produce ordered trace steps containing active values, notes, graph state, and other frame-specific data. The player renders those frames and supports stepping, playback, speed changes, and lesson controls.

### Code playground

JavaScript source is parsed and instrumented with Babel, then executed in a synchronous QuickJS WebAssembly runtime. Python source is executed with Pyodide loaded from assets bundled by Vite. Both runtimes use Web Workers so tracing does not block the interface.

Execution is bounded with limits for memory, runtime, frame count, trace size, and output size. `input` values are made available to JavaScript's `prompt()` and Python's `input()`.

### SQL visualizer

PGlite creates a fresh PostgreSQL database for each execution. SQL setup input is run first, and the selected statement is executed in that temporary database.

For supported `SELECT` statements, the application reconstructs FROM, JOIN, WHERE, GROUP BY, HAVING, SELECT, ORDER BY, and LIMIT stages from the parsed statement. It then runs intermediate teaching queries and captures the final PostgreSQL result. DDL and mutation statements receive before/result schema or table frames where supported.

### Protocol visualizer

The protocol catalog contains 39 ordered lessons across Core, Application, and Security categories. Each lesson includes participants, packet events, stages, fields, timing, and explanatory notes. The UI renders network and sequence-diagram views and exposes packet details as playback advances.

### OOP visualizer

The OOP lessons are scripted teaching scenarios, not a compiler or code execution environment. Each lesson provides read-only Java or C++ source and a sequence of teaching frames describing the active line, conceptual objects, references, object fields, call stack, output, and explanation. The UI renders class relationships and lets learners step, play, search, filter, or jump between frames.

## Project structure

```text
.
├── src/
│   ├── main.tsx             # App shell, routes, navigation, theme, feedback
│   ├── Pages.tsx            # Home and algorithm library
│   ├── catalog.ts           # Algorithm lesson metadata and catalog helpers
│   ├── algorithms.js        # Algorithm step generators
│   ├── Lesson.tsx           # Individual algorithm lesson UI
│   ├── Playground.tsx       # JavaScript, Python, and SQL workspace
│   ├── runner.worker.ts     # Web Worker runtime dispatch
│   ├── javascript.ts        # QuickJS tracing runtime
│   ├── python.ts            # Pyodide tracing runtime
│   ├── sql.ts               # PGlite execution and SQL stage reconstruction
│   ├── SqlTools.tsx         # SQL result and guide UI
│   ├── Display.tsx          # Trace variables and call stack
│   ├── Player.tsx           # Shared playback controls
│   ├── learning.tsx         # Progress, bookmarks, dialogs, and tour
│   ├── implementations.ts   # Generated lesson source code
│   ├── oop/
│   │   ├── Oop.tsx          # OOP lesson browser and visualizer
│   │   ├── catalog.ts       # OOP lesson catalog and frame preparation
│   │   ├── lessons.ts       # Core Java teaching scenarios
│   │   ├── extended.ts      # Additional Java and C++ lessons
│   │   └── Relations.tsx    # Interactive class relationship diagram
│   └── protocols/
│       ├── Protocols.tsx    # Protocol explorer UI
│       ├── catalog.ts       # Protocol catalog
│       ├── lessons.ts       # Timelines and packet traces
│       ├── Network.tsx      # Animated network diagram
│       └── Packets.tsx      # Packet inspector
├── public/                  # Static public assets
├── tests/                   # Node test suite
├── index.html
├── vite.config.ts
└── package.json
```

## Local development

### Prerequisites

- Node.js 20.19+ or 22.12+
- npm

### Install and run

```powershell
npm install
npm run dev
```

Vite prints the local URL in the terminal, typically `http://localhost:5173`.

The development configuration serves Pyodide runtime assets from `node_modules/pyodide` at `/python/`. The production build copies those assets into `dist/python/`.

### Build

```powershell
npm run build
```

The build performs a TypeScript check and writes the deployable static application to `dist/`.

### Preview

```powershell
npm run preview
```

## Tests

Run the complete Node test suite:

```powershell
npm test
```

The suite covers:

- Algorithm and graph lesson trace generation
- Graph parsing and generated code behavior
- PGlite SQL examples and schema changes
- All 39 protocol lessons, timelines, categories, packet fields, and protocol-specific scenarios
- OOP lesson frame integrity, dispatch, object relationships, and state

## Deployment

The live site is deployed on Cloudflare Workers at:

**https://codevizli.sunnyrajrvr.workers.dev/**

The repository contains a static Vite application and does not include a checked-in Worker entry point or Wrangler configuration. For a Cloudflare Workers/Workers Static Assets deployment, build the project and publish the `dist/` directory through the existing Worker deployment configuration.

The deployment must also provide SPA fallback behavior for direct requests to routes such as `/algorithms`, `/playground`, `/sql`, `/protocols`, and `/oop`.

Example build/publish flow after configuring Wrangler for the Worker:

```powershell
npm run build
npx wrangler deploy
```

`wrangler deploy` is only valid if the target account and a Wrangler configuration or dashboard-managed Worker Assets configuration have already been set up.

## Browser storage and privacy

The app stores local data under keys such as:

- `srs:theme`
- `srs:<language>` for playground drafts
- `srs:exercise:<lesson>:<language>` for lesson exercises
- `srs:lesson:<lesson-id>` for lesson state
- Learning progress and saved lesson state

JavaScript, Python, and SQL execution happen in browser runtimes. Code is not sent to an application backend. Clearing site data removes drafts, saved lessons, progress, and theme preferences.
