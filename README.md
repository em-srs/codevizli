# codevizli

**A browser-based interactive learning platform for algorithms, data structures, SQL, networking protocols, operating systems, object-oriented programming, and code tracing.**

[![Live Demo](https://img.shields.io/badge/Live-Demo-84cc16?style=for-the-badge)](https://codevizli.sunnyrajrvr.workers.dev/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=1f2937)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-7-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![PostgreSQL](https://img.shields.io/badge/PGlite-PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://pglite.dev/)

---

## Overview

codevizli turns computer-science topics into visual, step-controlled experiences. Instead of presenting only static source code or diagrams, it presents execution frames for algorithms, clause-by-clause PostgreSQL results, packet exchanges, and conceptual object-oriented states.

The application is implemented as a static React single-page application. JavaScript and Python execute through WebAssembly runtimes, while SQL runs in a PGlite database created inside the browser. Learning progress, drafts, bookmarks, and theme preferences are stored locally in browser storage. No application server receives submitted code or SQL queries.

The project is designed for students, educators, interview preparation, and developers who want to inspect how a program or protocol moves from one state to another.

## Live Application

- **Deployed application:** [https://codevizli.sunnyrajrvr.workers.dev/](https://codevizli.sunnyrajrvr.workers.dev/)
- **No account or demo credentials are required.**

## Technology Stack

| Layer | Technology | Responsibility |
| --- | --- | --- |
| UI framework | React 19 | Component rendering, local state, lazy-loaded application modules |
| Language | TypeScript 5 | Application types and build-time checking |
| Build tool | Vite 7 | Development server, static build, asset copying, and Web Worker bundling |
| Styling | Tailwind CSS 4 | Utility classes and shared application styling |
| Editor | CodeMirror 6 | JavaScript, Python, and SQL editing |
| Icons | Phosphor Icons | Consistent interface iconography |
| JavaScript runtime | QuickJS WebAssembly | Isolated JavaScript tracing and execution |
| Python runtime | Pyodide 0.27.7 | In-browser Python execution |
| SQL runtime | PGlite 0.3 | Browser-local PostgreSQL-compatible database |
| SQL parsing | pgsql-ast-parser | SELECT-stage reconstruction |
| JavaScript instrumentation | Babel Standalone | Source transformation for execution tracing |
| Persistence | `localStorage` / `sessionStorage` | Theme, drafts, progress, bookmarks, and lesson state |
| Deployment | Cloudflare Workers Static Assets | Serves the compiled Vite application |

## Key Features

### Algorithm and data-structure visualizers

The catalog contains **21 algorithm lessons** across sorting, searching, graphs, data structures, backtracking, and recursion.

Each lesson provides generated trace frames that include active indices or nodes, array values, distances, tree state, and explanatory notes. The shared player supports play/pause, stepping, speed changes, keyboard shortcuts, graph editing, random input, and lesson bookmarks.

### Code playground

The playground can trace JavaScript and Python with user-provided inputs. JavaScript runs through a synchronous QuickJS WebAssembly worker, while Python runs through Pyodide. Execution messages include source lines, variables, call stacks, output, and errors.

The worker-based architecture prevents a trace from blocking the interface. The UI applies loading, execution, and 5-second runtime limits and limits displayed frames and output.

### SQL visualizer

PGlite creates a fresh PostgreSQL-compatible database in the browser for each execution. Setup statements are applied first, then the requested statement is captured and executed.

Supported `SELECT` statements are reconstructed into teaching stages: `FROM`, `JOIN`, `WHERE`, `GROUP BY`, `HAVING`, `SELECT`, `ORDER BY`, and `LIMIT`. Intermediate results are displayed along the way, and the final frame includes the original query result and, for supported statements, a `EXPLAIN` query plan.

### 39 protocol lessons

The Protocol Visualizer includes **39 ordered lessons** across Core, Application, and Security categories. Participants, packet events, stages, timing, and explanatory fields are represented in each timeline.

Learners can switch between network and sequence views, step through exchanges, and inspect individual packet fields. The catalog includes HTTP, HTTPS, DNS, TCP, UDP, IP, routing, wireless, application, security, and industrial protocols.

### OOP visualizer

The OOP module contains **16 guided lessons** written as scripted Java and C++ teaching scenarios. It is a conceptual execution model rather than a compiler: lessons expose source lines, compile/runtime phases, object fields, references, call stacks, focus nodes, and output.

The relationship canvas displays inheritance and other class links, while frame playback reveals object creation, state changes, polymorphism, composition, aggregation, encapsulation, and virtual dispatch.

### Learning tools

- Bookmark or mark completed lessons.
- Filter the library by category and difficulty.
- Search the lesson catalog.
- Save JavaScript, Python, SQL, and exercise drafts.
- Preserve the selected theme with local storage.
- Reopen the guided tour from the header or footer.

## Application Screenshots

### Desktop home page

![codevizli desktop home page](.playwright-mcp/homepage-desktop.png)

The home page provides direct access to the algorithm library, SQL workspace, protocol explorer, and code playground.

### Mobile home page

<div>
  <img src=".playwright-mcp/homepage-mobile.png" alt="codevizli mobile home page" width="390">
</div>

The interface adapts the navigation, lesson cards, and playback controls for a narrow viewport.

## Architecture

### High-level system architecture

```mermaid
flowchart LR
    U[User] --> R[React SPA]
    R --> A[Algorithm Catalog and Trace Engines]
    R --> O[OOP Lesson Catalog]
    R --> P[Protocol Timeline Catalog]
    R --> W[Code Playground]

    W --> JW[JavaScript Worker]
    W --> PW[Python Worker]
    W --> SW[SQL Worker]

    JW --> Q[QuickJS WASM]
    PW --> PY[Pyodide WASM]
    SW --> PG[PGlite PostgreSQL]

    R --> LS[(Browser Local Storage)]
    R --> SS[(Browser Session Storage)]

    H[Cloudflare Static Assets] --> R
```

The deployed application contains the UI and WASM runtimes. It does not call an application API or transmit source code or SQL for server-side execution.

### Execution flow

```mermaid
sequenceDiagram
    participant User
    participant React
    participant Worker
    participant Runtime

    User->>React: Enter code or select a lesson
    React->>React: Update draft or prepare job
    React->>Worker: Create worker and post Job
    Worker->>Runtime: Load JavaScript, Python, or SQL runtime
    Runtime-->>Worker: Return ready state
    Worker->>Runtime: Execute bounded trace
    Runtime-->>Worker: Frames, variables, output, or error
    Worker-->>React: Post Result
    React->>React: Step, play, and render frames
    React-->>User: Display variables, stack, and output
```

## Internal Working

### Algorithm lessons

The algorithm catalog in `src/catalog.ts` provides metadata and a runner name for every lesson. `src/algorithms.js` emits ordered trace steps containing values, active positions, notes, and optional graph or tree state.

For graph lessons, `src/catalog.ts` validates pasted edges, constructs directed or undirected graph representations, and passes graph state into the trace recorder. Graph playback and generated source code use the same parsed input model.

### JavaScript and Python tracing

The playground creates a dedicated `runner.worker.ts` for each execution. The worker dynamically imports the requested runtime module.

JavaScript source is instrumented by Babel and executed by QuickJS. Python source is loaded with assets served from `/python/` and executed by Pyodide. The trace frame model contains the current source line, variables, stack, output, phase, and note.

Execution is protected by a 45-second runtime-loading timeout and a 5-second execution timeout. Frame and output limits are implemented in the runtime wrappers.

### SQL trace reconstruction

PGlite is initialized as an in-memory database. Setup SQL is executed before the requested statement.

For supported single `SELECT` statements, the AST parser separates FROM/JOIN/WHERE/GROUP BY/HAVING/SELECT/ORDER BY/LIMIT stages. The application executes each intermediate stage in a read-only transaction and captures a capped 100-row preview for display.

Table and schema frames are used for CREATE, ALTER, DROP, INSERT, UPDATE, and DELETE statements. The final statement is executed normally, and `EXPLAIN` output is added to supported final result frames.

### Protocol playback

The protocol catalog is an ordered list of lesson metadata. Each lesson timeline contains participants, stage events, packet data, timing, and field definitions.

Playback computes which packets should be visible for the current stage and updates network, sequence, and packet-log views together. Packet fields are represented as label/value pairs backed by byte arrays.

### OOP lesson model

OOP lessons are static teaching frames rather than compiled programs. Each frame describes source-line focus, compile/runtime phase, object fields, references, call-stack entries, output, and relation focus.

The test suite verifies that frames reference real source lines, existing objects, defined classes, and valid diagram nodes.

### Local state

The `Learning` provider reads and validates a JSON progress record from `localStorage`. Drafts and lesson exercise state use separate keys. Storage failures fall back to an in-memory state and inform the user that browser storage is unavailable.

## OS Visualizer

Open the OS course at `/os` or search for a topic such as paging in the home lesson library. Use the arrow keys to move between steps, Space to pause or resume, R to replay, and Ctrl/Cmd+K to search. Visiting the last step completes a lesson. The course shares Codevizli’s dark or light theme through `srs:theme` and stores course progress and language preferences under `os-course:` keys. The Codevizli library reads that completion history and keeps bookmarks separately.

The course uses the browser build of [OS Visualized](https://os-visualized.vercel.app/) by Dilum Sanjaya. The application loads it only on `/os`. Its 55 tutorials, 384 steps, local fonts and 21 additional language packs are bundled with the project. Playground, Exercises and Reference are placeholders in the upstream build. The header logo returns to Codevizli.

See [source information](vendor/os-visualized/README.md) and [third-party notices](vendor/os-visualized/NOTICE.txt) before redistributing the course.

## Routes

| Route | Page |
| --- | --- |
| `/` | Home |
| `/algorithms` | Algorithm and protocol library |
| `/algorithms?category=sorting` | Filter library by topic |
| `/algorithms?filter=saved` | Saved lessons |
| `/algorithms?filter=done` | Completed lessons |
| `/visualizer/<lesson-id>` | Algorithm visualizer |
| `/oop` | OOP visualizer |
| `/oop?lesson=<lesson-id>` | Open a specific OOP lesson |
| `/os` | OS Visualizer, resumes the last step |
| `/os#/<lesson-id>/<step>` | Open a specific OS lesson and step |
| `/playground` | JavaScript and Python playground |
| `/sql` | SQL-only workspace |
| `/sql?tab=guide` | SQL workspace guide |
| `/protocols` | Protocol explorer |
| `/protocols?lesson=<protocol-key>` | Open a specific protocol lesson |

Routing is implemented with `location.pathname` in `src/main.tsx`; there is no React Router dependency. Static hosting must return `index.html` for direct route requests.

## Project Directory

```text
codevizli/
├── src/
│   ├── main.tsx              # App shell, route dispatch, navigation, theme
│   ├── Pages.tsx             # Library and missing-route views
│   ├── Home.tsx              # Landing page and interactive hero
│   ├── Lesson.tsx            # Algorithm lesson page
│   ├── Player.tsx            # Shared frame playback controls
│   ├── Playground.tsx        # JavaScript, Python, and SQL workspace
│   ├── runner.worker.ts      # Runtime dispatch worker
│   ├── javascript.ts         # QuickJS trace execution
│   ├── python.ts             # Pyodide trace execution
│   ├── sql.ts                # PGlite execution and SQL stage reconstruction
│   ├── catalog.ts            # Algorithm lesson metadata and graph helpers
│   ├── algorithms.js         # Algorithm and data-structure trace engines
│   ├── implementations.ts    # Generated playground source
│   ├── learning.tsx          # Local progress, bookmarks, tour, modals
│   ├── oop/
│   │   ├── Oop.tsx           # OOP lesson browser
│   │   ├── catalog.ts        # OOP catalog preparation
│   │   ├── lessons.ts        # Core Java scenarios
│   │   ├── extended.ts       # Additional Java/C++ scenarios
│   │   └── Relations.tsx     # Class relationship visualization
│   └── protocols/
│       ├── Protocols.tsx     # Protocol explorer
│       ├── catalog.ts        # Protocol metadata
│       ├── lessons.ts        # Timelines and packet traces
│       ├── Network.tsx       # Network and sequence diagrams
│       └── Packets.tsx       # Packet list and field inspector
├── tests/                    # Node native test suites
├── public/                   # Static public assets
├── index.html
├── vite.config.ts            # Vite plugins and Python asset publishing
├── tsconfig.json
└── package.json
```

## Database and API Reference

There is no application backend, REST API, persistent database, or server-side SQL endpoint.

PGlite uses an ephemeral in-browser database. Each execution creates a new database instance, so tables and mutations do not persist beyond the browser tab's execution lifetime.

## Testing

The project uses Node's built-in test runner. PGlite and TypeScript source modules are exercised directly.

| Test Suite | Purpose | Command | Verified Result |
| --- | --- | --- | --- |
| `tests/graphs.test.mjs` | Algorithm traces, graph parsing, graph modes, and invalid input | `npm test` | Passed |
| `tests/sql.test.mjs` | PGlite setup, SELECT stages, DDL, mutations, and SQL examples | `npm test` | Passed |
| `tests/protocols.test.mjs` | All 39 protocol timelines, packets, fields, categories, and special scenarios | `npm test` | Passed |
| `tests/oop.test.mjs` | OOP frame integrity, object references, dispatch, and relationships | `npm test` | Passed |
| `tests/os.test.mjs` | OS lesson links, step counts and language pack coverage | `npm test` | Passed |

Run the complete suite:

```powershell
npm test
```

The verified suite contains **19 tests**, and all tests passed during documentation validation.

## Local Development

### Prerequisites

- Node.js 20.19+ or 22.12+
- npm

### Install and run

```powershell
npm install
npm run dev
```

Vite normally serves the application at `http://localhost:5173`.

The Vite plugin serves Pyodide runtime files from `node_modules/pyodide` at `/python/` during development. The production build copies the required runtime assets into `dist/python/`.

### Production build

```powershell
npm run build
```

This runs `tsc --noEmit` followed by `vite build`. The deployable static application is written to `dist/`.

### Preview the build

```powershell
npm run preview
```

## Environment Configuration

No environment variable is required for normal execution.

The feedback dialog checks for this optional variable:

```text
VITE_FEEDBACK_EMAIL
```

When set, the feedback email link uses that address as the recipient. There is no checked-in `.env.example` or required secret configuration.

## Deployment

The verified live deployment is hosted at [codevizli.sunnyrajrvr.workers.dev](https://codevizli.sunnyrajrvr.workers.dev/).

The repository contains a static Vite application and does not include a checked-in Worker entry point or Wrangler configuration. Deployment therefore depends on an existing Cloudflare Worker/Static Assets setup.

```mermaid
flowchart LR
    B[Developer] -->|npm run build| D[dist/]
    D -->|Upload or deploy assets| C[Cloudflare Static Assets]
    C -->|HTTPS and SPA fallback| V[Visitor browser]
    V --> Q[QuickJS WASM]
    V --> PY[Pyodide WASM]
    V --> PG[PGlite WASM]
```

The host must provide SPA fallback behavior for direct requests to routes such as `/algorithms`, `/playground`, `/sql`, `/protocols`, `/os`, and `/oop`.

Example build and publish flow if the target account and deployment configuration are already available:

```powershell
npm run build
npx wrangler deploy
```

`wrangler deploy` requires separately configured Wrangler credentials or a dashboard-managed Worker Assets deployment.

## Security and Privacy

- JavaScript, Python, and SQL execution occurs in browser runtimes or Web Workers.
- Submitted code and SQL are not sent to an application backend.
- PGlite databases are temporary and browser-local.
- The application does not implement server-side authentication or authorization.
- The feedback feature only constructs a local `mailto:` URL.
- Browser storage is used for preferences and learning progress, not secrets.
- QuickJS and worker execution provide isolation appropriate for running the playground, but users should still treat untrusted runtime input and long-running loops as a bounded browser resource concern.
- Runtime timeouts and output limits help protect the interface; they are not a security boundary for intentionally malicious browser code.

## Browser Storage

The application uses keys including:

| Key | Purpose |
| --- | --- |
| `srs:theme` | Light/dark theme preference |
| `srs:<language>` | Playground draft |
| `srs:exercise:<lesson>:<language>` | Algorithm exercise draft |
| `srs:lesson:<lesson-id>` | Algorithm lesson state |
| `srs:progress` | Bookmarks and completed lessons |

Clearing site data removes drafts, saved lessons, progress, and theme preferences.

## Known Limitations

- The first load of JavaScript, Python, or SQL runtimes may be large because PGlite and Pyodide are WebAssembly assets.
- PGlite databases are ephemeral and reset for each execution.
- OOP lessons are scripted educational frames, not a Java/C++ compiler or runtime.
- SQL stage reconstruction covers supported `SELECT` forms; complex AST cases can fall back to the final result frame.
- Protocol lessons are deterministic teaching timelines rather than live packet captures.
- Browser storage can be unavailable or cleared by the visitor.
- The repository does not contain a license file.
- The repository does not contain Wrangler configuration or an environment example file.
- No browser end-to-end test suite is currently checked in. Only Node test suites and the production build are verified.

## License

No license file is currently present in the repository. The legal terms for reuse, distribution, or contribution should be confirmed with the project owner before the code is reused outside this repository.
