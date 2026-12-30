<div align="center">

# 🏢 TheAgent Corporate

**An architectural 3D corporate headquarters for real-time multi-agent AI orchestration, live session terminals, boardroom debates, Kanban sprint boards, and token-cost telemetry.**

*Zero setup. Zero required API keys. Opens straight into a physically lit glass-and-walnut AI engineering headquarters running in your browser.*

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://theagent-corporate.vercel.app)
[![Built with Three.js](https://img.shields.io/badge/Three.js-WebGL%20PBR-049EF4?style=for-the-badge&logo=three.js&logoColor=white)](https://threejs.org/)
[![React + TypeScript](https://img.shields.io/badge/React%20%2B%20TypeScript-Strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8%20(Rolldown)-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Tests](https://img.shields.io/badge/Vitest-Passing-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)](https://vitest.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-F59E0B?style=for-the-badge)](LICENSE)

[**Live Demo**](https://theagent-corporate.vercel.app) · [**Why I Made This**](#-why-i-made-this-project) · [**Inspiration & Comparison**](#-analysis-of-dgexploresagent-office--how-this-differs) · [**Tech Stack (Deep Dive)**](#-tech-stack--exhaustive-deep-dive) · [**Glossary**](#-complete-glossary-of-technical-terms) · [**FAQ**](#-frequently-asked-questions-faq)

</div>

---

## 📖 Table of Contents

1. [Overview](#-overview)
2. [Why I Made This Project](#-why-i-made-this-project)
3. [Analysis of `dgexplores/agent-office` & How This Differs](#-analysis-of-dgexploresagent-office--how-this-differs)
4. [Features & Interactive Zones](#-features--interactive-zones)
5. [Architecture & Data Flow Diagrams](#-architecture--data-flow-diagrams)
6. [Tech Stack — Exhaustive Deep Dive](#-tech-stack--exhaustive-deep-dive)
7. [3D Graphics & Rendering Pipeline Explained](#-3d-graphics--rendering-pipeline-explained)
8. [Multi-Agent State Machine & BYOK Gemini Mode](#-multi-agent-state-machine--byok-gemini-mode)
9. [Complete Glossary of Technical Terms](#-complete-glossary-of-technical-terms)
10. [Keyboard Shortcuts & Controls](#-keyboard-shortcuts--controls)
11. [Local Development, Testing & Deployment](#-local-development-testing--deployment)
12. [Project Structure](#-project-structure)
13. [Security & Privacy Model](#-security--privacy-model)
14. [Frequently Asked Questions (FAQ)](#-frequently-asked-questions-faq)
15. [Roadmap](#-roadmap)
16. [License](#-license)

---

## 🌟 Overview

**TheAgent Corporate** transforms abstract multi-agent AI workflows into a **tactile, physically lit 3D corporate headquarters** directly inside your web browser. Instead of staring at disconnected terminal tabs or flat JSON traces, you walk through a modern glass-and-walnut AI engineering floor where six specialized agents collaborate in real time:

| Agent | Title | Department | Default Model | Specialty Focus |
| :--- | :--- | :--- | :--- | :--- |
| **Atlas** | Principal Architect | Systems Architecture | `gemini-2.5-pro` | System design, ADR specs, API contracts, latency budgets |
| **Cipher** | Staff Engineer | Core Engineering | `claude-sonnet-4` | TypeScript, Three.js, refactoring, automated unit tests |
| **Sentinel** | Security & QA Auditor | Trust & Verification | `gpt-4.1-mini` | Threat modeling, OWASP audits, Human-in-the-Loop gates |
| **Nova** | Product Strategist | Product Intelligence | `gemini-2.5-flash` | PRD authoring, RICE prioritization, user synthesis |
| **Relay** | DevOps & Release Lead | Platform Infrastructure | `claude-haiku-4` | CI/CD pipelines, Vercel edge rollouts, observability |
| **Muse** | UX & Docs Specialist | Design Systems | `gemini-2.5-flash` | UI finish polish, accessibility, technical documentation |

Every time a mission runs, agents **light up their overhead status halos**, type at dual-monitor workstations with **live-rendered CanvasTexture terminals**, fire **animated curved Bezier data beams** across the atrium through the central **Holo-Core**, update the **South Wall Kanban & Telemetry Display**, pause at **Human-in-the-Loop (HITL) approval gates** when risk warrants human sign-off, and ship the release.

---

## 💡 Why I Made This Project

I built **TheAgent Corporate** for three specific reasons that kept frustrating me while building AI products and multi-agent systems:

1. **Multi-agent workflows are invisible and hard to reason about.**  
   When six autonomous roles (planner, architect, coder, security auditor, docs writer, release engineer) pass context back and forth, plain log streams flatten the *spatial* and *causal* structure of the system. You lose intuition for **who is blocked, who handed off what, where human approval is required, and where tokens are actually being spent**.

2. **Most impressive 3D agent offices require heavy self-hosted setup before you can see a single pixel.**  
   Great open-source projects like `dgexplores/agent-office` are built for private SSH-tunneled local machines running real CLI coding agents. That is fantastic for private team workflows — *but* if a curious developer, recruiter, or designer clicks a GitHub link, they hit a wall of setup instructions instead of experiencing the product immediately. I wanted a **zero-friction, globally deployed, interactive browser experience** that loads in under two seconds *while still supporting optional real live AI execution via Bring-Your-Own-Key (BYOK)*.

3. **I wanted to prove that web-based 3D graphics can look architecturally refined without megabytes of external 3D assets.**  
   Every single texture in **TheAgent Corporate** — veined travertine marble, herringbone walnut wood, furniture grain, boucle fabric, illuminated city skyscraper facades, live desk monitors, the giant boardroom presentation screen, and the South Wall Kanban/telemetry dashboard — is **procedurally synthesized in TypeScript on HTML5 `<canvas>` elements** at startup. Combined with physically based rendering (PBR), image-based lighting (IBL), custom GLSL atmospheric sky shaders, ACES Filmic tone mapping, and selective HDR bloom, the entire app stays ultra-lightweight and fast over a CDN.

---

## 🔍 Analysis of `dgexplores/agent-office` & How This Differs

This project was originally inspired by analyzing [`dgexplores/agent-office`](https://github.com/dgexplores/agent-office). Below is an honest architectural breakdown of what `agent-office` does brilliantly — and how **TheAgent Corporate** deliberately charts its own original direction.

### What `dgexplores/agent-office` Does Well
- **Real Local PTY Execution:** Uses Node.js (`@lydell/node-pty` + `@xterm/headless`) to spawn real CLI coding agents (`claude`, `codex`, `opencode`, `grok`, `muse`, `dsh`, `pi`, `cursor-agent`) directly in your local git repositories.
- **Git Worktree Isolation:** Automatically cuts isolated `office/<name>` branches per worker so parallel agents never clobber the same working directory.
- **Multiplayer Team Features:** Includes WebRTC peer-to-peer voice chat, screen sharing, an embedded Excalidraw whiteboard, and shared SSH-tunneled terminals.
- **Playful World-Building:** Features a cartoon/toon-shaded building with GitHub cork boards, a merge gong, rooftop DJ, office dogs, golf off the balcony, supercars, and swappable Castle / Space Station themes.
- **Self-Hosted Cloud Scripts:** Ships provisioning scripts for AWS EC2, Azure VM, Railway, Fly.io, Dokploy, and Coolify over private SSH tunnels.

### Side-by-Side Comparison

| Dimension | `dgexplores/agent-office` | **TheAgent Corporate (This Project)** |
| :--- | :--- | :--- |
| **Visual Aesthetic** | Playful cartoon / toon-shaded (`toon.ts`) + external `.glb` Blender props | **Sleek architectural glass-and-walnut PBR headquarters** (Apple Park / Linear HQ inspired) with 100% procedural textures |
| **Lighting & Shaders** | Toon ramp lighting + dynamic sky/holiday themes | **Full PBR + `RoomEnvironment` IBL (`PMREMGenerator`) + Custom GLSL Sky Dome + `ACESFilmicToneMapping` + Selective `UnrealBloomPass`** |
| **3D Assets Strategy** | Multiple bundled `.glb` 3D model files (dogs, lounge, kitchen, plants, props) | **Zero external `.glb` assets** — every material, geometry, plant, skyline tower, and screen is generated procedurally in TypeScript |
| **Deployment Model** | Local CLI or self-hosted VPS/container accessed through private SSH tunnel | **Instant global HTTPS deployment on Vercel Edge CDN** — zero install, zero servers, opens immediately in any browser |
| **First-Run Experience** | Requires Node 20+, signed-in agent CLI, `gh auth login`, and cloning a repo | **Runs live in 1 second** with deterministic multi-agent simulation, plus optional **browser-side BYOK Gemini 2.5 Flash** mode |
| **Data Visualization** | Cork boards, desk cards, laptop PTY mirrors | **Central Holo-Core atrium, animated curved Bezier data-flow beams, giant live Kanban/Telemetry wall, and real-time SVG sparklines** |
| **Collaboration Pattern** | Real CLI workers managing workers via MCP (`office-workers`) & meetings | **Structured Boardroom Protocols** (*Debate & Consensus*, *Red / Blue Security Review*, *Lead & Team Split*, *PR Review Panel*) |
| **Accessibility / Fallback** | Separate `/lite` 2D HTML interface | **Built-in 2D Executive Command View toggle** + automatic WebGL context-loss recovery + `prefers-reduced-motion` support |
| **Backend / Secrets** | Node.js server storing sessions, passwords, and GitHub tokens | **Pure client-side SPA** — zero backend database, zero stored secrets; optional BYOK API key stays strictly inside browser `localStorage` |

---

## 🎯 Features & Interactive Zones

### 1. Six Architectural Zones (Instant Camera Fly-Tos)
- **HQ Overview (`HQ`):** Wide cinematic three-quarter view revealing the entire floorplate, skyline, Holo-Core, both engineering wings, boardroom, and glass vault.
- **Engineering Bay (`Bay`):** Close-up focus on the executive dual-monitor workstations with live animated terminal screens and articulated typing agents.
- **Command Atrium (`Core`):** Centered on the stepped basalt-and-brass **Holo-Core** with its rotating polyhedral network, gyro rings, particle aura, and incoming/outgoing data arcs.
- **Executive Boardroom (`Boardroom`):** Glass-walled meeting suite with walnut conference table, six leather chairs, and a freestanding presentation display streaming live debate turns and phase pipelines.
- **Server Vault (`Vault`):** Glass-enclosed compute corridor housing four high-density server racks with blinking cyan/emerald fiber-optic status LEDs.
- **Executive Lounge (`Lounge`):** Boucle lounge sofa, travertine-and-brass coffee table, walnut espresso bar, and architectural indoor fiddle-leaf fig planters.
- **First-Person Walkthrough (`Walk`):** Free-roam inside the headquarters using `W`, `A`, `S`, `D` (or Arrow keys) plus `Shift` to sprint, clamped smoothly inside the physical floor boundaries.

### 2. Live Mission Orchestrator (Simulation + BYOK Gemini)
- Launch **3 curated blueprint scenarios** (*Zero-Trust Auth & Edge Rollout*, *60 FPS Graphics & Shader Tune-Up*, *MCP Prompt-Injection Defense*) or type **any custom objective**.
- Watch agents automatically progress through phases with **curved Bezier energy pulses**, real-time terminal logs, board card transitions, and **token/cost accounting**.
- Toggle **Live Gemini (BYOK)** to call `gemini-2.5-flash` directly from your browser and generate a real structured multi-agent execution plan on the fly.

### 3. Human-in-the-Loop (HITL) Approval Gates
- High-risk steps (like promoting production auth policy or rotating gateway keys) **pause execution automatically**.
- The waiting agent's overhead halo and vertical light pillar pulse **amber**, a subtle alert pill appears at the top of the screen, and pressing **`N`** smoothly flies the camera straight to that desk.
- Choose **Approve & Ship** (advances mission) or **Request Changes** (loops the agent back to revise), with an optional reviewer note recorded in the terminal log.

### 4. Dynamic Time-of-Day Sky & Lighting Cycle
Cycle seamlessly through 5 calibrated lighting moods: **Dawn → Day → Golden Hour → Dusk → Night**.
Each preset smoothly updates:
- Custom GLSL zenith, horizon, ground, and solar-halo colors
- Directional sun elevation, color temperature, and intensity
- Hemisphere sky/ground bounce illumination
- Exponential atmospheric fog density and tint
- Renderer tone-mapping exposure
- Interior warm linear pendant light intensities
- Exterior city skyscraper window emissive glow (and twinkling night stars!)

### 5. Interactive Kanban Sprint & PR Board (`B`)
- 4-column board (*Backlog → In Progress → In Review → Done*) mirrored **live onto the 8.6-meter South Wall display inside the 3D scene**.
- Create new issues with priority tags, advance items across columns, or **dispatch any issue straight to a specific 3D agent**, triggering a data beam from the Holo-Core to their desk.

### 6. Executive Boardroom Protocols (`M`)
Run four structured multi-agent collaboration workflows inside the glass boardroom:
- **Debate & Consensus** — proposals, critiques, and a final architectural decision record (ADR)
- **Red / Blue Review** — adversarial security attack vs. engineering defense rounds
- **Lead & Team Split** — parallel decomposition across engineering, UX, and release lanes
- **PR Review Panel** — multi-lens audit (Architecture, Security, UX/A11y, Performance)

### 7. Live Telemetry & Cost Analytics
- Tracks **Prompt Tokens**, **Completion Tokens**, and **Cached Prompt Tokens** per agent using realistic model pricing tables (`gemini-2.5-pro`, `gemini-2.5-flash`, `claude-sonnet-4`, `claude-haiku-4`, `gpt-4.1-mini`).
- Renders a **live SVG throughput sparkline** (tokens/sec), cost share bars, event bus log, and mirrors throughput onto the South Wall 3D display.

### 8. Command Palette (`Ctrl+K` / `⌘K`), Audio & 2D Fallback
- Fuzzy-search any agent, camera zone, lighting mood, or workflow drawer instantaneously.
- **Procedural Web Audio API soundscape** (strictly **muted by default**): synthesized chimes for clicks, handoffs, approval alerts, and mission completion chords — zero `.mp3` files.
- **2D Executive Command View** toggle for mobile, low-GPU laptops, or screen-reader accessibility, plus automatic fallback on `webglcontextlost`.

---

## 🏗 Architecture & Data Flow Diagrams

### High-Level System Architecture

```mermaid
flowchart TB
    subgraph UI["React 18/19 Glass HUD Layer (src/components/)"]
        TB["TopBar & Zone Switcher"]
        AD["AgentDrawer (Terminal + HITL Gate)"]
        BD["BoardDrawer (Kanban & PRs)"]
        BR["BoardroomDrawer (Meeting Protocols)"]
        TD["TelemetryDrawer (Cost & Sparkline)"]
        CP["CommandPalette (Ctrl+K)"]
        LM["LiteModeView (2D Fallback)"]
    end

    subgraph SIM["Decoupled Simulation Core (src/simulation/)"]
        SE["CorporateSimulationEngine<br/>(Deterministic State Machine + Emitter)"]
        RO["roster.ts (6 Agents + Pricing)"]
        SC["scenarios.ts (Missions + Meetings)"]
        GM["gemini.ts (Optional BYOK REST Client)"]
    end

    subgraph SCENE["Decoupled Three.js PBR Engine (src/scene/)"]
        EN["CorporateSceneEngine<br/>(Renderer + EffectComposer + OrbitControls)"]
        MT["materials.ts (Procedural PBR Maps)"]
        SK["sky.ts (GLSL Sky + Instanced Skyline)"]
        AR["architecture.ts (Walls, Vault, Baffles)"]
        HC["holocore.ts (Atrium Polyhedral Core)"]
        AG["agents.ts (6 Articulated Rigs + Halos)"]
        DB["dataBeams.ts (Quadratic Bezier Arcs)"]
        SR["screens.ts (Dynamic CanvasTextures)"]
    end

    AUD["audio/sound.ts<br/>(Procedural Web Audio)"]

    UI -->|"Dispatch Actions<br/>(approve, launch, move)"| SE
    GM -->|"Structured JSON Plan"| SE
    SE -->|"Immutable Snapshot Push"| UI
    SE -->|"Snapshot Sync"| EN
    SE -->|"Synthesized Events"| AUD
    EN -->|"Raycast Click & 2D Projected Labels"| UI
    EN --> MT & SK & AR & HC & AG & DB & SR
```

### Multi-Agent Mission Execution State Machine

```mermaid
stateDiagram-v2
    [*] --> Idle: HQ Boots
    Idle --> Working: Launch Mission / Assign Issue
    Working --> Working: Stream Logs & Update Progress (0% -> 96%)
    Working --> Collaborating: Boardroom Protocol Convened
    Collaborating --> Idle: Decision Artifact Written
    Working --> WaitingApproval: Risky Step Reaches HITL Gate
    WaitingApproval --> Working: Operator Requests Changes
    WaitingApproval --> NextPhase: Operator Approves & Ships
    Working --> NextPhase: Step Complete (No Gate)
    NextPhase --> Working: More Phases Remain
    NextPhase --> Completed: Final Release Phase Done
    Completed --> Idle: Ready for Next Mission
```

### Why Decouple `src/scene/` and `src/simulation/` from React?
Putting a 60 FPS WebGL render loop or `requestAnimationFrame` math inside React `useState` causes massive **reconciliation overhead** (re-rendering DOM trees 60 times every second).  
In **TheAgent Corporate**:
- `CorporateSceneEngine` owns **100% of Three.js objects, shaders, textures, controls, and the `requestAnimationFrame` loop**.
- `CorporateSimulationEngine` owns **100% of business state, token math, mission phases, Kanban items, and event logs**.
- `App.tsx` is merely a thin **subscription bridge**: React only re-renders when a throttled snapshot changes (~4–10 Hz during active missions) or when projected 2D screen-space label coordinates tick (~30 Hz).

---

## 🛠 Tech Stack — Exhaustive Deep Dive

Every single technology in this repository was chosen intentionally. Below is **what it is**, **why it was chosen**, **how it works here under the hood**, and **what alternatives were considered**.

### 1. Core Language & Runtime
| Technology | Version | Role |
| :--- | :--- | :--- |
| **TypeScript** | `5.x` (`strict: true`) | Static type safety across 3D scene contracts, simulation state machines, and React props |
| **ECMAScript 2022** | `ES2022` | Modern native browser target (zero heavy polyfills) |
| **Node.js** | `24.x` (supports `>=20`) | Build tooling, Vite dev server, and Vitest test runner |

- **Why TypeScript in Strict Mode?** With `strict: true`, `noUnusedLocals: true`, and `noUnusedParameters: true`, mismatches between `AgentId`, `BoardStatus`, `TimeOfDayPreset`, and Three.js disposal hooks fail at compile time instead of silently breaking inside a WebGL render loop.

### 2. UI Framework
| Technology | Role |
| :--- | :--- |
| **React** (`react` + `react-dom`) | Declarative UI layer for glassmorphic HUD drawers, Kanban board, command palette, and 2D fallback |
| **Lucide React** | Crisp, tree-shakeable SVG vector icon library |
| **Google Fonts** (`Space Grotesk`, `Inter`, `JetBrains Mono`) | Architectural display typography, clean UI body copy, and razor-sharp monospace terminal logs |

- **Why React without heavy state libraries (Redux/Zustand)?** Our `CorporateSimulationEngine` already implements the classic **Observer / Pub-Sub pattern** in ~30 lines of pure TypeScript. React simply calls `engine.subscribe(setSnapshot)` inside a `useEffect`. Zero extra state-management bundle bloat, and the simulation core can be tested directly in Node.js with zero DOM mocks.

### 3. 3D Graphics & Rendering Stack
| Technology | Role |
| :--- | :--- |
| **Three.js** | Raw WebGL2 3D rendering engine with full manual control over passes, shaders, instancing, and memory disposal |
| **`OrbitControls`** | Damped spherical camera orbiting, zooming, and panning with polar-angle floor clamping |
| **`RoomEnvironment` + `PMREMGenerator`** | Physically plausible prefiltered environment map for realistic metallic & glass reflections (IBL) |
| **`EffectComposer` + `RenderPass` + `UnrealBloomPass` + `OutputPass`** | Multi-pass post-processing pipeline providing selective HDR bloom exclusively on bright emissive elements |
| **Custom GLSL `ShaderMaterial`** | Atmospheric sky dome with zenith/horizon/ground interpolation, solar halo scattering, and twinkling night stars |
| **HTML5 2D Canvas (`CanvasTexture`)** | Procedural PBR texture generation (diffuse, roughness, bump) AND live 3D display rendering |

- **Why raw Three.js instead of React Three Fiber (R3F)?**  
  R3F is fantastic for declarative React-first scenes (in fact, it shines in smaller component trees). For **TheAgent Corporate**, however, raw Three.js gave us direct, deterministic lifecycle control over `EffectComposer`, `PMREMGenerator`, `InstancedMesh` matrix updates, `CanvasTexture` throttling, raycasting hit boxes, and explicit `.dispose()` cleanup on every single geometry, material, and render target — preventing subtle React-reconciler remount bugs and WebGL memory leaks.

### 4. Styling & Design System
| Technology | Role |
| :--- | :--- |
| **Tailwind CSS v4** (`@tailwindcss/vite`) | Zero-runtime CSS utility engine using the new Oxide Rust compiler |
| **Custom CSS Glassmorphism** | Layered translucent panels using `backdrop-filter: blur(20px) saturate(140%)`, subtle specular top inner borders, and deep drop shadows |
| **`prefers-reduced-motion` Media Query** | Disables pulsing and sliding keyframe animations for users sensitive to motion |

- **Why Tailwind v4 with `@tailwindcss/vite`?** v4 eliminates the legacy `tailwind.config.js` boilerplate, compiles CSS orders of magnitude faster, and plugs directly into Vite as a native plugin.

### 5. Build, Bundling & Code Splitting
| Technology | Role |
| :--- | :--- |
| **Vite 8 (powered by Rolldown)** | Lightning-fast ESM dev server with HMR and production bundler |
| **Custom `codeSplitting.groups`** | Isolates `three` (`~617 kB` raw / `~151 kB` gzip) and `react` (`~217 kB` raw / `~68 kB` gzip) into independent long-term cacheable CDN chunks |

- **Why isolate `three.js` into its own chunk?** Application UI code (`index.js`, only `~45 kB` gzipped) changes far more often than the 3D engine. By splitting `three` into a separate content-hashed file served with `Cache-Control: public, max-age=31536000, immutable`, returning visitors never re-download the 3D engine when a UI feature ships!

### 6. Testing & Verification
| Technology | Role |
| :--- | :--- |
| **Vitest** | Fast native Vite-integrated unit test runner |
| **`tsc --noEmit`** | Full TypeScript strict compilation verification without emitting JS files |

- Current unit test coverage (`tests/simulation.test.ts`) verifies agent initialization, HITL approval gate pause/resume cycles, token & prompt-cache cost arithmetic, Kanban issue creation/dispatch, and full boardroom meeting scripts through artifact generation.

### 7. Optional AI & Audio APIs
| Technology | Role |
| :--- | :--- |
| **Google Gemini REST API (`gemini-2.5-flash`)** | Optional browser-side BYOK structured JSON mission planning (`responseMimeType: "application/json"`) |
| **Web Audio API (`AudioContext`, `OscillatorNode`, `GainNode`)** | Pure mathematical sound synthesis for UI clicks, handoffs, approval alerts, and completion chords |

### 8. Deployment & Hosting Infrastructure
| Technology | Role |
| :--- | :--- |
| **Vercel Edge Network** | Global static SPA hosting with automatic HTTPS/TLS, HTTP/2 & HTTP/3, Brotli compression, and instant immutable asset caching |
| **`vercel.json`** | Explicit SPA rewrites (`/(.*) -> /index.html`), immutable `/assets/` cache headers, `X-Content-Type-Options: nosniff`, and `Referrer-Policy` |
| **GitHub** | Version control, open-source documentation, and source repository |

---

## 🎨 3D Graphics & Rendering Pipeline Explained

Every frame rendered inside **TheAgent Corporate** passes through the following pipeline:

```
1. Simulation & Animation Update (CPU)
   ├─ Update Sky Uniforms (uTime)
   ├─ Rotate Holo-Core Icosahedron, Gyro Rings & Particle Halo
   ├─ Animate Articulated Agents (breathing, typing arms, head gaze, approval jump)
   ├─ Advance Data Packets along Quadratic Bezier Curves
   └─ Throttled 4 Hz CanvasTexture Redraws (monitors, boardroom screen, Kanban wall)

2. Shadow Map Pass (GPU)
   └─ PCFSoftShadowMap (2048×2048) rendered from the directional sun/moon light

3. Main Scene Render Pass (GPU -> Offscreen HDR Buffer)
   ├─ Sky Dome (GLSL BackSide shader)
   ├─ Instanced Skyline (68 towers -> 1 draw call)
   ├─ Architecture (travertine floor, walnut inlays, glass curtain walls, instanced baffles & slats)
   ├─ Furniture, Server Vault, Lounge & Plants
   ├─ 6 Executive Desks + Articulated Agents + Halos
   └─ Transparent Glass & Additive Bezier Energy Arcs

4. Selective Bloom Post-Processing (UnrealBloomPass)
   ├─ Threshold = 0.92  (ONLY bright emissive LEDs, Holo-Core, beams & night windows glow!)
   ├─ Strength  = 0.28  (subtle architectural polish, never muddy or radioactive)
   └─ Radius    = 0.42

5. Tone Mapping & Color Space Output (OutputPass)
   ├─ ACESFilmicToneMapping (cinematic highlight roll-off)
   └─ Linear-to-sRGB conversion for accurate monitor colors

6. Screen-Space Projection (30 Hz)
   └─ Projects 3D agent label anchors to crisp 2D HTML pill coordinates
```

### Key Performance Optimizations Built In
- **`InstancedMesh` Batching:** 68 city skyline towers, 17 acoustic ceiling baffles, and 60+ south-wall walnut slats each render in **1 single draw call** instead of 150+.
- **DPR Clamping:** Caps `devicePixelRatio` at `2.0` (`Ultra`), `1.5` (`High`), or `1.0` (`Balanced`) so 4K/Retina laptops don't render 4× unnecessary pixels.
- **Throttled `CanvasTexture` Uploads:** Dynamic screens repaint at ~4 Hz instead of 60 Hz, cutting CPU→GPU texture upload bandwidth by **93%**.
- **Visibility Pause:** Automatically skips rendering when `document.hidden === true` (background browser tabs consume ~0% GPU).
- **Explicit Memory Disposal:** Every geometry, material, texture, shader, render target, and event listener is disposed cleanly in `CorporateSceneEngine.dispose()`.

---

## ⚙️ Multi-Agent State Machine & BYOK Gemini Mode

### How Simulation Cost Pricing Works
Every step in a mission carries a realistic `tokenDelta` (`prompt`, `completion`, `cached`). `calculateCostUsd()` applies published per-1M-token rates:

```
costUsd = (promptTokens × rate.input + completionTokens × rate.output + cachedTokens × rate.cached) / 1,000,000
```

| Model | Input ($ / 1M tok) | Output ($ / 1M tok) | Cached ($ / 1M tok) |
| :--- | :---: | :---: | :---: |
| `gemini-2.5-pro` | `$1.25` | `$10.00` | `$0.31` |
| `gemini-2.5-flash` | `$0.30` | `$2.50` | `$0.075` |
| `claude-sonnet-4` | `$3.00` | `$15.00` | `$0.30` |
| `claude-haiku-4` | `$0.80` | `$4.00` | `$0.08` |
| `gpt-4.1-mini` | `$0.40` | `$1.60` | `$0.10` |

### How Optional Live Gemini (BYOK) Works
1. Open **Settings (⚙️)** and paste your Google Gemini API key (e.g., from Google AI Studio).
2. The key is saved **only** inside your browser's `window.localStorage` under `theagent_corporate_gemini_key`. It is **never** sent to any project backend.
3. Open **Launch Mission**, switch the toggle from **Instant Sim** to **Live Gemini (BYOK)**, and enter any engineering goal.
4. The browser sends a single `POST` request directly to Google's official endpoint with `responseMimeType: "application/json"`, validates the returned 5–6 step plan against `AGENT_ORDER` and allowed log levels, wires handoff beams, and plays the mission live inside the 3D headquarters!

---

## 📚 Complete Glossary of Technical Terms

Every technical term, acronym, and graphics concept used in this project — explained in plain English.

### 3D Graphics & Rendering Terms
- **WebGL / WebGL2:** A JavaScript browser API that lets web pages talk directly to your computer's GPU (graphics card) to render real-time interactive 3D graphics without installing plugins.
- **Three.js:** The most widely used open-source JavaScript library built on top of WebGL. It abstracts low-level GPU math into readable objects like `Scene`, `Camera`, `Mesh`, `Light`, and `Material`.
- **PBR (Physically Based Rendering):** A rendering approach that models how light physically bounces off real-world materials using measurable properties like roughness and metalness, rather than guessing fake highlights.
- **Albedo / Diffuse Map (`map`):** The base color texture of a surface *without* baked shadows or reflections (for example, the brown-and-tan wood pattern of walnut planks).
- **Roughness Map (`roughnessMap`):** A grayscale texture telling the GPU how glossy or matte each pixel is. Dark pixels (`0`) reflect sharply like polished marble; bright pixels (`1`) scatter light like raw fabric or grout lines.
- **Bump Map (`bumpMap`):** A grayscale height texture that perturbs surface normals during lighting calculations, creating the illusion of grooves, tile seams, and wood grain without adding extra triangles.
- **Metalness (`metalness`):** A value from `0` (dielectric materials like wood, stone, plastic) to `1` (conductors like brass, steel, aluminum) that controls how strongly a surface tints reflections with its own color.
- **IBL (Image-Based Lighting):** Lighting a 3D scene using a panoramic environment image instead of only point lights. That is why the aluminum laptops, brass trim, and glass walls show soft realistic studio reflections.
- **PMREM (`PMREMGenerator`):** *Prefiltered Mipmapped Radiance Environment Map* — a Three.js utility that blurs a 3D environment scene into multiple roughness mip levels so shiny metals reflect sharply while matte materials reflect softly.
- **`RoomEnvironment`:** A built-in virtual studio room in Three.js used to generate crisp IBL reflections without downloading an external `.hdr` file.
- **GLSL (OpenGL Shading Language):** A C-like programming language that runs *directly on the GPU* for every vertex (`vertexShader`) or pixel (`fragmentShader`). Used here to paint the dynamic sky dome, solar halo, and twinkling stars.
- **HDR (High Dynamic Range):** Rendering colors with values brighter than `1.0` internally (e.g., `2.2` for a glowing LED strip) so light energy behaves realistically before final display conversion.
- **Tone Mapping (`ACESFilmicToneMapping`):** The mathematical curve (modeled after the Academy Color Encoding System used in cinema) that gracefully compresses bright HDR values down to your monitor's `0..1` range without harsh clipping.
- **sRGB Color Space (`SRGBColorSpace`):** The standard gamma-encoded color space used by consumer monitors. Lighting math happens in *linear* space; final pixels are converted to sRGB at output so colors look true to life.
- **Post-Processing (`EffectComposer`):** Running fullscreen GPU filter passes *after* the 3D scene is drawn, similar to layering color grading in a video editor.
- **Selective Bloom (`UnrealBloomPass`):** A soft optical glow around ultra-bright regions. By setting `threshold: 0.92`, **only** emissive LEDs, the Holo-Core, beams, and night windows bloom while walls stay crisp.
- **`CanvasTexture`:** A Three.js texture backed by an invisible HTML5 2D `<canvas>`. Whenever JavaScript draws new text or shapes on the canvas and sets `needsUpdate = true`, the 3D screen updates live.
- **Draw Call:** A single command sent from the CPU to the GPU saying *"draw this batch of triangles with this material."* Fewer draw calls mean dramatically higher frame rates.
- **`InstancedMesh`:** A GPU optimization that draws dozens or thousands of copies of the same geometry (like 68 skyscrapers or 17 ceiling baffles) with different positions/scales in **one single draw call**.
- **PCF Soft Shadows (`PCFSoftShadowMap`):** *Percentage-Closer Filtering* — samples multiple neighboring pixels inside a shadow map to soften jagged pixelated shadow edges into natural architectural penumbras.
- **Shadow Acne / Shadow Bias:** Tiny floating-point rounding errors that cause striped self-shadowing artifacts. `shadow.bias` and `shadow.normalBias` shift depth comparisons slightly to eliminate them.
- **Anisotropic Filtering (`anisotropy = 8`):** Keeps textures (like floor tiles viewed at shallow angles) sharp and crisp into the distance instead of turning blurry.
- **Quadratic Bezier Curve (`QuadraticBezierCurve3`):** A smooth mathematical 3D curve defined by three points (`start`, `control/midpoint`, `end`). Used to arch glowing data beams gracefully above the office desks.
- **Raycasting (`Raycaster`):** Shooting an invisible mathematical ray from the camera through your mouse cursor into the 3D world to detect which agent workstation you clicked or hovered.
- **DPR (Device Pixel Ratio):** The ratio between physical screen pixels and CSS pixels (e.g., `2.0` on Retina displays). Clamping DPR keeps GPU load predictable on ultra-high-resolution screens.
- **`webglcontextlost`:** A browser event fired when the OS or GPU driver resets WebGL (e.g., due to memory pressure or sleep/wake). Handled gracefully by switching to the 2D Command View.

### AI & Multi-Agent Orchestration Terms
- **Multi-Agent System (MAS):** An AI architecture where multiple specialized agents (architect, coder, auditor, PM, release engineer) collaborate and exchange structured outputs rather than relying on one monolithic prompt.
- **Orchestrator / State Machine:** The controller that defines valid states (`idle`, `working`, `waiting_approval`, `collaborating`, `done`) and deterministic rules for transitioning between them.
- **HITL (Human-in-the-Loop):** A safety pattern that automatically pauses autonomous execution at high-risk steps (like production deploys or policy changes) until a human explicitly approves or rejects.
- **BYOK (Bring Your Own Key):** An architectural privacy model where users supply their own API key directly in their browser rather than sharing or routing through a central server.
- **Token / Tokenization:** The small chunks of text (roughly ¾ of an English word on average) that LLMs read, generate, and bill against.
- **Prompt Caching (`cachedTokens`):** Reusing previously processed context prefixes (system prompts, repo context) at a steep discount (often 75–90% cheaper than fresh input tokens).
- **Latency (`avgLatencyMs`):** The time in milliseconds between sending a prompt/tool call and receiving a response.
- **MCP (Model Context Protocol):** An open standard allowing AI agents to securely discover and call external tools, APIs, and workspace services through structured schemas.
- **Prompt Injection / Tool Poisoning:** An attack where malicious hidden instructions inside external data or tool descriptions trick an LLM into performing unintended actions.
- **PTY (Pseudo-Terminal):** An OS-level virtual terminal pair used by tools like `agent-office` to attach interactive CLI processes to web sockets.
- **Git Worktree:** A Git feature that lets you check out multiple branches from the same repository into separate directories simultaneously so parallel agents don't overwrite each other's files.
- **ADR (Architecture Decision Record):** A short structured Markdown document capturing an important engineering decision, its context, and its trade-offs.
- **PRD (Product Requirements Document):** A specification defining *what* to build, *who* it is for, success metrics, and acceptance criteria.

### Web Engineering & DevOps Terms
- **SPA (Single-Page Application):** A web app that loads one `index.html` and dynamically swaps views via JavaScript without full browser page reloads.
- **ESM (ECMAScript Modules):** Standard modern JavaScript module syntax (`import` / `export`) supported natively by browsers and Node.js.
- **HMR (Hot Module Replacement):** A dev-server feature that swaps edited code in your running browser instantly without losing app state.
- **Tree-Shaking:** Automatically stripping unused exported functions and icons from the final production bundle to shrink download sizes.
- **Manual Chunks / Code Splitting:** Separating large slow-changing libraries (`three`, `react`) from fast-changing app code so browsers cache them independently.
- **Gzip / Brotli:** Lossless compression algorithms used by CDNs to shrink JavaScript and CSS downloads by ~65–75% over the wire.
- **CDN (Content Delivery Network):** A globally distributed fleet of edge servers (like Vercel's Edge Network) that serves static files from a city close to the user for low latency.
- **`Cache-Control: immutable`:** An HTTP header telling browsers that a content-hashed asset file will *never* change, allowing instant local disk cache hits on repeat visits.
- **Observer / Pub-Sub Pattern:** A design pattern where a central store emits snapshots to subscribed listeners without tightly coupling modules together.
- **Glassmorphism:** A sleek translucent UI style pairing semi-transparent dark backgrounds with Gaussian blur (`backdrop-filter`) and hairline light borders.
- **Web Audio Synthesis:** Generating crisp UI tones directly from mathematical waveforms (`sine`, `triangle`) using the browser's `AudioContext` rather than downloading audio files.
- **WCAG AA / Reduced Motion:** Accessibility standards ensuring readable color contrast and respecting OS settings that minimize flashing/bouncing motion.

---

## ⌨️ Keyboard Shortcuts & Controls

| Shortcut / Action | Behavior |
| :--- | :--- |
| **Mouse Drag** | Orbit smoothly around the 3D headquarters |
| **Scroll Wheel** | Zoom in/out smoothly |
| **Click Any Agent / Desk** | Fly camera to that desk and open live terminal + approval inspector |
| **`W` `A` `S` `D` / Arrow Keys** | Free-roam walkthrough across the office floor |
| **`Shift` + Move** | Sprint faster in walkthrough mode |
| **`Ctrl+K` / `⌘+K`** | Open instant fuzzy Command Palette |
| **`N`** | Jump directly to the next agent waiting on Human-in-the-Loop approval |
| **`B`** | Toggle Sprint Kanban & Pull Request Board |
| **`M`** | Open Executive Boardroom & meeting protocols |
| **`Esc`** | Close active modal, palette, or side drawer |

---

## 💻 Local Development, Testing & Deployment

### Prerequisites
- **Node.js 20+** (tested on Node 24)
- **npm 10+**

### 1. Clone & Install
```bash
git clone https://github.com/Gunjannnn30/TheAgent-corporate.git
cd TheAgent-corporate
npm install
```

### 2. Run Development Server
```bash
npm run dev
```
Open `http://localhost:5173` in your browser.

### 3. Typecheck & Run Unit Tests
```bash
npm run typecheck
npm test
```

### 4. Production Build & Local Preview
```bash
npm run build
npm run preview
```

### 5. Deploy to Vercel
```bash
npm i -g vercel
vercel login
vercel --prod
```
The included [`vercel.json`](vercel.json) automatically handles SPA routing rewrites, security headers, and immutable `/assets/` CDN caching.

---

## 📂 Project Structure

```text
TheAgent-corporate/
├── index.html                  # Root HTML document, metadata, SVG favicon & Google Fonts
├── vite.config.ts              # Vite 8 + React + Tailwind v4 + Rolldown code splitting
├── tsconfig.json               # Strict TypeScript compiler configuration
├── vercel.json                 # SPA rewrites, security & immutable cache headers
├── LICENSE                     # MIT License
├── src/
│   ├── main.tsx                # Application entry point
│   ├── App.tsx                 # Thin React bridge connecting simulation, 3D engine & HUD
│   ├── index.css               # Tailwind v4 theme tokens & glassmorphism utilities
│   ├── vite-env.d.ts           # Vite client & CSS module type declarations
│   ├── audio/
│   │   └── sound.ts            # Opt-in procedural Web Audio API synthesizer
│   ├── data/
│   │   └── initialBoard.ts     # Seeded realistic engineering issues & PR items
│   ├── scene/
│   │   ├── engine.ts           # CorporateSceneEngine (WebGL, Bloom, IBL, Controls, Raycast)
│   │   ├── materials.ts        # Procedural PBR CanvasTexture generator
│   │   ├── sky.ts              # GLSL sky dome, 5 time-of-day rigs, instanced skyline
│   │   ├── architecture.ts     # Floor slabs, inlays, curtain walls, vault, instanced baffles
│   │   ├── holocore.ts         # Central glass atrium polyhedral core & particle halo
│   │   ├── furniture.ts        # Boardroom table, giant displays, lounge & espresso bar
│   │   ├── agents.ts           # 6 executive desks, articulated agent rigs & status halos
│   │   ├── dataBeams.ts        # Animated curved Bezier energy pulses & traveling packets
│   │   ├── plants.ts           # Procedural indoor fiddle-leaf fig planters
│   │   └── screens.ts          # Dynamic 4 Hz CanvasTexture renderer for all 3D screens
│   ├── simulation/
│   │   ├── types.ts            # Shared domain TypeScript interfaces
│   │   ├── roster.ts           # 6 corporate agent blueprints & model pricing table
│   │   ├── scenarios.ts        # Curated missions, custom builder & boardroom scripts
│   │   ├── engine.ts           # Decoupled deterministic multi-agent state machine
│   │   └── gemini.ts           # Optional browser-side BYOK Gemini 2.5 Flash client
│   └── components/
│       ├── TopBar.tsx          # Minimalist floating top HUD & camera zone switcher
│       ├── AgentDrawer.tsx     # Inspector, live terminal stream, HITL gate & prompt input
│       ├── BoardDrawer.tsx     # Interactive 4-column Kanban & PR board
│       ├── BoardroomDrawer.tsx # Structured multi-agent meeting protocols
│       ├── TelemetryDrawer.tsx # Live KPIs, SVG throughput sparkline & cost breakdown
│       ├── MissionModal.tsx    # Curated & custom mission launcher (Sim / BYOK Gemini)
│       ├── CommandPalette.tsx  # Ctrl+K fuzzy navigation overlay
│       ├── SettingsDrawer.tsx  # Lighting, quality presets, audio & BYOK API key
│       └── LiteModeView.tsx    # Accessible 2D Command Center fallback view
└── tests/
    └── simulation.test.ts      # Vitest suite for state machine, HITL gates & pricing math
```

---

## 🔒 Security & Privacy Model

- **Zero Backend Storage:** There is no server database, tracking pixel, analytics script, or cookie banner.
- **Strict BYOK Key Handling:** If you opt to enter a Google Gemini API key, it is saved strictly in your own browser's `localStorage` (`theagent_corporate_gemini_key`) and sent only to `https://generativelanguage.googleapis.com`. Clear it anytime in **Settings**.
- **Safe Log Rendering:** Every terminal line, issue title, and boardroom turn renders as standard escaped React text nodes — **zero** `dangerouslySetInnerHTML`, preventing XSS injection inside simulated or AI-generated outputs.
- **Security Headers:** `vercel.json` enforces `X-Content-Type-Options: nosniff` and `Referrer-Policy: strict-origin-when-cross-origin`.
- **Important Note on BYOK Keys:** Never paste a sensitive production-billed key on a shared/public computer, because `localStorage` is readable by anyone with access to that browser profile. Use a scoped, quota-limited key from Google AI Studio for personal exploration.

---

## ❓ Frequently Asked Questions (FAQ)

<details>
<summary><strong>1. Do I need an API key to try TheAgent Corporate?</strong></summary>
<p><strong>No.</strong> It launches directly into a rich, deterministic multi-agent simulation the moment the page loads. API keys are 100% optional and only needed if you explicitly toggle <em>Live Gemini (BYOK)</em> inside the Launch Mission modal.</p>
</details>

<details>
<summary><strong>2. Is this connected to real local Claude Code / Codex terminals on my computer?</strong></summary>
<p>No — by design, TheAgent Corporate is a <strong>browser-native web platform</strong> deployed globally on Vercel so anyone can explore multi-agent orchestration immediately without SSH tunnels or local Node PTY servers. If you want to drive real local CLI agents inside git worktrees on your own machine, check out <a href="https://github.com/dgexplores/agent-office"><code>dgexplores/agent-office</code></a>, which inspired this project's exploration.</p>
</details>

<details>
<summary><strong>3. What happens when I enter my Gemini API key? Does the project owner see it?</strong></summary>
<p><strong>Never.</strong> There is no backend server at all. Your key is stored purely in your browser's local storage and transmitted directly over HTTPS from your browser to Google's official Generative Language API endpoint.</p>
</details>

<details>
<summary><strong>4. Why does the scene use procedural textures instead of downloaded 3D models (<code>.glb</code>/<code>.gltf</code>)?</strong></summary>
<p>External 3D models and 4K texture packs can easily balloon a web app to 20–80 MB, hurting load times and causing CORS or broken-asset headaches. Procedural CanvasTextures generate crisp veined marble, herringbone walnut, wood grain, boucle fabric, and live skyscraper grids in a few milliseconds with <strong>zero network requests</strong>.</p>
</details>

<details>
<summary><strong>5. Why is the app built with raw Three.js instead of React Three Fiber?</strong></summary>
<p>Raw Three.js keeps our rendering loop, post-processing composer, raycasting, and explicit GPU resource disposal 100% decoupled from React's virtual DOM reconciliation. It also avoids version lock-in with React 19 peer dependencies and gives surgical control over <code>EffectComposer</code> and <code>PMREMGenerator</code>.</p>
</details>

<details>
<summary><strong>6. My laptop fan spins up or frames feel choppy. What should I do?</strong></summary>
<p>Open <strong>Settings (⚙️) → Render Quality</strong> and select <strong>Balanced</strong>. This clamps DPR to <code>1.0</code>, disables shadow-map updates and bloom post-processing, and dramatically reduces GPU power draw. On mobile or very old hardware, click the grid icon in the top bar to switch to the crisp <strong>2D Executive Command View</strong>.</p>
</details>

<details>
<summary><strong>7. Why is Web Audio muted by default?</strong></summary>
<p>Good web etiquette (and modern browser autoplay policies). Audio stays muted until you explicitly turn on <em>Procedural Web Audio</em> in Settings. All chimes are synthesized mathematically via Web Audio API oscillators — zero audio files are downloaded.</p>
</details>

<details>
<summary><strong>8. What happens if WebGL crashes or is disabled in my browser?</strong></summary>
<p>The engine listens for the <code>webglcontextlost</code> event and gracefully switches to the <strong>2D Executive Command View</strong> so you can still inspect agents, terminals, boards, and telemetry without a white/blank error screen.</p>
</details>

<details>
<summary><strong>9. Are the dollar costs shown in Telemetry real charges?</strong></summary>
<p>In Simulation mode, the dollar amounts are <strong>realistic modeled estimates</strong> calculated from published per-1M-token pricing tables (including prompt-cache discounts) to illustrate multi-agent economics. In BYOK Gemini mode, Google bills only the single planning API call directly to your Google AI Studio account.</p>
</details>

<details>
<summary><strong>10. How do I customize the agents, desks, or lighting presets?</strong></summary>
<p>Agent roles, model IDs, colors, desk coordinates, and pricing live cleanly in <code>src/simulation/roster.ts</code>. Lighting moods (zenith, horizon, sun vector, fog, exposure, window glow) live in <code>SKY_THEMES</code> inside <code>src/scene/sky.ts</code>. Edit them and hot-reload instantly with <code>npm run dev</code>.</p>
</details>

<details>
<summary><strong>11. Why does the South Wall Kanban screen update slightly after clicking in the Kanban modal?</strong></summary>
<p>By design, <code>DynamicScreenManager</code> throttles <code>CanvasTexture</code> GPU uploads to roughly <strong>4 Hz (every 250 ms)</strong>. You never notice a visual lag, yet it eliminates ~93% of redundant CPU-to-GPU texture uploads compared to redrawing every animation frame.</p>
</details>

<details>
<summary><strong>12. Can I use this project as a starter template for my own AI dashboard or portfolio?</strong></summary>
<p><strong>Yes!</strong> It is released under the permissive <strong>MIT License</strong>. Fork it, customize the architecture, plug in your own real backend or WebSocket stream, and ship it.</p>
</details>

<details>
<summary><strong>13. How does the First-Person Walkthrough stay inside the office walls?</strong></summary>
<p>When you move with <code>WASD</code> / Arrow keys, <code>CorporateSceneEngine.updateWalkMovement()</code> translates both camera and orbit target along the horizontal camera plane and clamps world coordinates safely inside <code>x ∈ [-12.8, 12.8]</code> and <code>z ∈ [-8.8, 9.0]</code>.</p>
</details>

<details>
<summary><strong>14. Which browsers are supported?</strong></summary>
<p>Any modern browser supporting WebGL2 and ES2022: Chrome 90+, Edge 90+, Firefox 90+, and Safari 15+. The 2D Executive Command View works in virtually every browser.</p>
</details>

<details>
<summary><strong>15. Why split <code>three</code> into a separate Vite chunk?</strong></summary>
<p><code>three</code> is ~151 kB gzipped while the application code is ~45 kB gzipped. Splitting them lets Vercel cache the 3D engine immutably in your browser so future UI updates load near-instantaneously.</p>
</details>

---

## 🗺 Roadmap

- [ ] Optional **local WebSocket bridge** so developers can mirror live Claude Code / Codex / MCP events straight onto the 3D corporate desks
- [ ] Exportable **Markdown / JSON Mission Replay** archives
- [ ] Multi-floor **Executive Penthouse & Rooftop Terrace** elevator camera transition
- [ ] Interactive **3D Raycast Clicking on the South Wall Kanban Screen** to open issues directly in-world

---

## 📄 License

This project is open source and available under the **[MIT License](LICENSE)** © 2026 [Gunjan Jain](https://github.com/Gunjannnn30).

*Inspiration credited to [`dgexplores/agent-office`](https://github.com/dgexplores/agent-office).*
