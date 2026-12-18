import { useEffect, useRef, useState } from 'react'
import { FACTORY_BOOK } from '../game/factoryBook'
import { audio } from '../audio/audioManager'
import CloseButton from './CloseButton'

export default function FactoryBookModal({
  page,
  onPageChange,
  onClose,
  measuredCc,
  engineChecked = false,
  onCheckEngine,
}) {
  const [pos, setPos] = useState({ x: 16, y: Math.max(16, window.innerHeight - 460) })
  const drag = useRef(null)
  const entry = FACTORY_BOOK[page]

  const flip = (delta) => {
    const next = page + delta
    if (next < 0 || next >= FACTORY_BOOK.length) return
    audio.play('buku')
    onPageChange(next)
  }

  useEffect(() => {
    const onKey = (e) => {
      if (!['ArrowLeft', 'ArrowRight', 'Escape'].includes(e.key)) return
      e.stopPropagation()
      if (e.key === 'Escape') onClose()
      else flip(e.key === 'ArrowLeft' ? -1 : 1)
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  })

  const rows = [
    ['Kapasitas mesin', `${entry.cc} CC`],
    ['Jenis', entry.jenis],
    ['Awalan no. rangka', entry.rangka],
    ['Awalan no. mesin', entry.mesin],
    ['Tahun produksi', entry.tahun],
  ]

  return (
    <div
      className="fixed z-[45] w-80 rounded-xl border-4 border-amber-900 bg-[#f4ecd8] text-stone-900 shadow-2xl"
      style={{ left: pos.x, top: pos.y }}
      role="dialog"
      aria-label="Buku Data Pabrik"
    >
      <div
        className="flex cursor-move touch-none items-center justify-between bg-amber-900 px-3 py-1.5 text-amber-50"
        onPointerDown={(e) => {
          if (e.target.closest('button')) return
          drag.current = { dx: e.clientX - pos.x, dy: e.clientY - pos.y }
          e.currentTarget.setPointerCapture(e.pointerId)
        }}
        onPointerMove={(e) => {
          if (!drag.current) return
          setPos({
            x: Math.min(Math.max(0, e.clientX - drag.current.dx), window.innerWidth - 320),
            y: Math.min(Math.max(0, e.clientY - drag.current.dy), window.innerHeight - 60),
          })
        }}
        onPointerUp={() => { drag.current = null }}
      >
        <span className="text-xs font-bold tracking-wider uppercase">Buku Data Pabrik</span>
        <CloseButton onClick={onClose} title="Tutup Buku Data Pabrik" size="sm" />
      </div>

      <div className="px-4 py-3">
        <p className="text-[10px] font-bold tracking-[0.2em] text-amber-800 uppercase">{entry.merek}</p>
        <h3 className="mb-2 text-lg leading-tight font-black">{entry.tipe}</h3>
        <dl className="divide-y divide-stone-400/50 text-sm">
          {rows.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-2 py-1">
              <dt className="text-stone-600">{label}</dt>
              <dd className="font-mono font-bold">{value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="flex items-center justify-between border-t border-stone-400/60 px-3 py-2 text-xs font-semibold">
        <button type="button" disabled={page === 0} onClick={() => flip(-1)} className="rounded bg-amber-900 px-3 py-1 text-amber-50 disabled:opacity-30">
          ◀ Sebelumnya
        </button>
        <span>{page + 1}/{FACTORY_BOOK.length}</span>
        <button type="button" disabled={page === FACTORY_BOOK.length - 1} onClick={() => flip(1)} className="rounded bg-amber-900 px-3 py-1 text-amber-50 disabled:opacity-30">
          Berikutnya ▶
        </button>
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-stone-400/60 px-3 py-2 text-xs">
        <span className="font-semibold">
          {engineChecked ? `Hasil ukur: ${measuredCc} CC` : 'Ukur kapasitas mesin motor'}
        </span>
        <button
          type="button"
          onClick={onCheckEngine}
          data-tutorial-target="engine"
          className="shrink-0 rounded bg-emerald-800 px-3 py-1 font-bold text-emerald-50 hover:bg-emerald-700"
        >
          Cek Mesin
        </button>
      </div>
    </div>
  )
}
