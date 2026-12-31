import { useEffect, useRef, useState, useCallback } from 'react';
import { Bell, Compass, Keyboard, Sparkles } from 'lucide-react';
import { CorporateSimulationEngine } from './simulation/engine';
import { MISSION_TEMPLATES } from './simulation/scenarios';
import type {
  AgentId,
  CameraZoneId,
  GraphicsQuality,
  MeetingPattern,
  MissionTemplate,
  SimulationSnapshot,
  TimeOfDayPreset,
} from './simulation/types';
import { CorporateSceneEngine, type ProjectedAgentLabel } from './scene/engine';
import { soundEngine } from './audio/sound';
import { TopBar } from './components/TopBar';
import { AgentDrawer } from './components/AgentDrawer';
import { BoardDrawer } from './components/BoardDrawer';
import { BoardroomDrawer } from './components/BoardroomDrawer';
import { TelemetryDrawer } from './components/TelemetryDrawer';
import { MissionModal } from './components/MissionModal';
import { CommandPalette } from './components/CommandPalette';
import { SettingsDrawer } from './components/SettingsDrawer';
import { LiteModeView } from './components/LiteModeView';
import { WelcomeOverlay } from './components/WelcomeOverlay';

const TIME_ORDER: TimeOfDayPreset[] = ['dawn', 'day', 'golden', 'dusk', 'night'];

/** Remembered so the introduction is shown once, then reachable from the "What is this?" button. */
const WELCOME_KEY = 'theagent.welcomed.v1';

/** Keep a floating nameplate on screen instead of letting it clip at the edge. */
const clampPx = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), Math.max(min, max));

export function App() {
  const simRef = useRef<CorporateSimulationEngine | null>(null);
  if (!simRef.current) {
    simRef.current = new CorporateSimulationEngine();
  }
  const sceneContainerRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<CorporateSceneEngine | null>(null);

  const [snapshot, setSnapshot] = useState<SimulationSnapshot>(() => simRef.current!.getSnapshot());
  const [labels, setLabels] = useState<ProjectedAgentLabel[]>([]);
  const [fps, setFps] = useState(60);

  const [activeZone, setActiveZone] = useState<CameraZoneId>('overview');
  const [selectedAgentId, setSelectedAgentId] = useState<AgentId | null>(null);
  const [boardOpen, setBoardOpen] = useState(false);
  const [boardroomOpen, setBoardroomOpen] = useState(false);
  const [telemetryOpen, setTelemetryOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [missionOpen, setMissionOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [welcomeOpen, setWelcomeOpen] = useState(
    () => window.localStorage.getItem(WELCOME_KEY) !== '1'
  );

  const [timeOfDay, setTimeOfDay] = useState<TimeOfDayPreset>('golden');
  const [quality, setQuality] = useState<GraphicsQuality>('high');
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [liteMode, setLiteMode] = useState(false);
  const [showHint, setShowHint] = useState(true);

  const closeRightPanels = useCallback(() => {
    setSelectedAgentId(null);
    setBoardroomOpen(false);
    setTelemetryOpen(false);
    setSettingsOpen(false);
  }, []);

  // Subscribe to simulation state machine & tick loop
  useEffect(() => {
    const sim = simRef.current!;
    const unsub = sim.subscribe((snap) => {
      setSnapshot(snap);
      sceneRef.current?.setSnapshot(snap);
    });

    // Returning visitors get a job running straight away. First-time visitors choose in the
    // introduction, so the page never starts talking about work they have not been shown yet.
    const alreadyWelcomed = window.localStorage.getItem(WELCOME_KEY) === '1';
    const bootTimer = alreadyWelcomed
      ? window.setTimeout(() => {
          if (!sim.getSnapshot().activeMission) {
            sim.startMission(MISSION_TEMPLATES[0], 'simulation');
          }
        }, 1200)
      : undefined;

    let last = performance.now();
    const interval = window.setInterval(() => {
      const now = performance.now();
      const dt = Math.min(250, now - last);
      last = now;
      sim.tick(dt);
    }, 100);

    return () => {
      if (bootTimer !== undefined) window.clearTimeout(bootTimer);
      window.clearInterval(interval);
      unsub();
    };
  }, []);

  // Mount decoupled Three.js PBR Scene Engine
  useEffect(() => {
    if (liteMode) return;
    const container = sceneContainerRef.current;
    if (!container) return;

    const engine = new CorporateSceneEngine(container, simRef.current!.getSnapshot(), {
      onSelectAgent: (id) => {
        closeRightPanels();
        setSelectedAgentId(id);
        setShowHint(false);
      },
      onProjectedLabels: setLabels,
      onFpsUpdate: setFps,
      onContextLost: () => setLiteMode(true),
    });
    engine.setTimeOfDay(timeOfDay);
    engine.setQuality(quality);
    sceneRef.current = engine;

    return () => {
      engine.dispose();
      sceneRef.current = null;
    };
    // Intentionally recreate engine only when switching 2D/3D mode
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [liteMode]);

  useEffect(() => {
    sceneRef.current?.setTimeOfDay(timeOfDay);
  }, [timeOfDay]);

  useEffect(() => {
    sceneRef.current?.setQuality(quality);
  }, [quality]);

  const handleCloseWelcome = useCallback((startTour: boolean) => {
    window.localStorage.setItem(WELCOME_KEY, '1');
    setWelcomeOpen(false);
    if (startTour) {
      simRef.current?.startMission(MISSION_TEMPLATES[0], 'simulation');
      setActiveZone('overview');
      sceneRef.current?.focusZone('overview');
    }
  }, []);

  const handleSelectZone = useCallback((zone: CameraZoneId) => {
    setActiveZone(zone);
    sceneRef.current?.focusZone(zone);
    setShowHint(false);
  }, []);

  const handleSelectAgent = useCallback(
    (id: AgentId) => {
      closeRightPanels();
      setSelectedAgentId(id);
      sceneRef.current?.focusAgent(id);
      setShowHint(false);
    },
    [closeRightPanels]
  );

  const handleJumpNeedsYou = useCallback(() => {
    const waiting = Object.values(snapshot.agents).find((a) => a.status === 'waiting_approval');
    if (waiting) {
      handleSelectAgent(waiting.id);
    }
  }, [snapshot.agents, handleSelectAgent]);

  // Global keyboard shortcuts (Ctrl+K, N, B, M, Esc)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing =
        target && (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable);

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((v) => !v);
        return;
      }
      if (e.key === 'Escape') {
        setPaletteOpen(false);
        setMissionOpen(false);
        setBoardOpen(false);
        closeRightPanels();
        return;
      }
      if (typing) return;

      if (e.key.toLowerCase() === 'n') {
        handleJumpNeedsYou();
      } else if (e.key.toLowerCase() === 'b') {
        setBoardOpen((v) => !v);
      } else if (e.key.toLowerCase() === 'm') {
        closeRightPanels();
        setBoardroomOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [closeRightPanels, handleJumpNeedsYou]);

  const handleLaunchMission = (
    template: MissionTemplate,
    mode: 'simulation' | 'gemini',
    prompt?: string
  ) => {
    simRef.current?.startMission(template, mode, prompt);
    setActiveZone('overview');
    sceneRef.current?.focusZone('overview');
    setShowHint(false);
  };

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    soundEngine.setEnabled(next);
    if (next) soundEngine.playClick();
  };

  const selectedAgent = selectedAgentId ? snapshot.agents[selectedAgentId] : null;
  const waitingAgent = Object.values(snapshot.agents).find((a) => a.status === 'waiting_approval');

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#090d14]">
      {/* 3D WebGL Viewport OR Accessible 2D View */}
      {liteMode ? (
        <LiteModeView
          snapshot={snapshot}
          onSelectAgent={handleSelectAgent}
          onApprove={(id, d) => simRef.current?.approveRequest(id, d)}
        />
      ) : (
        <div ref={sceneContainerRef} className="h-full w-full" />
      )}

      {/* Soft vignette + top/bottom scrim: gives the render depth and keeps HUD text readable */}
      {!liteMode && <div className="scene-vignette pointer-events-none fixed inset-0 z-[5]" />}

      {/* Projected Crisp Floating HTML Nameplates above 3D Agents */}
      {!liteMode && (
        <div className="pointer-events-none fixed inset-0 z-10 overflow-hidden">
          {labels.map((lbl) => {
            if (!lbl.visible) return null;
            const agent = snapshot.agents[lbl.id];
            const isSelected = selectedAgentId === lbl.id;
            const needsApproval = agent.status === 'waiting_approval';
            const isWorking = agent.status === 'working';
            return (
              <button
                key={lbl.id}
                onClick={() => handleSelectAgent(lbl.id)}
                style={{
                  transform: `translate3d(${clampPx(lbl.x, 74, window.innerWidth - 74)}px, ${clampPx(
                    lbl.y,
                    70,
                    window.innerHeight - 80
                  )}px, 0) translate(-50%, -100%)`,
                }}
                className={`pointer-events-auto absolute top-0 left-0 flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium backdrop-blur-md transition-colors ${
                  needsApproval
                    ? 'border-amber-400/75 bg-amber-500/30 text-amber-100 shadow-lg shadow-amber-500/20'
                    : isSelected
                      ? 'border-sky-400/80 bg-slate-950/85 text-white'
                      : 'border-white/15 bg-slate-950/65 text-slate-200 hover:border-sky-400/50 hover:bg-slate-950/85'
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${isWorking || needsApproval ? 'animate-pulse' : ''}`}
                  style={{
                    backgroundColor: needsApproval ? '#fbbf24' : agent.accentHex,
                  }}
                />
                <span>{agent.name}</span>
                {needsApproval ? (
                  <Bell className="h-3 w-3 text-amber-300" />
                ) : isWorking ? (
                  <span className="font-mono text-[10px] text-sky-300">{agent.progress}%</span>
                ) : null}
              </button>
            );
          })}
        </div>
      )}

      {/* Top Glass HUD */}
      <TopBar
        snapshot={snapshot}
        activeZone={activeZone}
        timeOfDay={timeOfDay}
        fps={fps}
        liteMode={liteMode}
        onSelectZone={handleSelectZone}
        onCycleTime={() =>
          setTimeOfDay((cur) => TIME_ORDER[(TIME_ORDER.indexOf(cur) + 1) % TIME_ORDER.length])
        }
        onOpenMission={() => setMissionOpen(true)}
        onOpenBoard={() => setBoardOpen(true)}
        onOpenBoardroom={() => {
          closeRightPanels();
          setBoardroomOpen(true);
        }}
        onOpenTelemetry={() => {
          closeRightPanels();
          setTelemetryOpen(true);
        }}
        onOpenSettings={() => {
          closeRightPanels();
          setSettingsOpen(true);
        }}
        onOpenPalette={() => setPaletteOpen(true)}
        onOpenWelcome={() => setWelcomeOpen(true)}
        onJumpNeedsYou={handleJumpNeedsYou}
        onToggleLiteMode={() => setLiteMode((v) => !v)}
      />

      {/* Contextual Approval Alert Banner (non-intrusive top-center, 3D mode only) */}
      {waitingAgent && !selectedAgentId && !liteMode && (
        <div className="pointer-events-auto fixed top-16 left-1/2 z-20 -translate-x-1/2">
          <button
            onClick={handleJumpNeedsYou}
            className="glass-pill animate-fade-slide-in flex items-center gap-2.5 rounded-full border-amber-400/50 bg-amber-500/20 px-4 py-2 text-xs text-amber-100 shadow-lg shadow-amber-950/50 transition hover:bg-amber-500/30"
          >
            <Bell className="h-3.5 w-3.5 text-amber-300" />
            <span>
              <strong>{waitingAgent.name}</strong> paused for approval:{' '}
              {waitingAgent.pendingApproval?.title}
            </span>
            <span className="rounded-full bg-amber-400/25 px-2 py-0.5 text-[10px] font-semibold">
              Review →
            </span>
          </button>
        </div>
      )}

      {/* Subtle Bottom-Left Controls Hint & Live Mission Ticker */}
      {!liteMode && (
        <div className="pointer-events-none fixed bottom-4 left-4 right-4 z-20 hidden flex-wrap items-end justify-between gap-3 sm:flex">
          {showHint ? (
            <div className="glass-pill pointer-events-auto flex items-center gap-3 rounded-full px-3.5 py-2 text-[11px] text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <Compass className="h-3.5 w-3.5 text-sky-400" />
                Drag to orbit · Scroll to zoom · Click any agent
              </span>
              <span className="hidden items-center gap-1 text-slate-500 sm:inline-flex">
                <Keyboard className="h-3 w-3" />
                WASD walk · Ctrl+K palette
              </span>
              <button
                onClick={() => setShowHint(false)}
                className="text-slate-500 hover:text-white"
                aria-label="Dismiss hint"
              >
                ×
              </button>
            </div>
          ) : (
            <div />
          )}

          {snapshot.eventFeed[0] &&
            !selectedAgentId &&
            !boardroomOpen &&
            !telemetryOpen &&
            !settingsOpen && (
            <div className="glass-pill pointer-events-auto hidden items-center gap-2 rounded-full px-3.5 py-2 text-[11px] text-slate-300 md:flex">
              <Sparkles className="h-3.5 w-3.5 text-sky-400" />
              <span className="font-semibold text-white">{snapshot.eventFeed[0].actor}</span>
              <span className="max-w-[300px] truncate text-slate-400">
                {snapshot.eventFeed[0].message}
              </span>
            </div>
          )}
        </div>
      )}

      {/* Drawers & Modals */}
      <AgentDrawer
        agent={selectedAgent}
        onClose={() => setSelectedAgentId(null)}
        onApprove={(id, decision, note) => simRef.current?.approveRequest(id, decision, note)}
        onSendPrompt={(id, p) => simRef.current?.sendDirectPrompt(id, p)}
      />

      <BoardDrawer
        open={boardOpen}
        snapshot={snapshot}
        onClose={() => setBoardOpen(false)}
        onAddIssue={(title, priority, labels) =>
          simRef.current?.addBoardIssue(title, priority, labels)
        }
        onMoveIssue={(id, status) => simRef.current?.moveIssue(id, status)}
        onAssignAgent={(issueId, agentId) => {
          simRef.current?.assignIssueToAgent(issueId, agentId);
          setBoardOpen(false);
          handleSelectAgent(agentId);
        }}
      />

      <BoardroomDrawer
        open={boardroomOpen}
        snapshot={snapshot}
        onClose={() => setBoardroomOpen(false)}
        onStartMeeting={(pattern: MeetingPattern, topic: string) => {
          simRef.current?.startMeeting(pattern, topic);
          handleSelectZone('boardroom');
        }}
        onClearMeeting={() => simRef.current?.clearMeeting()}
      />

      <TelemetryDrawer
        open={telemetryOpen}
        snapshot={snapshot}
        onClose={() => setTelemetryOpen(false)}
      />

      <SettingsDrawer
        open={settingsOpen}
        quality={quality}
        timeOfDay={timeOfDay}
        soundEnabled={soundEnabled}
        onClose={() => setSettingsOpen(false)}
        onChangeQuality={setQuality}
        onChangeTimeOfDay={setTimeOfDay}
        onToggleSound={handleToggleSound}
      />

      <MissionModal
        open={missionOpen}
        onClose={() => setMissionOpen(false)}
        onLaunch={handleLaunchMission}
        onOpenSettings={() => {
          closeRightPanels();
          setSettingsOpen(true);
        }}
      />

      <WelcomeOverlay
        open={welcomeOpen}
        onStartTour={() => handleCloseWelcome(true)}
        onDismiss={() => handleCloseWelcome(false)}
      />

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onSelectAgent={handleSelectAgent}
        onSelectZone={handleSelectZone}
        onSetTime={setTimeOfDay}
        onOpenMission={() => setMissionOpen(true)}
        onOpenBoard={() => setBoardOpen(true)}
        onOpenBoardroom={() => {
          closeRightPanels();
          setBoardroomOpen(true);
        }}
        onOpenTelemetry={() => {
          closeRightPanels();
          setTelemetryOpen(true);
        }}
        onOpenSettings={() => {
          closeRightPanels();
          setSettingsOpen(true);
        }}
        onOpenWelcome={() => setWelcomeOpen(true)}
      />
    </div>
  );
}

export default App;
