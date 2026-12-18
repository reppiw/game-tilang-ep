import { useEffect, useState } from 'react'
import { ACTIONS, ACTION_ORDER } from '../game/stnkData'
import CloseButton from './CloseButton'

const CHOICE_STYLE = {
  loloskan: {
    selected: 'border-emerald-400 bg-emerald-500/15 ring-2 ring-emerald-400/50',
    badge: 'bg-emerald-500/20 text-emerald-300',
  },
  tilang: {
    selected: 'border-amber-400 bg-amber-500/15 ring-2 ring-amber-400/50',
    badge: 'bg-amber-500/20 text-amber-300',
  },
  amankan: {
    selected: 'border-rose-400 bg-rose-500/15 ring-2 ring-rose-400/50',
    badge: 'bg-rose-500/20 text-rose-300',
  },
}

export default function DecisionModal({
  vehicle,
  markedCount = 0,
  canRecheckStnk = false,
  onRecheckNotes,
  onRecheckStnk,
  onClose,
  onConfirm,
  tutorialTarget,
}) {
  const [selectedAction, setSelectedAction] = useState(null)

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [onClose])

  if (!vehicle?.stnk) return null

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-sm"
      role="dialog"
      aria-label="Panel Keputusan Petugas"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 text-slate-100 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-700/80 bg-slate-950/60 px-5 py-3">
          <div>
            <p className="text-[10px] font-bold tracking-[0.2em] text-amber-400 uppercase">
              Pengambilan Keputusan Petugas
            </p>
            <h2 className="text-base font-extrabold text-white">
              #{vehicle.id} · {vehicle.label} · <span className="font-mono text-sky-300">{vehicle.plateOnVehicle}</span>
            </h2>
          </div>
          <CloseButton onClick={onClose} title="Tutup & kembali periksa (Esc)" />
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onRecheckNotes}
              className="rounded-lg border border-sky-400/50 bg-sky-500/15 px-4 py-2 text-xs font-bold text-sky-100 transition hover:bg-sky-500/30"
              title="Tutup jendela ini dan buka papan catatan"
            >
              Cek Ulang Catatan ({markedCount} baris ditandai)
            </button>
            {canRecheckStnk && (
              <button
                type="button"
                onClick={onRecheckStnk}
                className="rounded-lg border border-emerald-400/50 bg-emerald-500/15 px-4 py-2 text-xs font-bold text-emerald-100 transition hover:bg-emerald-500/30"
                title="Tutup jendela ini dan lihat STNK kembali"
              >
                Cek Ulang STNK
              </button>
            )}
          </div>

          <p className="mb-2 text-[11px] font-bold tracking-wider text-slate-300 uppercase">
            Pilih Keputusan Akhir Pemeriksaan:
          </p>
          <div
            data-tutorial-target={tutorialTarget === 'choose' && !selectedAction ? 'choose' : undefined}
            className="grid grid-cols-1 gap-2 rounded-xl sm:grid-cols-3"
          >
            {ACTION_ORDER.map((key, idx) => {
              const info = ACTIONS[key]
              const isSelected = selectedAction === key
              const style = CHOICE_STYLE[key]
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelectedAction(key)}
                  className={`flex flex-col items-start rounded-xl border p-3 text-left transition ${
                    isSelected
                      ? style.selected
                      : 'border-slate-700 bg-slate-900/80 hover:border-slate-500 hover:bg-slate-800/70'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${style.badge}`}>
                      Opsi {idx + 1}
                    </span>
                    <span className="text-sm">{info.icon}</span>
                  </div>
                  <span className="mt-1.5 text-xs leading-snug font-bold text-white">{info.fullLabel}</span>
                  <span className="mt-1 text-[10px] leading-tight text-slate-400">{info.hint}</span>
                </button>
              )
            })}
          </div>
        </div>

        <div className="flex items-center justify-end border-t border-slate-700/80 bg-slate-950/80 px-5 py-3">
          <button
            type="button"
            disabled={!selectedAction}
            onClick={() => selectedAction && onConfirm(selectedAction)}
            data-tutorial-target={tutorialTarget === 'choose' && selectedAction ? 'choose' : undefined}
            className="rounded-xl bg-amber-400 px-5 py-2 text-xs font-extrabold tracking-wider text-slate-950 uppercase transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
          >
            Tetapkan Keputusan
          </button>
        </div>
      </div>
    </div>
  )
}
