import { useState } from 'react';
import { Loader2, Play, Shield, Sparkles, X, Zap } from 'lucide-react';
import { MISSION_TEMPLATES, buildCustomMission } from '../simulation/scenarios';
import { generateMissionWithGemini, getSavedGeminiKey } from '../simulation/gemini';
import type { MissionTemplate } from '../simulation/types';

interface MissionModalProps {
  open: boolean;
  onClose: () => void;
  onLaunch: (template: MissionTemplate, mode: 'simulation' | 'gemini', prompt?: string) => void;
  onOpenSettings: () => void;
}

export function MissionModal({ open, onClose, onLaunch, onOpenSettings }: MissionModalProps) {
  const [customPrompt, setCustomPrompt] = useState('');
  const [useGemini, setUseGemini] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const hasKey = getSavedGeminiKey().trim().length > 0;

  const handleCustomSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customPrompt.trim()) return;
    setError(null);

    if (useGemini) {
      const key = getSavedGeminiKey();
      if (!key) {
        setError('Add your own Google Gemini key in Settings first, or use the simulated run.');
        return;
      }
      setLoading(true);
      try {
        const plan = await generateMissionWithGemini(customPrompt, key);
        onLaunch(plan, 'gemini', customPrompt);
        setCustomPrompt('');
        onClose();
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Gemini could not plan this one. Try again.');
      } finally {
        setLoading(false);
      }
    } else {
      const tpl = buildCustomMission(customPrompt);
      onLaunch(tpl, 'simulation', customPrompt);
      setCustomPrompt('');
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 backdrop-blur-sm sm:p-4">
      <div className="glass-panel animate-fade-slide-in flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-white/10 px-5 py-4">
          <div className="flex items-start gap-2.5">
            <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-sky-400" />
            <div>
              <h2 className="font-display text-lg font-semibold text-white">
                Start a job for the team
              </h2>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-400">
                Pick an example, or describe your own. All six agents work on it together, and you
                are asked before anything risky happens.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="hud-scroll space-y-5 overflow-y-auto p-5">
          {/* Describe your own job */}
          <form
            onSubmit={handleCustomSubmit}
            className="rounded-xl border border-sky-400/25 bg-sky-500/[0.06] p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-semibold text-white">Describe your own job</label>
              <div className="flex items-center gap-1 rounded-full bg-black/35 p-0.5 text-[10px]">
                <button
                  type="button"
                  onClick={() => setUseGemini(false)}
                  className={`rounded-full px-2.5 py-1 font-medium transition ${
                    !useGemini ? 'bg-sky-500 text-slate-950' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Simulated
                </button>
                <button
                  type="button"
                  onClick={() => setUseGemini(true)}
                  className={`rounded-full px-2.5 py-1 font-medium transition ${
                    useGemini ? 'bg-indigo-500 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Real AI (your key)
                </button>
              </div>
            </div>

            <textarea
              value={customPrompt}
              onChange={(e) => setCustomPrompt(e.target.value)}
              rows={2}
              placeholder="e.g. Add two-step login to the customer portal"
              className="mt-2.5 w-full rounded-lg border border-white/10 bg-black/40 p-2.5 text-xs text-white placeholder:text-slate-500 focus:border-sky-400/60 focus:outline-none"
            />

            <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
              Simulated runs use a fixed plan built into the page. Real AI sends your words to
              Google Gemini with your own key.
            </p>

            {useGemini && !hasKey && (
              <p className="mt-2 text-[11px] text-amber-300">
                No key saved yet.{' '}
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenSettings();
                  }}
                  className="underline hover:text-amber-200"
                >
                  Add a Gemini key in Settings
                </button>
              </p>
            )}

            {error && <p className="mt-2 text-[11px] text-rose-300">{error}</p>}

            <button
              type="submit"
              disabled={!customPrompt.trim() || loading}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-sky-500 to-indigo-500 py-2 text-xs font-semibold text-white transition hover:brightness-110 disabled:opacity-45"
            >
              {loading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Asking Gemini to plan it...
                </>
              ) : (
                <>
                  <Zap className="h-3.5 w-3.5" />
                  Start this job
                </>
              )}
            </button>
          </form>

          {/* Example jobs */}
          <div>
            <p className="mb-2.5 text-xs font-semibold text-slate-300">Example jobs</p>
            <div className="grid grid-cols-1 gap-2.5">
              {MISSION_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  onClick={() => {
                    onLaunch(tpl, 'simulation');
                    onClose();
                  }}
                  className="group rounded-xl border border-white/10 bg-white/[0.03] p-3.5 text-left transition hover:border-sky-400/45 hover:bg-sky-500/[0.07]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-semibold text-white group-hover:text-sky-200">
                          {tpl.title}
                        </h3>
                        <span className="rounded-full bg-white/5 px-2 py-0.5 font-mono text-[10px] uppercase text-slate-300">
                          {tpl.category}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-400">{tpl.summary}</p>
                    </div>
                    <span className="mt-0.5 inline-flex shrink-0 items-center gap-1 rounded-full bg-sky-500/20 px-2.5 py-1 text-[11px] font-semibold text-sky-200">
                      <Play className="h-3 w-3 fill-current" />
                      Run
                    </span>
                  </div>
                  <div className="mt-2.5 flex flex-wrap items-center gap-3 font-mono text-[10px] text-slate-500">
                    <span>{tpl.estimatedSteps} steps</span>
                    <span className="inline-flex items-center gap-1 text-amber-300/80">
                      <Shield className="h-3 w-3" />
                      Pauses for your approval
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
