import { useState } from 'react';
import { Users, Play, Trash2, X, FileText } from 'lucide-react';
import type { MeetingPattern, SimulationSnapshot } from '../simulation/types';
import { MEETING_PATTERNS } from '../simulation/scenarios';

interface BoardroomDrawerProps {
  open: boolean;
  snapshot: SimulationSnapshot;
  onClose: () => void;
  onStartMeeting: (pattern: MeetingPattern, topic: string) => void;
  onClearMeeting: () => void;
}

export function BoardroomDrawer({
  open,
  snapshot,
  onClose,
  onStartMeeting,
  onClearMeeting,
}: BoardroomDrawerProps) {
  const [pattern, setPattern] = useState<MeetingPattern>('debate');
  const [topic, setTopic] = useState('Decoupling real-time WebGL PBR engines from AI orchestration');

  if (!open) return null;

  const meeting = snapshot.meeting;

  return (
    <aside className="glass-panel animate-fade-slide-in fixed top-16 right-4 bottom-4 z-40 flex w-[calc(100vw-2rem)] max-w-[440px] flex-col overflow-hidden rounded-2xl">
      <div className="flex items-center justify-between border-b border-white/10 p-4">
        <div className="flex items-center gap-2">
          <Users className="h-4 w-4 text-cyan-400" />
          <div>
            <h2 className="font-display text-base font-semibold text-white">
              Executive Boardroom
            </h2>
            <p className="text-[11px] text-slate-400">
              Multi-agent debate, critique & review protocols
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
        {!meeting ? (
          <>
            <div className="grid grid-cols-1 gap-2">
              {MEETING_PATTERNS.map((p) => {
                const selected = pattern === p.id;
                return (
                  <button
                    key={p.id}
                    onClick={() => setPattern(p.id)}
                    className={`rounded-xl border p-3 text-left transition ${
                      selected
                        ? 'border-cyan-400/60 bg-cyan-500/12'
                        : 'border-white/10 bg-white/[0.03] hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-white">{p.label}</span>
                      <span className="font-mono text-[10px] text-cyan-300">
                        {p.rounds} {p.rounds === 1 ? 'round' : 'rounds'}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                      {p.description}
                    </p>
                  </button>
                );
              })}
            </div>

            <div>
              <label className="text-[11px] font-medium text-slate-300">
                Agenda / Engineering Question
              </label>
              <textarea
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                rows={3}
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-black/35 p-3 text-xs text-white placeholder:text-slate-500 focus:border-cyan-400/60 focus:outline-none"
              />
            </div>

            <button
              onClick={() => onStartMeeting(pattern, topic)}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-sky-500 py-2.5 text-xs font-semibold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:brightness-110"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              Convene Agents in Boardroom
            </button>
          </>
        ) : (
          <>
            <div className="rounded-xl border border-cyan-400/30 bg-cyan-500/10 p-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] font-semibold uppercase text-cyan-300">
                  {meeting.pattern.replace('_', ' ')} · {meeting.status}
                </span>
                <span className="font-mono text-[10px] text-slate-300">
                  Round {meeting.currentRound}/{meeting.totalRounds}
                </span>
              </div>
              <p className="mt-1 text-xs font-semibold text-white">{meeting.topic}</p>
            </div>

            <div className="space-y-2.5">
              {meeting.turns.map((turn) => {
                const agent = snapshot.agents[turn.agentId];
                return (
                  <div
                    key={turn.id}
                    className="rounded-xl border border-white/10 bg-white/[0.03] p-3"
                    style={{ borderLeftColor: agent.accentHex, borderLeftWidth: '3px' }}
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-white">
                        {agent.name} ·{' '}
                        <span className="font-normal text-slate-400">{turn.roleLabel}</span>
                      </span>
                      <span className="rounded bg-white/5 px-1.5 py-0.5 font-mono text-[10px] uppercase text-slate-300">
                        {turn.stance}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-200">{turn.content}</p>
                  </div>
                );
              })}
            </div>

            {meeting.outputArtifact && (
              <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-3">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-200">
                  <FileText className="h-3.5 w-3.5" />
                  <span>Decision Artifact Generated</span>
                </div>
                <pre className="mt-2 whitespace-pre-wrap font-mono text-[10px] leading-relaxed text-emerald-100/90">
                  {meeting.outputArtifact}
                </pre>
              </div>
            )}

            <button
              onClick={onClearMeeting}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 py-2 text-xs font-medium text-slate-200 hover:bg-white/10"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear Boardroom & Start New Session
            </button>
          </>
        )}
      </div>
    </aside>
  );
}
