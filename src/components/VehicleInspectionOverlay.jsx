import { useEffect, useRef, useState } from 'react'
import magnifierSrc from '../assets/kacapembesar.png'

const CALLOUT_MARGIN = 24
const CALLOUT_ESTIMATED_HEIGHT = 460
const HOTSPOT_MIN_GAP = 46
const HOTSPOT_EDGE = 26

function MagnifierIcon({ size = 24 }) {
  return (
    <img
      src={magnifierSrc}
      alt=""
      aria-hidden="true"
      draggable={false}
      style={{
        width: size,
        height: size,
        objectFit: 'cover',
        objectPosition: 'center',
      }}
    />
  )
}

function MagnifierButton({
  label,
  size = 44,
  onClick,
  position,
  selected = false,
  tutorialTarget,
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={selected}
      data-tutorial-target={tutorialTarget}
      title={label}
      className="pointer-events-auto absolute z-40 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-amber-100 bg-amber-400 shadow-[0_3px_14px_rgba(0,0,0,0.55)] transition hover:scale-110 active:scale-95"
      style={{
        left: position.x,
        top: position.y,
        width: size,
        height: size,
      }}
    >
      <MagnifierIcon size={size * 0.68} />
    </button>
  )
}

function getCalloutPosition(point, viewport, width) {
  const placeRight = point.x < viewport.width / 2
  const x = placeRight
    ? viewport.width - width - CALLOUT_MARGIN
    : CALLOUT_MARGIN
  const maxY = Math.max(68, viewport.height - CALLOUT_ESTIMATED_HEIGHT - 64)
  const y = Math.min(maxY, Math.max(68, point.y - CALLOUT_ESTIMATED_HEIGHT / 2))
  return { x, y }
}

function getCalloutPort(rect, viewportWidth) {
  const x = rect.left > viewportWidth / 2 ? rect.left : rect.right
  const y = Math.min(rect.bottom - 24, rect.top + 64)
  return { x, y }
}

function getElbowPath(start, end) {
  const direction = end.x >= start.x ? 1 : -1
  const bendX = end.x - direction * Math.min(34, Math.abs(end.x - start.x) / 3)
  return `M ${start.x} ${start.y} H ${bendX} V ${end.y} H ${end.x}`
}

function getSeparatedHotspotPositions(hotspots, anchors, viewport) {
  const positions = {}
  const placed = []

  hotspots.forEach((hotspot, index) => {
    const anchor = anchors[hotspot.id]
    if (!anchor) return

    const angle = index * 2.399963 + Math.PI / 4
    let position = anchor
    for (let radius = 0; radius <= 96; radius += 24) {
      const candidate = radius === 0
        ? anchor
        : {
            x: anchor.x + Math.cos(angle) * radius,
            y: anchor.y + Math.sin(angle) * radius,
          }
      const inBounds = candidate.x >= HOTSPOT_EDGE &&
        candidate.x <= viewport.width - HOTSPOT_EDGE &&
        candidate.y >= HOTSPOT_EDGE &&
        candidate.y <= viewport.height - HOTSPOT_EDGE
      const separated = placed.every((other) =>
        Math.hypot(candidate.x - other.x, candidate.y - other.y) >= HOTSPOT_MIN_GAP,
      )
      if (inBounds && separated) {
        position = candidate
        break
      }
    }

    const safePosition = {
      x: Math.max(HOTSPOT_EDGE, Math.min(viewport.width - HOTSPOT_EDGE, position.x)),
      y: Math.max(HOTSPOT_EDGE, Math.min(viewport.height - HOTSPOT_EDGE, position.y)),
    }
    positions[hotspot.id] = safePosition
    placed.push(safePosition)
  })

  return positions
}

function ComponentCallout({ hotspot, position, width, calloutRef, onClose }) {
  const images = Array.isArray(hotspot.image)
    ? hotspot.image
    : hotspot.image
      ? [hotspot.image]
      : []
  const imageKey = images.join('|')
  const [imageErrors, setImageErrors] = useState({ key: '', indexes: [] })
  const failedImageIndexes = imageErrors.key === imageKey ? imageErrors.indexes : []
  const hasAvailableImage = images.some((_, index) => !failedImageIndexes.includes(index))

  return (
    <aside
      ref={calloutRef}
      className="pointer-events-auto absolute z-50 overflow-hidden rounded-xl border-2 border-amber-400 bg-slate-950/95 text-white shadow-[0_12px_42px_rgba(0,0,0,0.7)] ring-1 ring-amber-200/30 backdrop-blur-md"
      style={{ left: position.x, top: position.y, width }}
      aria-label={`Callout ${hotspot.label}`}
    >
      <header className="flex items-center gap-2 border-b border-amber-400/50 bg-slate-900 px-3 py-2.5">
        <span className="shrink-0 rounded-full bg-amber-400 p-1.5">
          <MagnifierIcon size={18} />
        </span>
        <h2 className="min-w-0 flex-1 truncate text-base font-extrabold tracking-wide">{hotspot.label}</h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup callout komponen"
          className="rounded px-1.5 text-lg leading-none text-slate-300 hover:bg-white/10 hover:text-white"
        >
          ×
        </button>
      </header>

      <div
        className="relative mx-2 mt-2 flex items-center justify-center overflow-hidden rounded-md border border-amber-100/25 bg-slate-800"
        style={{ height: Math.round((width - 20) * 0.58) }}
      >
        {images.map((image, index) => !failedImageIndexes.includes(index) && (
          <img
            key={image}
            src={image}
            alt={images.length > 1 ? `${hotspot.label} ${index + 1}` : hotspot.label}
            className={`h-full object-contain ${images.length > 1 ? 'min-w-0 flex-1 p-1' : 'absolute inset-0 w-full'}`}
            onError={() => setImageErrors((current) => ({
              key: imageKey,
              indexes: [
                ...(current.key === imageKey ? current.indexes : []),
                index,
              ],
            }))}
          />
        ))}
        {!hasAvailableImage && (
          <div className="flex h-full flex-col items-center justify-center gap-2 px-4 text-center">
            <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-400">
              {hotspot.label}
            </span>
            <span className="text-xs text-slate-500">Aset gambar belum tersedia</span>
          </div>
        )}
      </div>

      <div className="mt-2 border-t border-amber-400/45 px-3 py-2">
        <div className="text-[10px] font-extrabold uppercase tracking-wide text-amber-300">
          Spesifikasi Standar
        </div>
        <div className="mt-0.5 text-xs leading-snug text-slate-200" style={{ display: '-webkit-box', WebkitBoxOrient: 'vertical', WebkitLineClamp: 2, overflow: 'hidden' }}>
          {hotspot.standard}
        </div>
      </div>

      <div className="border-t border-amber-400/45 px-3 py-2">
        <div>
          <div className="text-[10px] font-extrabold uppercase tracking-wide text-amber-300">
            Kondisi Ditemukan
          </div>
          <div className="mt-0.5 text-xs leading-snug text-slate-200" style={{ display: '-webkit-box', WebkitBoxOrient: 'vertical', WebkitLineClamp: 2, overflow: 'hidden' }}>
            {hotspot.condition}
          </div>
        </div>
      </div>

      <div className="border-t border-amber-400/45 px-3 py-2">
        <div className="text-[10px] font-extrabold uppercase tracking-wide text-amber-300">
          Catatan
        </div>
        <div className="mt-0.5 text-xs leading-snug text-slate-200" style={{ display: '-webkit-box', WebkitBoxOrient: 'vertical', WebkitLineClamp: 2, overflow: 'hidden' }}>
          {hotspot.note}
        </div>
      </div>
    </aside>
  )
}

export default function VehicleInspectionOverlay({
  vehicleAtBay,
  inspectionActive,
  inspectionReady,
  isTransitioning,
  hotspots = [],
  projectHotspot,
  vehicleButtonPos,
  inspectionRequested,
  tutorialTarget,
  onEnter,
  onExit,
}) {
  const [viewport, setViewport] = useState({ width: window.innerWidth, height: window.innerHeight })
  const [selectedId, setSelectedId] = useState(null)
  const [guideDismissed, setGuideDismissed] = useState(false)
  const [geometry, setGeometry] = useState({ anchors: {}, calloutPort: null })
  const geometryRef = useRef(geometry)
  const calloutRef = useRef(null)

  useEffect(() => {
    const handleResize = () => {
      setViewport({ width: window.innerWidth, height: window.innerHeight })
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  useEffect(() => {
    if (!inspectionReady || !projectHotspot || hotspots.length === 0) return undefined

    let frameId
    const updateGeometry = () => {
      const anchors = {}
      for (const hotspot of hotspots) {
        const point = projectHotspot(hotspot.anchor)
        if (point) anchors[hotspot.id] = point
      }

      const selectedPoint = selectedId ? anchors[selectedId] : null
      const rect = selectedPoint ? calloutRef.current?.getBoundingClientRect() : null
      const calloutPort = rect ? getCalloutPort(rect, viewport.width) : null
      const previous = geometryRef.current
      const anchorsChanged = hotspots.some((hotspot) => {
        const before = previous.anchors[hotspot.id]
        const after = anchors[hotspot.id]
        return Boolean(before) !== Boolean(after) ||
          (before && after && (Math.abs(before.x - after.x) > 0.75 || Math.abs(before.y - after.y) > 0.75))
      })
      const portChanged = Boolean(previous.calloutPort) !== Boolean(calloutPort) ||
        (previous.calloutPort && calloutPort &&
          (Math.abs(previous.calloutPort.x - calloutPort.x) > 0.75 ||
            Math.abs(previous.calloutPort.y - calloutPort.y) > 0.75))

      if (anchorsChanged || portChanged) {
        const next = { anchors, calloutPort }
        geometryRef.current = next
        setGeometry(next)
      }
      frameId = window.requestAnimationFrame(updateGeometry)
    }

    frameId = window.requestAnimationFrame(updateGeometry)
    return () => window.cancelAnimationFrame(frameId)
  }, [inspectionReady, projectHotspot, hotspots, selectedId, viewport.width, viewport.height])

  const selectedHotspot = hotspots.find((hotspot) => hotspot.id === selectedId) ?? null
  const selectedPoint = selectedHotspot ? geometry.anchors[selectedHotspot.id] : null
  const hotspotPositions = getSeparatedHotspotPositions(hotspots, geometry.anchors, viewport)
  const calloutWidth = Math.min(360, Math.max(160, viewport.width - CALLOUT_MARGIN * 2))
  const calloutPosition = selectedPoint ? getCalloutPosition(selectedPoint, viewport, calloutWidth) : null
  const showEntry = inspectionRequested && vehicleAtBay && !inspectionActive && vehicleButtonPos
  const firstVisibleHotspot = inspectionReady
    ? hotspots.find((hotspot) => hotspotPositions[hotspot.id])
    : null
  const guideHotspot = !selectedId && !guideDismissed && tutorialTarget !== 'sides'
    ? firstVisibleHotspot
    : null
  const guidePoint = guideHotspot ? hotspotPositions[guideHotspot.id] : null
  const guideWidth = Math.min(196, viewport.width - 24)
  const guideAbove = guidePoint ? guidePoint.y > 150 : false
  const guideLeft = guidePoint
    ? Math.max(12, Math.min(viewport.width - guideWidth - 12, guidePoint.x - guideWidth / 2))
    : 0
  const guideTop = guidePoint
    ? guideAbove
      ? Math.max(72, guidePoint.y - 96)
      : Math.min(viewport.height - 60, guidePoint.y + 52)
    : 0
  return (
    <>
      {showEntry && (
        <MagnifierButton
          label="Periksa kendaraan"
          size={54}
          position={vehicleButtonPos}
          onClick={onEnter}
          tutorialTarget={tutorialTarget === 'sides' || tutorialTarget === 'bookEntry' ? tutorialTarget : undefined}
        />
      )}

      {inspectionActive && (
        <>
          <div className="pointer-events-none absolute left-5 top-5 z-[60] flex items-center gap-3 rounded-lg bg-slate-950/85 px-4 py-3 text-white shadow-xl backdrop-blur-sm">
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-amber-400 text-lg font-black text-slate-950">!</span>
            <div>
              <h1 className="text-sm font-extrabold sm:text-base">Periksa Kendaraan</h1>
              <p className="text-[11px] italic text-slate-300 sm:text-xs">Pilih ikon komponen untuk melihat gambarnya.</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onExit}
            disabled={isTransitioning}
            aria-label="Kembali ke pos"
            className="pointer-events-auto absolute right-5 top-5 z-50 flex min-h-14 items-center justify-center rounded-lg border border-white/10 bg-slate-950/85 px-8 py-4 text-lg font-bold text-white shadow-xl backdrop-blur-sm transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span>Kembali</span>
          </button>

          {inspectionReady && (
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-30 h-full w-full overflow-visible"
              viewBox={`0 0 ${viewport.width} ${viewport.height}`}
              preserveAspectRatio="none"
            >
              {hotspots.map((hotspot) => {
                const anchor = geometry.anchors[hotspot.id]
                const position = hotspotPositions[hotspot.id]
                if (!anchor || !position || Math.hypot(anchor.x - position.x, anchor.y - position.y) < 2) {
                  return null
                }
                return (
                  <g key={`leader-${hotspot.id}`}>
                    <path
                      d={getElbowPath(anchor, position)}
                      fill="none"
                      stroke="#f5b82e"
                      strokeWidth="1.5"
                      opacity="0.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <circle cx={anchor.x} cy={anchor.y} r="3" fill="#fff1c1" />
                  </g>
                )
              })}
              {selectedPoint && geometry.calloutPort && (
                <>
                  <path
                    d={getElbowPath(selectedPoint, geometry.calloutPort)}
                    fill="none"
                    stroke="#fff1c1"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle cx={selectedPoint.x} cy={selectedPoint.y} r="8" fill="#fff1c1" stroke="#f5b82e" strokeWidth="3" />
                  <circle cx={geometry.calloutPort.x} cy={geometry.calloutPort.y} r="4" fill="#f5b82e" stroke="#fff1c1" strokeWidth="1.5" />
                </>
              )}
            </svg>
          )}

          {inspectionReady && hotspots.map((hotspot) => {
            const position = hotspotPositions[hotspot.id]
            if (!position) return null
            return (
              <MagnifierButton
                key={hotspot.id}
                label={`Detail ${hotspot.label}`}
                position={position}
                selected={selectedId === hotspot.id}
                tutorialTarget={tutorialTarget === 'sides' && firstVisibleHotspot?.id === hotspot.id ? 'sides' : undefined}
                onClick={() => {
                  setGuideDismissed(true)
                  setSelectedId((current) => current === hotspot.id ? null : hotspot.id)
                }}
              />
            )
          })}

          {guideHotspot && guidePoint && (
            <>
              <div
                aria-hidden="true"
                className="tutorial-target-border-pulse pointer-events-none absolute z-[45] rounded-full border-2 border-amber-300"
                style={{
                  left: guidePoint.x - 32,
                  top: guidePoint.y - 32,
                  width: 64,
                  height: 64,
                  border: '3px solid #ffd000',
                  boxShadow: '0 0 0 1px rgba(255, 208, 0, 0.7), 0 0 16px 4px rgba(255, 180, 0, 0.9)',
                }}
              />
              <div
                className="pointer-events-none absolute z-[45] rounded-lg border border-amber-200/80 bg-slate-950/95 px-3 py-2 text-center text-xs font-extrabold text-amber-100 shadow-xl"
                style={{ left: guideLeft, top: guideTop, width: guideWidth }}
                role="note"
              >
                Klik ikon kaca pembesar
              </div>
            </>
          )}

          {selectedHotspot && selectedPoint && calloutPosition && (
            <ComponentCallout
              key={selectedHotspot.id}
              hotspot={selectedHotspot}
              position={calloutPosition}
              width={calloutWidth}
              calloutRef={calloutRef}
              onClose={() => setSelectedId(null)}
            />
          )}

          {!selectedHotspot && (
            <div className="pointer-events-none absolute bottom-5 left-5 z-30 flex items-center gap-4 rounded-lg bg-slate-950/75 px-4 py-2.5 text-xs text-white/85 shadow-lg backdrop-blur-sm">
              <span className="flex items-center gap-1">
                🖱
                <strong className="text-white">Putar kamera</strong>
              </span>
              <span className="h-4 w-px bg-white/30" />
              <span className="flex items-center gap-1">
                <strong className="text-white">Scroll</strong> untuk zoom
              </span>
            </div>
          )}
        </>
      )}
    </>
  )
}
