import { useEffect, useState } from 'react'
import { TUTORIAL_STEPS } from '../game/tutorial'

export default function TutorialModal({ onClose }) {
  const [index, setIndex] = useState(0)
  const total = TUTORIAL_STEPS.length
  const step = TUTORIAL_STEPS[index]
  const isFirst = index === 0
  const isLast = index === total - 1

  const next = () => (isLast ? onClose() : setIndex((i) => i + 1))
  const prev = () => setIndex((i) => Math.max(0, i - 1))

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      else if (e.key === 'ArrowRight' || e.key === 'Enter') {
        setIndex((i) => {
          if (i >= TUTORIAL_STEPS.length - 1) {
            onClose()
            return i
          }
          return i + 1
        })
      } else if (e.key === 'ArrowLeft') setIndex((i) => Math.max(0, i - 1))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div
      className="absolute inset-0 z-[60] flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Tutorial cara bermain"
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-700 bg-slate-900 p-6 text-slate-100 shadow-2xl">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-semibold tracking-[0.25em] text-amber-400 uppercase">
            Cara Bermain · {index + 1}/{total}
          </p>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-slate-600 px-3 py-1 text-xs font-semibold text-slate-300 transition hover:bg-slate-800 hover:text-white"
          >
            Lewati
          </button>
        </div>

        <div className="mt-5 text-center text-5xl" aria-hidden="true">{step.icon}</div>
        <h2 className="mt-3 text-center text-xl font-black tracking-wide">{step.title}</h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-200">{step.body}</p>
        <div className="mt-3 rounded-lg border border-sky-500/30 bg-sky-500/10 p-3 text-xs leading-relaxed text-sky-100">
          <span className="font-bold text-sky-300">Tips: </span>
          {step.tip}
        </div>

        <div className="mt-5 flex justify-center gap-1.5" aria-hidden="true">
          {TUTORIAL_STEPS.map((s, i) => (
            <span
              key={s.title}
              className={`h-1.5 rounded-full transition-all ${i === index ? 'w-6 bg-amber-400' : 'w-1.5 bg-slate-600'}`}
            />
          ))}
        </div>

        <div className="mt-5 flex gap-2">
          <button
            type="button"
            onClick={prev}
            disabled={isFirst}
            className="flex-1 rounded-xl border border-slate-600 py-2.5 text-sm font-bold text-slate-200 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-30"
          >
            Sebelumnya
          </button>
          <button
            type="button"
            onClick={next}
            className="flex-[2] rounded-xl bg-amber-400 py-2.5 text-sm font-extrabold tracking-wider text-slate-950 uppercase transition hover:bg-amber-300"
          >
            {isLast ? 'Selesai, Mulai Main' : 'Lanjut'}
          </button>
        </div>
      </div>
    </div>
  )
}
