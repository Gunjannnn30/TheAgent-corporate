import {
  Activity,
  Bell,
  Command,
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
  onJumpNeedsYou: () => void;
  onToggleLiteMode: () => void;
}

const ZONES: Array<{ id: CameraZoneId; label: string }> = [
  { id: 'overview', label: 'HQ' },
  { id: 'engineering', label: 'Bay' },
  { id: 'atrium', label: 'Core' },
  { id: 'boardroom', label: 'Boardroom' },
  { id: 'servers', label: 'Vault' },
  { id: 'lounge', label: 'Lounge' },
  { id: 'walk', label: 'Walk' },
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
    <header className="pointer-events-none fixed top-0 left-0 right-0 z-30 flex items-center justify-between gap-3 px-4 py-3 sm:px-5">
      {/* Left: Brand Mark + Active Mission Pill */}
      <div className="pointer-events-auto flex items-center gap-2.5">
        <button
          onClick={() => onSelectZone('overview')}
          className="glass-pill group flex items-center gap-2.5 rounded-full px-3.5 py-2 transition hover:border-sky-400/40"
          title="Return to Overview"
        >
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-pulse-ring absolute inline-flex h-full w-full rounded-full bg-sky-400 opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-sky-400" />
          </span>
          <span className="font-display text-sm font-semibold tracking-tight text-slate-100">
            TheAgent
            <span className="ml-1 font-medium text-sky-400">Corporate</span>
          </span>
          {!liteMode && (
            <span className="hidden rounded-full bg-white/5 px-1.5 py-0.5 font-mono text-[10px] text-slate-400 md:inline">
              {fps} FPS
            </span>
          )}
        </button>

        {snapshot.needsAttentionCount > 0 && (
          <button
            onClick={onJumpNeedsYou}
            className="glass-pill flex items-center gap-1.5 rounded-full border-amber-400/50 bg-amber-500/20 px-3 py-1.5 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/30"
          >
            <Bell className="h-3.5 w-3.5 animate-bounce text-amber-300" />
            <span>{snapshot.needsAttentionCount} Needs You</span>
            <kbd className="ml-0.5 hidden rounded bg-black/30 px-1 font-mono text-[10px] text-amber-200/90 sm:inline">
              N
            </kbd>
          </button>
        )}

        {snapshot.activeMission && snapshot.activeMission.status === 'running' && (
          <div className="glass-pill hidden items-center gap-2 rounded-full px-3 py-1.5 text-xs text-slate-200 xl:flex">
            <Compass className="h-3.5 w-3.5 animate-spin text-sky-400" style={{ animationDuration: '4s' }} />
            <span className="max-w-[180px] truncate font-medium">
              {snapshot.activeMission.title}
            </span>
            <span className="font-mono text-[11px] text-sky-300">
              {Math.min(
                snapshot.activeMission.currentStepIndex + 1,
                snapshot.activeMission.totalSteps
              )}
              /{snapshot.activeMission.totalSteps}
            </span>
          </div>
        )}
      </div>

      {/* Center: Architectural Camera Zone Switcher */}
      {!liteMode && (
        <nav
          aria-label="Camera zones"
          className="glass-pill pointer-events-auto hidden items-center gap-0.5 rounded-full p-1 lg:flex"
        >
          {ZONES.map((z) => {
            const active = activeZone === z.id;
            return (
              <button
                key={z.id}
                onClick={() => onSelectZone(z.id)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${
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

      {/* Right: Action Controls */}
      <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
        <button
          onClick={onOpenMission}
          className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-sky-500 to-indigo-500 px-3.5 py-2 text-xs font-semibold text-white shadow-lg shadow-sky-500/25 transition hover:brightness-110"
        >
          <Play className="h-3.5 w-3.5 fill-current" />
          <span className="hidden sm:inline">Launch Mission</span>
          <span className="sm:hidden">Run</span>
        </button>

        <div className="glass-pill flex items-center rounded-full p-1">
          <button
            onClick={onOpenBoard}
            className="rounded-full p-1.5 text-slate-300 transition hover:bg-white/10 hover:text-white"
            title="Kanban & PR Board (B)"
          >
            <Kanban className="h-4 w-4" />
          </button>
          <button
            onClick={onOpenBoardroom}
            className="rounded-full p-1.5 text-slate-300 transition hover:bg-white/10 hover:text-white"
            title="Executive Boardroom (M)"
          >
            <Users className="h-4 w-4" />
          </button>
          <button
            onClick={onOpenTelemetry}
            className="rounded-full p-1.5 text-slate-300 transition hover:bg-white/10 hover:text-white"
            title="Live Telemetry & Cost"
          >
            <Activity className="h-4 w-4" />
          </button>
          <button
            onClick={onCycleTime}
            className="rounded-full p-1.5 text-slate-300 transition hover:bg-white/10 hover:text-amber-200"
            title={`Lighting: ${timeOfDay} (click to cycle)`}
          >
            <TimeIcon className="h-4 w-4" />
          </button>
          <button
            onClick={onToggleLiteMode}
            className="hidden rounded-full p-1.5 text-slate-300 transition hover:bg-white/10 hover:text-white sm:inline-flex"
            title={liteMode ? 'Switch to 3D Headquarters' : 'Switch to 2D Command View'}
          >
            {liteMode ? <Layers className="h-4 w-4 text-sky-400" /> : <LayoutGrid className="h-4 w-4" />}
          </button>
          <button
            onClick={onOpenPalette}
            className="hidden rounded-full p-1.5 text-slate-300 transition hover:bg-white/10 hover:text-white md:inline-flex"
            title="Command Palette (Ctrl+K)"
          >
            <Command className="h-4 w-4" />
          </button>
          <button
            onClick={onOpenSettings}
            className="rounded-full p-1.5 text-slate-300 transition hover:bg-white/10 hover:text-white"
            title="Settings & BYOK Gemini Key"
          >
            <Settings className="h-4 w-4" />
          </button>
        </div>

        <button
          onClick={onToggleLiteMode}
          className="glass-pill inline-flex rounded-full p-2 text-slate-300 sm:hidden"
          title="Toggle 2D/3D"
        >
          <Monitor className="h-4 w-4" />
        </button>
      </div>

      {/* Compact scrollable zone bar on smaller/tablet screens */}
      {!liteMode && (
        <nav
          aria-label="Camera zones mobile"
          className="glass-pill pointer-events-auto fixed bottom-16 left-1/2 flex max-w-[92vw] -translate-x-1/2 items-center gap-0.5 overflow-x-auto rounded-full p-1 lg:hidden"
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
