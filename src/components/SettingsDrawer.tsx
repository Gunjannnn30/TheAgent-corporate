import { useState } from 'react';
import { Key, Sliders, Volume2, VolumeX, X, Check } from 'lucide-react';
import type { GraphicsQuality, TimeOfDayPreset } from '../simulation/types';
import { getSavedGeminiKey, saveGeminiKey } from '../simulation/gemini';

interface SettingsDrawerProps {
  open: boolean;
  quality: GraphicsQuality;
  timeOfDay: TimeOfDayPreset;
  soundEnabled: boolean;
  onClose: () => void;
  onChangeQuality: (q: GraphicsQuality) => void;
  onChangeTimeOfDay: (t: TimeOfDayPreset) => void;
  onToggleSound: () => void;
}

const TIMES: TimeOfDayPreset[] = ['dawn', 'day', 'golden', 'dusk', 'night'];
const QUALITIES: Array<{ id: GraphicsQuality; label: string; hint: string }> = [
  { id: 'ultra', label: 'Ultra', hint: 'DPR 2.0 + Soft Shadows + Bloom' },
  { id: 'high', label: 'High', hint: 'DPR 1.5 + Soft Shadows + Bloom' },
  { id: 'balanced', label: 'Balanced', hint: 'DPR 1.0 · Maximum Battery / FPS' },
];

export function SettingsDrawer({
  open,
  quality,
  timeOfDay,
  soundEnabled,
  onClose,
  onChangeQuality,
  onChangeTimeOfDay,
  onToggleSound,
}: SettingsDrawerProps) {
  const [apiKey, setApiKey] = useState(() => getSavedGeminiKey());
  const [savedNotice, setSavedNotice] = useState(false);

  if (!open) return null;

  const handleSaveKey = () => {
    saveGeminiKey(apiKey);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1800);
  };

  return (
    <aside className="glass-panel animate-fade-slide-in fixed top-16 right-4 z-40 w-[calc(100vw-2rem)] max-w-[380px] overflow-hidden rounded-2xl">
      <div className="flex items-center justify-between border-b border-white/10 p-4">
        <div className="flex items-center gap-2">
          <Sliders className="h-4 w-4 text-sky-400" />
          <h2 className="font-display text-base font-semibold text-white">HQ Preferences</h2>
        </div>
        <button
          onClick={onClose}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="space-y-5 p-4">
        {/* Time of Day */}
        <div>
          <label className="text-xs font-medium text-slate-300">Sky & Lighting Mood</label>
          <div className="mt-2 grid grid-cols-5 gap-1">
            {TIMES.map((t) => (
              <button
                key={t}
                onClick={() => onChangeTimeOfDay(t)}
                className={`rounded-lg py-1.5 text-[11px] font-medium capitalize transition ${
                  timeOfDay === t
                    ? 'bg-sky-500/25 text-sky-200 ring-1 ring-sky-400/50'
                    : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Graphics Quality */}
        <div>
          <label className="text-xs font-medium text-slate-300">Render Quality</label>
          <div className="mt-2 space-y-1.5">
            {QUALITIES.map((q) => (
              <button
                key={q.id}
                onClick={() => onChangeQuality(q.id)}
                className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left transition ${
                  quality === q.id
                    ? 'border-sky-400/50 bg-sky-500/15'
                    : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.06]'
                }`}
              >
                <div>
                  <p className="text-xs font-semibold text-white">{q.label}</p>
                  <p className="text-[10px] text-slate-400">{q.hint}</p>
                </div>
                {quality === q.id && <Check className="h-4 w-4 text-sky-300" />}
              </button>
            ))}
          </div>
        </div>

        {/* Audio */}
        <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5">
          <div className="flex items-center gap-2">
            {soundEnabled ? (
              <Volume2 className="h-4 w-4 text-sky-400" />
            ) : (
              <VolumeX className="h-4 w-4 text-slate-500" />
            )}
            <div>
              <p className="text-xs font-medium text-white">Procedural Web Audio</p>
              <p className="text-[10px] text-slate-400">Synthesized chimes & approval pings</p>
            </div>
          </div>
          <button
            onClick={onToggleSound}
            className={`rounded-full px-3 py-1 text-[11px] font-semibold transition ${
              soundEnabled ? 'bg-sky-500 text-slate-950' : 'bg-white/10 text-slate-300'
            }`}
          >
            {soundEnabled ? 'On' : 'Muted'}
          </button>
        </div>

        {/* BYOK Gemini Key */}
        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
            <Key className="h-3.5 w-3.5 text-indigo-400" />
            <span>BYOK Google Gemini API Key</span>
          </div>
          <p className="mt-1 text-[10px] leading-relaxed text-slate-400">
            Stored strictly in your browser&apos;s localStorage. Used only when you toggle{' '}
            <em>Live Gemini (BYOK)</em> inside Launch Mission.
          </p>
          <div className="mt-2 flex gap-2">
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="AIza..."
              className="flex-1 rounded-lg border border-white/10 bg-black/40 px-2.5 py-1.5 font-mono text-xs text-white placeholder:text-slate-600 focus:border-indigo-400/60 focus:outline-none"
            />
            <button
              onClick={handleSaveKey}
              className="rounded-lg bg-indigo-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-400"
            >
              {savedNotice ? 'Saved!' : 'Save'}
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
