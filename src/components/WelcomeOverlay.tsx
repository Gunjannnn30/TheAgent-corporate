import { ArrowRight, Eye, Hand, MousePointerClick, X } from 'lucide-react';

interface WelcomeOverlayProps {
  open: boolean;
  onStartTour: () => void;
  onDismiss: () => void;
}

const GLOSSARY: Array<{ term: string; plain: string }> = [
  {
    term: 'Agent',
    plain: 'One of the six AI workers. Each has a name, a job title and a model behind it.',
  },
  {
    term: 'Model',
    plain: 'The AI service doing the thinking, such as Gemini, Claude or GPT. It is listed on every agent card.',
  },
  {
    term: 'Job (mission)',
    plain: 'One piece of work you hand the team. They split it into steps and pass it from desk to desk.',
  },
  {
    term: 'Approval',
    plain: 'A step the team will not do on its own. It stops and waits for a person to say yes. That person is you.',
  },
  {
    term: 'Tokens',
    plain: 'How AI work is measured and billed: roughly the pieces of text a model reads and writes.',
  },
  {
    term: 'Task board',
    plain: 'The list of work in progress. Each card is a task; the columns are its stages.',
  },
  {
    term: 'Meeting room',
    plain: 'Where the agents argue a decision out together and write the result down.',
  },
  {
    term: 'Costs',
    plain: 'The running total for the whole office: tokens used, money spent and tasks finished.',
  },
  {
    term: 'Simple view',
    plain: 'The same office as a plain list, for phones or computers that struggle with 3D.',
  },
];

export function WelcomeOverlay({ open, onStartTour, onDismiss }: WelcomeOverlayProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#05080f]/80 p-3 backdrop-blur-md sm:p-6">
      <div className="glass-panel animate-fade-slide-in relative flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl">
        <button
          onClick={onDismiss}
          aria-label="Close the introduction"
          className="absolute top-3 right-3 rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="hud-scroll flex-1 overflow-y-auto px-5 py-6 sm:px-7 sm:py-7">
          <p className="font-mono text-[10px] tracking-[0.22em] text-sky-400 uppercase">
            Interactive demo
          </p>
          <h1 className="mt-2 font-display text-2xl leading-tight font-semibold text-white sm:text-3xl">
            A 3D office where six AI agents run a small software company
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">
            You hand the team a job. They split it up, build it, check each other's work and ship
            it, each at their own desk. When a step is risky they stop and wait for a person to say
            yes.
          </p>

          <div className="mt-5 grid gap-2.5 sm:grid-cols-3">
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
              <Eye className="h-4 w-4 text-sky-400" />
              <p className="mt-2 text-xs font-semibold text-white">Watch a job run</p>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                Start one of the example jobs and follow it from the first request to the release.
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
              <Hand className="h-4 w-4 text-amber-400" />
              <p className="mt-2 text-xs font-semibold text-white">Step in when asked</p>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                Some steps pause for approval. A banner tells you who is waiting and why.
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
              <MousePointerClick className="h-4 w-4 text-emerald-400" />
              <p className="mt-2 text-xs font-semibold text-white">Look around</p>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                Drag to orbit, scroll to zoom, click any agent to see what it is doing right now.
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <button
              onClick={onStartTour}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-500 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-sky-500/25 transition hover:brightness-110"
            >
              Show me a job run
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              onClick={onDismiss}
              className="flex-1 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-white/10"
            >
              Just look around
            </button>
          </div>

          <details className="group mt-5 rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3">
            <summary className="cursor-pointer list-none text-xs font-semibold text-slate-200 marker:hidden">
              Words used on this page, in plain English
              <span className="ml-1 text-slate-500 group-open:hidden">+</span>
              <span className="ml-1 hidden text-slate-500 group-open:inline">-</span>
            </summary>
            <dl className="mt-3 space-y-2.5">
              {GLOSSARY.map((g) => (
                <div key={g.term} className="grid gap-0.5 sm:grid-cols-[120px_1fr] sm:gap-3">
                  <dt className="text-[11px] font-semibold text-sky-200">{g.term}</dt>
                  <dd className="text-[11px] leading-relaxed text-slate-400">{g.plain}</dd>
                </div>
              ))}
            </dl>
          </details>

          <p className="mt-4 text-[11px] leading-relaxed text-slate-500">
            Everything here is a simulation: no real code is written and nothing leaves your browser
            unless you add your own Google Gemini key in Settings.
          </p>
        </div>
      </div>
    </div>
  );
}
