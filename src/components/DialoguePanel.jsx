import dialImg from '../assets/dial.png'
import nameImg from '../assets/name.png'
import optionImg from '../assets/option.png'

export function DialogueCard({
  speakerName,
  text,
  shownLength = text.length,
  showCursor = false,
  className = 'h-36 w-full sm:h-44',
  nameClass = 'h-8 min-w-[11rem] px-7 sm:h-10 sm:min-w-[14rem] sm:px-9',
  textClass = 'px-6 py-2 text-base sm:px-8 sm:text-xl',
}) {
  return (
    <div
      className={`relative drop-shadow-2xl ${className}`}
      style={{
        backgroundImage: `url(${dialImg})`,
        backgroundSize: '100% 100%',
        backgroundRepeat: 'no-repeat',
      }}
    >
      <div
        className={`absolute -top-4 left-4 flex max-w-[68%] items-center justify-center text-center drop-shadow-md sm:-top-5 sm:left-6 ${nameClass}`}
        style={{
          backgroundImage: `url(${nameImg})`,
          backgroundSize: '100% 100%',
          backgroundRepeat: 'no-repeat',
        }}
      >
        <span className="truncate text-xs font-extrabold tracking-wide text-[#0f1d4b] uppercase sm:text-sm md:text-base">
          {speakerName ?? 'Pengendara'}
        </span>
      </div>

      <div
        className={`absolute flex items-center leading-snug font-bold text-slate-50 ${textClass}`}
        style={{ left: '3%', right: '3%', top: '18%', bottom: '10%' }}
      >
        <p className="w-full">
          {text.slice(0, shownLength)}
          <span className="invisible">{text.slice(shownLength)}</span>
          {showCursor && <span className="ml-1 inline-block h-4 w-2 animate-pulse bg-amber-300 align-middle" />}
        </p>
      </div>
    </div>
  )
}

export default function DialoguePanel({
  riderName,
  node,
  typedBubble,
  stnkStatus = 'none',
  onSelectChoice,
  onBackToOpening,
  onOpenStnk,
  onClose,
}) {
  if (!node) return null

  const fullText = node.npcLine.text
  const isTypingCurrent = typedBubble && typedBubble.id === node.npcLine.id
  const shownLength = isTypingCurrent ? typedBubble.shown : fullText.length
  const stillTyping = isTypingCurrent && typedBubble.shown < typedBubble.text.length

  return (
    <div
      className="pointer-events-none absolute inset-x-0 bottom-4 z-30 flex justify-center px-3"
      role="region"
      aria-label="Dialog Pengendara"
    >
      <div className="pointer-events-auto relative w-[min(60rem,96vw)]">
        <div className="mb-6 flex justify-end">
          {node.choices.length > 0 ? (
            <div className="flex w-[min(27rem,92vw)] flex-col gap-2">
              {node.choices.map((choice, idx) => (
                <button
                  key={choice.id}
                  type="button"
                  onClick={() => onSelectChoice(choice)}
                  className="flex min-h-[3.1rem] w-full items-center gap-3 py-2.5 pr-4 pl-9 text-left text-sm font-extrabold text-[#0f1d4b] drop-shadow-lg transition hover:-translate-x-0.5 hover:brightness-105 active:translate-y-0 sm:min-h-[3.4rem] sm:pr-5 sm:pl-11 sm:text-base"
                  style={{
                    backgroundImage: `url(${optionImg})`,
                    backgroundSize: '100% 100%',
                    backgroundRepeat: 'no-repeat',
                  }}
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0f1d4b] font-mono text-xs font-extrabold text-[#e6d147]">
                    {idx + 1}
                  </span>
                  <span className="leading-snug">{choice.label}</span>
                </button>
              ))}
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-end gap-2">
              {node.canOpenStnk && (
                <button
                  type="button"
                  disabled={stnkStatus === 'handing'}
                  onClick={onOpenStnk}
                  className="rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-extrabold text-slate-950 shadow-xl transition hover:bg-amber-300 disabled:cursor-wait disabled:bg-amber-400/50 disabled:text-slate-900"
                >
                  {stnkStatus === 'handing' ? 'Menyerahkan STNK...' : 'Lihat STNK'}
                </button>
              )}
              <button
                type="button"
                onClick={onBackToOpening}
                className="rounded-xl border-2 border-[#4b6cb7] bg-[#1a2752]/95 px-5 py-2.5 text-sm font-bold text-sky-100 shadow-xl transition hover:border-sky-300 hover:bg-[#243774]"
              >
                Lanjutkan Percakapan
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl bg-slate-900/95 px-5 py-2.5 text-sm font-semibold text-slate-200 shadow-xl transition hover:bg-slate-800"
              >
                Periksa Kendaraan
              </button>
            </div>
          )}
        </div>

        <DialogueCard
          speakerName={riderName}
          text={fullText}
          shownLength={shownLength}
          showCursor={stillTyping}
        />
      </div>
    </div>
  )
}
