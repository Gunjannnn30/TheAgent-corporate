import { useState, useEffect, useRef } from 'react';
import { Command, Search, ArrowRight } from 'lucide-react';
import { AGENT_BLUEPRINTS } from '../simulation/roster';
import type { AgentId, CameraZoneId, TimeOfDayPreset } from '../simulation/types';

const ZONE_ACTIONS: Array<{ id: CameraZoneId; label: string }> = [
  { id: 'overview', label: 'the overview' },
  { id: 'engineering', label: 'the desks' },
  { id: 'atrium', label: 'the core' },
  { id: 'boardroom', label: 'the meeting room' },
  { id: 'servers', label: 'the servers' },
  { id: 'lounge', label: 'the lounge' },
  { id: 'walk', label: 'walk through the office' },
];

interface PaletteAction {
  id: string;
  label: string;
  group: string;
  run: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onSelectAgent: (id: AgentId) => void;
  onSelectZone: (zone: CameraZoneId) => void;
  onSetTime: (preset: TimeOfDayPreset) => void;
  onOpenMission: () => void;
  onOpenBoard: () => void;
  onOpenBoardroom: () => void;
  onOpenTelemetry: () => void;
  onOpenSettings: () => void;
  onOpenWelcome: () => void;
}

export function CommandPalette({
  open,
  onClose,
  onSelectAgent,
  onSelectZone,
  onSetTime,
  onOpenMission,
  onOpenBoard,
  onOpenBoardroom,
  onOpenTelemetry,
  onOpenSettings,
  onOpenWelcome,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  if (!open) return null;

  const actions: PaletteAction[] = [
    { id: 'act-mission', label: 'Start a job for the team', group: 'Actions', run: onOpenMission },
    { id: 'act-board', label: 'Open the task board', group: 'Actions', run: onOpenBoard },
    { id: 'act-br', label: 'Hold a meeting', group: 'Actions', run: onOpenBoardroom },
    { id: 'act-tel', label: 'Costs and activity', group: 'Actions', run: onOpenTelemetry },
    { id: 'act-set', label: 'Settings', group: 'Actions', run: onOpenSettings },
    { id: 'act-help', label: 'What is this? Open the introduction', group: 'Actions', run: onOpenWelcome },
    ...AGENT_BLUEPRINTS.map((b) => ({
      id: `ag-${b.id}`,
      label: `${b.name} — ${b.title}`,
      group: 'Agents',
      run: () => onSelectAgent(b.id),
    })),
    ...ZONE_ACTIONS.map((z) => ({
      id: `cam-${z.id}`,
      label: `Go to ${z.label}`,
      group: 'Rooms',
      run: () => onSelectZone(z.id),
    })),
    ...(['dawn', 'day', 'golden', 'dusk', 'night'] as TimeOfDayPreset[]).map((t) => ({
      id: `sky-${t}`,
      label: `Lighting: ${t.charAt(0).toUpperCase() + t.slice(1)}`,
      group: 'Environment',
      run: () => onSetTime(t),
    })),
  ];

  const q = query.trim().toLowerCase();
  const filtered = q
    ? actions.filter(
        (a) => a.label.toLowerCase().includes(q) || a.group.toLowerCase().includes(q)
      )
    : actions;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/55 px-4 pt-[12vh] backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="glass-panel animate-fade-slide-in w-full max-w-lg overflow-hidden rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 border-b border-white/10 px-4 py-3">
          <Search className="h-4 w-4 text-sky-400" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to agent, zone, lighting, or action..."
            className="flex-1 bg-transparent text-sm text-white placeholder:text-slate-500 focus:outline-none"
          />
          <kbd className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
            ESC
          </kbd>
        </div>

        <div className="hud-scroll max-h-[52vh] overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="px-4 py-8 text-center text-xs text-slate-500">
              No matching commands found.
            </div>
          ) : (
            filtered.map((a) => (
              <button
                key={a.id}
                onClick={() => {
                  a.run();
                  onClose();
                }}
                className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-xs text-slate-200 transition hover:bg-sky-500/15 hover:text-white"
              >
                <div className="flex items-center gap-2.5">
                  <Command className="h-3.5 w-3.5 text-slate-500" />
                  <span>{a.label}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded bg-white/5 px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
                    {a.group}
                  </span>
                  <ArrowRight className="h-3 w-3 text-slate-500" />
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
