import { Activity, DollarSign, Cpu, CheckCircle2, X } from 'lucide-react';
import type { SimulationSnapshot } from '../simulation/types';
import { AGENT_ORDER } from '../simulation/roster';

interface TelemetryDrawerProps {
  open: boolean;
  snapshot: SimulationSnapshot;
  onClose: () => void;
}

export function TelemetryDrawer({ open, snapshot, onClose }: TelemetryDrawerProps) {
  if (!open) return null;

  const pts = snapshot.telemetryHistory;
  const maxTps = Math.max(400, ...pts.map((p) => p.tokensPerSec));
  const sparkPath =
    pts.length > 1
      ? pts
          .map((p, idx) => {
            const x = (idx / (pts.length - 1)) * 100;
            const y = 100 - (p.tokensPerSec / maxTps) * 86 - 6;
            return `${idx === 0 ? 'M' : 'L'} ${x.toFixed(2)} ${y.toFixed(2)}`;
          })
          .join(' ')
      : '';

  return (
    <aside className="glass-panel animate-fade-slide-in fixed top-16 right-4 bottom-4 z-40 flex w-[calc(100vw-2rem)] max-w-[420px] flex-col overflow-hidden rounded-2xl">
      <div className="flex items-center justify-between border-b border-white/10 p-4">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-emerald-400" />
          <div>
            <h2 className="font-display text-base font-semibold text-white">
              Costs and activity
            </h2>
            <p className="text-[11px] text-slate-400">
              What the office has used, what it cost, and what got finished
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="hud-scroll flex-1 space-y-4 overflow-y-auto p-4">
        {/* KPI Cards */}
        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
            <Cpu className="h-3.5 w-3.5 text-sky-400" />
            <p className="mt-2 font-mono text-sm font-semibold text-white">
              {(snapshot.totalTokens / 1000).toFixed(1)}k
            </p>
            <p className="text-[10px] text-slate-400">Tokens used</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
            <DollarSign className="h-3.5 w-3.5 text-emerald-400" />
            <p className="mt-2 font-mono text-sm font-semibold text-white">
              ${snapshot.totalCostUsd.toFixed(3)}
            </p>
            <p className="text-[10px] text-slate-400">Estimated cost</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
            <CheckCircle2 className="h-3.5 w-3.5 text-indigo-400" />
            <p className="mt-2 font-mono text-sm font-semibold text-white">
              {snapshot.totalTasksCompleted}
            </p>
            <p className="text-[10px] text-slate-400">Tasks finished</p>
          </div>
        </div>

        {/* Live Sparkline */}
        <div className="rounded-xl border border-white/10 bg-[#05080f] p-3.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-medium text-slate-300">Speed (tokens per second)</span>
            <span className="font-mono text-sky-300">
              {pts[pts.length - 1]?.tokensPerSec ?? 0} tok/s
            </span>
          </div>
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="mt-2 h-24 w-full overflow-visible"
          >
            <path
              d={`${sparkPath} L 100 100 L 0 100 Z`}
              fill="rgba(56, 189, 248, 0.14)"
            />
            <path
              d={sparkPath}
              fill="none"
              stroke="#38bdf8"
              strokeWidth="2"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        </div>

        {/* Per-Agent Cost Breakdown */}
        <div className="space-y-2">
          <h3 className="text-xs font-semibold text-slate-300">Cost by agent</h3>
          {AGENT_ORDER.map((id) => {
            const a = snapshot.agents[id];
            const total =
              a.metrics.promptTokens + a.metrics.completionTokens + a.metrics.cachedTokens;
            const share = snapshot.totalTokens > 0 ? (total / snapshot.totalTokens) * 100 : 0;
            return (
              <div
                key={id}
                className="rounded-xl border border-white/10 bg-white/[0.03] p-2.5"
              >
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: a.accentHex }}
                    />
                    <span className="font-medium text-white">{a.name}</span>
                    <span className="font-mono text-[10px] text-slate-500">{a.model}</span>
                  </div>
                  <span className="font-mono text-[11px] text-emerald-300">
                    ${a.metrics.costUsd.toFixed(4)}
                  </span>
                </div>
                <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${Math.max(3, share)}%`, backgroundColor: a.accentHex }}
                  />
                </div>
                <div className="mt-1 flex justify-between font-mono text-[10px] text-slate-400">
                  <span>in {(a.metrics.promptTokens / 1000).toFixed(1)}k · out {(a.metrics.completionTokens / 1000).toFixed(1)}k</span>
                  <span>cache {(a.metrics.cachedTokens / 1000).toFixed(1)}k</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Live Activity Feed */}
        <div className="space-y-1.5">
          <h3 className="text-xs font-semibold text-slate-300">What happened, in order</h3>
          <div className="space-y-1 rounded-xl border border-white/10 bg-black/25 p-2.5">
            {snapshot.eventFeed.slice(0, 8).map((ev) => (
              <div key={ev.id} className="flex gap-2 text-[11px]">
                <span
                  className={
                    ev.tone === 'warn'
                      ? 'font-semibold text-amber-300'
                      : ev.tone === 'success'
                        ? 'font-semibold text-emerald-300'
                        : 'font-semibold text-sky-300'
                  }
                >
                  {ev.actor}:
                </span>
                <span className="text-slate-300">{ev.message}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
}
