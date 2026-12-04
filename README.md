# SmartFlow

SmartFlow is a traffic simulation and decision-support capstone for two intersections in Tagum City. It lets students, researchers, and traffic-planning reviewers test road closures, compare signal controls, and inspect how simulated traffic changes under the same demand.

[Official landing page](https://johnfelanthony.github.io/Capstone-SmartFlow/) · [Windows installer](https://johnfelanthony.github.io/Capstone-SmartFlow/#download) · [System demo](https://johnfelanthony.github.io/Capstone-SmartFlow/#demo) · [User manual](https://johnfelanthony.github.io/Capstone-SmartFlow/#guides)

## Features and roles

| Module | What you can do |
| --- | --- |
| Dashboard | Run or replay a simulation on the 2D map. Pause, resume, change playback speed, and inspect signal phases, queue lengths, and performance. |
| Scenarios | Choose Site A or B, configure vehicle and pedestrian demand, pick control settings, schedule or apply directional closures, and record or save an experiment. On `main`, choose **Peak traffic** for the bundled site counts. |
| Route Planner | Pick an origin and destination, select a road direction on the map, and preview or undo a closure. Save the result as a scenario when your permissions allow it. |
| Runs & Reports | Browse completed and recorded runs, replay compatible recordings, and export results. |
| Compare Runs | Play compatible recordings side by side, compare delay, queues, throughput and unfinished trips, and export a PDF report. See the [metric catalog](simulation/metric_definitions.json). |
| RL Training | Train Q-learning, Deep Q-learning, or PPO for one selected junction. Inspect jobs and evaluate, resume, import, or export compatible models where supported by the build and role. |
| Settings and Help | Manage account and workspace preferences available to your role and find in-app operating guidance. |
| User Management and Role & Access Control | Administrators manage accounts, approve registrations, and review or change role permissions. |
| Audit Logs and Backup & Restore | Administrators review activity and create, verify, and restore workspace backups. |
| Field Observer and Road Editor | Separate tools for reviewing field counts and preparing road geometry. See the [Field Observer guide](tools/field_observer/README.md) and [Road Editor guide](tools/road_editor/README.md). |

**User:** Sign in and use traffic and research tools allowed by your assigned permissions. **Administrator:** Also manage users, access rules, activity logs, and backups. The Windows download supports email verification, temporary passwords for invited users, and password recovery after an administrator configures the sender. The demo also shows live notifications from a newer development build. The public Windows source branch predates those email and notification changes. [Windows development source](https://github.com/JohnfelAnthony/Capstone-SmartFlow/tree/codex/desktop-version)

## Install SmartFlow Desktop

- **Requirements:** Windows 11 x64, about 2 GB of free space for setup, and the Microsoft Edge WebView2 Runtime. Keep more free space for saved recordings, models, and backups.
- **Installation:** Open the [Windows installer](https://johnfelanthony.github.io/Capstone-SmartFlow/#download), finish setup, and open **SmartFlow** from the Start menu. The public installer is unsigned version **0.2.4-dev**.
- **First launch:** Set the local administrator password when prompted. Sign in, then open **Scenarios** or try the bundled starter recordings in **Compare Runs**.
- **Connectivity:** Simulation, playback, and training run locally. Downloading the installer, sending account email, and using optional online map tiles require an internet connection. [Installation and troubleshooting](https://johnfelanthony.github.io/Capstone-SmartFlow/#guides)

## Run from source

The interface uses React, TypeScript, Vite and Canvas 2D. FastAPI serves the native Python simulation and RL workflows. SQLite stores application records, with recordings and models stored as local files. The Windows package adds a native launcher and WebView2 shell.

Use Python 3.13, Node.js 22.12 or a newer 22.x release, and npm. Run the commands from the repository root:

```powershell
npm ci
npm run venv:create
npm run venv:install
```

For a fresh local database, choose a bootstrap password in the API terminal before the first start:

```powershell
$initialPassword = Read-Host "Choose the initial SmartFlow administrator password" -AsSecureString
$env:SMARTFLOW_BOOTSTRAP_ADMIN_PASSWORD = [System.Net.NetworkCredential]::new("", $initialPassword).Password
npm run api
```

In another terminal, run `npm run dev`. Open the URL printed by Vite, normally `http://localhost:5173`, and sign in as `admin` with the password you chose. The API listens on `http://127.0.0.1:8000` by default.

### Database and configuration

SQLite creates `data/smartflow.db` on first startup, initializes tables and a local administrator, and seeds starter scenarios. Existing databases keep their accounts and data. Back up the database and its artifacts together before an update.

- Copy [.env.example](.env.example) to `.env.local` if you need a different frontend API URL. Vite loads that file.
- Set `SMARTFLOW_*` values in the API process environment. Common settings include `SMARTFLOW_DB_PATH` for an isolated database, `SMARTFLOW_BOOTSTRAP_ADMIN_PASSWORD` for first startup, and `SMARTFLOW_SECRET_KEY` for the session secret.
- Set a private session secret and configure HTTPS, exact allowed origins, and persistent storage for a hosted service. Use the [deployment guide](deploy/README.md) and [production environment template](deploy/production.env.example). Use one API worker because simulation and training state are process-local.

### Verification

```powershell
.venv/Scripts/python.exe -m pip install -r requirements-dev.txt
.venv/Scripts/python.exe -m pytest tests -q
npm run check:api
npm run lint
npm run test:visualization
npm run build
```

Run integration checks with an isolated SQLite database. To rehearse a clean rebuild in a new directory, run `.venv/Scripts/python.exe tools/verify_standalone.py tmp/team-install-check`. See [progress and handoff](docs/PROGRESS_AND_HANDOFF.md) for dated test and release evidence.

## Repository and study scope

| Path | Contents |
| --- | --- |
| `src/`, `public/` | Interface, Canvas map, frontend tests, and public assets |
| `backend/`, `services/` | API, simulation runtime, reporting, and backup services |
| `simulation/` | Native traffic engine, routing, and RL environments |
| `data/networks/`, `data/scenarios/`, `data/sites/` | Bundled networks, scenarios, and reproducible study inputs |
| `tools/`, `tests/` | Research and maintenance tools, with backend tests |
| `docs/`, `deploy/` | Project documentation and deployment instructions |

Site A is the Public Market junction. Site B is the CitiHardware highway junction. Each site's demand is based on one 16-minute traffic count with assumed route choices. The simulated networks and results are scenario-based, with field calibration and independent validation outside this study. Reinforcement learning controls a selected junction's signals. Route planning follows a separate road graph algorithm. Geometry uses [OpenStreetMap](https://www.openstreetmap.org/copyright).

[Project overview](docs/PROJECT_OVERVIEW.md) · [Architecture](docs/ARCHITECTURE_AND_PLAN.md) · [Research method](docs/RESEARCH_METHOD.md) · [Maintainer instructions](AGENTS.md)

## Development team

Davao del Norte State College, Institute of Computing · BSIT 4D

- **Johnfel Anthony Caredo** · Programmer
- **Karen Solano** · Project Manager
- **Prille Vincent Salibay** · System Analyst
