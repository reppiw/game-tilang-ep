import { useEffect, useRef, useState } from 'react'
import { createInspectionScene } from '../scene/createInspectionScene'
import { INSPECT_SIDES } from '../scene/vehicles/VehicleQueueManager'
import { STNK_FIELDS } from '../game/stnkData'
import StnkDocumentModal from './StnkDocumentModal'

const STATUS_BADGE = {
  approaching: { text: 'approaching', cls: 'bg-sky-500/20 text-sky-300 border-sky-400/40' },
  waiting: { text: 'waiting', cls: 'bg-amber-500/20 text-amber-300 border-amber-400/40' },
  inspecting: { text: 'inspecting', cls: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40' },
  completed: { text: 'completed', cls: 'bg-violet-500/20 text-violet-300 border-violet-400/40' },
}

/**
 * Full-viewport container that mounts the Three.js scene with Seated Officer Booth POV,
 * Stage 3 vehicle arrival/queue/4-side view controls, and Stage 4 interactive STNK viewer.
 */
export default function InspectionEnvironment() {
  const containerRef = useRef(null)
  const sceneApiRef = useRef(null)
  const [stats, setStats] = useState(null)
  const [showStats, setShowStats] = useState(false)
  const [queueState, setQueueState] = useState({
    queueSpacing: 3.2,
    activeVehicle: null,
    vehicles: [],
  })
  const [isFocused, setIsFocused] = useState(false)
  const [isStnkOpen, setIsStnkOpen] = useState(false)
  const [stnkMarksByVehicle, setStnkMarksByVehicle] = useState({})

  useEffect(() => {
    const container = containerRef.current
    if (!container) return undefined

    let api
    try {
      api = createInspectionScene(container, {
        onStatsUpdate: (nextStats) => setStats(nextStats),
        onQueueUpdate: (nextQueue) => setQueueState(nextQueue),
      })
      sceneApiRef.current = api
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal menginisialisasi WebGL scene.'
      const fallback = document.createElement('div')
      fallback.className = 'flex h-full w-full items-center justify-center p-6 text-center text-slate-900'
      const card = document.createElement('div')
      card.className = 'max-w-md rounded-lg bg-white/90 p-5 shadow-lg'
      const title = document.createElement('h2')
      title.className = 'mb-2 text-lg font-bold'
      title.textContent = 'Gagal Merender Scene 3D'
      const detail = document.createElement('p')
      detail.className = 'text-sm text-slate-700'
      detail.textContent = msg
      card.append(title, detail)
      fallback.appendChild(card)
      container.replaceChildren(fallback)
      return () => {
        fallback.remove()
      }
    }

    return () => {
      sceneApiRef.current = null
      api.dispose()
    }
  }, [])

  // Keyboard ArrowLeft / ArrowRight support to rotate inspecting vehicle across 4 sides
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (isStnkOpen) return
      if (e.key === 'ArrowLeft') {
        sceneApiRef.current?.rotateInspectSide(-1)
      } else if (e.key === 'ArrowRight') {
        sceneApiRef.current?.rotateInspectSide(1)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isStnkOpen])

  const active = queueState.activeVehicle
  const showStnkModal = isStnkOpen && Boolean(active)
  const activeMarks = active ? stnkMarksByVehicle[active.id] ?? {} : {}
  const activeMarkedCount = Object.keys(activeMarks).length

  const handleToggleFocus = () => {
    const next = !isFocused
    setIsFocused(next)
    sceneApiRef.current?.setFocusVehicle(next)
  }

  const handleCompleteAndNext = () => {
    setIsStnkOpen(false)
    sceneApiRef.current?.completeAndCallNext()
  }

  const handleResetQueue = () => {
    setIsStnkOpen(false)
    setStnkMarksByVehicle({})
    sceneApiRef.current?.resetQueue()
  }

  const handleToggleFieldMark = (fieldKey, markType) => {
    if (!active) return
    setStnkMarksByVehicle((prev) => {
      const currentMap = prev[active.id] ?? {}
      const nextMap = { ...currentMap }
      if (nextMap[fieldKey] === markType) {
        delete nextMap[fieldKey]
      } else {
        nextMap[fieldKey] = markType
      }
      return { ...prev, [active.id]: nextMap }
    })
  }

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#9ecae8] select-none">
      <div
        ref={containerRef}
        className="h-full w-full cursor-grab active:cursor-grabbing"
        aria-label="Sudut Pandang Petugas Pos Pemeriksaan Motor"
      />

      {/* Top-Left Stage 3 Queue & Arrival Control Panel */}
      <div className="pointer-events-auto absolute top-4 left-4 z-10 flex w-76 flex-col gap-2.5 rounded-xl border border-slate-700/60 bg-slate-900/85 p-3 text-slate-100 shadow-xl backdrop-blur-sm">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold tracking-wider text-amber-400 uppercase">
            Antrean Kedatangan
          </span>
          <span className="rounded bg-slate-800 px-2 py-0.5 text-[11px] text-slate-300">
            {queueState.vehicles.length} unit aktif
          </span>
        </div>

        {/* Vehicle Queue List */}
        <div className="flex max-h-36 flex-col gap-1 overflow-y-auto pr-0.5">
          {queueState.vehicles.length === 0 ? (
            <p className="py-2 text-center text-xs text-slate-400">
              Tidak ada kendaraan di jalur.
            </p>
          ) : (
            queueState.vehicles.map((v) => {
              const badge = STATUS_BADGE[v.status] ?? STATUS_BADGE.waiting
              return (
                <div
                  key={v.id}
                  className="flex items-center justify-between gap-2 rounded-lg bg-slate-800/80 px-2.5 py-1.5 text-xs"
                >
                  <div className="flex min-w-0 flex-col">
                    <span className="truncate font-medium text-slate-100">
                      #{v.id} · {v.label}
                    </span>
                    <span className="font-mono text-[10px] text-slate-400">
                      {v.plateOnVehicle}
                    </span>
                  </div>
                  <span className={`shrink-0 rounded border px-1.5 py-0.5 text-[10px] font-semibold ${badge.cls}`}>
                    {badge.text}
                  </span>
                </div>
              )
            })
          )}
        </div>

        {/* Queue Spacing Slider */}
        <div className="flex flex-col gap-1 border-t border-slate-700/70 pt-2">
          <div className="flex items-center justify-between text-[11px] text-slate-300">
            <span>Jarak Antrean:</span>
            <span className="font-mono text-amber-300">{queueState.queueSpacing.toFixed(1)} m</span>
          </div>
          <input
            type="range"
            min="2.4"
            max="4.6"
            step="0.2"
            value={queueState.queueSpacing}
            onChange={(e) => sceneApiRef.current?.setQueueSpacing(Number(e.target.value))}
            className="h-1.5 w-full cursor-pointer accent-amber-400"
            aria-label="Pengaturan jarak antrean kendaraan"
          />
        </div>

        {/* Queue Actions */}
        <div className="flex flex-col gap-1.5">
          <button
            type="button"
            disabled={!active}
            onClick={handleCompleteAndNext}
            className="w-full rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
          >
            {active ? 'Selesai & Panggil Berikutnya' : 'Menunggu Kendaraan Masuk...'}
          </button>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => sceneApiRef.current?.enqueueVehicle()}
              className="rounded-md bg-slate-800 px-2 py-1 text-[11px] font-medium text-slate-200 hover:bg-slate-700"
            >
              + Tambah Motor
            </button>
            <button
              type="button"
              onClick={handleResetQueue}
              className="rounded-md bg-slate-800 px-2 py-1 text-[11px] font-medium text-amber-300 hover:bg-slate-700"
            >
              Reset Antrean
            </button>
          </div>
        </div>
      </div>

      {/* Top-Center 4-Side Vehicle Observation + Stage 4 STNK Trigger Bar */}
      <div className="pointer-events-auto absolute top-4 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2 rounded-xl border border-slate-700/60 bg-slate-900/85 px-3 py-2 text-slate-100 shadow-xl backdrop-blur-sm">
        <button
          type="button"
          disabled={!active}
          onClick={() => sceneApiRef.current?.rotateInspectSide(-1)}
          className="rounded-lg bg-slate-800 px-2.5 py-1 text-sm font-bold text-amber-300 transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
          title="Lihat Sisi Sebelumnya (Panah Kiri)"
          aria-label="Lihat sisi kiri kendaraan"
        >
          ◀
        </button>

        <div className="flex min-w-44 flex-col items-center text-center">
          <span className="text-[10px] font-semibold tracking-wider text-sky-300 uppercase">
            {active ? `${active.label} (#${active.id} · ${active.plateOnVehicle})` : 'Lihat Kendaraan'}
          </span>
          <span className="text-xs font-medium text-slate-100">
            {active
              ? `Sisi ${active.inspectSide + 1}/${INSPECT_SIDES.length}: ${active.inspectSideLabel}`
              : 'Belum ada motor di titik periksa'}
          </span>
        </div>

        <button
          type="button"
          disabled={!active}
          onClick={() => sceneApiRef.current?.rotateInspectSide(1)}
          className="rounded-lg bg-slate-800 px-2.5 py-1 text-sm font-bold text-amber-300 transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
          title="Lihat Sisi Berikutnya (Panah Kanan)"
          aria-label="Lihat sisi kanan kendaraan"
        >
          ▶
        </button>

        <button
          type="button"
          onClick={handleToggleFocus}
          className={`ml-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
            isFocused
              ? 'bg-sky-400 text-slate-950'
              : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
          }`}
          title="Perbesar / Fokus pada Kendaraan"
        >
          {isFocused ? 'Normal' : 'Lihat Dekat'}
        </button>

        <button
          type="button"
          disabled={!active}
          onClick={() => setIsStnkOpen(true)}
          className="rounded-lg bg-amber-400 px-3 py-1 text-xs font-bold text-slate-950 shadow-sm transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
          title="Buka Dokumen STNK Pengendara"
        >
          Buka STNK ({activeMarkedCount}/{STNK_FIELDS.length})
        </button>
      </div>

      {/* Top-Right Booth POV & Rendering Optimization Overlay */}
      <div className="pointer-events-auto absolute top-4 right-4 z-10 flex flex-col items-end gap-2">
        <div className="flex items-center gap-1.5 rounded-xl border border-slate-700/60 bg-slate-900/85 px-3 py-2 text-slate-100 shadow-lg backdrop-blur-sm">
          <span className="mr-1 text-[11px] font-semibold tracking-wider text-sky-300 uppercase">
            POV Pos
          </span>
          <button
            type="button"
            onClick={() => sceneApiRef.current?.zoomBy(-5)}
            className="rounded bg-slate-800 px-2 py-0.5 text-xs font-semibold hover:bg-slate-700"
            title="Zoom In"
          >
            +
          </button>
          <button
            type="button"
            onClick={() => sceneApiRef.current?.zoomBy(5)}
            className="rounded bg-slate-800 px-2 py-0.5 text-xs font-semibold hover:bg-slate-700"
            title="Zoom Out"
          >
            -
          </button>
          <button
            type="button"
            onClick={() => {
              setIsFocused(false)
              sceneApiRef.current?.resetCamera()
            }}
            className="rounded bg-slate-800 px-2.5 py-0.5 text-xs font-medium hover:bg-slate-700"
          >
            Reset POV
          </button>
          <button
            type="button"
            onClick={() => setShowStats((s) => !s)}
            className="rounded bg-slate-800 px-2.5 py-0.5 text-xs font-medium text-amber-300 hover:bg-slate-700"
          >
            {showStats ? 'Tutup Stats' : 'Stats'}
          </button>
        </div>

        {showStats && stats && (
          <div className="w-64 rounded-xl border border-slate-700/60 bg-slate-900/85 p-3 text-[11px] text-slate-200 shadow-lg backdrop-blur-sm">
            <div className="mb-1.5 flex items-center justify-between font-semibold text-amber-400">
              <span>Optimasi Rendering</span>
              <span className="text-slate-400">FOV {stats.fov}°</span>
            </div>
            <div className="grid grid-cols-2 gap-x-2 gap-y-1">
              <span className="text-slate-400">Draw Calls:</span>
              <span className="text-right font-mono">{stats.drawCalls}</span>
              <span className="text-slate-400">Triangles:</span>
              <span className="text-right font-mono">{stats.triangles.toLocaleString('id-ID')}</span>
              <span className="text-slate-400">Frustum Culled:</span>
              <span className="text-right font-mono text-emerald-400">
                {stats.culledGroups} / {stats.totalGroups} grup
              </span>
              <span className="text-slate-400">LOD (H / M / L):</span>
              <span className="text-right font-mono">
                {stats.lodHigh} / {stats.lodMedium} / {stats.lodLow}
              </span>
              <span className="text-slate-400">Instanced Meshes:</span>
              <span className="text-right font-mono">
                {stats.instancedMeshes} ({stats.totalInstances} obj)
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Stage 4 Visual STNK Document Modal */}
      {showStnkModal && (
        <StnkDocumentModal
          vehicle={active}
          fieldMarks={activeMarks}
          onToggleFieldMark={handleToggleFieldMark}
          onClose={() => setIsStnkOpen(false)}
        />
      )}
    </div>
  )
}
