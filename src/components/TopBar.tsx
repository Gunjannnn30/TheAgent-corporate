import {
  Activity,
  Bell,
  Command,
  HelpCircle,
  Kanban,
  Layers,
  LayoutGrid,
  Play,
  Settings,
  Sun,
  Moon,
  Sunset,
  Sunrise,
  Users,
  Monitor,
  Compass,
} from 'lucide-react';
import type {
  CameraZoneId,
  SimulationSnapshot,
  TimeOfDayPreset,
} from '../simulation/types';

interface TopBarProps {
  snapshot: SimulationSnapshot;
  activeZone: CameraZoneId;
  timeOfDay: TimeOfDayPreset;
  fps: number;
  liteMode: boolean;
  onSelectZone: (zone: CameraZoneId) => void;
  onCycleTime: () => void;
  onOpenMission: () => void;
  onOpenBoard: () => void;
  onOpenBoardroom: () => void;
  onOpenTelemetry: () => void;
  onOpenSettings: () => void;
  onOpenPalette: () => void;
  onOpenWelcome: () => void;
  onJumpNeedsYou: () => void;
  onToggleLiteMode: () => void;
}

/** Plain-language room names. The id stays the same; only the label people read changes. */
const ZONES: Array<{ id: CameraZoneId; label: string; hint: string }> = [
  { id: 'overview', label: 'Overview', hint: 'Whole office from the entrance' },
  { id: 'engineering', label: 'Desks', hint: 'The engineering desks where the agents work' },
  { id: 'atrium', label: 'Core', hint: 'The holo-core in the middle of the office' },
  { id: 'boardroom', label: 'Meeting room', hint: 'Where the agents decide things together' },
  { id: 'servers', label: 'Servers', hint: 'The server room running the workloads' },
  { id: 'lounge', label: 'Lounge', hint: 'The breakout lounge' },
  { id: 'walk', label: 'Walk', hint: 'Walk through the office yourself (WASD)' },
];

export function TopBar({
  snapshot,
  activeZone,
  timeOfDay,
  fps,
  liteMode,
  onSelectZone,
  onCycleTime,
  onOpenMission,
  onOpenBoard,
  onOpenBoardroom,
  onOpenTelemetry,
  onOpenSettings,
  onOpenPalette,
  onOpenWelcome,
  onJumpNeedsYou,
  onToggleLiteMode,
}: TopBarProps) {
  const TimeIcon =
    timeOfDay === 'day'
      ? Sun
      : timeOfDay === 'golden'
        ? Sunset
        : timeOfDay === 'dawn'
          ? Sunrise
          : Moon;

  return (
    <header className="pointer-events-none fixed top-0 left-0 right-0 z-30 flex items-center justify-between gap-2 px-3 py-2.5 sm:px-5 sm:py-3">
      {/* Left: brand, what needs you, current job */}
      <div className="pointer-events-auto flex min-w-0 items-center gap-2">
        <button
          onClick={() => onSelectZone('overview')}
          className="glass-pill group flex shrink-0 items-center gap-2 rounded-full px-3 py-2 transition hover:border-sky-400/40"
          title="Back to the overview"
        >
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-pulse-ring absolute inline-flex h-full w-full rounded-full bg-sky-400 opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-sky-400" />
          </span>
          <span className="font-display text-sm font-semibold tracking-tight text-slate-100">
            TheAgent
            <span className="ml-1 hidden font-medium text-sky-400 sm:inline">Corporate</span>
          </span>
          {!liteMode && (
            <span
              className="hidden rounded-full bg-white/5 px-1.5 py-0.5 font-mono text-[10px] text-slate-400 md:inline"
              title="Rendering speed, in frames per second"
            >
              {fps} FPS
            </span>
          )}
        </button>

        {snapshot.needsAttentionCount > 0 && (
          <button
            onClick={onJumpNeedsYou}
            title="An agent is waiting for your approval"
            className="glass-pill flex shrink-0 items-center gap-1.5 rounded-full border-amber-400/50 bg-amber-500/20 px-2.5 py-1.5 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/30"
          >
            <Bell className="h-3.5 w-3.5 animate-bounce text-amber-300" />
            <span className="hidden sm:inline">{snapshot.needsAttentionCount} needs you</span>
            <span className="sm:hidden">{snapshot.needsAttentionCount}</span>
            <kbd className="ml-0.5 hidden rounded bg-black/30 px-1 font-mono text-[10px] text-amber-200/90 sm:inline">
              N
            </kbd>
          </button>
        )}

        {snapshot.activeMission && snapshot.activeMission.status === 'running' && (
          <div className="glass-pill hidden items-center gap-2 rounded-full px-3 py-1.5 text-xs text-slate-200 xl:flex">
            <Compass className="h-3.5 w-3.5 animate-spin text-sky-400" style={{ animationDuration: '4s' }} />
            <span className="text-slate-500">Job:</span>
            <span className="max-w-[190px] truncate font-medium">
              {snapshot.activeMission.title}
            </span>
            <span className="font-mono text-[11px] text-sky-300">
              step{' '}
              {Math.min(
                snapshot.activeMission.currentStepIndex + 1,
                snapshot.activeMission.totalSteps
              )}
              /{snapshot.activeMission.totalSteps}
            </span>
          </div>
        )}
      </div>

      {/* Center: room switcher */}
      {!liteMode && (
        <nav
          aria-label="Rooms"
          className="glass-pill pointer-events-auto hidden items-center gap-0.5 rounded-full p-1 lg:flex"
        >
          {ZONES.map((z) => {
            const active = activeZone === z.id;
            return (
              <button
                key={z.id}
                onClick={() => onSelectZone(z.id)}
                title={z.hint}
                className={`rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap transition ${
                  active
                    ? 'bg-sky-500/25 text-sky-200 shadow-inner ring-1 ring-sky-400/40'
                    : 'text-slate-400 hover:bg-white/5 hover:text-slate-100'
                }`}
              >
                {z.label}
              </button>
            );
          })}
        </nav>
      )}

      {/* Right: actions. On phones this collapses to Run + Menu so nothing overflows. */}
      <div className="pointer-events-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
        <button
          onClick={onOpenMission}
          title="Start a job for the team"
          className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-sky-500 to-indigo-500 px-3 py-2 text-xs font-semibold text-white shadow-lg shadow-sky-500/25 transition hover:brightness-110"
        >
          <Play className="h-3.5 w-3.5 fill-current" />
          <span className="hidden sm:inline">Start a job</span>
          <span className="sm:hidden">Run</span>
        </button>

        <div className="glass-pill hidden items-center rounded-full p-1 sm:flex">
          <button
            onClick={onOpenBoard}
            className="rounded-full p-1.5 text-slate-300 transition hover:bg-white/10 hover:text-white"
            title="Task board (B)"
          >
            <Kanban className="h-4 w-4" />
          </button>
          <button
            onClick={onOpenBoardroom}
            className="rounded-full p-1.5 text-slate-300 transition hover:bg-white/10 hover:text-white"
            title="Hold a meeting (M)"
          >
            <Users className="h-4 w-4" />
          </button>
          <button
            onClick={onOpenTelemetry}
            className="rounded-full p-1.5 text-slate-300 transition hover:bg-white/10 hover:text-white"
            title="Costs and activity"
          >
            <Activity className="h-4 w-4" />
          </button>
          <button
            onClick={onCycleTime}
            className="rounded-full p-1.5 text-slate-300 transition hover:bg-white/10 hover:text-amber-200"
            title={`Time of day: ${timeOfDay} (click to change)`}
          >
            <TimeIcon className="h-4 w-4" />
          </button>
          <button
            onClick={onToggleLiteMode}
            className="rounded-full p-1.5 text-slate-300 transition hover:bg-white/10 hover:text-white"
            title={liteMode ? 'Back to the 3D office' : 'Simple view, no 3D'}
          >
            {liteMode ? <Layers className="h-4 w-4 text-sky-400" /> : <LayoutGrid className="h-4 w-4" />}
          </button>
          <button
            onClick={onOpenWelcome}
            className="rounded-full p-1.5 text-slate-300 transition hover:bg-white/10 hover:text-white"
            title="What is this? Open the introduction"
          >
            <HelpCircle className="h-4 w-4" />
          </button>
          <button
            onClick={onOpenSettings}
            className="rounded-full p-1.5 text-slate-300 transition hover:bg-white/10 hover:text-white"
            title="Settings"
          >
            <Settings className="h-4 w-4" />
          </button>
        </div>

        <button
          onClick={onOpenPalette}
          className="glass-pill flex items-center gap-1.5 rounded-full p-2 text-slate-300 sm:hidden"
          title="Menu"
          aria-label="Open the menu"
        >
          <Command className="h-4 w-4" />
        </button>
        <button
          onClick={onOpenPalette}
          className="glass-pill hidden items-center gap-1.5 rounded-full p-2 text-slate-300 transition hover:text-white md:flex"
          title="Search and commands (Ctrl+K)"
        >
          <Command className="h-4 w-4" />
        </button>
        <button
          onClick={onToggleLiteMode}
          className="glass-pill flex rounded-full p-2 text-slate-300 sm:hidden"
          title={liteMode ? 'Back to the 3D office' : 'Simple view, no 3D'}
        >
          <Monitor className="h-4 w-4" />
        </button>
      </div>

      {/* Room switcher on phones and tablets, above the hint bar */}
      {!liteMode && (
        <nav
          aria-label="Rooms"
          className="glass-pill pointer-events-auto fixed bottom-3 left-1/2 flex max-w-[94vw] -translate-x-1/2 items-center gap-0.5 overflow-x-auto rounded-full px-2 py-1 [mask-image:linear-gradient(to_right,transparent,black_10px,black_calc(100%-10px),transparent)] lg:hidden"
        >
          {ZONES.map((z) => {
            const active = activeZone === z.id;
            return (
              <button
                key={z.id}
                onClick={() => onSelectZone(z.id)}
                className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                  active
                    ? 'bg-sky-500/25 text-sky-200 ring-1 ring-sky-400/40'
                    : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                {z.label}
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
}
