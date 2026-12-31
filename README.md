<div align="center">

# 🏢 TheAgent Corporate

**An architectural 3D corporate headquarters for real-time multi-agent AI orchestration, live session terminals, boardroom debates, Kanban sprint boards, and token-cost telemetry.**

*Zero install. Zero required API keys. Opens straight into a physically lit glass-and-walnut AI engineering headquarters directly in your browser.*

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://theagent-corporate.vercel.app)
[![Three.js](https://img.shields.io/badge/Three.js-0.188.0-049EF4?style=for-the-badge&logo=three.js&logoColor=white)](https://threejs.org/)
[![React](https://img.shields.io/badge/React-19.3.1-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-7.1.2-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8.4.6-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4.3.5-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Vitest](https://img.shields.io/badge/Vitest-5.1.2-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)](https://vitest.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-F59E0B?style=for-the-badge)](LICENSE)

[**Live Demo**](https://theagent-corporate.vercel.app) · [**Live Screenshots**](#-live-screenshots) · [**Why I Made This**](#-why-i-made-this-project) · [**Tech Stack (Deep Dive)**](#-tech-stack--exhaustive-deep-dive) · [**Under-the-Hood Micro-Explanations**](#-minor-engineering-details--why-they-matter) · [**Glossary**](#-complete-glossary-of-technical-terms) · [**FAQ**](#-frequently-asked-questions-faq)

<br />

<img src="docs/screenshots/01-overview-golden.png" alt="TheAgent Corporate — 3D HQ Overview in Golden Hour Lighting" width="100%" />

*Live production capture from [theagent-corporate.vercel.app](https://theagent-corporate.vercel.app) — Golden Hour preset looking across the central basalt-and-brass Holo-Core, both engineering wings, the glass-walled Executive Boardroom, and the procedural city skyline.*

</div>

---

## What this is, in plain words

A 3D office you can walk around in the browser. Six AI agents sit at six desks and run one job at a time: one agrees what to build, one designs it, one writes the code, one checks it, one writes the docs, one ships it. The work passes from desk to desk, and when a step is risky an agent stops and waits for a person to say yes.

Nothing to install and no key needed to try it. Open the link, press **Start a job**, and watch. A short introduction explains the room the first time you arrive, and the **What is this?** button brings it back. If you want the agents to plan a real job with a real model, add your own Google Gemini key in Settings; otherwise everything runs as a simulation inside your browser.

---

## 📖 Table of Contents

1. [Overview & Agent Roster](#-overview--agent-roster)
2. [What This Is, in Plain Words](#what-this-is-in-plain-words)
3. [Live Screenshots](#-live-screenshots)
4. [Why I Made This Project](#-why-i-made-this-project)
5. [Inspiration & Comparison with `dgexplores/agent-office`](#-inspiration--comparison-with-dgexploresagent-office)
6. [Features & Interactive Zones](#-features--interactive-zones)
7. [Architecture & Data Flow Diagrams](#-architecture--data-flow-diagrams)
8. [Tech Stack — Exhaustive Deep Dive](#-tech-stack--exhaustive-deep-dive)
9. [3D Graphics & Rendering Pipeline (Step by Step)](#-3d-graphics--rendering-pipeline-step-by-step)
10. [Minor Engineering Details & Why They Matter](#-minor-engineering-details--why-they-matter)
11. [Multi-Agent State Machine, Pricing Math & BYOK Gemini Mode](#-multi-agent-state-machine-pricing-math--byok-gemini-mode)
12. [Complete Glossary of Technical Terms](#-complete-glossary-of-technical-terms)
13. [Keyboard Shortcuts & Controls](#-keyboard-shortcuts--controls)
14. [Local Development, Testing & Deployment](#-local-development-testing--deployment)
15. [Project Structure](#-project-structure)
16. [Security & Privacy Model](#-security--privacy-model)
17. [Frequently Asked Questions (FAQ)](#-frequently-asked-questions-faq)
18. [Skills This Project Shows](#-skills-this-project-shows)
19. [Roadmap](#-roadmap)
20. [License](#-license)

---

## 🌟 Overview & Agent Roster

**TheAgent Corporate** turns abstract multi-agent AI orchestration into an **interactive, physically lit 3D corporate headquarters** running smoothly inside any modern browser. Instead of hunting through six terminal tabs or walls of raw JSON logs, you look across a modern glass-and-walnut engineering floor where six specialized AI agents collaborate in real time:

| Agent | Title | Department | Default Model | Primary Responsibilities | Branch |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Atlas** | Principal Architect | Systems Architecture | `gemini-2.5-pro` | System design, ADR specs, API contracts, latency budgets | `feat/arch-spec` |
| **Cipher** | Staff Engineer | Core Engineering | `claude-sonnet-4` | TypeScript, Three.js, refactoring, automated unit tests | `feat/core-runtime` |
| **Sentinel** | Security & QA Auditor | Trust & Verification | `gpt-4.1-mini` | Threat modeling, OWASP audits, Human-in-the-Loop gates | `sec/policy-audit` |
| **Nova** | Product Strategist | Product Intelligence | `gemini-2.5-flash` | PRD authoring, RICE prioritization, user synthesis | `plan/q1-roadmap` |
| **Relay** | DevOps & Release Lead | Platform Infrastructure | `claude-haiku-4` | CI/CD pipelines, Vercel edge rollouts, observability | `ops/edge-deploy` |
| **Muse** | UX & Docs Specialist | Design Systems | `gemini-2.5-flash` | UI finish polish, accessibility, technical documentation | `docs/architecture-guide` |

During every mission, agents:
1. Shift overhead **diegetic status halos** between calm standby, sky-blue execution, cyan boardroom collaboration, amber approval-needed, and emerald complete.
2. Stream live terminal logs simultaneously onto **3D dual-monitor desks** (via `CanvasTexture`) and the sleek **Live Session Terminal** drawer.
3. Fire **animated curved Quadratic Bezier data beams** across the atrium through the rotating central **Holo-Core**.
4. Synchronize issue states onto the **South Wall Kanban & Telemetry Command Display**.
5. Pause execution automatically at **Human-in-the-Loop (HITL) approval gates** until a human operator clicks **Approve & Ship** or **Request Changes**.

---

## 📸 Live Screenshots

Every screenshot below was captured directly from the live production deployment at [`https://theagent-corporate.vercel.app`](https://theagent-corporate.vercel.app) at `1440×900`.

### Golden Hour HQ Overview vs. Night Mode
| Golden Hour (Default) | Night Mode (Warm Interior + Skyline Glow) |
| :---: | :---: |
| <img src="docs/screenshots/01-overview-golden.png" alt="HQ Overview Golden Hour" width="100%" /> | <img src="docs/screenshots/02-overview-night.png" alt="HQ Overview Night Mode" width="100%" /> |
| Warm low-angle sunlight (`sunPos: [-28, 10.5, -20]`), amber horizon scatter, bright sky reflections across the glass curtain walls. | Deep zenith night sky (`#040711`), GLSL twinkling stars, darkened acoustic ceiling slats, elevated skyscraper window glow, and warm pendant task lighting. |

### Engineering Bay (Over-the-Shoulder Live Monitors) & Executive Boardroom
| Engineering Bay (`Bay` Preset) | Executive Boardroom (`Boardroom` Preset) |
| :---: | :---: |
| <img src="docs/screenshots/03-engineering-bay.png" alt="Engineering Bay Over-the-Shoulder View" width="100%" /> | <img src="docs/screenshots/04-boardroom.png" alt="Executive Boardroom View" width="100%" /> |
| Dual-monitor executive desks with live animated code/terminal `CanvasTexture` screens, brass lamps, aluminum laptops, and beam handoffs into the Holo-Core. | Clean interior view inside the glass boardroom: walnut table, champagne-brass inlay, leather seating, and giant live LED mission pipeline display. |

### Human-in-the-Loop Approval Gate & Sprint Kanban Board
| HITL Approval Gate + Live Session Terminal | 4-Column Sprint Kanban & PR Board (`B`) |
| :---: | :---: |
| <img src="docs/screenshots/05-agent-hitl-drawer.png" alt="Sentinel HITL Approval Gate and Live Terminal" width="100%" /> | <img src="docs/screenshots/06-kanban-board.png" alt="Kanban and PR Board Modal" width="100%" /> |
| When Sentinel hits a risky policy step, a soft vertical-gradient amber beacon lights up the desk and the approval gate stays pinned at the top of the drawer. | Create issues, filter priorities, inspect CI/PR status badges, advance columns, or dispatch any issue straight to a specific 3D agent. |

### Live Telemetry & Cost Analytics + Accessible 2D Command View
| Telemetry, Throughput Sparkline & Cost Breakdown | 2D Executive Command View (Fallback / Mobile) |
| :---: | :---: |
| <img src="docs/screenshots/07-telemetry.png" alt="Live Telemetry and Cost Analytics Drawer" width="100%" /> | <img src="docs/screenshots/08-2d-command-view.png" alt="2D Executive Command View" width="100%" /> |
| Real-time tokens/sec SVG sparkline (`vectorEffect="non-scaling-stroke"`), per-agent token & prompt-cache breakdown, and event bus log. | Clean accessible HTML/CSS grid that works effortlessly on mobile, screen readers, low-GPU laptops, or after a `webglcontextlost` event. |

---

## 💡 Why I Made This Project

I built **TheAgent Corporate** to solve three very real frustrations I hit repeatedly while designing and shipping AI products and multi-agent workflows:

1. **Multi-agent workflows are invisible and cognitively flat.**  
   In a real engineering team, you can glance across a room and immediately feel *who is focused, who is waiting for review, who is talking to whom, and what is blocked*. In typical LLM frameworks, that rich causal graph gets flattened into scrolling monospace stdout. I wanted to restore **spatial intuition** — turning handoffs, bottlenecks, risk gates, and token economics into signals your eyes understand in half a second.

2. **Great 3D developer tools often hide behind heavy self-hosting walls.**  
   Projects like `dgexplores/agent-office` are genuinely awesome when you already have Node 20+, authenticated CLI agents, GitHub tokens, and an SSH-tunneled server configured. *However*, anyone visiting a GitHub repo for the first time just wants to **click a link and experience the system in 1 second**. I designed TheAgent Corporate to boot instantaneously on a global CDN with zero configuration — while keeping an optional **Bring-Your-Own-Key (BYOK)** toggle for real Gemini API execution.

3. **I wanted to push how far pure, lightweight procedural 3D can go on the web.**  
   Instead of downloading 40 MB of `.glb` models and 4K PNG texture packs, **every single visual surface** in this headquarters — veined travertine marble, smoked wide-plank European oak, wood-grain furniture, boucle sofa fabric, city skyscraper window grids, glowing desk monitors, the boardroom presentation wall, the South Wall Kanban board, radial contact shadows, and gradient approval beacons — is **generated mathematically in TypeScript at startup**. The entire production app downloads under ~275 kB gzipped across cacheable chunks.

4. **As a teaching artifact for both 3D graphics and AI engineering.**  
   Most READMEs hand-wave technical choices ("built with Three.js & React"). I deliberately documented *every* decision, shader equation, performance optimization, security header, and minor term so students, reviewers, and fellow builders can actually learn from reading the repo.

---

## 🔍 Inspiration & Comparison with `dgexplores/agent-office`

This project was inspired by studying [`dgexplores/agent-office`](https://github.com/dgexplores/agent-office). Here is a transparent breakdown of what `agent-office` excels at and how **TheAgent Corporate** intentionally takes an original architectural path:

| Dimension | `dgexplores/agent-office` | **TheAgent Corporate (This Project)** |
| :--- | :--- | :--- |
| **Visual Style** | Cartoon / toon-shaded office with bundled Blender `.glb` models (dogs, lounge, kitchen, props) | **Sleek architectural glass-and-walnut PBR headquarters** — 100% procedural textures, zero external `.glb` files |
| **Rendering Pipeline** | Toon ramp shader + dynamic sky & holiday costumes | **PBR + `RoomEnvironment` IBL (`PMREMGenerator`) + Custom GLSL Sky Dome + `ACESFilmicToneMapping` + Selective `UnrealBloomPass`** |
| **Deployment Model** | Local CLI or self-hosted VPS/container accessed over private SSH tunnel | **Public static SPA on Vercel Edge CDN** — instant HTTPS load globally, zero servers |
| **Execution Backend** | Node.js server spawning real CLI agents (`claude`, `codex`, `opencode`, `grok`, `muse`, `dsh`, `pi`, `cursor-agent`) via `node-pty` | **Zero-setup deterministic simulation engine** + optional **client-side BYOK Gemini 2.5 Flash** planner |
| **Data Visualization** | Cork boards, desk status cards, laptop PTY terminal mirrors | **Central Holo-Core atrium, curved Bezier data-flow beams, giant live Kanban/Telemetry wall, and SVG sparklines** |
| **Collaboration Modes** | Multi-user WebRTC voice, screen sharing, Excalidraw whiteboard, MCP `office-workers` | **Structured Boardroom Protocols** (*Debate & Consensus*, *Red / Blue Review*, *Lead & Team Split*, *PR Review Panel*) |
| **Fallback / Accessibility** | Separate `/lite` 2D route | **Built-in 2D Executive Command View toggle** + `webglcontextlost` recovery + `prefers-reduced-motion` |
| **State & Security** | Server stores sessions, passwords, GitHub tokens, and local repos | **100% client-side** — no backend database, no tracking, no stored credentials; BYOK key stays in browser `localStorage` |

---

## 🎯 Features & Interactive Zones

| What you see | Key / Button | What it does |
| :--- | :---: | :--- |
| **Overview** | `Overview` | The whole floor at once: both desk wings, the Holo-Core, the meeting room and the skyline behind them |
| **Desks** | `Desks` | Close-up of the engineering desks: live monitors, desk lamps, laptops and agents typing |
| **Core** | `Core` | The Holo-Core in the middle of the office, with its rotating shape, rings, particles and energy arcs |
| **Meeting room** | `Meeting room` / `M` | The walnut table, brass inlay and the big screen the agents hold a decision meeting on |
| **Servers** | `Servers` | The glass corridor of server racks with animated fibre LEDs |
| **Lounge** | `Lounge` | Sofa, coffee table, espresso bar and plants |
| **Walk** | `Walk` / `WASD` | First-person walk through the office (`Shift` to move faster) |
| **Start a job** | `Start a job` | Pick one of three example jobs or describe your own, as a simulation or with a real Gemini model and your own key |
| **Waiting for you** | `N` | Jumps to the agent that has paused for approval, so you can approve or send it back |
| **Task board** | `B` | Four columns of work, mirrored on the wall screen inside the scene; send any card to an agent |
| **Costs and activity** | Activity icon | Tokens used, money spent, tasks finished, cost per agent and a running log |
| **Search and commands** | `Ctrl+K` / `⌘+K` | Jump to any agent, room, lighting setting or panel by typing |
| **Time of day** | Sun/Moon icon | Cycles Dawn, Day, Golden, Dusk and Night across the sky, sun, fog and interior lights |
| **Picture quality** | Settings | Ultra, High or Balanced, each trading sharpness against battery |
| **Sound** | Settings | Soft synthesized chimes, off by default; no audio files are downloaded |
| **Simple view** | Grid icon | The same office as a plain list, for phones, screen readers or a machine that cannot run 3D |

---

## 🏗 Architecture & Data Flow Diagrams

### High-Level System Architecture

```mermaid
flowchart TB
    subgraph UI["React 19.3.1 Glass HUD Layer (src/components/)"]
        TB["TopBar + Mobile Zone Strip"]
        AD["AgentDrawer (Terminal + HITL Gate)"]
        BD["BoardDrawer (Kanban & PRs)"]
        BR["BoardroomDrawer (Meeting Protocols)"]
        TD["TelemetryDrawer (Cost & Sparkline)"]
        MM["MissionModal (Sim / BYOK Gemini)"]
        CP["CommandPalette (Ctrl+K)"]
        SD["SettingsDrawer (Sky, Quality, Key)"]
        LM["LiteModeView (2D Fallback)"]
    end

    subgraph SIM["Pure TypeScript Simulation Core (src/simulation/)"]
        SE["CorporateSimulationEngine<br/>(Deterministic State Machine + Pub-Sub)"]
        RO["roster.ts (6 Agents + Pricing Table)"]
        SC["scenarios.ts (Missions + Meetings)"]
        GM["gemini.ts (Optional BYOK REST Client)"]
    end

    subgraph SCENE["Decoupled Three.js 0.188 PBR Engine (src/scene/)"]
        EN["CorporateSceneEngine<br/>(WebGL + EffectComposer + OrbitControls)"]
        MT["materials.ts (Procedural PBR Maps)"]
        SK["sky.ts (GLSL Sky + Instanced Skyline)"]
        AR["architecture.ts (Walls, Vault, Baffles)"]
        HC["holocore.ts (Atrium Polyhedral Core)"]
        AG["agents.ts (6 Articulated Rigs + Halos)"]
        PL["plants.ts (Shared-Geo Greenery + Dispose)"]
        DB["dataBeams.ts (Quadratic Bezier Arcs)"]
        SR["screens.ts (4 Hz CanvasTextures)"]
    end

    AUD["audio/sound.ts<br/>(Web Audio Oscillator Synth)"]

    UI -->|"Dispatch Actions"| SE
    GM -->|"Validated JSON Plan"| SE
    SE -->|"Immutable Snapshot"| UI
    SE -->|"Snapshot Sync"| EN
    SE -->|"UI / Gate / Complete Events"| AUD
    EN -->|"Raycast Click & 30 Hz 2D Labels"| UI
    EN --> MT & SK & AR & HC & AG & PL & DB & SR
```

### Multi-Agent Mission Lifecycle (State Machine)

```mermaid
stateDiagram-v2
    [*] --> Idle: HQ Initialized
    Idle --> Working: Launch Mission / Assign Issue
    Working --> Working: Stream Logs & Advance Progress (0% -> 96%)
    Working --> Collaborating: Boardroom Protocol Convened
    Collaborating --> Idle: Decision Record Generated
    Working --> WaitingApproval: Risky Step Triggers HITL Gate
    WaitingApproval --> Thinking: Operator Clicks Request Changes
    Thinking --> Working: Revise & Continue Phase
    WaitingApproval --> NextPhase: Operator Clicks Approve & Ship
    Working --> NextPhase: Step Complete (No Gate)
    NextPhase --> Working: More Phases Remaining
    NextPhase --> Completed: Final Release Phase Shipped
    Completed --> Idle: Ready for Next Mission
```

### Architectural Principle: Strict Decoupling
Placing a 60 FPS WebGL loop inside React `useState` forces React to reconcile DOM trees 60 times every second, causing frame stutter and unnecessary garbage collection. Instead:
- **`src/scene/`** owns **100%** of Three.js meshes, shaders, textures, controls, GPU memory, and the `requestAnimationFrame` loop.
- **`src/simulation/`** owns **100%** of business logic, agent states, token/cost math, Kanban data, and event streams — runnable in plain Node.js inside Vitest with **zero DOM mocks**.
- **`src/App.tsx`** is a thin **subscription bridge**: React only updates when the simulation emits a change (roughly 4–10 Hz) or when projected 2D agent pill coordinates refresh (~30 Hz).

---

## 🛠 Tech Stack — Exhaustive Deep Dive

Every version listed below matches the exact resolved dependency in `package-lock.json`.

### 1. Core Language & Runtime

| Technology | Exact Version | Category | Why Chosen & How It Works Here |
| :--- | :---: | :--- | :--- |
| **TypeScript** | `7.1.2` | Language / Type Checker | Runs with `"strict": true`, `"noUnusedLocals": true`, `"noUnusedParameters": true`, and `"noFallthroughCasesInSwitch": true`. Every `AgentId`, `BoardStatus`, `TimeOfDayPreset`, `LogEntry['level']`, and disposal contract is verified at compile time via `tsc --noEmit` before Vite ever builds. |
| **ECMAScript 2022** | `ES2022` | JS Target | Modern native target enabling class fields, optional chaining, nullish coalescing, `Array.prototype.at`, and clean async/await without shipping bloated Babel polyfills. |
| **Node.js** | `24.x` (`>=20`) | Build / Test Runtime | Powers the local Vite dev server, production bundling, lockfile management, and Vitest test execution. |

**Alternative Considered:** Plain JavaScript — rejected because 3D scene graphs, raycaster `userData`, GLSL uniforms, and multi-agent state transitions easily produce silent runtime bugs without strict structural typing.

---

### 2. Frontend UI Framework & Iconography

| Technology | Exact Version | Category | Why Chosen & How It Works Here |
| :--- | :---: | :--- | :--- |
| **React** | `19.3.1` | UI Library | Declarative rendering for the floating glass HUD, live terminal drawer, Kanban board, boardroom panel, command palette, and 2D fallback view. Runs inside `<StrictMode>` to surface unsafe side-effect bugs during development. |
| **React DOM** | `19.3.1` | DOM Renderer | Mounts the React tree to `#root` using `createRoot()` concurrent rendering. |
| **Lucide React** | `1.97.0` | Icon System | Crisp 24×24 stroke-based vector icons (`stroke-width: 2`). Every imported icon is individually tree-shaken by Rollup so unused icons never enter `dist/`. |
| **Google Fonts** | CSS2 API | Typography | Three intentional typographic roles: **`Space Grotesk`** (architectural geometric headings), **`Inter`** (high-legibility UI body text), and **`JetBrains Mono`** (tabular monospace terminal logs, branch names, and cost metrics). |

**Alternative Considered:** Redux / Zustand — rejected because our `CorporateSimulationEngine` already implements a clean **Pub-Sub / Observer store** in ~30 lines of TypeScript, avoiding extra bundle weight and keeping tests framework-free.

---

### 3. 3D Graphics, Shading & Rendering Engine

| Technology / API | Exact Version | Category | Why Chosen & How It Works Here |
| :--- | :---: | :--- | :--- |
| **Three.js** | `0.188.0` | WebGL2 3D Engine | Core scene graph, geometries, PBR materials, lights, shadows, math primitives (`Vector3`, `Color`, `QuadraticBezierCurve3`, `Object3D`), and explicit `.dispose()` memory management. |
| **`OrbitControls`** | `three/examples/jsm` | Camera Rig | Smooth damped spherical orbiting (`dampingFactor: 0.06`), zoom clamping (`minDistance: 2.4`, `maxDistance: 16.5`), and polar angle floor guard (`maxPolarAngle: Math.PI * 0.485`) so the camera never dips beneath the marble slab. |
| **`RoomEnvironment`** | `three/examples/jsm` | Virtual Studio IBL | Synthesizes a physically balanced studio room (softboxes + neutral bounce panels) purely in code so brass trim, brushed aluminum, and glass panes show realistic reflections with **zero `.hdr` downloads**. |
| **`PMREMGenerator`** | Three.js Core | Pre-filtered Env Map | Converts `RoomEnvironment` into a mipmapped radiance map (`scene.environment`) indexed by material roughness: mirror-smooth metals reflect crisp highlights while matte oak reflects soft diffuse ambient light. |
| **`EffectComposer`** | `three/examples/jsm` | Post-Processing Pipeline | Manages offscreen floating-point framebuffer render targets so multiple fullscreen GPU passes execute sequentially. |
| **`RenderPass`** | `three/examples/jsm` | Base Pass | Renders the entire 3D scene into the composer's HDR buffer. |
| **`UnrealBloomPass`** | `three/examples/jsm` | Selective HDR Bloom | Extracts bright pixels exceeding `threshold: 1.15`, blurs them across mip levels (`radius: 0.38`), and blends them back (`strength: 0.24`). Because walls, wood, and sunlit monitors stay below `1.15`, **only** true HDR emissive LEDs, the Holo-Core, beams, and night windows glow. |
| **`OutputPass`** | `three/examples/jsm` | Tone Map + Output | Applies `ACESFilmicToneMapping` and linear-to-`SRGBColorSpace` encoding as the final display pass. |
| **Custom GLSL `ShaderMaterial`** | WebGL Shading Language | Sky Dome | Computes smooth zenith/horizon/ground color interpolation, dual-exponent solar/lunar scattering halos, and procedural twinkling starfields strictly in dark presets. |
| **HTML5 2D `<canvas>`** | Browser Native | Procedural Textures & Live UI | Powers BOTH static PBR maps (`travertineFloor`, `walnutFloor`, `walnutFurniture`, `boucleFabric`, `skylineWindowMap`, contact shadows, spotlight alpha gradient) AND live dynamic 4 Hz displays (6 agent monitors, boardroom screen, Kanban/telemetry wall). |

**Why Raw Three.js instead of React Three Fiber (R3F)?**
1. Direct, deterministic control over `EffectComposer`, `PMREMGenerator`, `InstancedMesh` matrices, and manual `.dispose()` cleanup without React reconciler lifecycle surprises.
2. Zero peer-dependency friction with cutting-edge **React 19.3.1** and **TypeScript 7.1.2**.
3. Smaller bundle size and zero wrapper overhead in the per-frame `requestAnimationFrame` loop.

---

### 4. Styling, Layout & Accessibility

| Technology | Exact Version | Category | Why Chosen & How It Works Here |
| :--- | :---: | :--- | :--- |
| **Tailwind CSS** | `4.3.5` | Utility CSS | Uses the new Oxide Rust CSS engine for near-instant compilation and native `@theme` font tokens inside `src/index.css`. Zero runtime JS overhead. |
| **`@tailwindcss/vite`** | `4.3.5` | Vite Plugin | Integrates Tailwind v4 directly into Vite's module graph without requiring a separate `postcss.config.js` or `tailwind.config.js`. |
| **CSS Glassmorphism** | Native CSS | Visual Language | Combines diagonal translucent slate gradients (`rgba(13,19,31,0.78)`), `backdrop-filter: blur(20px) saturate(140%)`, hairline `rgba(148,163,184,0.16)` borders, and `inset 0 1px 0 rgba(255,255,255,0.08)` top-edge specular highlights to mirror physical architectural glass. |
| **`@media (prefers-reduced-motion)`** | CSS Media Query | Accessibility | Respects OS accessibility settings by disabling pulsing rings and slide-in animations when reduced motion is enabled. |

---

### 5. Build, Bundling, Code Splitting & Testing

| Technology | Exact Version | Category | Why Chosen & How It Works Here |
| :--- | :---: | :--- | :--- |
| **Vite (Rolldown)** | `8.4.6` | Dev Server & Bundler | Native ESM dev server with instant HMR, plus Vite 8's Rust-powered Rolldown production bundler (`vite build` completes in **~3.5 seconds**). |
| **`@vitejs/plugin-react`** | `6.4.0` | React Transform | Enables React Fast Refresh during development and optimized automatic JSX runtime in production. |
| **Rolldown `codeSplitting.groups`** | `vite.config.ts` | Bundle Optimization | Vite 8 replaces legacy object `manualChunks` with `output.codeSplitting.groups`. Splitting `three` (`151 kB` gzip) and `react` (`68 kB` gzip) separately from app code (`46 kB` gzip) keeps repeat deploys blazing fast because browsers reuse cached vendor chunks. |
| **Vitest** | `5.1.2` | Unit Testing | Shares Vite's native ESM & TypeScript resolver so unit tests execute in ~20 ms with zero Babel/Jest configuration. |

---

### 6. Optional AI, Browser Audio & Deployment Infrastructure

| Technology | Category | Role & Details |
| :--- | :--- | :--- |
| **Google Gemini REST API (`gemini-2.5-flash`)** | Optional AI (BYOK) | Called directly from the user's browser with `responseMimeType: "application/json"` to generate structured 5–6 phase mission plans with logs and an approval gate. |
| **Web Audio API** | Procedural Sound | Synthesizes crisp clicks, handoffs, ascending fifth approval alerts, and major-9th completion chords mathematically using `OscillatorNode` + exponential `GainNode` envelopes. **Muted by default.** |
| **`ResizeObserver`** | Layout API | Tracks container resize smoothly so WebGL viewport, camera aspect ratio, `EffectComposer`, and `UnrealBloomPass` resolution stay pixel-accurate without `window.resize` lag. |
| **`localStorage`** | Client Persistence | Stores **only** the optional user-entered Gemini API key (`theagent_corporate_gemini_key`). Zero cookies, zero tracking identifiers. |
| **Vercel Edge Network** | Hosting / CDN | Global HTTPS/TLS delivery with HTTP/2 & HTTP/3, Brotli/Gzip compression, and atomic immutable deployments. |
| **`vercel.json`** | Edge Config | Configures SPA rewrites (`/(.*) → /index.html`), 1-year immutable asset caching (`Cache-Control: public, max-age=31536000, immutable`), `X-Content-Type-Options: nosniff`, and `Referrer-Policy: strict-origin-when-cross-origin`. |

### Production Bundle Breakdown (Actual `vite build` Output)
| Asset | Raw Size | Gzipped Size | Cache Policy |
| :--- | :---: | :---: | :--- |
| `dist/index.html` | `1.83 kB` | `0.93 kB` | Revalidated on deploy |
| `dist/assets/index-*.css` | `50.87 kB` | `8.98 kB` | `immutable` (1 year) |
| `dist/assets/index-*.js` (app code) | `150.59 kB` | `46.14 kB` | `immutable` (1 year) |
| `dist/assets/react-*.js` (`react` + `react-dom`) | `217.57 kB` | `68.01 kB` | `immutable` (1 year) |
| `dist/assets/three-*.js` (`three`) | `617.06 kB` | `151.47 kB` | `immutable` (1 year) |
| **Total First Load** | **`1,037.6 kB`** | **`~275.53 kB`** | Cached individually by content hash |

---

## 🎨 3D Graphics & Rendering Pipeline (Step by Step)

Every single frame runs through these six stages:

```text
Stage 1 — CPU Update & Simulation Sync
  ├─ Clamp frame delta dt = max(0, min(0.05, elapsed))
  ├─ Smoothly lerp camera & OrbitControls target (exponential damping)
  ├─ Update GLSL sky uniform (uTime) for night star twinkle
  ├─ Rotate Holo-Core icosahedron, gyro rings & particle halo
  ├─ Animate 6 articulated agents (breathing, typing arm oscillation, approval bounce)
  ├─ Advance glowing data packets along QuadraticBezierCurve3 tubes
  ├─ Toggle a server rack fiber-optic LED in the Glass Vault
  └─ Repaint dynamic CanvasTextures at ~4 Hz (monitors, boardroom wall, Kanban wall)

Stage 2 — Shadow Map Pass (GPU)
  └─ DirectionalLight renders PCFSoftShadowMap (2048×2048) covering [-22..22] × [-18..18]

Stage 3 — Scene Render Pass (GPU -> Offscreen HDR Buffer)
  ├─ Sky Dome (BackSide sphere, depthWrite: false)
  ├─ Instanced City Skyline (68 towers -> 1 draw call)
  ├─ Travertine slab, smoked oak wings, brass inlays, glass curtain walls
  ├─ Instanced Ceiling Baffles (17 blades -> 1 draw call) & Wall Slats (1 draw call)
  ├─ Glass Boardroom, Server Vault, Executive Lounge, Espresso Bar, Plants
  ├─ 6 Executive Desks + Dual Monitors + Articulated Agents + Contact Shadows
  └─ Transparent Glass, Gradient Spotlight Cones & Additive Bezier Data Beams

Stage 4 — Selective HDR Bloom (UnrealBloomPass)
  ├─ Luminance threshold = 1.15 (walls & sunlit steel stay glare-free; HDR emissives bloom)
  ├─ Strength = 0.24 | Radius = 0.38
  └─ Automatically disabled in Balanced quality preset

Stage 5 — Tone Mapping & Output (OutputPass)
  ├─ ACESFilmicToneMapping compresses HDR light energy cinematically
  └─ Linear -> sRGB gamma conversion for true-to-life monitor colors

Stage 6 — 3D-to-2D Label Projection (30 Hz)
  └─ Projects each agent's 3D world anchor through the camera matrix to crisp CSS pill coordinates
```

---

## 🔬 Minor Engineering Details & Why They Matter

Small engineering choices make a massive difference between a buggy demo and a rock-solid production app. Here are the subtle details baked into **TheAgent Corporate**:

1. **Clamping `dt` to `[0, 0.05]` (`src/scene/engine.ts`):**  
   On the very first `requestAnimationFrame` callback, `now` can occasionally be *slightly less* than `performance.now()` recorded during construction. Previously, a negative `dt` made `elapsedSec` negative, which made `Math.floor(elapsedSec * 9) % leds.length` evaluate to `-1` and throw `TypeError: Cannot read properties of undefined (reading 'material')`! Clamping `dt = Math.max(0, Math.min(0.05, ...))` both prevents negative indices **and** stops huge animation jumps when returning to a backgrounded browser tab.
2. **Clamping GLSL `pow()` bases strictly positive (`src/scene/sky.ts`):**  
   In the GLSL ES specification, `pow(x, y)` is **undefined when `x <= 0.0`** — which can produce black or `NaN` pixels across the horizon on strict DirectX/ANGLE/Metal GPU drivers. Wrapping bases in `pow(max(h, 0.0001), 0.52)` makes the sky shader portable across every GPU.
3. **Framerate-independent camera glide (`1 - Math.exp(-5.2 * dt)`):**  
   A naive `camera.position.lerp(goal, 0.08)` moves *twice as fast* on a 120 Hz monitor compared to a 60 Hz monitor. Using exponential decay `1 - Math.exp(-k * dt)` guarantees **identical physical glide speed** at 30, 60, 120, or 240 FPS.
4. **Why `depthWrite: false` and `side: THREE.DoubleSide` on glass panes:**  
   Transparent panes must not write into the depth buffer (`depthWrite: false`), otherwise objects *behind* a glass wall disappear due to Z-buffer culling. `DoubleSide` ensures glass partitions stay visible from both inside the Boardroom/Vault and outside on the main floor.
5. **Soft gradient `alphaMap` on approval beacons (`src/scene/agents.ts`):**  
   A solid translucent cylinder cuts harshly across desks and monitor backs. Painting a vertical `16×128` linear gradient onto a `CanvasTexture` `alphaMap` fades the amber approval spotlight smoothly from the overhead halo down to `0%` opacity.
6. **Procedural radial contact shadows under every desk:**  
   Real shadow maps (`PCFSoftShadowMap`) miss subtle micro-occlusion right where desk legs meet floors. Placing a soft radial gradient disc at `y = 0.022` anchors every workstation convincingly to the smoked-oak floor with near-zero GPU cost.
7. **Deterministic pseudo-random generators (`mulberry32` + seeded sine hash):**  
   Wood grain, travertine veining, skyline windows, and indoor plant leaf tilts use **seeded deterministic randomness** rather than `Math.random()`. Textures and plants look identical and intentional on every load, across every user's browser.
8. **Throttled `CanvasTexture` uploads (~4 Hz):**  
   Uploading eight 512–1024 px canvases to the GPU 60 times a second wastes enormous memory bandwidth. Throttling repaints to every `250 ms` cuts upload traffic by **~93%** while keeping terminal streams snappy and legible.
9. **Separate `drawerScrollRef` vs. `logBoxRef` (`src/components/AgentDrawer.tsx`):**  
   Using `scrollIntoView()` on new terminal lines used to yank the *entire outer drawer* downward, clipping Sentinel's **Human-in-the-Loop Gate** header above the viewport fold! Scrolling **only** the inner terminal container keeps approval buttons permanently anchored at the top.
10. **GPU-composited `translate3d()` for floating agent labels (`src/App.tsx`):**  
    Positioning projected nameplates via `transform: translate3d(x, y, 0)` instead of `left`/`top` avoids triggering browser layout recalculation every frame, keeping overlays silky smooth on the GPU compositor thread.
11. **`vectorEffect="non-scaling-stroke"` on SVG sparklines (`src/components/TelemetryDrawer.tsx`):**  
    Because the sparkline uses `preserveAspectRatio="none"` to fill any drawer width, stroke widths would normally stretch horizontally into thick blobs. `vectorEffect="non-scaling-stroke"` locks line thickness at a crisp `2px` regardless of screen size.
12. **Shadow Acne Prevention (`shadow.bias` & `shadow.normalBias`):**  
    Floating-point depth rounding causes striped self-shadow artifacts ("shadow acne"). Setting `bias: -0.0005` and `normalBias: 0.02` eliminates stripes cleanly without detaching shadows ("peter-panning").
13. **Anisotropic Filtering (`anisotropy = 8`):**  
    Floor planks and travertine tiles viewed at grazing angles normally blur into mush. `anisotropy = 8` keeps seams sharp all the way across the room to the skyline curtain wall.
14. **Explicit GPU Resource Disposal (`dispose()`):**  
    Browsers do not automatically garbage-collect WebGL buffers, textures, or shaders. Every scene module (`materials`, `sky`, `architecture`, `holocore`, `screens`, `furniture`, `agents`, `plants`, `dataBeams`) implements explicit `.dispose()` cleanup so toggling 2D↔3D mode repeatedly leaks **zero bytes of VRAM**.
15. **Tab-Visibility Render Pause (`if (document.hidden) return`):**  
    When a user switches browser tabs, the render loop pauses immediately and resets `lastTime` so background tabs consume near-zero GPU and battery.
16. **Security Headers in `vercel.json`:**  
    `X-Content-Type-Options: nosniff` prevents browsers from MIME-sniffing files into executable scripts; `Referrer-Policy: strict-origin-when-cross-origin` protects query/path context when following outbound links.
17. **Safe React Text Rendering (Zero XSS):**  
    Every terminal line, board issue, custom prompt, and boardroom turn renders as standard escaped React text nodes — **zero** `dangerouslySetInnerHTML` anywhere in the app.
18. **Why `side: THREE.BackSide` on the Sky Dome:**  
    Because the camera sits *inside* a 140-meter sphere, default front-face culling would hide the sky completely. `BackSide` renders the interior surface of the sphere smoothly behind every skyscraper.
19. **Immutable Shallow-Cloned Snapshots (`getSnapshot()`):**  
    `CorporateSimulationEngine.getSnapshot()` returns fresh shallow copies of agent maps, metrics, log arrays, and board issues so React components can never accidentally mutate internal simulation state.
20. **Compact Mobile Zone Strip (`lg:hidden`):**  
    On laptops/tablets narrower than `1024px`, the center desktop zone switcher hides to protect top-bar spacing and seamlessly relocates to a scrollable pill bar anchored cleanly at the bottom.

---

## ⚙️ Multi-Agent State Machine, Pricing Math & BYOK Gemini Mode

### Token & Prompt-Cache Pricing Formula
Every mission phase records realistic `promptTokens`, `completionTokens`, and `cachedTokens`. Cost is computed deterministically via `calculateCostUsd()` in `src/simulation/roster.ts`:

$$
\text{costUsd} = \frac{(\text{prompt} \times R_{\text{in}}) + (\text{completion} \times R_{\text{out}}) + (\text{cached} \times R_{\text{cache}})}{1,000,000}
$$

| Model | Input ($ / 1M) | Output ($ / 1M) | Cached ($ / 1M) | Used By |
| :--- | :---: | :---: | :---: | :--- |
| `gemini-2.5-pro` | `$1.25` | `$10.00` | `$0.31` | Atlas |
| `gemini-2.5-flash` | `$0.30` | `$2.50` | `$0.075` | Nova, Muse |
| `claude-sonnet-4` | `$3.00` | `$15.00` | `$0.30` | Cipher |
| `claude-haiku-4` | `$0.80` | `$4.00` | `$0.08` | Relay |
| `gpt-4.1-mini` | `$0.40` | `$1.60` | `$0.10` | Sentinel |

### How Optional Live Gemini (BYOK) Works
1. Open **Settings (⚙️)** and paste a Google Gemini API key (e.g., from Google AI Studio).
2. The key stays strictly inside your browser's `window.localStorage` (`theagent_corporate_gemini_key`).
3. Click **Launch Mission**, switch the toggle to **Live Gemini (BYOK)**, and enter any objective.
4. Your browser sends a direct HTTPS `POST` request to `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent` requesting structured JSON (`responseMimeType: "application/json"`).
5. Client-side validation sanitizes agent IDs against `AGENT_ORDER`, filters log levels against an explicit allowlist, wires handoff beams between consecutive steps, and executes the plan live inside the 3D headquarters.

---

## 📚 Complete Glossary of Technical Terms

Plain-English definitions of every graphics, shader, AI, security, and web engineering term used throughout this repository.

### A. 3D Graphics, Lighting & Math
| Term | Plain-English Definition |
| :--- | :--- |
| **WebGL / WebGL2** | A browser JavaScript API that talks directly to your GPU (graphics card) to draw hardware-accelerated 3D scenes with no plugins. |
| **Three.js** | The open-source JavaScript library wrapping low-level WebGL buffers and math into readable abstractions (`Scene`, `Mesh`, `Light`, `Camera`). |
| **PBR (Physically Based Rendering)** | A shading model grounded in real-world light physics (energy conservation, roughness, metalness) so brass, oak, marble, and glass react believably under any light. |
| **Albedo / Diffuse Map (`map`)** | Base color image of a material with *no* shadows baked in (e.g., warm walnut plank coloring). |
| **Roughness Map (`roughnessMap`)** | Grayscale texture telling the GPU how smooth (`0` = sharp mirror reflection) or rough (`1` = soft scattered matte) each pixel is. |
| **Bump Map (`bumpMap`)** | Grayscale height map that subtly bends surface lighting normals to fake plank seams, grout lines, and texture grain without adding extra triangles. |
| **Alpha Map (`alphaMap`)** | Grayscale transparency mask where black = invisible and white = opaque (used for the soft vertical approval spotlight cone). |
| **Metalness (`metalness`)** | Controls whether a surface behaves like a non-metal (`0`: wood, stone, fabric) or bare conductor (`1`: aluminum, brass, steel) that tints reflections. |
| **IBL (Image-Based Lighting)** | Lighting objects with a 360° surrounding environment image so metals and glass reflect realistic studio softboxes rather than looking flat. |
| **PMREM** | *Prefiltered Mipmapped Radiance Environment Map* — pre-blurs an environment map into mip levels so glossy surfaces reflect sharply while rough surfaces reflect softly. |
| **HDR (High Dynamic Range)** | Computing light intensities brighter than `1.0` internally (e.g., `2.2` on LED strips) before final screen compression. |
| **Tone Mapping (`ACESFilmicToneMapping`)** | Cinema-grade mathematical curve that rolls bright HDR highlights smoothly into your monitor's `0..1` range without ugly white clipping. |
| **sRGB Color Space** | Standard gamma-encoded color format for computer displays. Lighting math runs in *linear* space and converts to sRGB at output. |
| **GLSL** | *OpenGL Shading Language* — tiny C-like programs running in parallel on every vertex or pixel directly on the GPU. |
| **Uniform** | A read-only constant passed from JavaScript into a GLSL shader each frame (e.g., `uTime`, `uHorizon`, `uSunDir`). |
| **Post-Processing / `EffectComposer`** | Fullscreen filter passes applied *after* the 3D scene renders (similar to color grading in film). |
| **Selective Bloom (`UnrealBloomPass`)** | Optical glow applied *only* to pixels brighter than `threshold: 1.15` so LEDs and neon edges glow subtly without sunlit glare or blurry walls. |
| **PCF Soft Shadows** | *Percentage-Closer Filtering* — averages neighboring shadow-map pixels to soften jagged edges into realistic architectural shadows. |
| **Z-Buffer / Depth Buffer** | Hidden screen-sized buffer storing each pixel's distance from the camera so closer objects naturally hide farther ones. |
| **Draw Call** | One CPU-to-GPU command instructing the card to render a mesh batch. Minimizing draw calls boosts frame rate dramatically. |
| **`InstancedMesh`** | Renders dozens or hundreds of copies of one geometry (68 skyscrapers, 17 ceiling baffles) in **one single draw call**. |
| **`CanvasTexture`** | A Three.js texture backed by an invisible HTML5 2D `<canvas>` that dynamically updates 3D screens when redrawn. |
| **Quadratic Bezier Curve** | A smooth mathematical arc shaped by `start`, `control`, and `end` points — used for floating data beams between desks. |
| **Raycasting (`Raycaster`)** | Firing an invisible ray from the camera through the cursor into 3D space to detect clicked/hovered agents. |
| **DPR (Device Pixel Ratio)** | Physical screen pixels per CSS pixel (e.g., `2.0` on Retina displays). Clamped to avoid wasting 4× GPU fill-rate on 4K laptops. |
| **Lerp (`Linear Interpolation`)** | Smoothly blending value `A` toward target `B` by a fraction `t` each frame for fluid camera motion. |
| **`webglcontextlost`** | Browser event triggered when the GPU driver resets WebGL; caught cleanly to fall back to the 2D Executive Command View. |

### B. AI & Multi-Agent Engineering Terms
| Term | Plain-English Definition |
| :--- | :--- |
| **Multi-Agent System (MAS)** | Splitting complex work across specialized AI personas (architect, coder, auditor, PM, DevOps, docs) instead of one overloaded prompt. |
| **State Machine** | Explicit map of allowed states (`idle`, `working`, `waiting_approval`, `done`, etc.) and deterministic transition rules. |
| **HITL (Human-in-the-Loop)** | Safety gate that halts autonomous execution at high-risk actions until a human explicitly approves or requests revisions. |
| **BYOK (Bring Your Own Key)** | Privacy model where users supply their own API key directly in their browser with zero server-side key storage. |
| **Token** | Sub-word chunk (~¾ of an English word on average) that LLMs read, generate, and price against. |
| **Prompt Caching** | Reusing repeated context prefixes (system prompt, repository overview) at steep API discounts (~75–90% cheaper). |
| **Latency** | Delay in milliseconds between sending a request/tool call and receiving a response. |
| **MCP (Model Context Protocol)** | Open standard connecting AI agents to external tools, databases, and developer workflows via structured schemas. |
| **Prompt Injection / Tool Poisoning** | Attack hiding malicious directives inside untrusted data or external tool metadata to hijack an LLM's behavior. |
| **PTY (Pseudo-Terminal)** | OS virtual terminal stream used by CLI-backed apps (like `agent-office`) to expose interactive shells over WebSockets. |
| **Git Worktree** | Checks out multiple branches of one git repo into separate folders simultaneously so parallel agents never overwrite each other. |
| **ADR / PRD** | *Architecture Decision Record* (why a technical choice was made) and *Product Requirements Document* (what to build and why). |

### C. Web, Build, Security & DevOps Terms
| Term | Plain-English Definition |
| :--- | :--- |
| **SPA (Single-Page Application)** | Web app serving one `index.html` and updating views dynamically via JavaScript without full page reloads. |
| **ESM (ECMAScript Modules)** | Standard JavaScript `import` / `export` module syntax used natively by browsers and Node.js. |
| **HMR (Hot Module Replacement)** | Instant live code swapping in the browser during development without losing app state. |
| **Tree-Shaking** | Stripping unused imported code/icons during bundling so users download only what is actually executed. |
| **Code Splitting / Manual Chunks** | Separating slow-changing vendor code (`three`, `react`) from fast-changing app code for long-term caching. |
| **Rolldown** | High-speed Rust-based bundler powering Vite 8 production builds. |
| **Gzip / Brotli** | Lossless HTTP compression shrinking text assets (JS/CSS/HTML) by ~65–75% over the network. |
| **CDN (Content Delivery Network)** | Global network of edge servers (Vercel) serving files from a location geographically close to each visitor. |
| **`Cache-Control: immutable`** | Header assuring browsers a content-hashed file will never change, enabling instant disk-cache reuse. |
| **Pub-Sub / Observer Pattern** | Architecture where a store emits updates to subscribed listeners without tightly coupling modules together. |
| **Glassmorphism** | Translucent dark-frosted UI combining `backdrop-filter: blur()`, subtle opacity, and hairline specular borders. |
| **XSS (Cross-Site Scripting)** | Vulnerability where untrusted text injects executable `<script>` code — avoided here by never using `dangerouslySetInnerHTML`. |
| **`localStorage`** | Browser-local key/value store scoped to the site's origin; never automatically transmitted to servers. |
| **`StrictMode`** | React development wrapper that double-invokes certain effects to expose cleanup bugs and memory leaks early. |
| **WCAG AA / Reduced Motion** | Accessibility standards governing readable contrast and respecting OS preferences to suppress distracting animations. |

---

## ⌨️ Keyboard Shortcuts & Controls

| Action / Shortcut | Result |
| :--- | :--- |
| **Mouse Drag** | Orbit smoothly around the 3D headquarters |
| **Scroll Wheel** | Zoom smoothly in or out |
| **Click Any Agent / Desk** | Fly camera to that desk and open live terminal + HITL approval drawer |
| **`W` `A` `S` `D` / Arrow Keys** | First-person walkthrough movement inside floor bounds |
| **`Shift` + Move** | Sprint faster while walking |
| **`Ctrl+K` / `⌘+K`** | Open instant fuzzy Command Palette |
| **`N`** | Jump directly to the next agent waiting on Human-in-the-Loop approval |
| **`B`** | Toggle Sprint Kanban & Pull Request Board |
| **`M`** | Open Executive Boardroom & meeting protocols |
| **`Esc`** | Close active modal, palette, or right-side drawer |

---

## 💻 Local Development, Testing & Deployment

### Prerequisites
- **Node.js `20+`** (verified on `24.21.0`)
- **npm `10+`**

### Setup & Commands
```bash
# 1. Clone the repository
git clone https://github.com/Gunjannnn30/TheAgent-corporate.git
cd TheAgent-corporate

# 2. Install exact dependencies
npm install

# 3. Start local dev server (http://localhost:5173)
npm run dev

# 4. Run strict TypeScript check (no JS emitted)
npm run typecheck

# 5. Run Vitest unit test suite
npm test

# 6. Build production bundle (typechecks first, then Vite/Rolldown)
npm run build

# 7. Preview production build locally
npm run preview
```

### Deploy to Vercel

The project is connected to this repository, so **every push to `main` deploys to production** on [theagent-corporate.vercel.app](https://theagent-corporate.vercel.app). Pushes to any other branch get a preview URL instead.

To deploy a copy of your own:

```bash
npm i -g vercel
vercel login
vercel --prod
```

The included [`vercel.json`](vercel.json) sets SPA rewrites, security headers, and immutable `/assets/` CDN caching.

---

## 📂 Project Structure

```text
TheAgent-corporate/
├── docs/
│   └── screenshots/            # 8 live 1440×900 production screenshots embedded in README
├── index.html                  # Root HTML document, metadata, SVG favicon & Google Fonts
├── vite.config.ts              # Vite 8 + React + Tailwind v4 + Rolldown codeSplitting groups
├── tsconfig.json               # Strict TypeScript compiler configuration
├── vercel.json                 # SPA rewrites, security headers & immutable cache rules
├── package.json                # Dependencies, scripts & MIT metadata
├── LICENSE                     # MIT License
├── README.md                   # Complete architecture guide, stack deep dive, glossary & FAQ
├── src/
│   ├── main.tsx                # Application entry point (<StrictMode>)
│   ├── App.tsx                 # Thin React bridge connecting simulation, 3D engine & HUD
│   ├── index.css               # Tailwind v4 theme tokens & glassmorphism utilities
│   ├── vite-env.d.ts           # Vite client & CSS module type declarations
│   ├── audio/
│   │   └── sound.ts            # Opt-in procedural Web Audio API synthesizer
│   ├── data/
│   │   └── initialBoard.ts     # Seeded engineering issues & PR records
│   ├── scene/
│   │   ├── engine.ts           # CorporateSceneEngine (WebGL, Bloom, IBL, Controls, Raycast)
│   │   ├── materials.ts        # Procedural PBR CanvasTexture generator
│   │   ├── sky.ts              # GLSL sky dome, 5 lighting presets, instanced skyline
│   │   ├── architecture.ts     # Floor slabs, inlays, curtain walls, vault, instanced baffles
│   │   ├── holocore.ts         # Central glass atrium polyhedral core & particle halo
│   │   ├── furniture.ts        # Boardroom table, giant displays, lounge & espresso bar
│   │   ├── agents.ts           # 6 executive desks, articulated rigs, halos & contact shadows
│   │   ├── dataBeams.ts        # Animated Quadratic Bezier energy arcs & packets
│   │   ├── plants.ts           # Shared-geometry fiddle-leaf figs with explicit disposal
│   │   └── screens.ts          # Throttled 4 Hz CanvasTexture updater for all 3D screens
│   ├── simulation/
│   │   ├── types.ts            # Shared TypeScript domain interfaces
│   │   ├── roster.ts           # 6 agent blueprints & published token pricing table
│   │   ├── scenarios.ts        # Curated missions, custom builder & boardroom scripts
│   │   ├── engine.ts           # Decoupled deterministic state machine & Pub-Sub store
│   │   └── gemini.ts           # Optional browser-side BYOK Gemini 2.5 Flash client
│   └── components/
│       ├── TopBar.tsx          # Floating glass top bar + compact mobile zone strip
│       ├── AgentDrawer.tsx     # Inspector, inner-scrolling terminal, HITL gate & prompt bar
│       ├── BoardDrawer.tsx     # Interactive 4-column Kanban & PR board
│       ├── BoardroomDrawer.tsx # Structured multi-agent meeting protocols
│       ├── TelemetryDrawer.tsx # KPIs, non-scaling SVG sparkline & cost breakdown
│       ├── MissionModal.tsx    # Curated & custom mission launcher (Sim / BYOK Gemini)
│       ├── CommandPalette.tsx  # Ctrl+K fuzzy navigation overlay
│       ├── SettingsDrawer.tsx  # Sky mood, render quality, audio & BYOK API key
│       └── LiteModeView.tsx    # Accessible 2D Executive Command View fallback
└── tests/
    └── simulation.test.ts      # Vitest suite (state machine, HITL gates, pricing, boardroom)
```

---

## 🔒 Security & Privacy Model

- **Zero Backend Storage:** There is no database, analytics script, tracking pixel, or session cookie.
- **Browser-Only BYOK API Key:** If supplied, your Google Gemini API key lives exclusively in `window.localStorage` (`theagent_corporate_gemini_key`) and talks directly over HTTPS to `https://generativelanguage.googleapis.com`. Clear it anytime in **Settings**.
- **Strict XSS Protection:** Zero `dangerouslySetInnerHTML` — every log line, prompt, issue title, and debate message is rendered safely as escaped React text nodes.
- **Hardened HTTP Headers (`vercel.json`):** `X-Content-Type-Options: nosniff` and `Referrer-Policy: strict-origin-when-cross-origin`.
- **Best Practice Reminder:** Do **not** paste a sensitive, uncapped billing key on a shared/public device, as `localStorage` is readable by anyone with access to that browser profile. Always use a scoped, quota-limited key.

---

## ❓ Frequently Asked Questions (FAQ)

<details>
<summary><strong>1. Do I need an API key or account to try TheAgent Corporate?</strong></summary>
<p><strong>No.</strong> It launches directly into a live multi-agent simulation the moment the page opens. API keys are 100% optional and only used if you toggle <em>Live Gemini (BYOK)</em> inside Launch Mission.</p>
</details>

<details>
<summary><strong>2. Is it actually executing real Claude Code / Codex CLI terminals on my laptop?</strong></summary>
<p>No — by design, TheAgent Corporate is a <strong>browser-native visualization & orchestration platform</strong> hosted globally on Vercel so anyone can explore it immediately with zero setup. For driving real local CLI agents inside git worktrees over SSH, check out <a href="https://github.com/dgexplores/agent-office"><code>dgexplores/agent-office</code></a>.</p>
</details>

<details>
<summary><strong>3. Where does my Gemini API key go if I enter one?</strong></summary>
<p>It stays strictly inside your own browser's <code>localStorage</code> and is sent directly from your browser to Google's official Generative Language API. There is no intermediate backend server.</p>
</details>

<details>
<summary><strong>4. Why does the 3D scene use procedural textures instead of downloaded <code>.glb</code> models?</strong></summary>
<p>External <code>.glb</code> models and 4K texture packs can push downloads to 20–80 MB, slowing startup and risking CORS or broken assets. Procedural HTML5 canvas maps generate oak, travertine, glass facades, and live screens in milliseconds with <strong>zero network requests</strong>.</p>
</details>

<details>
<summary><strong>5. Why raw Three.js instead of React Three Fiber (R3F)?</strong></summary>
<p>Raw Three.js keeps our render loop, post-processing composer, shadow bias, raycasting, and explicit GPU <code>.dispose()</code> cleanup 100% decoupled from React reconciliation — and avoids peer-dependency friction with React 19.3.1 and TypeScript 7.1.2.</p>
</details>

<details>
<summary><strong>6. Why are the screenshots captured cleanly without overlapping UI?</strong></summary>
<p>Every drawer hides the bottom-right live event ticker automatically when open, the outer <code>AgentDrawer</code> stays anchored to <code>scrollTop = 0</code> so HITL gates never clip, and the inner terminal pane scrolls independently.</p>
</details>

<details>
<summary><strong>7. Why is the audio muted by default?</strong></summary>
<p>Good UX etiquette and modern browser autoplay policies. Enable <em>Procedural Web Audio</em> anytime inside <strong>Settings (⚙️)</strong>. All chimes are synthesized mathematically — zero audio files are downloaded.</p>
</details>

<details>
<summary><strong>8. My laptop fan spins up or frames drop on battery. How do I optimize it?</strong></summary>
<p>Switch <strong>Settings (⚙️) → Render Quality</strong> to <strong>Balanced</strong> (clamps DPR to <code>1.0</code>, turns off shadow maps and bloom), or click the grid icon in the top bar for the ultra-light <strong>2D Executive Command View</strong>.</p>
</details>

<details>
<summary><strong>9. What happens if WebGL crashes or is disabled?</strong></summary>
<p>The engine intercepts the <code>webglcontextlost</code> browser event and automatically switches to the 2D Executive Command View so the entire app stays functional with no blank screen.</p>
</details>

<details>
<summary><strong>10. Are the dollar costs shown in Telemetry real charges?</strong></summary>
<p>In Simulation mode, costs are realistic <strong>modeled estimates</strong> based on published per-1M-token rates (including prompt-cache discounts) to teach multi-agent economics. In BYOK Gemini mode, Google bills only the single planning request directly to your AI Studio account.</p>
</details>

<details>
<summary><strong>11. Why does the Kanban wall inside the 3D scene update ~250 ms after clicking the modal?</strong></summary>
<p><code>DynamicScreenManager</code> intentionally throttles <code>CanvasTexture</code> GPU uploads to ~4 Hz (every 250 ms). It looks instantaneous to humans while cutting redundant CPU-to-GPU upload bandwidth by roughly 93%.</p>
</details>

<details>
<summary><strong>12. How does the camera avoid clipping outside the glass walls in Walkthrough mode?</strong></summary>
<p><code>updateWalkMovement()</code> translates both camera and orbit target along the horizontal plane and clamps positions cleanly inside <code>x ∈ [-12.8, 12.8]</code> and <code>z ∈ [-8.8, 9.0]</code>.</p>
</details>

<details>
<summary><strong>13. Why is the sky dome shader clamped with <code>pow(max(h, 0.0001), 0.52)</code>?</strong></summary>
<p>GLSL ES leaves <code>pow(0.0, y)</code> undefined on several GPU drivers (ANGLE/DirectX/Metal). Clamping strictly above zero prevents rare black or <code>NaN</code> horizon stripes.</p>
</details>

<details>
<summary><strong>14. Why does <code>engine.ts</code> clamp frame delta <code>dt</code> to <code>[0, 0.05]</code>?</strong></summary>
<p>It prevents two subtle bugs at once: negative array indexing on the very first frame if <code>now &lt; lastTime</code>, and massive animation teleportation when returning to a tab after minutes in the background.</p>
</details>

<details>
<summary><strong>15. Why does <code>vite.config.ts</code> use <code>codeSplitting.groups</code> instead of <code>manualChunks</code>?</strong></summary>
<p>Vite 8 uses the Rust-powered Rolldown bundler, which deprecated the legacy object form of <code>manualChunks</code> in favor of <code>output.codeSplitting.groups</code>.</p>
</details>

<details>
<summary><strong>16. What does "Selective Bloom" mean compared to normal Bloom?</strong></summary>
<p>Normal bloom makes everything blurry and hazy. By setting <code>UnrealBloomPass</code> <code>threshold: 1.15</code>, only HDR emissive objects (glowing LED strips, the Holo-Core, data beams, night skyscraper windows) receive a soft halo while desks, sunlit monitors, walls, and text stay razor sharp.</p>
</details>

<details>
<summary><strong>17. What happens when I press "Request Changes" at a HITL Approval Gate?</strong></summary>
<p>The agent records your optional reviewer note in its Live Session Terminal, shifts back to <code>thinking</code> / <code>revising.plan()</code>, clears the duplicate approval flag for that step, and finishes the revised phase before advancing.</p>
</details>

<details>
<summary><strong>18. How do I customize agent names, models, colors, or desk positions?</strong></summary>
<p>Edit <code>AGENT_BLUEPRINTS</code> and <code>MODEL_PRICING_PER_1M</code> inside <code>src/simulation/roster.ts</code>. Lighting presets live in <code>SKY_THEMES</code> inside <code>src/scene/sky.ts</code>.</p>
</details>

<details>
<summary><strong>19. Does the app work on mobile phones and tablets?</strong></summary>
<p>Yes! Below <code>1024px</code> width, a compact scrollable camera-zone strip sits cleanly at the bottom. You can also tap the grid icon to enter the responsive 2D Executive Command View.</p>
</details>

<details>
<summary><strong>20. Which browsers are supported?</strong></summary>
<p>Any modern browser supporting WebGL2 and ES2022: Chrome 90+, Edge 90+, Firefox 90+, and Safari 15+. The 2D view works in virtually all browsers.</p>
</details>

<details>
<summary><strong>21. Are there any automated tests?</strong></summary>
<p>Yes — run <code>npm test</code> to execute the Vitest suite (<code>tests/simulation.test.ts</code>) verifying agent initialization, HITL approval pause/resume, token &amp; prompt-cache pricing arithmetic, Kanban issue creation/dispatch, and full boardroom debate scripts.</p>
</details>

<details>
<summary><strong>22. Can I fork or use this for my own AI dashboard, portfolio, or demo?</strong></summary>
<p><strong>Yes!</strong> It is published under the permissive <strong>MIT License</strong>. Fork it, swap the simulation layer for a live WebSocket or MCP stream, customize the architecture, and deploy your own version.</p>
</details>

---

## 🧰 Skills this project shows

- **3D graphics in code:** every object in the office is built procedurally, with physically based materials, a custom sky shader, image-based lighting, shadow maps and a bloom pass tuned so only emissive surfaces glow. No imported models, no textures downloaded.
- **Performance work:** repeated geometry drawn in instanced batches, device pixel ratio capped per quality tier, a 2D fallback that takes over if the WebGL context is lost, and a lens that widens on narrow screens so the scene still fits on a phone.
- **TypeScript architecture:** the simulation and the renderer are kept strictly separate and talk through a small typed event bus; the multi-agent workflow is a typed state machine; strict mode with no unused locals or parameters.
- **Plain-language product thinking:** a first-visit introduction, room names a non-technical visitor can follow, an in-page glossary of every term used, and a simple list view instead of a 3D-only experience.
- **Front-end craft:** React 19, Vite, Tailwind v4, lucide icons, keyboard shortcuts and a command palette, with the whole HUD built from accessible buttons.
- **Testing and shipping:** Vitest unit tests around the simulation rules, `tsc --noEmit` in the build, a Git-connected Vercel deploy, SPA rewrites and security headers in `vercel.json`, and an MIT license.

---

## 🗺 Roadmap

- [ ] Optional **local WebSocket bridge** to mirror real Claude Code, Codex, and MCP events onto the 3D desks
- [ ] Exportable **Markdown / JSON Mission Replay** transcripts
- [ ] Multi-floor **Executive Penthouse & Rooftop Terrace** camera transition
- [ ] Direct **3D raycast clicking on the South Wall Kanban screen**

---

## 📄 License

Open source under the **[MIT License](LICENSE)** © 2026 [Gunjan Jain](https://github.com/Gunjannnn30).

*Inspiration credited to [`dgexplores/agent-office`](https://github.com/dgexplores/agent-office).*
