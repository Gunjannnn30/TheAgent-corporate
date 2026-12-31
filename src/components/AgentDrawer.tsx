import { useState, useRef, useEffect } from 'react';
import {
  CheckCircle2,
  GitBranch,
  Send,
  ShieldAlert,
  Terminal,
  X,
  XCircle,
  Cpu,
  Clock,
  Sparkles,
} from 'lucide-react';
import type { AgentId, AgentState } from '../simulation/types';

interface AgentDrawerProps {
  agent: AgentState | null;
  onClose: () => void;
  onApprove: (agentId: AgentId, decision: 'approve' | 'reject', note?: string) => void;
  onSendPrompt: (agentId: AgentId, prompt: string) => void;
}

const STATUS_BADGE: Record<AgentState['status'], { label: string; cls: string }> = {
  idle: { label: 'Standby', cls: 'bg-slate-500/20 text-slate-300 border-slate-400/20' },
  thinking: { label: 'Thinking', cls: 'bg-purple-500/20 text-purple-200 border-purple-400/30' },
  working: { label: 'Executing', cls: 'bg-sky-500/20 text-sky-200 border-sky-400/30' },
  waiting_approval: {
    label: 'Approval Needed',
    cls: 'bg-amber-500/25 text-amber-200 border-amber-400/50',
  },
  collaborating: {
    label: 'Boardroom',
    cls: 'bg-cyan-500/20 text-cyan-200 border-cyan-400/30',
  },
  done: { label: 'Complete', cls: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/30' },
  error: { label: 'Error', cls: 'bg-rose-500/20 text-rose-200 border-rose-400/30' },
};

export function AgentDrawer({ agent, onClose, onApprove, onSendPrompt }: AgentDrawerProps) {
  const [prompt, setPrompt] = useState('');
  const [note, setNote] = useState('');
  const drawerScrollRef = useRef<HTMLDivElement | null>(null);
  const logBoxRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    // Keep the outer inspector anchored to the top so HITL approval gates are never clipped
    if (drawerScrollRef.current) {
      drawerScrollRef.current.scrollTop = 0;
    }
  }, [agent?.id, agent?.pendingApproval?.id]);

  useEffect(() => {
    // Scroll ONLY the inner terminal pane, never the whole drawer
    if (logBoxRef.current) {
      logBoxRef.current.scrollTop = logBoxRef.current.scrollHeight;
    }
  }, [agent?.logs.length, agent?.id]);

  if (!agent) return null;

  const badge = STATUS_BADGE[agent.status];
  const totalTok =
    agent.metrics.promptTokens + agent.metrics.completionTokens + agent.metrics.cachedTokens;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    onSendPrompt(agent.id, prompt);
    setPrompt('');
  };

  return (
    <aside className="glass-panel animate-fade-slide-in fixed top-16 right-4 bottom-4 z-40 flex w-[calc(100vw-2rem)] max-w-[420px] flex-col overflow-hidden rounded-2xl">
      {/* Header */}
      <div className="relative border-b border-white/10 p-4">
        <div
          className="absolute top-0 left-0 right-0 h-[2px]"
          style={{ background: agent.accentHex }}
        />
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: agent.accentHex }}
              />
              <h2 className="font-display text-lg font-semibold text-white">{agent.name}</h2>
              <span
                className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${badge.cls}`}
              >
                {badge.label}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              {agent.title} · {agent.zoneLabel}
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
            aria-label="Close inspector"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Metadata row */}
        <div className="mt-3 flex flex-wrap items-center gap-2 font-mono text-[11px] text-slate-300">
          <span className="inline-flex items-center gap-1 rounded-md bg-white/5 px-2 py-1">
            <Cpu className="h-3 w-3 text-sky-400" />
            {agent.model}
          </span>
          <span className="inline-flex items-center gap-1 rounded-md bg-white/5 px-2 py-1">
            <GitBranch className="h-3 w-3 text-indigo-400" />
            {agent.branchName}
          </span>
          <span className="inline-flex items-center gap-1 rounded-md bg-white/5 px-2 py-1">
            <Clock className="h-3 w-3 text-emerald-400" />
            {agent.metrics.avgLatencyMs}ms
          </span>
        </div>
      </div>

      {/* Scrollable body */}
      <div ref={drawerScrollRef} className="hud-scroll flex-1 space-y-4 overflow-y-auto p-4">
        {/* HITL Approval Gate */}
        {agent.pendingApproval && (
          <div className="rounded-xl border border-amber-400/40 bg-amber-500/10 p-3.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-200">
              <ShieldAlert className="h-4 w-4 text-amber-300" />
              <span>Waiting for your approval</span>
              <span className="ml-auto rounded bg-amber-500/25 px-1.5 py-0.5 font-mono text-[10px] uppercase">
                {agent.pendingApproval.riskLevel} risk
              </span>
            </div>
            <h3 className="mt-2 text-sm font-semibold text-white">
              {agent.pendingApproval.title}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-amber-100/80">
              {agent.pendingApproval.reason}
            </p>
            <code className="mt-2 block rounded-lg bg-black/40 px-2.5 py-2 font-mono text-[11px] text-amber-200">
              $ {agent.pendingApproval.commandOrAction}
            </code>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Optional reviewer note..."
              className="mt-2.5 w-full rounded-lg border border-white/10 bg-black/30 px-2.5 py-1.5 text-xs text-white placeholder:text-slate-500 focus:border-amber-400/60 focus:outline-none"
            />
            <div className="mt-2.5 flex gap-2">
              <button
                onClick={() => {
                  onApprove(agent.id, 'approve', note);
                  setNote('');
                }}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-2 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Approve & Ship
              </button>
              <button
                onClick={() => {
                  onApprove(agent.id, 'reject', note);
                  setNote('');
                }}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-rose-400/40 bg-rose-500/15 px-3 py-2 text-xs font-semibold text-rose-200 transition hover:bg-rose-500/25"
              >
                <XCircle className="h-3.5 w-3.5" />
                Request Changes
              </button>
            </div>
          </div>
        )}

        {/* Active Task Progress */}
        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1.5 font-medium text-slate-300">
              <Sparkles className="h-3.5 w-3.5 text-sky-400" />
              Current Task
            </span>
            <span className="font-mono text-sky-300">{agent.progress}%</span>
          </div>
          <p className="mt-1.5 text-xs font-medium text-white">{agent.currentTask}</p>
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${Math.max(3, agent.progress)}%`,
                backgroundColor: agent.status === 'waiting_approval' ? '#f59e0b' : agent.accentHex,
              }}
            />
          </div>
          <div className="mt-2 flex items-center justify-between font-mono text-[10px] text-slate-400">
            <span>tool: {agent.currentTool}</span>
            <span>{totalTok.toLocaleString()} tok · ${agent.metrics.costUsd.toFixed(4)}</span>
          </div>
        </div>

        {/* Live Terminal Stream */}
        <div className="overflow-hidden rounded-xl border border-white/10 bg-[#05080f]">
          <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.03] px-3 py-2">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
              <Terminal className="h-3.5 w-3.5 text-sky-400" />
              <span>What it is doing right now</span>
            </div>
            <span className="font-mono text-[10px] text-slate-500">
              {agent.logs.length} lines
            </span>
          </div>
          <div ref={logBoxRef} className="hud-scroll max-h-[260px] space-y-1.5 overflow-y-auto p-3 font-mono text-[11px] leading-relaxed">
            {agent.logs.map((entry) => (
              <div key={entry.id} className="flex gap-2">
                <span className="shrink-0 text-slate-600">
                  {new Date(entry.timestamp).toLocaleTimeString([], {
                    hour12: false,
                    minute: '2-digit',
                    second: '2-digit',
                  })}
                </span>
                <span
                  className={
                    entry.level === 'success'
                      ? 'text-emerald-300'
                      : entry.level === 'warn' || entry.level === 'approval'
                        ? 'text-amber-300'
                        : entry.level === 'diff'
                          ? 'text-sky-300'
                          : entry.level === 'tool'
                            ? 'text-violet-300'
                            : entry.level === 'system'
                              ? 'text-slate-400'
                              : 'text-slate-200'
                  }
                >
                  {entry.text}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Specialties */}
        <div>
          <p className="text-[11px] font-medium text-slate-400">Good at</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {agent.specialties.map((s) => (
              <span
                key={s}
                className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11px] text-slate-300"
              >
                {s}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Direct Prompt Bar */}
      <form onSubmit={handleSubmit} className="border-t border-white/10 p-3">
        <div className="flex items-center gap-2 rounded-xl border border-white/15 bg-black/35 px-3 py-2 focus-within:border-sky-400/60">
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={`Send directive to ${agent.name}...`}
            className="flex-1 bg-transparent text-xs text-white placeholder:text-slate-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!prompt.trim()}
            className="rounded-lg bg-sky-500 p-1.5 text-slate-950 transition hover:bg-sky-400 disabled:opacity-40"
            aria-label="Send directive"
          >
            <Send className="h-3.5 w-3.5" />
          </button>
        </div>
      </form>
    </aside>
  );
}
