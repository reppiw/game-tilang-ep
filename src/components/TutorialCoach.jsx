import { useState } from 'react'
import { TUTORIAL_STEPS } from '../game/tutorial'

export default function TutorialCoach({ step, onSkipStep, onEnd }) {
  const [collapsed, setCollapsed] = useState(false)
  const total = TUTORIAL_STEPS.length
  const finished = step >= total
  const current = TUTORIAL_STEPS[step]

  if (collapsed) {
    return (
      <button
        type="button"
        onClick={() => setCollapsed(false)}
        className="pointer-events-auto absolute top-24 left-3 z-[70] rounded-full border border-amber-400/60 bg-slate-900/95 px-3 py-1.5 text-xs font-bold text-amber-300 shadow-xl"
      >
        ? Tutorial {Math.min(step + 1, total)}/{total}
      </button>
    )
  }

  return (
    <div className="pointer-events-auto absolute top-24 left-3 z-[70] max-h-[calc(100vh-7rem)] w-80 max-w-[calc(100vw-1.5rem)] overflow-y-auto rounded-xl border border-amber-400/50 bg-slate-900/95 p-3.5 text-slate-100 shadow-2xl backdrop-blur-sm">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[10px] font-bold tracking-[0.2em] text-amber-400 uppercase">
          Tutorial {finished ? 'selesai' : `${step + 1}/${total}`}
        </p>
        <button
          type="button"
          onClick={() => setCollapsed(true)}
          className="rounded px-1.5 text-sm leading-none text-slate-400 hover:bg-slate-800 hover:text-white"
          title="Kecilkan"
        >
          –
        </button>
      </div>

      <div className="mt-2 h-1 overflow-hidden rounded-full bg-slate-700">
        <div
          className="h-full bg-amber-400 transition-all"
          style={{ width: `${(Math.min(step, total) / total) * 100}%` }}
        />
      </div>

      {finished ? (
        <>
          <h3 className="mt-3 text-sm font-extrabold">Bagus, motor pertama selesai!</h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-300">
            Baca penjelasan hasilnya, lalu lanjut ke motor berikutnya tanpa panduan.
          </p>
          <button
            type="button"
            onClick={onEnd}
            className="mt-3 w-full rounded-lg bg-amber-400 py-1.5 text-xs font-extrabold tracking-wider text-slate-950 uppercase hover:bg-amber-300"
          >
            Selesai
          </button>
        </>
      ) : (
        <>
          <h3 className="mt-3 text-sm font-extrabold">{current.title}</h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-300">{current.body}</p>
          {current.actions?.length > 0 && (
            <ol className="mt-2 list-decimal space-y-1.5 pl-4 text-xs leading-relaxed text-slate-100 marker:font-bold marker:text-amber-400">
              {current.actions.map((action) => (
                <li key={action}>{action}</li>
              ))}
            </ol>
          )}
          {current.note && (
            <p className="mt-2 rounded-lg border border-sky-500/30 bg-sky-500/10 p-2 text-[11px] leading-relaxed text-sky-100">
              {current.note}
            </p>
          )}
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={onSkipStep}
              className="flex-1 rounded-lg border border-slate-600 py-1.5 text-[11px] font-bold text-slate-200 hover:bg-slate-800"
            >
              Lewati langkah
            </button>
            <button
              type="button"
              onClick={onEnd}
              className="flex-1 rounded-lg border border-rose-500/50 py-1.5 text-[11px] font-bold text-rose-300 hover:bg-rose-500/10"
            >
              Lewati tutorial
            </button>
          </div>
        </>
      )}
    </div>
  )
}
