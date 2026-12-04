# SmartFlow project history and migration record

> **Scope update — October 24, 2026:** Emergency vehicles, emergency priority, emergency metrics and emergency RL features are excluded from SmartFlow by the owner’s decision. Any earlier descriptions below are historical and do not define current functionality. Current simulation classes are car, motorcycle, tricycle, bus and truck. Original manuscripts and research artifacts are preserved. See the October 24 scope decision in the architecture document.


Recorded: **September 23, 2026 (Asia/Singapore)**. This is a portable snapshot for moving the `SmartFlow` folder away from its parent `trapik2` folder. It preserves what the project proposed, how the manuscripts changed, what each codebase contains, what has actually been tested, and what remains unfinished.

The sections below preserve the research and software decisions. The full manuscripts and transcriptions are retained in the team's research archive.

This record does not move either codebase, delete the parent folder, or declare the capstone finished. It is a historical companion to the four maintained working documents: [README](README.md), [project overview](docs/PROJECT_OVERVIEW.md), [architecture and plan](docs/ARCHITECTURE_AND_PLAN.md), and [progress and handoff](docs/PROGRESS_AND_HANDOFF.md).

## 1. Orientation: two codebases and three stages of the project

**`trapik2` is the older project workspace. `SmartFlow` is the newer application nested inside it.** The two contain similarly named Python modules, databases, models and generated artifacts, but their current runtimes are different. A filename such as `simulation/engine.py` or the mere presence of a `sumo/` folder does not identify the active engine.

| Stage | Research/software direction | Meaning today |
| --- | --- | --- |
| Original Chapters 1–2 | Agent-based traffic simulation emphasizing autonomous vehicle/pedestrian behavior and RL signal optimization, using SUMO/TraCI. | Original proposal and historical requirements. |
| Revised Chapters 1–2 | Data-based simulation, signal optimization/planning, adaptive routing, closures and event scenarios; the signal controller is the RL learning agent. Still specifies SUMO/TraCI and local use. | Current supplied manuscript, incorporating the owner's reported defense revisions. |
| Later project decisions and current code | React and Canvas 2D with FastAPI and a custom Python engine. Two bounded Tagum study networks. Routing is separate from selected-junction RL. | See the current [project overview](docs/PROJECT_OVERVIEW.md). |

The revised manuscript did **not** remove SUMO. That was a subsequent owner decision. Likewise, a connected five-junction simulation does **not** mean RL currently coordinates all five junctions.

```text
Original workspace: trapik2/
  app.py -> Dash/Flask -> services/simulation_service.py
         -> simulation/sumo_engine.py -> SUMO + TraCI
  pages/ + callbacks.py + assets/three-bridge.mjs
  SQLite + saved models + evaluations + recordings

Current application: SmartFlow/
  src/ -> React/TypeScript/Vite + Three.js
       -> backend/main.py -> backend/simulation_runtime.py
       -> simulation/traffic_engine.py (native-3)
  data/networks/ -> cached OSM + versioned study graph
  Python RL/headless tools + SQLite + recording/replay
```

Both folders have their own `.git` directories. SmartFlow's inspected Git root is SmartFlow itself. Its current uncommitted native-engine work is newer than the last committed entry (`4e3d3e4`, dated September 14, 2026, “Improve Change Password”). Copying only a committed revision would therefore omit current progress.

## 2. Sources, dates and historical accuracy

All page numbers in this record mean **one-based PDF page positions**, including the title page.

| Source | Date / extent | How to interpret it |
| --- | --- | --- |
| Original `SMARTFLOW_CHAP1_AND 2.docx.pdf` | Cover: June 2026; 73 PDF pages; observed file modification: September 10, 2026, 09:53:36 +08:00. | Original supplied manuscript. Cover and modification dates describe different events. |
| Revised `FINAL_SIGURO_CHAPTER1_AND_2.docx.pdf` | Cover: June 2026; 74 PDF pages; observed file modification: September 21, 2026, 21:46:39 +08:00. | Revised supplied manuscript. The unchanged cover month does not make it the same draft. |
| Parent `docs/SMARTFLOW_Codebase_Status.md` | Internally generated May 30, 2026; last updated June 4, 2026. | Historical Dash/SUMO status, not a September native-engine release certificate. |
| Parent `smartflow_documentation_report.md` | File modified September 21, 2026, 20:32:18 +08:00; body describes June 2026 status. | Index/synthesis of older documents. Its “fully functional” language and largely planned React status need qualification. |
| Cached OSM extract | Retrieval recorded September 21, 2026, 14:10:12 UTC. | Date of map retrieval, not a traffic survey or proof of actual signal/lane conditions. |
| Current planning discussion | Owner reported roughly 35 days remaining on September 22. | Provisional window September 23–October 27; exact submission/defense deadline unconfirmed. |
| This implementation/archive checkpoint | September 23, 2026. | Current source inspection and verification described below. |

The PDF metadata exposes document titles and Google Docs/Skia producer information, but no explicit creation/modification date was present in the inspected metadata fields. File timestamps are recorded as observed, not treated as proof of the exact defense or revision date.

No separate panel-recommendation document was identified among the root project documents inspected for this archive. The owner states that the revised PDF reflects panel suggestions. The comparison below records **observable manuscript changes**; it does not invent verbatim panel comments or assign a particular change to a named panelist.

Corrections to the earlier documentation report:

- The parent has **30 Python test files containing 176 test methods**, counted from source. “30 test suites” is not a captured current pass result. The old suite was not rerun for this record.
- The React application is substantially beyond the old scaffold-only description: pages, APIs, streaming, native geometry, recording and RL adapters exist.
- SmartFlow's active engine no longer uses SUMO/TraCI. Historical modules and assets still remain in the folder.
- Existing models, reports and timeline files demonstrate prior development activity. Their presence alone does not prove calibrated research results or compatibility with the current engine.

## 3. Original and revised Chapter 1: what changed

### Original Chapter 1

Original title: **SMARTFLOW: AN AI-DRIVEN AGENT-BASED SIMULATION OF AUTONOMOUS VEHICLES AND PEDESTRIANS WITH REINFORCEMENT LEARNING–BASED TRAFFIC SIGNAL OPTIMIZATION**.

Chapter 1 occupies original PDF pages **2–22**. It contains the background, objectives, significance, scope/limitations, related literature and studies, comparison table, and definitions. The literature review is inside Chapter 1; Chapter 2 is the methodology.

The original problem is proactive traffic analysis at a selected high-volume Tagum intersection and adjacent roads: test congestion and disruptions before physical implementation. It emphasizes heterogeneous vehicle and pedestrian agents, scenario-based demand, and an RL signal controller operating in SUMO through TraCI. Its five specific objectives, on page 6, are summarized as:

1. Model a selected Tagum intersection, its road layout, traffic patterns and pedestrians.
2. Represent vehicles/pedestrians as autonomous entities with heterogeneous behavior and interaction.
3. Generate traffic dynamically from configurable scenarios and demand.
4. Implement adaptive RL traffic-signal control.
5. Evaluate densities, pedestrians, emergencies, closures, construction and accidents.

The original scope also discusses aggressive driving, inconsistent lane discipline, delayed reactions and non-compliant pedestrian movement (page 9). These are **proposal claims**, not proof that either codebase implemented all of them. The current native engine's mixed vehicle dimensions and speeds do not fulfill those richer behavioral claims by themselves.

The original excludes live CCTV/GPS/sensor ingestion, physical signal actuation and a citywide model. It describes simulation-generated “real-time” metrics, not a live feed from Tagum roads. Performance improvements mentioned in the background belong to cited literature; they are not measured SmartFlow outcomes.

### Revised Chapter 1

Revised title: **SMARTFLOW: A Simulation-Based Approach to Traffic Signal Optimization and Adaptive Routing Using Reinforcement Learning**.

Chapter 1 occupies revised PDF pages **2–24**. The six objectives appear on page 5:

1. Model a specific real-world Tagum intersection using road maps, traffic statistics and geographical features.
2. Use actual traffic data to represent traffic volume and conditions.
3. Provide an interface to configure traffic parameters and signal-system settings.
4. Test closures and roadway changes and assess rerouting options.
5. Model event scenarios such as peak periods, holidays and closures.
6. Use RL for traffic-signal learning and information about signal arrangements.

The revised scope (pages 7–9) explicitly identifies the **signal controller as the learning agent**. Vehicles and pedestrians are traffic entities generated from supplied conditions/data. It includes a selected intersection with connected junctions/roads, evaluation of existing and proposed signals, and intersections that may currently be unsignalized. The project remains a bounded simulation study, not all of Tagum or a physical signal-installation project.

New or expanded literature topics include traffic-data-based simulation, road closures/rerouting, event-based simulation, and simulation-based signal planning (pages 11–13). The related-systems table adds these planning/data dimensions (pages 21–22).

### Chapter 1 comparison

| Topic | Original | Revised | Effect on current delivery |
| --- | --- | --- | --- |
| Main framing | Autonomous agent behavior plus adaptive signals. | Simulation-based planning, signals and routing. | Prioritize defensible experiments and decision support. |
| Learning agent | Wording strongly emphasizes autonomous vehicles/pedestrians; signal RL is also described. | Explicitly the signal controller; road users are simulated entities. | Do not claim every car/pedestrian is a trained AI agent. |
| Demand evidence | Configurable/scenario demand and field-inspired modeling. | Actual local traffic data is an explicit objective. | Synthetic examples cannot fulfill the observed-data requirement alone. |
| Geography | One intersection and adjacent roads. | Selected intersection plus connected junctions/roads. | Five connected junctions are a bounded implementation choice requiring final study-boundary agreement. |
| Road changes | Disruption testing. | Closures, road modifications and rerouting analysis. | Preserve connectivity, event timing, routes and comparative outcomes. |
| Events | Variable densities and disruptions. | Explicit peak/weekend/holiday/event scenarios. | Demand windows exist; actual event inputs still need evidence. |
| Signal planning | Optimize existing simulated signal operation. | Also examine proposed signal placement/configuration, including unsignalized locations. | Configurable control modes are a foundation, not an automatic placement optimizer. |
| Technology | SUMO/TraCI. | Still SUMO/TraCI. | Later native-engine decision requires another manuscript alignment pass. |
| Physical deployment | Excluded. | Excluded, with engineering review needed before real implementation. | Hosting a website does not authorize or demonstrate road-system deployment. |

The revised title can suggest RL-based routing, while the revised scope says RL focuses on signal operation. The owner later allowed routing to use a separate algorithm. The final title, objectives, diagrams and implementation description should explain that separation consistently. Required RL coverage and mandatory algorithm comparisons remain open academic questions.

## 4. Original and revised Chapter 2: what remains and what needs alignment

Original Chapter 2 is on PDF pages **23–69**, followed by references on **70–73**. Revised Chapter 2 is on pages **25–70**, followed by references on **71–74**.

Both describe a **hybrid Waterfall/Agile methodology**: structured planning, analysis and design, followed by iterative implementation, testing/evaluation and refinement. Both include project-team organization, work breakdown, a Gantt chart, architecture, conceptual framework, functional/non-functional requirements, use cases, context/data-flow diagrams, ERD/data dictionary, technologies, testing, security and maintenance.

| Area | What the supplied chapters say | Current interpretation / gap |
| --- | --- | --- |
| Architecture | User/dashboard, SUMO simulation, Python/TraCI communication, RL/PyTorch, SQLite, outputs. | React/FastAPI now fronts a native Python engine. Replace obsolete SUMO/TraCI paths in the eventual revised manuscript. |
| Data process | Collect, preprocess and extract simulated traffic features for learning/evaluation. Revised text strengthens use of actual traffic inputs. | Separate raw field observations, derived demand, simulation outputs and learned artifacts. Import capability is not calibration. |
| Learning | Signal state/action/reward interaction; comparison against fixed-time control. Both specifically discuss PyTorch DQN (original page 59; revised page 60). | QL, DQL/DQN and PPO code exists, but the manuscripts do not by themselves prove that every algorithm is mandatory for defense. |
| Inputs/outputs | Scenario/disruption configuration, lifecycle commands, signals, metrics, reports and controller comparisons. Revised conceptual framework includes validated roads/data, rerouting and signal-planning outputs. | Preserve complete config and provenance and expose actual controller identity. |
| Database | Conceptual entities for accounts, scenarios, road constraints, signal modes, runs, metrics, RL outputs and reports. | Implemented SQLite schemas also include roles, sessions, audits, model registry and training jobs; they are not a literal one-to-one copy of the conceptual ERD. |
| Testing | Functional/integration tests, scenario tests, RL reward/convergence/stability and traffic metrics; a system test plan. | Automated smoke/regression results establish software behavior, not that RL improves real traffic. |
| Quality/security | Access control, local data protection, logs, backups, input validation and maintenance plans referencing ISO frameworks. | These are intended practices; neither document establishes certification or a completed hosted-security assessment. |
| Operations | Local desktop environment and locally stored data. | Local web operation remains possible; online hosting is a later direction with unresolved provider and concurrency limits. |

The revised Chapter 2 is an evolution of the same design rather than a complete technology rewrite. Its diagrams still contain SUMO/TraCI. Its requirements put more weight on confirmed traffic data, storage consistency, secured configuration and repeatable runs with unchanged inputs. Its Gantt chart is a manuscript planning artifact, not evidence that each phase has been completed or a replacement for the September 35-day delivery plan.

## 5. Progress of the older trapik2 codebase

Paths in this section are relative to the **old parent root**, which may be left behind after relocation. The descriptions below preserve its role without requiring those links to remain available.

| Area | Evidence in the old codebase | Status and qualification |
| --- | --- | --- |
| App and navigation | `app.py`, `layout.py`, `callbacks.py`, `pages/`, `components/`. | Substantial Dash/Flask application; this is not the React entry point. |
| Accounts/admin | `auth.py`, `database.py`, login/register/change-password and user/role/audit/backup pages. | Implemented source and historical tests. No new security certification or full rerun in this archive pass. |
| Scenarios | `pages/scenarios.py`, scenario service, SQLite scenario records. | CRUD, official/custom/archive states and selected intersection inputs. |
| Traffic runtime | `services/simulation_service.py` imports `SumoSimulationEngine`; `simulation/sumo_engine.py`, `sumo_state.py`, `sumo_config.py`. | Active old simulation depends on SUMO/TraCI. The service includes shared-engine/session ownership logic. |
| Map assets | `sumo/Tagum_1`, `sumo/Tagum_2`, older `sumo/intersection_1`. | Two named study asset sets exist. The Tagum 3 document is a placeholder contract; no `Tagum_3` directory was present. |
| Rendering | Three.js bridge, canvas renderers, visual-network exporter, generated geometry. | Geometry-backed 2D/3D infrastructure. Old app also references external CDNs. |
| Recording/replay | Timeline generator/playback engine, generated JSONL/gzip, Compare Runs page. | Established historical workflow with saved artifacts. |
| RL | Gym environment, state/reward, QL/DQL/PPO training, checkpoint/resume, model loaders, CLI evaluation and training page. | Offline training/evaluation pipeline exists. June status identifies full live model selection and research-scale generalization as unfinished. |
| Reporting | Runs/Reports and Compare pages; report/evaluation files. | Prior report/export work exists; do not label every historical artifact a validated result. |
| FastAPI bridge | Parent `backend/` also exists and imports the SUMO engine. | An earlier bridge coexists with Dash; it is distinct from SmartFlow's later native API. |
| Earlier custom simulation | `simulation/engine.py`, vehicles, pedestrians and controller modules. | Older reference/test implementation predating the active SUMO path; it is not the current new native engine. |
| Tests | 30 files, 176 methods from AST inspection. | Inventory only; old runtime and old suite were not rerun. |

Observed old artifact inventory: 24 files under `data/models/`, four evaluation files, 57 timeline-directory files, five generated report files and three backup files. Counts include sidecars/compressed variants; they are not counts of independently validated experiments. The old model registry contains absolute paths back into trapik2, and old training-job log paths are also absolute. Preserve that workspace as historical evidence if those results matter.

The older codebase implemented much of the original application's workflow. It does **not** prove that the original ambitious behavioral models, local calibration, generalizable RL improvement or final research evaluation were completed.

## 6. Progress of the newer SmartFlow codebase

Paths here are relative to the **SmartFlow folder being retained**.

| Area | Current implementation | Remaining qualification |
| --- | --- | --- |
| Frontend | React/TypeScript/Vite, Three.js; dashboard, scenarios, training, runs/reports, comparison and admin pages. | Current engine pass did not rebuild or visually verify the frontend; previous browser/build evidence predates some changes. |
| API | FastAPI routes, auth bridge, scenario/run persistence, WebSocket frames, native runtime. | One shared process-local live engine remains. Independent concurrent operators and hosted ownership/security still need acceptance work. |
| Map/network | Cached OSM extract and `data/networks/tagum_network.json`; five junctions, 12 road segments, 24 directed lanes. | Lane widths/counts, signals, turns and demand need field validation. Map geometry is not actual traffic data. |
| Native traffic | `simulation/traffic_engine.py`, version `native-3`; 0.1-second stepping, IDM-style following, hard gaps, connected turns, downstream storage and exclusive junction reservations. | One vehicle reserves the whole junction; no lane changing/overtaking/motorcycle filtering. Capacity realism remains a research risk. |
| Vehicles/pedestrians | Different vehicle dimensions/speed factors; pedestrian crossings and waiting; emergency service requests through safety rules. | These are modeled behaviors, not calibrated local behavior or independently trained agents. |
| Scenarios/events | Complete native configuration, signal plans/offsets, scheduled demand, trips/CSV, mixed vehicles, lane closures/reopenings and speed restrictions. | Real observations and a final data-collection protocol are still needed. Legacy detailed disruption JSON is rejected explicitly until migrated. |
| Routing | Travel-time/queue costs, connectivity and supplied turn restrictions; closure avoidance and congestion rerouting with a threshold/cooldown. | Separate from signal RL; arbitrary browser-based road editing/import is unfinished. |
| RL | QL, DQL/DQN and PPO adapters, 30-value observations and five service actions; training/save/load/inference and compatibility checks. | One selected junction is controlled. Smoke training establishes execution, not quality, optimality or coordinated network learning. |
| Metrics/evidence | Vehicle/pedestrian waits, queues, throughput, travel time, speed/density, pending/dropped/unfinished demand and conservation diagnostics. | Research must report the unfinished population and avoid conclusions from reward or completed trips alone. |
| Recording/evaluation | JSONL/gzip, manifests, replay, complete-input comparison signatures, headless experiments, saved-scenario training/evaluation tools. | Current tests cover representative paths; full browser/research release acceptance remains. |
| Historic assets | Old SUMO modules/assets, copied model/report/evaluation files still exist. | Retained history is not an active SUMO dependency or a current native result. |

### What the September 23 continuation changed

The owner resumed Python engine work after the documentation review. Before changes, the existing **27-test suite passed**. The continuation then addressed additional gaps and introduced `native-3`:

- Scenario updates preserve omitted fields, including `engine_config`; supplying an explicit object replaces it, and `{}` clears it. This protects older clients that omit native settings. The React types/editor still need a deliberate native-settings UI.
- Nested malformed configuration now raises validation errors instead of reaching uncontrolled type errors. Nonempty legacy disruption fields produce migration guidance rather than being silently ignored.
- Scheduled closures are applied before arrivals at the same timestamp, including time zero; failed demand scheduling preserves prior engine state.
- A blocked all-way-stop exit no longer prevents an unrelated usable exit from receiving service.
- RL minimum holds respect the controlled junction's limits without changing other junctions; requests to control a different junction are rejected. Policy decisions and safety intervention information are recorded separately.
- Runtime policy metadata includes an artifact content hash, and registered model identity is attached to live/recorded results. Evaluator and headless paths share native policy stepping.
- Failed playback validation does not interrupt a live run. Startup failure does not allocate an orphan running record. Manual completion finalizes stored metrics immediately; live scheduling accounts for computation time.
- Recording initialization failures are persisted as errors. Playback validates recorded version, continuity, frame count and completion. Render frames preserve closed-lane IDs and expose entity counts/limits.

These behavior changes alter the experiment contract. **SUMO-era and `native-2` models/recordings must not be reused as `native-3` experiments.** Retain them as historical artifacts; regenerate compatible models/recordings for new evaluation. Do not edit metadata to bypass compatibility checks.

### Captured verification at this checkpoint

All commands below ran from SmartFlow on September 23, 2026. Integration tests use temporary databases/artifacts; this verification did not use the main research database for test writes.

| Check | Captured outcome |
| --- | --- |
| `.venv/Scripts/python.exe -m unittest discover -s tests -v` before continuation | 27 tests passed in 79.577 seconds. |
| New engine regressions, targeted run | Seven passed. |
| Full suite after continuation | **40 tests passed in 72.961 seconds**, across five files: 7 core, 12 experiment, 12 integration, 2 learning, 7 regression methods. |
| Learning coverage within that suite | Actual short QL/DQL/PPO training, save/load and inference; Gym environment checks. No model-quality claim. |
| API/evidence coverage | Scenario preservation/clear/rejection, safe bad-playback handling, startup failure, manual completion, JSON export provenance, recording failure, and matched headless/evaluator results. |
| `npm run check:api` | Passed Python compilation. This command is not a frontend build. |
| `git diff --check -- backend simulation services tools tests` | No whitespace errors in the tracked diff; Git emitted line-ending notices. |
| Native peak-event CLI, seeds 11/22/33 | Three completed synthetic experiments, each 20 seconds of warmup plus 300 measurement seconds. Both vehicle and pedestrian conservation errors were zero. |

The synthetic CLI output is at `data/generated/experiments/native3_checkpoint_20260923.json`. It is ignored by Git under the current rules, so a source-only clone will not include it unless deliberately retained.

| Seed | Requested vehicles | Lifetime completed | Unfinished at cutoff | Dropped | Vehicle / pedestrian conservation error |
| --- | ---: | ---: | ---: | ---: | --- |
| 11 | 100 | 20 | 80 | 0 | 0 / 0 |
| 22 | 108 | 23 | 85 | 0 | 0 / 0 |
| 33 | 117 | 28 | 89 | 0 | 0 / 0 |

These are accounting checks for a synthetic fixed-time scenario, not measured Tagum traffic or evidence of RL improvement. The many unfinished trips matter and must remain visible. Passing conservation does not resolve the simplified junction-capacity assumption.

### Progress against the chapters

“Implemented/tested” below refers to specified software evidence, not fulfillment of the whole research objective.

| Requirement | Older trapik2 progress | Current SmartFlow progress | Evidence still needed |
| --- | --- | --- | --- |
| Original objective 1 / revised objective 1: local road environment | SUMO map assets and visual export for Tagum 1/2. | Connected five-junction OSM-derived graph; geometry/connectivity tests. | Final study boundary, field-checked lanes/turns/signals and map assumptions. |
| Original objective 2: heterogeneous autonomous road users | SUMO/TraCI entities and older agent-oriented code/docs. | Mixed vehicle dimensions/speeds, following, protected pedestrian crossings. | Do not claim learned road-user behavior, noncompliance, filtering or overtaking without implementation and evidence. Revised scope narrows this claim. |
| Original objective 3 / revised objective 2: traffic inputs | Configurable density/scenario generation. | Seeded arrivals, demand windows, explicit trips and CSV/provenance support. | Actual dated counts, turning/OD estimates, calibration and held-out data. |
| Revised objective 3: configurable interface | Dash scenario/control workflows. | React/API workflows; native API round trips tested. | Browser native-settings editing, model selection and complete UI acceptance. |
| Original objective 5 / revised objective 4: disruptions/rerouting | SUMO disruption configuration and scenario infrastructure. | Closures/reopening, slowdown events, alternative routes and custom graph path in Python. | Calibrated closure cases, defined roadway-change comparisons and a user-facing editor if required. |
| Revised objective 5: event scenarios | Density/disruption scenario support. | Additive time windows and synthetic peak/construction/recovery example. | Observed/justified event schedules, holiday assumptions and comparative evaluation. |
| Original objective 4 / revised objective 6: RL signals | Offline QL/DQL/PPO train/evaluate/replay pipeline. | Native training, model binding, inference and protected actions pass smoke checks. | Research-quality training, held-out comparisons, required junction coverage and adviser-approved protocol. |
| Revised signal-placement purpose | Existing intersection signal operation. | Per-junction signal plans and simplified all-way-stop alternative. | Credible unsignalized baseline, candidate placements, calibration and justified findings; no automatic optimal-placement result exists. |
| Chapter 2 persistence/reporting | SQLite, timelines, reports and comparison infrastructure. | Current provenance and representative save/replay/export tests. | Complete browser acceptance, result reproducibility on another machine and final manuscript tables. |
| Chapter 2 deployment/security/maintenance | Local Dash assumptions and historical guardrails. | Local native API/UI foundations. | Hosted ownership/session/resource limits, recovery rehearsal and deployment verification. |

No defensible overall “percentage complete” can be calculated from file counts. The software foundation is substantial; final data validation, calibrated model validity, research evaluation, UI integration and deployment are separate unfinished deliverables.

## 7. What to preserve when moving SmartFlow

The purpose of this section is to avoid leaving unique evidence behind. **No relocation, deletion, database rewrite or paid hosting action has been performed by this record.**

1. **Keep a complete checkpoint of both folders before moving.** Preserve SmartFlow's uncommitted and untracked work as well as its own `.git`. Keep the old parent as an archive until the relocated app and needed research evidence have been verified.
2. **Copy the SmartFlow source and keep a separate research archive.** Preserve the original and revised manuscripts with the study evidence.
3. **Preserve source and reproducible inputs:** `src/`, `public/`, `backend/`, `simulation/`, `services/`, `tools/`, `scripts/`, `tests/`, configuration/entry-point files, npm lockfile, Python requirements, and `data/networks/` plus `data/scenarios/`.
4. **Back up data/artifacts separately.** The current Git ignore rules exclude the main SQLite database, backups, models, `data/generated/` and `assets/generated/`. A Git push or fresh clone alone is not a full research backup. Stop writers and make a coherent database/artifact backup; do not copy only an actively changing SQLite file while ignoring its journaling state.
5. **Preserve unique older evidence deliberately.** The parent has more timeline-directory files than SmartFlow (57 versus 51 at inspection). Models/evaluations may be copied historical artifacts; matching file counts or sizes are not proof that all content is identical. Preserve the old source, database and approximately 661 MB of old timelines separately if the project still needs them.
6. **Recreate environment dependencies at the destination.** Use the existing `package-lock.json`, `requirements.txt` and `requirements-dev.txt`; rebuild `.venv` and install Node dependencies. Existing `.venv`, `node_modules`, caches and `dist/` are replaceable environment/build outputs, not the authoritative source. Do not depend on moving a Windows virtual environment unchanged.
7. **Launch from the new SmartFlow root.** Core config and network paths resolve within SmartFlow, but some recording/report paths are relative to the working directory. Review environment overrides such as `SMARTFLOW_DB_PATH`, API/frontend addresses and model/artifact paths before starting. Keep secrets private and provision them separately.
8. **Check database references after relocation.** The inspected current main database had 18 nonempty model paths, 21 timeline paths and three training-log paths; these were relative, with no detected parent-folder references in those fields. This is a scoped check, not a guarantee that every string in every database/config/artifact is portable. The old database had absolute model/log paths back to trapik2; do not overwrite the current database with it as a shortcut.
9. **Regenerate current native models/recordings as needed.** Historic SUMO assets can stay archived. They are neither native model inputs nor compatible `native-3` policies. Do not mistake copied old evaluation reports for new-engine results.
10. **Verify the destination before retiring the parent:** Python suite, API compilation, frontend build, login, native configure/start/pause/stop, recording/replay, report export, and one headless experiment. Check that the process uses the new database and source location. A fresh-location test has not yet been performed.

Initial commands, from the relocated SmartFlow root:

```powershell
npm ci
npm run venv:create
npm run venv:install
.venv/Scripts/python.exe -m pip install -r requirements-dev.txt
.venv/Scripts/python.exe -m unittest discover -s tests -v
npm run check:api
npm run build
```

Start the API with `npm run api` and React in another terminal with `npm run dev`. Use README for the current configuration requirements. Native operation does not require installing SUMO; directly invoking retained historical SUMO modules does.

## 8. Decisions and work that remain open

- **Academic scope:** confirm the exact deadline, final roads/junctions, whether RL controls one junction or multiple/coordinated junctions, and which algorithms the panel requires. The owner explicitly said the RL scope was unclear.
- **Actual data:** collect/obtain dated vehicle/pedestrian counts, turning movements or OD estimates, queues/travel observations, road/signal details and provenance. Separate calibration data from evaluation data.
- **Model validity:** test discharge/capacity and traffic plausibility, especially the whole-junction reservation simplification and single modeled lane per direction. Data collection cannot be replaced by OSM import or visual polish.
- **Research results:** define a fair fixed-time baseline, matched arrivals, warmup/window semantics, repeated seeds, uncertainties, incomplete trips, and signal-versus-routing comparisons. Negative or inconclusive results remain valid findings.
- **Application completion:** native settings/model selection in the React workflow, current 3D geometry/constraint display checks, full browser build/workflow acceptance, and bounded online operation.
- **Manuscript alignment:** replace obsolete SUMO/TraCI design claims with the native architecture; explain the separate routing algorithm, actual study boundary, controller scope, data provenance, limitations and current database schema. Do not alter the archived original/revised texts to pretend these later changes were already present.
- **Claims needing care:** the revised title and scope must agree about routing/RL; literature performance percentages are not SmartFlow results; referenced ISO practices are not certification; signalized-versus-stop experiments are not a civil-engineering installation recommendation.

The 35-day delivery plan prioritizes one complete reproducible experiment workflow, early scope/model/data gates and a five-day submission buffer. This history records progress; it does not authorize expanding into a citywide simulator or changing academic requirements without an explicit decision.

## 9. Manuscript source records

| Source | Pages | SHA-256 |
| --- | ---: | --- |
| Original Chapters 1 and 2 | 73 | `da1098b0b8b0adcc5e195c12bddef1e7c3c968f1506831ee6d02a45de76bca61` |
| Revised Chapters 1 and 2 | 74 | `662779c2c50c78b3aadf9cdb8664fe5636ed2c3270ef5206e36c906fab57a7c6` |

On September 23 the copied PDFs matched the parent originals by SHA-256, and the text transcriptions matched all 147 extracted pages. The team retains those source documents and transcriptions in its research archive.
