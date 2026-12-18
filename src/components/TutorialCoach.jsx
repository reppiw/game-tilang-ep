import { useEffect, useRef, useState } from 'react'
import { TUTORIAL_STEPS } from '../game/tutorial'

function TargetGlow({ targetRect, targetShape }) {
  return (
    <div
      aria-hidden="true"
      className="tutorial-target-border-pulse pointer-events-none fixed z-[65]"
      style={{
        left: targetRect.left,
        top: targetRect.top,
        width: targetRect.width,
        height: targetRect.height,
        borderRadius: targetShape?.borderRadius ?? '12px',
        clipPath: targetShape?.clipPath,
        border: '3px solid #ffd000',
        boxShadow: '0 0 0 1px rgba(255, 208, 0, 0.7), 0 0 16px 4px rgba(255, 180, 0, 0.9)',
      }}
    />
  )
}

export default function TutorialCoach({
  step,
  onSkipStep,
  onEnd,
  getWorldTarget,
  showPointer = true,
  compact = false,
  targetOverride,
}) {
  const [collapsed, setCollapsed] = useState(false)
  const [expandedStep, setExpandedStep] = useState(null)
  const [pointer, setPointer] = useState(null)
  const [dismissedTargetKey, setDismissedTargetKey] = useState(null)
  const coachRef = useRef(null)
  const total = TUTORIAL_STEPS.length
  const finished = step >= total
  const current = TUTORIAL_STEPS[step]
  const currentTarget = targetOverride ?? current?.target
  const currentTargetKey = currentTarget ? `${step}:${currentTarget}` : null
  const currentPointer = pointer?.targetId === currentTarget && showPointer ? pointer : null
  const activePointer = currentPointer && dismissedTargetKey !== currentTargetKey ? currentPointer : null
  const coachOnRight = currentPointer &&
    currentPointer.targetRect.left + currentPointer.targetRect.width / 2 < window.innerWidth / 2
  const autoCollapsed = current?.id === 'choose' && expandedStep !== step
  const isCollapsed = compact || collapsed || autoCollapsed

  useEffect(() => {
    if (!showPointer || !currentTarget) {
      return undefined
    }

    let frameId
    const updatePointer = () => {
      const element = document.querySelector(`[data-tutorial-target="${currentTarget}"]`)
      const rect = element?.getBoundingClientRect()
      const elementVisible = rect && rect.width > 0 && rect.height > 0 &&
        element.getClientRects().length > 0
      const elementStyle = elementVisible ? window.getComputedStyle(element) : null
      const worldTarget = !elementVisible && current.worldTarget
        ? getWorldTarget?.(current.worldTarget)
        : null
      const targetRect = elementVisible
        ? { left: rect.left, top: rect.top, width: rect.width, height: rect.height }
        : worldTarget
          ? { left: worldTarget.x - 40, top: worldTarget.y - 40, width: 80, height: 80 }
          : null
      if (targetRect) {
        const targetShape = elementStyle
          ? {
              borderRadius: elementStyle.borderRadius,
              clipPath: elementStyle.clipPath !== 'none'
                ? elementStyle.clipPath
                : elementStyle.backgroundImage !== 'none'
                  ? 'polygon(5.5% 0, 100% 0, 100% 100%, 5.5% 100%, 0 50%)'
                  : undefined,
            }
          : { borderRadius: current.worldTarget === 'vehicle' ? '50%' : '12px' }
        const next = {
          targetId: currentTarget,
          targetRect,
          targetShape,
          isWorldTarget: !elementVisible,
        }
        setPointer((previous) => {
          if (previous &&
            previous.targetId === currentTarget &&
            previous.isWorldTarget === next.isWorldTarget &&
            previous.targetShape?.borderRadius === targetShape.borderRadius &&
            previous.targetShape?.clipPath === targetShape.clipPath &&
            Math.abs(previous.targetRect.left - targetRect.left) < 1 &&
            Math.abs(previous.targetRect.top - targetRect.top) < 1 &&
            Math.abs(previous.targetRect.width - targetRect.width) < 1 &&
            Math.abs(previous.targetRect.height - targetRect.height) < 1) {
            return previous
          }
          return next
        })
      } else {
        setPointer((previous) => previous === null ? previous : null)
      }

      frameId = window.requestAnimationFrame(updatePointer)
    }

    frameId = window.requestAnimationFrame(updatePointer)
    return () => window.cancelAnimationFrame(frameId)
  }, [current, currentTarget, getWorldTarget, showPointer])

  useEffect(() => {
    if (!showPointer || !currentTarget) return undefined

    const handleTargetInteraction = (event) => {
      const selector = `[data-tutorial-target="${currentTarget}"]`
      const element = event.target instanceof Element
        ? event.target.closest(selector)
        : null
      const domTarget = document.querySelector(selector)
      const domRect = domTarget?.getBoundingClientRect()
      const domTargetVisible = domRect && domRect.width > 0 && domRect.height > 0 &&
        domTarget.getClientRects().length > 0
      const worldTarget = current.worldTarget
        ? !domTargetVisible && getWorldTarget?.(current.worldTarget)
        : null
      const hitWorldTarget = worldTarget &&
        event.clientX >= worldTarget.x - 40 &&
        event.clientX <= worldTarget.x + 40 &&
        event.clientY >= worldTarget.y - 40 &&
        event.clientY <= worldTarget.y + 40

      if (element || hitWorldTarget) setDismissedTargetKey(currentTargetKey)
    }

    document.addEventListener('click', handleTargetInteraction, true)
    return () => document.removeEventListener('click', handleTargetInteraction, true)
  }, [current, currentTarget, currentTargetKey, getWorldTarget, showPointer])

  const handleEnd = () => {
    setDismissedTargetKey(null)
    onEnd?.()
  }
  const handleSkipStep = () => {
    setDismissedTargetKey(null)
    onSkipStep?.()
  }

  if (isCollapsed) {
    return (
      <>
        {activePointer && <TargetGlow targetRect={activePointer.targetRect} targetShape={activePointer.targetShape} />}
        {compact ? (
          <div
            role="status"
            className="pointer-events-none absolute top-24 left-3 z-[70] rounded-full border border-amber-400/60 bg-slate-900/95 px-3 py-1.5 text-xs font-bold text-amber-300 shadow-xl"
          >
            ? Tutorial {Math.min(step + 1, total)}
          </div>
        ) : (
          <button
            type="button"
            onClick={() => {
              setCollapsed(false)
              setExpandedStep(step)
            }}
            className={`pointer-events-auto absolute z-[70] rounded-full border border-amber-400/60 bg-slate-900/95 px-3 py-1.5 text-xs font-bold text-amber-300 shadow-xl ${current?.id === 'choose' ? 'bottom-3 left-3' : 'top-24 left-3'}`}
          >
            ? Tutorial {Math.min(step + 1, total)}
          </button>
        )}
      </>
    )
  }

  return (
    <>
      {activePointer && <TargetGlow targetRect={activePointer.targetRect} targetShape={activePointer.targetShape} />}

      <div
        ref={coachRef}
        className={`pointer-events-none absolute top-24 z-[70] max-h-[calc(100vh-11rem)] w-80 max-w-[calc(100vw-1.5rem)] overflow-y-auto rounded-xl border border-amber-400/50 bg-slate-900/95 p-3.5 text-slate-100 shadow-2xl backdrop-blur-sm ${coachOnRight ? 'right-3' : 'left-3'}`}
      >
      <div className="flex items-center justify-between gap-2">
        <p className="text-[10px] font-bold tracking-[0.2em] text-amber-400 uppercase">
          Tutorial {finished ? 'selesai' : `${step + 1}/${total}`}
        </p>
        <button
          type="button"
          onClick={() => setCollapsed(true)}
          className="pointer-events-auto rounded px-1.5 text-sm leading-none text-slate-400 hover:bg-slate-800 hover:text-white"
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
            onClick={handleEnd}
            className="pointer-events-auto mt-3 w-full rounded-lg bg-amber-400 py-1.5 text-xs font-extrabold tracking-wider text-slate-950 uppercase hover:bg-amber-300"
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
              onClick={handleSkipStep}
              className="pointer-events-auto flex-1 rounded-lg border border-slate-600 py-1.5 text-[11px] font-bold text-slate-200 hover:bg-slate-800"
            >
              Lewati langkah
            </button>
            <button
              type="button"
              onClick={handleEnd}
              className="pointer-events-auto flex-1 rounded-lg border border-rose-500/50 py-1.5 text-[11px] font-bold text-rose-300 hover:bg-rose-500/10"
            >
              Lewati tutorial
            </button>
          </div>
        </>
      )}
      </div>
    </>
  )
}
