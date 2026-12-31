import { Cpu, GitBranch, ShieldAlert, CheckCircle2, Sparkles } from 'lucide-react';
import { AGENT_ORDER } from '../simulation/roster';
import type { AgentId, AgentState, SimulationSnapshot } from '../simulation/types';

interface LiteModeViewProps {
  snapshot: SimulationSnapshot;
  onSelectAgent: (id: AgentId) => void;
  onApprove: (id: AgentId, decision: 'approve' | 'reject') => void;
}

const PLAIN_STATUS: Record<AgentState['status'], string> = {
  idle: 'free',
  thinking: 'thinking',
  working: 'working',
  waiting_approval: 'waiting for you',
  collaborating: 'working with others',
  done: 'done',
  error: 'needs a look',
};

export function LiteModeView({ snapshot, onSelectAgent, onApprove }: LiteModeViewProps) {
  return (
    <main className="hud-scroll h-full w-full overflow-y-auto bg-gradient-to-br from-[#090d16] via-[#0c1322] to-[#070a11] px-4 pt-20 pb-16">
      <div className="mx-auto max-w-5xl space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-xl font-semibold text-white">Simple view</h1>
            <p className="mt-0.5 text-xs leading-relaxed text-slate-400">
              The same office as a plain list. Use it on a phone, on a slow machine, or with a
              screen reader.
            </p>
          </div>
          <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2 font-mono text-xs">
            <span className="text-sky-300">{(snapshot.totalTokens / 1000).toFixed(1)}k tokens</span>
            <span className="text-slate-600">|</span>
            <span className="text-emerald-300">${snapshot.totalCostUsd.toFixed(4)} spent</span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {AGENT_ORDER.map((id) => {
            const a = snapshot.agents[id];
            return (
              <div
                key={id}
                className="glass-panel flex flex-col justify-between rounded-2xl p-4 transition hover:border-sky-400/40"
                style={{ borderTop: `2px solid ${a.accentHex}` }}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-display text-base font-semibold text-white">{a.name}</h2>
                    <span className="rounded-full bg-white/10 px-2 py-0.5 font-mono text-[10px] text-slate-200">
                      {PLAIN_STATUS[a.status]}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">{a.title}</p>
                  <p className="mt-3 text-xs leading-relaxed text-slate-200">{a.currentTask}</p>
                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${Math.max(4, a.progress)}%`,
                        backgroundColor: a.status === 'waiting_approval' ? '#f59e0b' : a.accentHex,
                      }}
                    />
                  </div>
                  <div className="mt-2.5 flex items-center justify-between font-mono text-[10px] text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <Cpu className="h-3 w-3" /> {a.model}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <GitBranch className="h-3 w-3" /> {a.branchName}
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex gap-2">
                  {a.pendingApproval ? (
                    <>
                      <button
                        onClick={() => onApprove(a.id, 'approve')}
                        className="flex flex-1 items-center justify-center gap-1 rounded-lg bg-emerald-500 py-1.5 text-xs font-semibold text-slate-950"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                      </button>
                      <button
                        onClick={() => onApprove(a.id, 'reject')}
                        className="flex flex-1 items-center justify-center gap-1 rounded-lg bg-rose-500/20 py-1.5 text-xs font-semibold text-rose-200"
                      >
                        <ShieldAlert className="h-3.5 w-3.5" /> Send back
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => onSelectAgent(a.id)}
                      className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-white/10 py-1.5 text-xs font-medium text-white hover:bg-sky-500/25"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-sky-400" />
                      Open details
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </main>
  );
}
