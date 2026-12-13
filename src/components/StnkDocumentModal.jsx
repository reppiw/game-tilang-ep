import { useEffect, useState } from 'react'
import { STNK_FIELDS } from '../game/stnkData'

const ZOOM_STEPS = [0.85, 1, 1.25, 1.5, 1.85]

/**
 * Interactive visual STNK document viewer with zoom, field selection,
 * and per-field inspection marking (checked / suspicious).
 */
export default function StnkDocumentModal({
  vehicle,
  fieldMarks = {},
  onToggleFieldMark,
  onClose,
  riderSpeech = null,
  onAskRider = null,
  todayLabel = null,
}) {
  const [zoom, setZoom] = useState(1)
  const [selectedKey, setSelectedKey] = useState('nomorRegistrasi')

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        onClose()
      } else if (e.key === '+' || e.key === '=') {
        setZoom((z) => Math.min(2, Number((z + 0.2).toFixed(2))))
      } else if (e.key === '-') {
        setZoom((z) => Math.max(0.75, Number((z - 0.2).toFixed(2))))
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [onClose])

  if (!vehicle?.stnk) return null

  const { stnk, plateOnVehicle, label: vehicleLabel, id: vehicleId } = vehicle
  const data = stnk.data
  const selectedField = STNK_FIELDS.find((f) => f.key === selectedKey) ?? STNK_FIELDS[0]
  const checkedCount = Object.keys(fieldMarks).length

  const renderDocField = (fieldKey, label, value, extraClass = '') => {
    const isSelected = selectedKey === fieldKey
    const mark = fieldMarks[fieldKey] // 'checked' | 'flagged' | undefined

    return (
      <button
        type="button"
        onClick={() => setSelectedKey(fieldKey)}
        className={`group relative flex flex-col items-start rounded border px-2 py-1 text-left transition ${
          isSelected
            ? 'border-amber-600 bg-amber-200/60 ring-2 ring-amber-500/70'
            : mark === 'flagged'
              ? 'border-red-500/70 bg-red-100/60 hover:bg-red-100/80'
              : mark === 'checked'
                ? 'border-emerald-600/60 bg-emerald-100/50 hover:bg-emerald-100/80'
                : 'border-stone-400/40 bg-white/35 hover:border-amber-500/70 hover:bg-amber-50/60'
        } ${extraClass}`}
      >
        <div className="flex w-full items-center justify-between gap-1">
          <span className="font-mono text-[9px] font-bold tracking-wider text-stone-600 uppercase">
            {label}
          </span>
          {mark === 'checked' && (
            <span className="rounded bg-emerald-600 px-1 text-[8px] font-bold text-white uppercase">
              Dicek
            </span>
          )}
          {mark === 'flagged' && (
            <span className="rounded bg-red-600 px-1 text-[8px] font-bold text-white uppercase">
              Janggal
            </span>
          )}
        </div>
        <span className="mt-0.5 font-mono text-[12px] leading-tight font-bold tracking-wide text-stone-900">
          {value}
        </span>
      </button>
    )
  }

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Dokumen STNK Kendaraan"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 text-slate-100 shadow-2xl">
        {/* Viewer Top Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-700/80 bg-slate-900/95 px-4 py-3">
          <div className="flex items-center gap-3">
            <span className="rounded-md bg-amber-400/15 px-2.5 py-1 text-xs font-bold tracking-wider text-amber-300 uppercase">
              Dokumen STNK
            </span>
            <div className="text-xs text-slate-300">
              Kendaraan <strong className="text-white">#{vehicleId} · {vehicleLabel}</strong>{' '}
              <span className="ml-1 rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[11px] text-sky-300">
                Pelat Fisik: {plateOnVehicle}
              </span>
              {todayLabel && (
                <span className="ml-1 rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[11px] text-amber-300">
                  Hari ini: {todayLabel}
                </span>
              )}
            </div>
          </div>

          {/* Zoom & Close Controls */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[11px] text-slate-400">Perbesar:</span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.2).toFixed(2))))}
              className="rounded bg-slate-800 px-2 py-1 text-xs font-bold hover:bg-slate-700"
              title="Perkecil Dokumen"
            >
              −
            </button>
            {ZOOM_STEPS.map((step) => (
              <button
                key={step}
                type="button"
                onClick={() => setZoom(step)}
                className={`rounded px-2 py-1 text-[11px] font-semibold transition ${
                  Math.abs(zoom - step) < 0.05
                    ? 'bg-sky-400 text-slate-950'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {Math.round(step * 100)}%
              </button>
            ))}
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(2, Number((z + 0.2).toFixed(2))))}
              className="rounded bg-slate-800 px-2 py-1 text-xs font-bold hover:bg-slate-700"
              title="Perbesar Dokumen"
            >
              +
            </button>

            <button
              type="button"
              onClick={onClose}
              className="ml-3 rounded-lg bg-rose-500/90 px-3 py-1 text-xs font-bold text-white transition hover:bg-rose-400"
            >
              Tutup (Esc)
            </button>
          </div>
        </div>

        {riderSpeech && (
          <div className="border-b border-slate-700/80 bg-sky-950/60 px-4 py-2 text-sm text-sky-100">
            <span className="mr-2 text-[10px] font-bold tracking-wider text-sky-300 uppercase">{riderSpeech.name}:</span>
            “{riderSpeech.text}”
          </div>
        )}

        {/* Scrollable Document Inspection Stage */}
        <div
          className="relative flex-1 overflow-auto bg-slate-950/85 p-6"
          onWheel={(e) => {
            if (e.ctrlKey || e.metaKey) {
              e.preventDefault()
              setZoom((z) =>
                Math.min(2, Math.max(0.75, Number((z - Math.sign(e.deltaY) * 0.15).toFixed(2)))),
              )
            }
          }}
        >
          <div
            className="mx-auto origin-top transition-transform duration-150"
            style={{
              width: `${Math.round(780 * zoom)}px`,
              minHeight: `${Math.round(440 * zoom)}px`,
            }}
          >
            {/* Physical Folded STNK Document Visual */}
            <div
              className="relative origin-top-left overflow-hidden rounded-xl border-4 border-double border-emerald-900/40 bg-gradient-to-br from-[#f3efe0] via-[#edf1e2] to-[#e2ead5] p-5 text-stone-900 shadow-[0_20px_60px_rgba(0,0,0,0.6)]"
              style={{
                width: '780px',
                transform: `scale(${zoom})`,
              }}
            >
              {/* Repeating Diagonal Security Watermark */}
              <div
                className="pointer-events-none absolute inset-0 opacity-[0.06]"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(-30deg, #1b4332 0px, #1b4332 1px, transparent 1px, transparent 22px)',
                }}
              />
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.06]">
                <span className="-rotate-12 text-5xl font-black tracking-[0.25em] text-emerald-950 uppercase">
                  STNK SIMULASI
                </span>
              </div>

              {/* Document Header */}
              <div className="relative z-10 mb-3 flex items-center justify-between border-b-2 border-emerald-900/35 pb-2.5">
                <div className="flex items-center gap-3">
                  {/* Official Style Emblem */}
                  <div className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-amber-700/70 bg-amber-100/80 text-amber-900 shadow-inner">
                    <svg viewBox="0 0 24 24" className="h-6 w-6 fill-current" aria-hidden="true">
                      <path d="M12 2L4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3zm0 4.5l1.45 2.94 3.25.47-2.35 2.29.55 3.23L12 13.9l-2.9 1.53.55-3.23L7.3 9.91l3.25-.47L12 6.5z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold tracking-[0.2em] text-emerald-900 uppercase">
                      Kepolisian Simulasi Lalu Lintas · {stnk.samsatOffice}
                    </p>
                    <h2 className="text-base font-black tracking-wide text-stone-900 uppercase">
                      Surat Tanda Nomor Kendaraan Bermotor
                    </h2>
                  </div>
                </div>
                <div className="text-right">
                  <span className="inline-block rounded border border-emerald-800/40 bg-emerald-900/10 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-950">
                    SERI: {stnk.id.toUpperCase()}
                  </span>
                  <p className="mt-0.5 font-mono text-[10px] text-stone-600">
                    TERDAFTAR: {stnk.regDateLabel}
                  </p>
                </div>
              </div>

              {/* Two-Panel Folded STNK Body */}
              <div className="relative z-10 grid grid-cols-12 gap-4">
                {/* Left Panel: Identitas Pemilik & Kendaraan */}
                <div className="col-span-7 flex flex-col gap-2 border-r-2 border-dashed border-stone-400/70 pr-4">
                  <div className="grid grid-cols-2 gap-2">
                    {renderDocField('nomorRegistrasi', 'No. Registrasi', data.nomorRegistrasi)}
                    {renderDocField('tahunPembuatan', 'Tahun Pembuatan', data.tahunPembuatan)}
                  </div>

                  {renderDocField('namaPemilik', 'Nama Pemilik (Fiktif)', data.namaPemilik)}

                  <div className="grid grid-cols-2 gap-2">
                    {renderDocField('merek', 'Merek Kendaraan', data.merek)}
                    {renderDocField('tipe', 'Tipe Kendaraan', data.tipe)}
                  </div>

                  {renderDocField('jenis', 'Jenis / Kategori', data.jenis)}

                  <div className="grid grid-cols-1 gap-2">
                    {renderDocField('nomorRangka', 'Nomor Rangka (VIN)', data.nomorRangka)}
                    {renderDocField('nomorMesin', 'Nomor Mesin', data.nomorMesin)}
                    {renderDocField('kapasitasMesin', 'Isi Silinder (CC)', data.kapasitasMesin)}
                  </div>
                </div>

                {/* Right Panel: Masa Berlaku, Pengesahan Pajak & Stempel */}
                <div className="col-span-5 flex flex-col justify-between gap-2.5">
                  <div>
                    <p className="mb-1.5 border-b border-stone-400/60 pb-1 text-[10px] font-extrabold tracking-widest text-emerald-950 uppercase">
                      Pengesahan &amp; Kewajiban Pajak
                    </p>
                    <div className="flex flex-col gap-2">
                      {renderDocField('masaBerlaku', 'Masa Berlaku STNK', data.masaBerlaku)}
                      {renderDocField('statusPajak', 'Status Pajak (PKB)', data.statusPajak)}
                    </div>
                  </div>

                  {/* Official Circular Ink Stamp & Signature */}
                  <div className="relative mt-2 flex items-end justify-between rounded-lg border border-stone-400/40 bg-white/30 p-2.5">
                    <div className="text-[9px] leading-relaxed text-stone-700">
                      <p className="font-bold uppercase">Catatan Petugas SAMSAT:</p>
                      <p>Dokumen ini merupakan bagian identitas kendaraan saat pemeriksaan.</p>
                      {/* Barcode Visual */}
                      <div className="mt-2 flex h-5 items-end gap-[2px]" aria-hidden="true">
                        {[3, 1, 2, 4, 1, 2, 3, 1, 1, 3, 2, 1, 4, 2, 1, 2, 3, 1, 2, 1, 3].map((w, idx) => (
                          <span
                            key={idx}
                            className="inline-block h-full bg-stone-800/80"
                            style={{ width: `${w}px` }}
                          />
                        ))}
                      </div>
                    </div>

                    {/* Ink Seal Stamp */}
                    <div className="-rotate-12 flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-full border-2 border-dashed border-sky-800/70 bg-sky-100/20 text-center font-mono text-[8px] leading-tight font-black text-sky-900/80 uppercase">
                      <span>SAH</span>
                      <span>SAMSAT</span>
                      <span>SIMULASI</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Selected-Field Inspection Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-700/80 bg-slate-900 px-4 py-3">
          <div className="flex flex-col">
            <span className="text-[10px] font-semibold tracking-wider text-amber-400 uppercase">
              Bagian Dipilih ({checkedCount}/{STNK_FIELDS.length} ditandai)
            </span>
            <div className="mt-0.5 flex flex-wrap items-baseline gap-2">
              <span className="text-xs font-semibold text-slate-300">{selectedField.label}:</span>
              <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-sm font-bold text-white">
                {data[selectedField.key]}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {onAskRider && (
              <button
                type="button"
                onClick={onAskRider}
                className="rounded-lg bg-sky-500/90 px-3 py-1.5 text-xs font-semibold text-slate-950 transition hover:bg-sky-400"
              >
                Tanya Pengendara
              </button>
            )}
            <button
              type="button"
              onClick={() => onToggleFieldMark(selectedField.key, 'checked')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                fieldMarks[selectedField.key] === 'checked'
                  ? 'bg-emerald-500 text-slate-950'
                  : 'bg-slate-800 text-emerald-300 hover:bg-slate-700'
              }`}
            >
              ✓ Tandai Diperiksa
            </button>
            <button
              type="button"
              onClick={() => onToggleFieldMark(selectedField.key, 'flagged')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                fieldMarks[selectedField.key] === 'flagged'
                  ? 'bg-red-500 text-white'
                  : 'bg-slate-800 text-red-300 hover:bg-slate-700'
              }`}
            >
              ! Tandai Janggal
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
