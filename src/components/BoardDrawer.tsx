import { useState } from 'react';
import { GitPullRequest, Plus, X, ArrowRight, CheckCircle2, Clock } from 'lucide-react';
import type { AgentId, BoardIssue, BoardStatus, SimulationSnapshot } from '../simulation/types';
import { AGENT_BLUEPRINTS } from '../simulation/roster';

interface BoardDrawerProps {
  open: boolean;
  snapshot: SimulationSnapshot;
  onClose: () => void;
  onAddIssue: (title: string, priority: BoardIssue['priority'], labels: string[]) => void;
  onMoveIssue: (issueId: string, toStatus: BoardStatus) => void;
  onAssignAgent: (issueId: string, agentId: AgentId) => void;
}

const COLUMNS: Array<{ id: BoardStatus; label: string; dot: string }> = [
  { id: 'backlog', label: 'Backlog', dot: 'bg-slate-400' },
  { id: 'in_progress', label: 'In Progress', dot: 'bg-sky-400' },
  { id: 'in_review', label: 'In Review', dot: 'bg-amber-400' },
  { id: 'done', label: 'Done', dot: 'bg-emerald-400' },
];

const NEXT_STATUS: Record<BoardStatus, BoardStatus | null> = {
  backlog: 'in_progress',
  in_progress: 'in_review',
  in_review: 'done',
  done: null,
};

export function BoardDrawer({
  open,
  snapshot,
  onClose,
  onAddIssue,
  onMoveIssue,
  onAssignAgent,
}: BoardDrawerProps) {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<BoardIssue['priority']>('high');

  if (!open) return null;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddIssue(title, priority, ['sprint']);
    setTitle('');
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm">
      <div className="glass-panel animate-fade-slide-in flex max-h-[86vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <GitPullRequest className="h-5 w-5 text-sky-400" />
            <div>
              <h2 className="font-display text-lg font-semibold text-white">
                Sprint Kanban & Pull Requests
              </h2>
              <p className="text-xs text-slate-400">
                Synced live to the South Wall Command Display inside the 3D office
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

        {/* New issue composer */}
        <form
          onSubmit={handleCreate}
          className="flex flex-wrap items-center gap-2 border-b border-white/10 bg-white/[0.02] px-5 py-3"
        >
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Create new engineering issue or PR task..."
            className="min-w-[220px] flex-1 rounded-lg border border-white/10 bg-black/35 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-sky-400/60 focus:outline-none"
          />
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as BoardIssue['priority'])}
            className="rounded-lg border border-white/10 bg-slate-900 px-2.5 py-2 text-xs text-slate-200 focus:outline-none"
          >
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500 px-3.5 py-2 text-xs font-semibold text-slate-950 transition hover:bg-sky-400"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Issue
          </button>
        </form>

        {/* Columns */}
        <div className="hud-scroll grid flex-1 grid-cols-1 gap-3 overflow-y-auto p-4 md:grid-cols-2 lg:grid-cols-4">
          {COLUMNS.map((col) => {
            const items = snapshot.issues.filter((i) => i.status === col.id);
            return (
              <div
                key={col.id}
                className="flex flex-col rounded-xl border border-white/10 bg-white/[0.025] p-2.5"
              >
                <div className="mb-2.5 flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <span className={`h-2 w-2 rounded-full ${col.dot}`} />
                    <span className="text-xs font-semibold text-slate-200">{col.label}</span>
                  </div>
                  <span className="rounded bg-white/5 px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
                    {items.length}
                  </span>
                </div>

                <div className="space-y-2">
                  {items.map((iss) => {
                    const next = NEXT_STATUS[iss.status];
                    return (
                      <article
                        key={iss.id}
                        className="rounded-xl border border-white/10 bg-slate-900/75 p-3 transition hover:border-sky-400/35"
                      >
                        <div className="flex items-center justify-between gap-2 text-[10px] text-slate-400">
                          <span className="font-mono text-sky-300">#{iss.number}</span>
                          {iss.prNumber && (
                            <span className="inline-flex items-center gap-1 rounded bg-white/5 px-1.5 py-0.5 font-mono">
                              {iss.ciStatus === 'passing' ? (
                                <CheckCircle2 className="h-2.5 w-2.5 text-emerald-400" />
                              ) : (
                                <Clock className="h-2.5 w-2.5 text-amber-400" />
                              )}
                              PR #{iss.prNumber}
                            </span>
                          )}
                        </div>
                        <h3 className="mt-1.5 text-xs font-semibold leading-snug text-slate-100">
                          {iss.title}
                        </h3>
                        <div className="mt-2 flex flex-wrap gap-1">
                          {iss.labels.slice(0, 3).map((lbl) => (
                            <span
                              key={lbl}
                              className="rounded bg-sky-500/10 px-1.5 py-0.5 text-[10px] text-sky-200"
                            >
                              {lbl}
                            </span>
                          ))}
                        </div>
                        <div className="mt-2.5 flex items-center justify-between gap-1.5 border-t border-white/5 pt-2">
                          <select
                            value={iss.assigneeId ?? ''}
                            onChange={(e) => {
                              const val = e.target.value as AgentId;
                              if (val) onAssignAgent(iss.id, val);
                            }}
                            className="max-w-[115px] rounded bg-white/5 px-1.5 py-1 text-[10px] text-slate-200 focus:outline-none"
                          >
                            <option value="">Dispatch...</option>
                            {AGENT_BLUEPRINTS.map((b) => (
                              <option key={b.id} value={b.id}>
                                {b.name}
                              </option>
                            ))}
                          </select>

                          {next && (
                            <button
                              onClick={() => onMoveIssue(iss.id, next)}
                              className="inline-flex items-center gap-0.5 rounded bg-white/5 px-1.5 py-1 text-[10px] font-medium text-slate-300 hover:bg-sky-500/20 hover:text-sky-200"
                              title={`Move to ${next}`}
                            >
                              Next
                              <ArrowRight className="h-2.5 w-2.5" />
                            </button>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
