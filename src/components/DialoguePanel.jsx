import CloseButton from './CloseButton'

/**
 * Panel pilihan respons petugas (besar & di tengah) saat berdialog dengan pengendara.
 * Teks ucapan NPC tetap tampil pada speech bubble di dekat kepala pengendara.
 */
export default function DialoguePanel({
  riderName,
  vehicleId,
  node,
  stnkStatus = 'none',
  onSelectChoice,
  onBackToOpening,
  onOpenStnk,
  onClose,
}) {
  if (!node) return null

  return (
    <div
      className="pointer-events-auto absolute bottom-28 left-1/2 z-25 w-[min(42rem,92vw)] -translate-x-1/2 rounded-2xl border-2 border-slate-700/90 bg-slate-900/92 p-4 text-slate-100 shadow-2xl backdrop-blur-sm"
      role="region"
      aria-label="Pilihan Respons Petugas"
    >
      <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold tracking-wider text-amber-400 uppercase">
            Respons Petugas ke {riderName ?? 'Pengendara'}
          </span>
          <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[11px] text-slate-400">
            #{vehicleId}
          </span>
        </div>
        <CloseButton onClick={onClose} title="Tutup pilihan dialog" />
      </div>

      {node.choices.length > 0 ? (
        <div className="mt-3 flex flex-col gap-2">
          {node.choices.map((choice, idx) => (
            <button
              key={choice.id}
              type="button"
              onClick={() => onSelectChoice(choice)}
              className="flex w-full items-center gap-3 rounded-xl border-2 border-slate-700 bg-slate-800/85 px-4 py-3 text-left text-sm font-bold text-slate-100 transition hover:border-amber-400 hover:bg-slate-800 hover:text-amber-200 sm:text-base"
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-400/20 font-mono text-xs font-extrabold text-amber-300">
                {idx + 1}
              </span>
              <span>{choice.label}</span>
            </button>
          ))}
        </div>
      ) : (
        <div className="mt-3 flex flex-wrap items-center justify-center gap-2.5">
          {node.canOpenStnk && (
            <button
              type="button"
              disabled={stnkStatus === 'handing'}
              onClick={onOpenStnk}
              className="rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-extrabold text-slate-950 transition hover:bg-amber-300 disabled:cursor-wait disabled:bg-amber-400/50 disabled:text-slate-900"
            >
              {stnkStatus === 'handing' ? 'Menyerahkan STNK...' : 'Lihat STNK'}
            </button>
          )}
          <button
            type="button"
            onClick={onBackToOpening}
            className="rounded-xl border-2 border-sky-400/60 bg-sky-500/15 px-5 py-2.5 text-sm font-bold text-sky-200 transition hover:bg-sky-500/25"
          >
            Lanjutkan Percakapan
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-slate-800 px-5 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-slate-700"
          >
            Periksa Kendaraan
          </button>
        </div>
      )}
    </div>
  )
}
