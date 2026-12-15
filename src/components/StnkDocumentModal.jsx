import { useCallback, useEffect, useRef, useState } from 'react'
import { STNK_FIELDS } from '../game/stnkData'
import CloseButton from './CloseButton'

const MIN_ZOOM = 0.75
const MAX_ZOOM = 2.25

const clampZoom = (val) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Number(val.toFixed(2))))

export default function StnkDocumentModal({
  vehicle,
  fieldMarks = {},
  onToggleFieldMark,
  onClose,
  getStnkCanvases = null,
  texRevision = 0,
  flipped = false,
  onFlipChange = null,
  todayLabel = null,
}) {
  const [zoom, setZoom] = useState(1)
  const [internalFlipped, setInternalFlipped] = useState(Boolean(flipped))
  const [selectedKey, setSelectedKey] = useState('nomorRegistrasi')
  const [isPanning, setIsPanning] = useState(false)

  const viewportRef = useRef(null)
  const frontCanvasRef = useRef(null)
  const backCanvasRef = useRef(null)
  const panStateRef = useRef({ active: false, startX: 0, startY: 0, scrollLeft: 0, scrollTop: 0 })

  const isControlled = typeof onFlipChange === 'function'
  const isFlipped = isControlled ? Boolean(flipped) : internalFlipped

  const setFlippedSide = useCallback((nextFlipped) => {
    if (isControlled) onFlipChange(nextFlipped)
    else setInternalFlipped(nextFlipped)
  }, [isControlled, onFlipChange])

  const toggleFlip = useCallback(() => {
    setFlippedSide(!isFlipped)
  }, [isFlipped, setFlippedSide])

  useEffect(() => {
    if (!vehicle?.stnk || !getStnkCanvases) return
    const canvases = getStnkCanvases(vehicle.stnk)
    if (!canvases) return

    const drawTo = (target, src) => {
      if (!target || !src) return
      const ctx = target.getContext('2d')
      if (!ctx) return
      ctx.clearRect(0, 0, target.width, target.height)
      ctx.drawImage(src, 0, 0, target.width, target.height)
    }

    drawTo(frontCanvasRef.current, canvases.frontCanvas)
    drawTo(backCanvasRef.current, canvases.backCanvas)
  }, [vehicle, getStnkCanvases, texRevision])

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        onClose()
      } else if (e.key === 'f' || e.key === 'F') {
        toggleFlip()
      } else if (e.key === '+' || e.key === '=') {
        setZoom((z) => clampZoom(z + 0.25))
      } else if (e.key === '-') {
        setZoom((z) => clampZoom(z - 0.25))
      } else if (e.key === '0') {
        setZoom(1)
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [onClose, toggleFlip])

  if (!vehicle?.stnk) return null

  const { stnk, plateOnVehicle, label: vehicleLabel, id: vehicleId } = vehicle
  const data = stnk.data
  const selectedField = STNK_FIELDS.find((f) => f.key === selectedKey) ?? STNK_FIELDS[0]
  const checkedCount = Object.keys(fieldMarks).length
  const selectedMark = fieldMarks[selectedField.key]

  const handleViewportMouseDown = (e) => {
    if (zoom <= 1 || !viewportRef.current) return
    panStateRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      scrollLeft: viewportRef.current.scrollLeft,
      scrollTop: viewportRef.current.scrollTop,
    }
    setIsPanning(true)
  }

  const handleViewportMouseMove = (e) => {
    if (!panStateRef.current.active || !viewportRef.current) return
    const dx = e.clientX - panStateRef.current.startX
    const dy = e.clientY - panStateRef.current.startY
    viewportRef.current.scrollLeft = panStateRef.current.scrollLeft - dx
    viewportRef.current.scrollTop = panStateRef.current.scrollTop - dy
  }

  const stopPanning = () => {
    if (!panStateRef.current.active) return
    panStateRef.current.active = false
    setIsPanning(false)
  }

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#080d14]/85 p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Pemeriksaan Dokumen STNK"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="flex max-h-[94vh] w-[min(74rem,96vw)] flex-col overflow-hidden rounded-sm border border-[#2c3a4f] bg-[#111927] text-[#e2e8f0] shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2c3a4f] bg-[#1b283b] px-4 py-2.5">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="inline-block h-2 w-2 bg-[#4ade80]" />
              <h2 className="text-xs font-bold tracking-wider text-[#e2e8f0] uppercase">
                Pemeriksaan Dokumen STNK
              </h2>
              <span className="border border-[#334155] bg-[#111927] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#94a3b8]">
                {stnk.id.toUpperCase()}
              </span>
            </div>
            <p className="mt-0.5 truncate font-mono text-[11px] text-[#94a3b8]">
              UNIT #{vehicleId} · {vehicleLabel} · PELAT FISIK:{' '}
              <span className="font-bold text-[#e2e8f0]">{plateOnVehicle}</span>
              {todayLabel && (
                <>
                  {' '}· TGL POS: <span className="font-bold text-[#eab308]">{todayLabel}</span>
                </>
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex border border-[#2c3a4f] bg-[#111927]" role="group" aria-label="Pilih Sisi Dokumen">
              <button
                type="button"
                onClick={() => setFlippedSide(false)}
                className={`px-2.5 py-1 text-[11px] font-semibold transition ${
                  !isFlipped
                    ? 'bg-[#25354d] text-[#f8fafc]'
                    : 'text-[#94a3b8] hover:bg-[#162032] hover:text-[#e2e8f0]'
                }`}
              >
                Sisi Depan
              </button>
              <button
                type="button"
                onClick={() => setFlippedSide(true)}
                className={`border-l border-[#2c3a4f] px-2.5 py-1 text-[11px] font-semibold transition ${
                  isFlipped
                    ? 'bg-[#25354d] text-[#f8fafc]'
                    : 'text-[#94a3b8] hover:bg-[#162032] hover:text-[#e2e8f0]'
                }`}
              >
                Sisi Belakang
              </button>
            </div>

            <CloseButton onClick={onClose} title="Tutup Pemeriksaan STNK (Esc)" size="md" className="ml-1" />
          </div>
        </div>

        <div
          ref={viewportRef}
          onWheel={(e) => {
            e.preventDefault()
            setZoom((z) => clampZoom(z - Math.sign(e.deltaY) * 0.15))
          }}
          onMouseDown={handleViewportMouseDown}
          onMouseMove={handleViewportMouseMove}
          onMouseUp={stopPanning}
          onMouseLeave={stopPanning}
          className={`relative flex-1 overflow-auto bg-[#0c131d] p-4 sm:p-6 ${
            zoom > 1 ? (isPanning ? 'cursor-grabbing' : 'cursor-grab') : ''
          }`}
        >
          <div className="mx-auto flex flex-col items-center">
            <div
              className="relative w-full"
              style={{
                width: `${zoom * 100}%`,
                maxWidth: `${Math.round(1020 * zoom)}px`,
                aspectRatio: '1412 / 461',
                perspective: '1600px',
              }}
            >
              <div
                className="relative h-full w-full transition-transform duration-300 ease-out"
                style={{
                  transformStyle: 'preserve-3d',
                  transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
                }}
              >
                <div
                  className="absolute inset-0 overflow-hidden border border-[#334155] bg-[#e7f4ed] shadow-[0_14px_34px_rgba(0,0,0,0.65)]"
                  style={{ backfaceVisibility: 'hidden' }}
                >
                  <canvas
                    ref={frontCanvasRef}
                    width={1412}
                    height={461}
                    className="block h-full w-full select-none"
                  />
                </div>

                <div
                  className="absolute inset-0 overflow-hidden border border-[#334155] bg-[#f8f1dc] shadow-[0_14px_34px_rgba(0,0,0,0.65)]"
                  style={{
                    backfaceVisibility: 'hidden',
                    transform: 'rotateY(180deg)',
                  }}
                >
                  <canvas
                    ref={backCanvasRef}
                    width={1412}
                    height={461}
                    className="block h-full w-full select-none"
                  />
                </div>
              </div>
            </div>

            <div className="mt-3 flex w-full max-w-[1020px] flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[#64748b]">
              <span>
                {isFlipped
                  ? 'SISI BELAKANG · TANDA BUKTI PELUNASAN KEWAJIBAN PEMBAYARAN (PKB / SWDKLLJ)'
                  : 'SISI DEPAN · SURAT TANDA NOMOR KENDARAAN BERMOTOR'}
              </span>
              <span>
                Zoom: {Math.round(zoom * 100)}% · Balik: tombol F · Tutup: Esc
              </span>
            </div>
          </div>
        </div>

        <div className="border-t border-[#2c3a4f] bg-[#162032] px-4 py-3">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2 text-[11px]">
              <span className="font-bold tracking-wider text-[#94a3b8] uppercase">
                Data Kendaraan (Kasus Aktif)
              </span>
              <span className="text-[#475569]">|</span>
              <span className="font-mono text-[#cbd5e1]">{stnk.samsatOffice}</span>
              <span className="font-mono text-[#64748b]">TERDAFTAR {stnk.regDateLabel}</span>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-[11px]">
              <span className="font-mono text-[#94a3b8]">
                Terpilih: <strong className="text-[#e2e8f0]">{selectedField.code}</strong>
              </span>
              {onToggleFieldMark && (
                <>
                  <button
                    type="button"
                    onClick={() => onToggleFieldMark(selectedField.key, 'checked')}
                    className={`border px-2.5 py-1 text-[11px] font-semibold transition ${
                      selectedMark === 'checked'
                        ? 'border-[#22c55e] bg-[#14532d] text-[#dcfce7]'
                        : 'border-[#2c3a4f] bg-[#111927] text-[#86efac] hover:bg-[#1e2c42]'
                    }`}
                  >
                    ✓ Sesuai
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleFieldMark(selectedField.key, 'flagged')}
                    className={`border px-2.5 py-1 text-[11px] font-semibold transition ${
                      selectedMark === 'flagged'
                        ? 'border-[#ef4444] bg-[#7f1d1d] text-[#fee2e2]'
                        : 'border-[#2c3a4f] bg-[#111927] text-[#fca5a5] hover:bg-[#1e2c42]'
                    }`}
                  >
                    ! Tandai Janggal
                  </button>
                </>
              )}
              <span className="border border-[#2c3a4f] bg-[#111927] px-2 py-1 font-mono text-[10px] text-[#94a3b8]">
                {checkedCount}/{STNK_FIELDS.length} ditandai
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-4">
            {STNK_FIELDS.map((field) => {
              const isSelected = field.key === selectedKey
              const mark = fieldMarks[field.key]
              const val = data[field.key] ?? '-'
              const isExpiredWarning =
                (field.key === 'statusPajak' || field.key === 'masaBerlaku') &&
                /MATI|TERLAMBAT/i.test(String(data.statusPajak))

              return (
                <button
                  key={field.key}
                  type="button"
                  onClick={() => setSelectedKey(field.key)}
                  className={`flex flex-col border px-2.5 py-1.5 text-left transition ${
                    isSelected
                      ? 'border-[#eab308] bg-[#1e293b]'
                      : mark === 'flagged'
                        ? 'border-[#7f1d1d] bg-[#1f1419] hover:border-[#ef4444]'
                        : mark === 'checked'
                          ? 'border-[#166534] bg-[#11221b] hover:border-[#22c55e]'
                          : 'border-[#243145] bg-[#111927] hover:border-[#475569]'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-1">
                    <span className="font-mono text-[10px] font-semibold text-[#94a3b8]">
                      {field.code}
                    </span>
                    {mark === 'checked' && (
                      <span className="font-mono text-[9px] font-bold text-[#4ade80]">DICEK</span>
                    )}
                    {mark === 'flagged' && (
                      <span className="font-mono text-[9px] font-bold text-[#f87171]">JANGGAL</span>
                    )}
                  </div>
                  <span
                    className={`mt-0.5 truncate font-mono text-xs font-bold ${
                      isExpiredWarning ? 'text-[#f87171]' : 'text-[#e2e8f0]'
                    }`}
                    title={String(val)}
                  >
                    {val}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
