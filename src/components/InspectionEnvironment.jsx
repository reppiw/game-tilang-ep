import { useCallback, useEffect, useRef, useState } from 'react'
import { createInspectionScene } from '../scene/createInspectionScene'
import { INSPECT_SIDES } from '../scene/vehicles/VehicleQueueManager'
import { ACTIONS, ACTION_ORDER, GAME_TODAY, STNK_FIELDS } from '../game/stnkData'
import { SHIFT_SIZE, judgeDecision, summarizeShiftPerformance } from '../game/scoring'
import { loadProgression, resetProgression, saveShiftProgression } from '../game/progression'
import { buildOpeningDialogue, getReactionLine, getRiderLines } from '../game/riderDialog'
import { audio } from '../audio/audioManager'
import StnkDocumentModal from './StnkDocumentModal'
import FactoryBookModal from './FactoryBookModal'
import DecisionModal from './DecisionModal'
import DialoguePanel from './DialoguePanel'
import CloseButton from './CloseButton'
import {
  FeedbackOverlay,
  HelpModal,
  ResultScreen,
  StartScreen,
} from './GameOverlays'

const STATUS_BADGE = {
  approaching: { text: 'datang', cls: 'bg-sky-500/20 text-sky-300 border-sky-400/40' },
  waiting: { text: 'antre', cls: 'bg-amber-500/20 text-amber-300 border-amber-400/40' },
  inspecting: { text: 'diperiksa', cls: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40' },
  completed: { text: 'selesai', cls: 'bg-violet-500/20 text-violet-300 border-violet-400/40' },
}

const STAMP_STYLE = {
  loloskan: 'border-emerald-400 text-emerald-300 hover:bg-emerald-500/20',
  tilang: 'border-amber-400 text-amber-300 hover:bg-amber-500/20',
  amankan: 'border-rose-400 text-rose-300 hover:bg-rose-500/20',
}

const emptyGame = () => ({
  score: 0,
  correct: 0,
  wrong: 0,
  streak: 0,
  bestStreak: 0,
  decided: 0,
  log: [],
})

/**
 * Full game: 3D checkpoint scene + shift flow (start, inspect, decide, feedback, result),
 * rider dialogue and sound.
 */
export default function InspectionEnvironment() {
  const containerRef = useRef(null)
  const sceneApiRef = useRef(null)
  const bubbleRef = useRef(null)
  const stnkCloseRef = useRef(null)

  const [stats, setStats] = useState(null)
  const [showStats, setShowStats] = useState(false)
  const [queueState, setQueueState] = useState({ queueSpacing: 3.2, activeVehicle: null, vehicles: [] })
  const [isFocused, setIsFocused] = useState(false)
  const [isStnkOpen, setIsStnkOpen] = useState(false)
  const [stnkMarksByVehicle, setStnkMarksByVehicle] = useState({})
  const [findingsByVehicle, setFindingsByVehicle] = useState({})
  const [notesByVehicle, setNotesByVehicle] = useState({})
  const [dbCheckedByVehicle, setDbCheckedByVehicle] = useState({})
  const [stnkOpenedByVehicle, setStnkOpenedByVehicle] = useState({})
  const [sidesVisitedByVehicle, setSidesVisitedByVehicle] = useState({})
  const [decisionModal, setDecisionModal] = useState(null)
  const [progression, setProgression] = useState(loadProgression)

  const [phase, setPhase] = useState('start') // start | playing | result
  const [game, setGame] = useState(emptyGame)
  const [feedback, setFeedback] = useState(null)
  const [helpOpen, setHelpOpen] = useState(false)
  const [muted, setMuted] = useState(false)
  const [bookOpen, setBookOpen] = useState(false)
  const [bookPage, setBookPage] = useState(0)
  const [engineCheckedId, setEngineCheckedId] = useState(null)
  const [bubble, setBubble] = useState(null)
  const [dialogue, setDialogue] = useState(null) // { vehicleId, open, nodeId }
  const [stnkHandoffByVehicle, setStnkHandoffByVehicle] = useState({}) // { [id]: 'none' | 'handing' | 'held' }
  const [stnkInspect3D, setStnkInspect3D] = useState({ flipped: false, zoom: 0 }) // zoom: 0 | 1 | 2

  const phaseRef = useRef('start')
  const spawnedRef = useRef(SHIFT_SIZE)
  const greetedRef = useRef(null)
  const stnkSpokenRef = useRef(null)
  const speechToken = useRef(0)
  const isStnkOpenRef = useRef(false)
  const gameRef = useRef(game)
  const sayRef = useRef(null)

  useEffect(() => {
    phaseRef.current = phase
  }, [phase])
  useEffect(() => {
    isStnkOpenRef.current = isStnkOpen
  }, [isStnkOpen])
  useEffect(() => {
    gameRef.current = game
  }, [game])

  // ---------- scene lifecycle ----------
  useEffect(() => {
    const container = containerRef.current
    if (!container) return undefined

    let api
    try {
      api = createInspectionScene(container, {
        onStatsUpdate: (nextStats) => setStats(nextStats),
        onQueueUpdate: (nextQueue) => setQueueState(nextQueue),
        onEvent: (evt) => {
          if (phaseRef.current !== 'playing') return
          if (evt.type === 'departing') audio.playMotor(evt.vehicleId, evt.cc, { maxSeconds: 5 })
          if (evt.type === 'rider_standing' && greetedRef.current !== evt.vehicleId) {
            greetedRef.current = evt.vehicleId
            const nodes = buildOpeningDialogue(evt.stnk)
            setDialogue({ vehicleId: evt.vehicleId, open: true, nodeId: 'opening' })
            sayRef.current?.(nodes.opening.npcLine, evt.gender)
          }
          if (evt.type === 'stnk_held') {
            setStnkHandoffByVehicle((prev) => ({ ...prev, [evt.vehicleId]: 'held' }))
          }
          if (evt.type === 'stnk_clicked' && evt.vehicleId) {
            setDialogue((prev) => (prev ? { ...prev, open: false } : null))
            setStnkOpenedByVehicle((prev) => ({ ...prev, [evt.vehicleId]: true }))
            setStnkInspect3D((prev) => {
              const nextZoom = prev.zoom === 0 ? 1 : 0
              sceneApiRef.current?.setStnkZoom(nextZoom)
              return { ...prev, zoom: nextZoom }
            })
          }
        },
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
      audio.stopAmbient()
      audio.stopSpeaking()
      api.dispose()
    }
  }, [])

  // ---------- rider speech ----------
  const say = useCallback(async (line, gender) => {
    speechToken.current += 1
    const token = speechToken.current
    setBubble({ id: line.id, text: line.text, shown: 0 })
    sceneApiRef.current?.setRiderSpeaking(true)
    await audio.speak(line, {
      gender,
      onProgress: (shown) => {
        if (token === speechToken.current) setBubble({ id: line.id, text: line.text, shown })
      },
    })
    if (token !== speechToken.current) return
    sceneApiRef.current?.setRiderSpeaking(false)
    window.setTimeout(() => {
      if (token === speechToken.current) setBubble(null)
    }, 1600)
  }, [])

  useEffect(() => {
    sayRef.current = say
  }, [say])

  const stopSay = useCallback(() => {
    speechToken.current += 1
    audio.stopSpeaking()
    sceneApiRef.current?.setRiderSpeaking(false)
    setBubble(null)
  }, [])

  // Speech bubble follows the rider's head on screen
  useEffect(() => {
    let raf = 0
    const tick = () => {
      const el = bubbleRef.current
      if (el) {
        const p = sceneApiRef.current?.projectRiderHead()
        const w = window.innerWidth
        if (p) {
          const x = Math.min(Math.max(p.x, 170), w - 170)
          el.style.left = `${x}px`
          el.style.top = `${Math.max(p.y - 40, 90)}px`
          el.style.bottom = 'auto'
          el.style.transform = 'translate(-50%, -100%)'
        } else {
          el.style.left = '50%'
          el.style.top = 'auto'
          el.style.bottom = '120px'
          el.style.transform = 'translateX(-50%)'
        }
      }
      const closeEl = stnkCloseRef.current
      if (closeEl) {
        const sp = sceneApiRef.current?.projectStnkTopRight()
        if (sp) {
          closeEl.style.left = `${sp.x - 8}px`
          closeEl.style.top = `${sp.y + 8}px`
          closeEl.style.transform = 'translate(-100%, 0)'
          closeEl.style.opacity = '1'
        } else {
          closeEl.style.opacity = '0'
        }
      }
      raf = window.requestAnimationFrame(tick)
    }
    raf = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(raf)
  }, [])

  const active = queueState.activeVehicle
  const activeId = active?.id ?? null
  const activeStanding = active?.riderMode === 'standing'

  const handleRotateSide = useCallback((delta) => {
    sceneApiRef.current?.rotateInspectSide(delta)
    if (!active) return
    const nextSide = (active.inspectSide + delta + INSPECT_SIDES.length) % INSPECT_SIDES.length
    setSidesVisitedByVehicle((prev) => {
      const current = prev[active.id] ?? [0]
      if (current.includes(nextSide)) return prev
      return { ...prev, [active.id]: [...current, nextSide] }
    })
  }, [active])

  const handleSetStnkZoom = useCallback((nextZoom) => {
    if (!active) return
    const clamped = Math.max(0, Math.min(2, nextZoom))
    if (clamped > 0) {
      setStnkOpenedByVehicle((prev) => ({ ...prev, [active.id]: true }))
    }
    sceneApiRef.current?.setStnkZoom(clamped)
    setStnkInspect3D((prev) => ({ ...prev, zoom: clamped }))
  }, [active])

  const handleToggleStnkFlip = useCallback(() => {
    setStnkInspect3D((prev) => {
      const nextFlipped = !prev.flipped
      sceneApiRef.current?.setStnkFlipped(nextFlipped)
      return { ...prev, flipped: nextFlipped }
    })
  }, [])

  const handleResetStnk3DView = useCallback(() => {
    sceneApiRef.current?.setStnkFlipped(false)
    sceneApiRef.current?.setStnkZoom(0)
    setStnkInspect3D({ flipped: false, zoom: 0 })
  }, [])

  // Keyboard ArrowLeft / ArrowRight rotate motor, F flips held 3D STNK, Escape lowers zoom
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (isStnkOpen || decisionModal || phase !== 'playing') return
      if (e.key === 'ArrowLeft') handleRotateSide(-1)
      else if (e.key === 'ArrowRight') handleRotateSide(1)
      else if ((e.key === 'f' || e.key === 'F') && active && stnkHandoffByVehicle[active.id] === 'held') {
        handleToggleStnkFlip()
      } else if (e.key === 'Escape' && stnkInspect3D.zoom > 0) {
        handleResetStnk3DView()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [
    isStnkOpen,
    decisionModal,
    phase,
    handleRotateSide,
    active,
    stnkHandoffByVehicle,
    stnkInspect3D.zoom,
    handleToggleStnkFlip,
    handleResetStnk3DView,
  ])

  const showStnkModal = isStnkOpen && Boolean(active) && !feedback
  const activeMarks = active ? stnkMarksByVehicle[active.id] ?? {} : {}
  const activeMarkedCount = Object.keys(activeMarks).length
  const activeFindings = active ? findingsByVehicle[active.id] ?? [] : []
  const activeNote = active ? notesByVehicle[active.id] ?? '' : ''
  const activeDbChecked = active ? Boolean(dbCheckedByVehicle[active.id]) : false
  const activeSidesVisitedCount = active ? (sidesVisitedByVehicle[active.id]?.length ?? 1) : 1
  const activeStnkStatus = active ? (stnkHandoffByVehicle[active.id] ?? 'none') : 'none'
  const dialogueNodes = active?.stnk ? buildOpeningDialogue(active.stnk) : null
  const activeDialogueOpen = Boolean(
    dialogue && active && dialogue.vehicleId === active.id && dialogue.open && !feedback && !showStnkModal && !decisionModal,
  )
  const currentDialogueNode =
    dialogueNodes && dialogue ? (dialogueNodes[dialogue.nodeId] ?? dialogueNodes.opening) : null

  // ---------- game flow ----------
  const startShift = () => {
    audio.unlock()
    stopSay()
    setIsStnkOpen(false)
    setBookOpen(false)
    setEngineCheckedId(null)
    setFeedback(null)
    setDecisionModal(null)
    setDialogue(null)
    setStnkMarksByVehicle({})
    setFindingsByVehicle({})
    setNotesByVehicle({})
    setDbCheckedByVehicle({})
    setStnkOpenedByVehicle({})
    setStnkHandoffByVehicle({})
    setStnkInspect3D({ flipped: false, zoom: 0 })
    sceneApiRef.current?.setStnkFlipped(false)
    sceneApiRef.current?.setStnkZoom(0)
    setSidesVisitedByVehicle({})
    setIsFocused(false)
    sceneApiRef.current?.setFocusVehicle(false)
    greetedRef.current = null
    stnkSpokenRef.current = null
    spawnedRef.current = 4 // resetQueue spawns 4 motorcycles
    setGame(emptyGame())
    audio.stopAmbient()
    phaseRef.current = 'playing' // sebelum resetQueue agar motor pertama ikut bersuara
    sceneApiRef.current?.resetQueue()
    setPhase('playing')
    audio.startAmbient()
  }

  const toggleMute = () => {
    const next = !muted
    setMuted(next)
    audio.setMuted(next)
    if (next) stopSay()
  }

  const handleOpenStnk = () => {
    if (!active) return
    setStnkOpenedByVehicle((prev) => ({ ...prev, [active.id]: true }))
    if ((stnkHandoffByVehicle[active.id] ?? 'none') === 'none') {
      setStnkHandoffByVehicle((prev) => ({ ...prev, [active.id]: 'handing' }))
      sceneApiRef.current?.startStnkHandoff()
    }
    setIsStnkOpen(true)
    audio.play('stnk')
    if (stnkSpokenRef.current !== active.id) {
      stnkSpokenRef.current = active.id
      window.setTimeout(() => say(getRiderLines(active.stnk).stnk, active.riderGender), 500)
    }
  }

  const handleCloseStnk = () => {
    audio.play('stnk')
    setIsStnkOpen(false)
  }

  const toggleBook = () => {
    audio.play('buku')
    setBookOpen((open) => !open)
  }

  const handleAskRider = () => {
    if (!active || feedback) return
    if (isStnkOpen) {
      say(getRiderLines(active.stnk).alasan, active.riderGender)
      return
    }
    if (!dialogueNodes) return
    const nextNodeId = dialogue?.vehicleId === active.id ? dialogue.nodeId : 'opening'
    const node = dialogueNodes[nextNodeId] ?? dialogueNodes.opening
    setDialogue({ vehicleId: active.id, open: true, nodeId: node.id })
    say(node.npcLine, active.riderGender)
  }

  const handleSelectDialogueChoice = (choice) => {
    if (!active || !dialogueNodes) return
    const next = dialogueNodes[choice.nextNode]
    if (!next) return
    setDialogue({ vehicleId: active.id, open: true, nodeId: next.id })
    say(next.npcLine, active.riderGender)
    if (choice.id === 'ask_stnk') {
      stnkSpokenRef.current = active.id
      if ((stnkHandoffByVehicle[active.id] ?? 'none') === 'none') {
        setStnkHandoffByVehicle((prev) => ({ ...prev, [active.id]: 'handing' }))
        sceneApiRef.current?.startStnkHandoff()
      }
    }
  }

  const handleBackToOpeningDialogue = () => {
    if (!active || !dialogueNodes) return
    setDialogue({ vehicleId: active.id, open: true, nodeId: 'opening' })
    say(dialogueNodes.opening.npcLine, active.riderGender)
  }

  const handleCloseDialogue = () => {
    setDialogue((prev) => (prev ? { ...prev, open: false } : null))
  }

  const handleDecide = (action) => {
    if (!active || feedback) return
    const g = gameRef.current
    const result = judgeDecision({
      action,
      stnk: active.stnk,
      marks: activeMarks,
      findings: activeFindings,
      note: activeNote,
      streak: g.streak,
      inspection: {
        stnkOpened: Boolean(stnkOpenedByVehicle[active.id]),
        dbChecked: activeDbChecked,
        engineChecked: engineCheckedId === active.id,
        sidesVisitedCount: activeSidesVisitedCount,
      },
    })
    const n = g.decided + 1

    stopSay()
    if (isStnkOpen) audio.play('stnk')
    audio.play('stempel')
    window.setTimeout(() => audio.play(result.correct ? 'benar' : 'salah'), 450)
    window.setTimeout(() => say(getReactionLine(action), active.riderGender), 900)

    setDecisionModal(null)
    setDialogue(null)
    setStnkInspect3D({ flipped: false, zoom: 0 })
    sceneApiRef.current?.setStnkFlipped(false)
    sceneApiRef.current?.setStnkZoom(0)
    setIsStnkOpen(false)
    setBookOpen(false)
    setGame((prev) => {
      const streak = result.correct ? prev.streak + 1 : 0
      return {
        score: prev.score + result.points,
        correct: prev.correct + (result.correct ? 1 : 0),
        wrong: prev.wrong + (result.correct ? 0 : 1),
        streak,
        bestStreak: Math.max(prev.bestStreak, streak),
        decided: n,
        log: [
          ...prev.log,
          {
            n,
            label: `${active.label} ${active.plateOnVehicle}`,
            correct: result.correct,
            chosen: action,
            expected: result.expected,
            hitsCount: result.hitsCount,
            missedCount: result.missedCount,
            falseFlagsCount: result.falseFlagsCount,
            completenessPct: result.completenessPct,
            dbChecked: result.dbChecked,
            thorough: result.thorough,
            caseId: result.caseId,
            education: result.education,
            reason: result.reason,
          },
        ],
      }
    })
    setFeedback({
      result,
      vehicleLabel: `#${active.id} · ${active.label}`,
      plate: active.plateOnVehicle,
      isLast: n >= SHIFT_SIZE,
    })
  }

  const handleNext = () => {
    if (!feedback) return
    const last = feedback.isLast
    setFeedback(null)
    stopSay()
    sceneApiRef.current?.completeAndCallNext()
    if (!last && spawnedRef.current < SHIFT_SIZE) {
      spawnedRef.current += 1
      sceneApiRef.current?.enqueueVehicle()
    }
    if (last) {
      const summary = summarizeShiftPerformance(gameRef.current)
      setProgression((prev) => saveShiftProgression(prev, summary))
      window.setTimeout(() => {
        audio.stopAmbient()
        phaseRef.current = 'result'
        setPhase('result')
      }, 2200)
    }
  }

  const handleToggleFocus = () => {
    const next = !isFocused
    setIsFocused(next)
    sceneApiRef.current?.setFocusVehicle(next)
  }

  const handleToggleFieldMark = (fieldKey, markType) => {
    if (!active) return
    setStnkMarksByVehicle((prev) => {
      const currentMap = prev[active.id] ?? {}
      const nextMap = { ...currentMap }
      if (nextMap[fieldKey] === markType) delete nextMap[fieldKey]
      else nextMap[fieldKey] = markType
      return { ...prev, [active.id]: nextMap }
    })
  }

  const handleToggleFinding = (findingKey) => {
    if (!active) return
    setFindingsByVehicle((prev) => {
      const current = prev[active.id] ?? []
      const next = current.includes(findingKey)
        ? current.filter((k) => k !== findingKey)
        : [...current, findingKey]
      return { ...prev, [active.id]: next }
    })
  }

  const handleNoteChange = (text) => {
    if (!active) return
    setNotesByVehicle((prev) => ({ ...prev, [active.id]: text }))
  }

  const handleOpenDatabase = () => {
    if (!active || feedback) return
    setDbCheckedByVehicle((prev) => ({ ...prev, [active.id]: true }))
    setDecisionModal({ initialAction: null, initialTab: 'database' })
  }

  const handleOpenDecisionModal = (initialAction = null, initialTab = 'temuan') => {
    if (!active || feedback) return
    setDecisionModal({ initialAction, initialTab })
  }

  const playing = phase === 'playing'
  const canAct = playing && Boolean(active) && !feedback
  const motorNumber = Math.min(game.decided + (feedback ? 0 : 1), SHIFT_SIZE)

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#9ecae8] select-none">
      <div
        ref={containerRef}
        className="h-full w-full cursor-grab active:cursor-grabbing"
        aria-label="Sudut Pandang Petugas Pos Pemeriksaan Motor"
      />

      {/* Top-left: shift status + queue */}
      <div className="pointer-events-auto absolute top-4 left-4 z-10 flex w-72 flex-col gap-2.5 rounded-xl border border-slate-700/60 bg-slate-900/85 p-3 text-slate-100 shadow-xl backdrop-blur-sm">
        <div className="grid grid-cols-3 gap-1.5 text-center">
          <div className="rounded-lg bg-slate-800/80 px-1 py-1.5">
            <div className="text-[9px] tracking-wider text-slate-400 uppercase">Motor</div>
            <div className="font-mono text-sm font-bold text-white">{playing ? motorNumber : 0}/{SHIFT_SIZE}</div>
          </div>
          <div className="rounded-lg bg-slate-800/80 px-1 py-1.5">
            <div className="text-[9px] tracking-wider text-slate-400 uppercase">Skor</div>
            <div className="font-mono text-sm font-bold text-amber-300">{game.score}</div>
          </div>
          <div className="rounded-lg bg-slate-800/80 px-1 py-1.5">
            <div className="text-[9px] tracking-wider text-slate-400 uppercase">Beruntun</div>
            <div className="font-mono text-sm font-bold text-emerald-300">{game.streak}x</div>
          </div>
        </div>
        <div className="flex items-center justify-between text-[11px] text-slate-300">
          <span>Hari ini: <b className="font-mono text-white">{GAME_TODAY}</b></span>
          <span className="text-emerald-300">✓ {game.correct}</span>
          <span className="text-rose-300">✗ {game.wrong}</span>
        </div>

        <div className="flex items-center justify-between border-t border-slate-700/70 pt-2">
          <span className="text-xs font-semibold tracking-wider text-amber-400 uppercase">Antrean</span>
          <span className="rounded bg-slate-800 px-2 py-0.5 text-[11px] text-slate-300">
            {queueState.vehicles.length} unit
          </span>
        </div>
        <div className="flex max-h-32 flex-col gap-1 overflow-y-auto pr-0.5">
          {queueState.vehicles.length === 0 ? (
            <p className="py-1.5 text-center text-xs text-slate-400">Tidak ada kendaraan di jalur.</p>
          ) : (
            queueState.vehicles.map((v) => {
              const badge = STATUS_BADGE[v.status] ?? STATUS_BADGE.waiting
              return (
                <div key={v.id} className="flex items-center justify-between gap-2 rounded-lg bg-slate-800/80 px-2.5 py-1.5 text-xs">
                  <div className="flex min-w-0 flex-col">
                    <span className="truncate font-medium text-slate-100">#{v.id} · {v.label}</span>
                    <span className="font-mono text-[10px] text-slate-400">{v.plateOnVehicle}</span>
                  </div>
                  <span className={`shrink-0 rounded border px-1.5 py-0.5 text-[10px] font-semibold ${badge.cls}`}>
                    {badge.text}
                  </span>
                </div>
              )
            })
          )}
        </div>
      </div>

      {/* Top-center: vehicle observation + STNK + ask rider */}
      <div className="pointer-events-auto absolute top-4 left-1/2 z-10 flex w-max max-w-[max(24rem,calc(100vw-44rem))] -translate-x-1/2 flex-wrap items-center justify-center gap-2 rounded-xl border border-slate-700/60 bg-slate-900/85 px-3 py-2 text-slate-100 shadow-xl backdrop-blur-sm">
        <button
          type="button"
          disabled={!canAct}
          onClick={() => handleRotateSide(-1)}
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
          disabled={!canAct}
          onClick={() => handleRotateSide(1)}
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
            isFocused ? 'bg-sky-400 text-slate-950' : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
          }`}
          title="Perbesar / Fokus pada Kendaraan"
        >
          {isFocused ? 'Normal' : 'Lihat Dekat'}
        </button>

        <button
          type="button"
          disabled={!canAct}
          onClick={handleOpenStnk}
          className="rounded-lg bg-amber-400 px-3 py-1 text-xs font-bold text-slate-950 shadow-sm transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
          title="Buka Dokumen STNK Pengendara"
        >
          Buka STNK ({activeMarkedCount}/{STNK_FIELDS.length})
        </button>

        <button
          type="button"
          disabled={!canAct || !activeStanding}
          onClick={handleAskRider}
          className="rounded-lg bg-sky-500 px-3 py-1 text-xs font-bold text-slate-950 shadow-sm transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
          title="Tanya pengendara tentang kendaraannya"
        >
          Tanya Pengendara
        </button>

        <button
          type="button"
          disabled={!canAct}
          onClick={() => setEngineCheckedId(activeId)}
          className="rounded-lg bg-emerald-500 px-3 py-1 text-xs font-bold text-slate-950 shadow-sm transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
          title="Ukur kapasitas mesin yang terpasang"
        >
          {canAct && engineCheckedId === activeId ? `Mesin: ${active.stnk.engineCc} CC` : 'Cek Mesin'}
        </button>

        <button
          type="button"
          disabled={!playing}
          onClick={toggleBook}
          className="rounded-lg bg-amber-800 px-3 py-1 text-xs font-bold text-amber-50 shadow-sm transition hover:bg-amber-700 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
          title="Buka buku data pabrik"
        >
          Buku Pabrik
        </button>

        <button
          type="button"
          disabled={!canAct}
          onClick={handleOpenDatabase}
          className="rounded-lg bg-indigo-500 px-3 py-1 text-xs font-bold text-white shadow-sm transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
          title="Cari kecocokan data STNK di database Samsat & pabrik"
        >
          {activeDbChecked ? 'Database ✓' : 'Cek Database'}
        </button>
      </div>

      {/* Top-right: POV, sound, help, stats */}
      <div className="pointer-events-auto absolute top-4 right-4 z-10 flex flex-col items-end gap-2">
        <div className="flex items-center gap-1.5 rounded-xl border border-slate-700/60 bg-slate-900/85 px-3 py-2 text-slate-100 shadow-lg backdrop-blur-sm">
          <span className="mr-1 text-[11px] font-semibold tracking-wider text-sky-300 uppercase">POV Pos</span>
          <button type="button" onClick={() => sceneApiRef.current?.zoomBy(-5)} className="rounded bg-slate-800 px-2 py-0.5 text-xs font-semibold hover:bg-slate-700" title="Zoom In">+</button>
          <button type="button" onClick={() => sceneApiRef.current?.zoomBy(5)} className="rounded bg-slate-800 px-2 py-0.5 text-xs font-semibold hover:bg-slate-700" title="Zoom Out">-</button>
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
            onClick={toggleMute}
            className="rounded bg-slate-800 px-2 py-0.5 text-xs font-medium hover:bg-slate-700"
            title={muted ? 'Nyalakan suara' : 'Matikan suara'}
            aria-label={muted ? 'Nyalakan suara' : 'Matikan suara'}
          >
            {muted ? '🔇' : '🔊'}
          </button>
          <button
            type="button"
            onClick={() => setHelpOpen(true)}
            className="rounded bg-slate-800 px-2 py-0.5 text-xs font-bold text-amber-300 hover:bg-slate-700"
            title="Panduan"
          >
            ?
          </button>
          <button
            type="button"
            onClick={() => setShowStats((s) => !s)}
            className="rounded bg-slate-800 px-2.5 py-0.5 text-xs font-medium text-amber-300 hover:bg-slate-700"
          >
            Stats
          </button>
        </div>

        {showStats && stats && (
          <div className="w-64 rounded-xl border border-slate-700/60 bg-slate-900/85 p-3 text-[11px] text-slate-200 shadow-lg backdrop-blur-sm">
            <div className="mb-1.5 flex items-center justify-between gap-2 font-semibold text-amber-400">
              <span>Optimasi Rendering</span>
              <div className="flex items-center gap-1.5">
                <span className="text-slate-400">FOV {stats.fov}°</span>
                <CloseButton onClick={() => setShowStats(false)} title="Tutup Stats" size="sm" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-x-2 gap-y-1">
              <span className="text-slate-400">Draw Calls:</span>
              <span className="text-right font-mono">{stats.drawCalls}</span>
              <span className="text-slate-400">Triangles:</span>
              <span className="text-right font-mono">{stats.triangles.toLocaleString('id-ID')}</span>
              <span className="text-slate-400">Frustum Culled:</span>
              <span className="text-right font-mono text-emerald-400">{stats.culledGroups} / {stats.totalGroups} grup</span>
              <span className="text-slate-400">LOD (H / M / L):</span>
              <span className="text-right font-mono">{stats.lodHigh} / {stats.lodMedium} / {stats.lodLow}</span>
              <span className="text-slate-400">Instanced Meshes:</span>
              <span className="text-right font-mono">{stats.instancedMeshes} ({stats.totalInstances} obj)</span>
            </div>
          </div>
        )}
      </div>

      {/* Bottom: officer decision panel triggers */}
      {playing && (
        <div className="pointer-events-auto absolute bottom-4 left-1/2 z-10 flex w-max max-w-[96vw] -translate-x-1/2 flex-wrap items-stretch justify-center gap-2.5 rounded-2xl border border-slate-700/60 bg-slate-900/85 p-2.5 shadow-xl backdrop-blur-sm">
          <button
            type="button"
            disabled={!canAct}
            onClick={() => handleOpenDecisionModal(null, 'temuan')}
            className="rounded-xl border-2 border-sky-400/70 bg-sky-500/15 px-4 py-2 text-left text-sky-200 transition hover:bg-sky-500/25 disabled:cursor-not-allowed disabled:opacity-35"
            title="Tinjau STNK, database, inspeksi fisik, dan catatan temuan"
          >
            <span className="block text-xs font-extrabold tracking-wider uppercase">Tinjau &amp; Catat Temuan</span>
            <span className="block text-[10px] text-sky-300/80">
              {activeMarkedCount} STNK · {activeFindings.length} temuan
            </span>
          </button>
          {ACTION_ORDER.map((k) => (
            <button
              key={k}
              type="button"
              disabled={!canAct}
              onClick={() => handleOpenDecisionModal(k, 'temuan')}
              className={`min-w-44 max-w-56 rounded-xl border-2 px-3.5 py-2 text-left transition active:translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-35 ${STAMP_STYLE[k]}`}
              title={ACTIONS[k].fullLabel}
            >
              <span className="block text-xs leading-tight font-extrabold tracking-wide uppercase">{ACTIONS[k].label}</span>
              <span className="mt-0.5 block text-[10px] leading-tight font-medium text-slate-300">{ACTIONS[k].fullLabel}</span>
            </button>
          ))}
        </div>
      )}

      {/* Pilihan respons petugas (besar & di tengah) */}
      {activeDialogueOpen && currentDialogueNode && (
        <DialoguePanel
          riderName={active.riderName}
          vehicleId={active.id}
          node={currentDialogueNode}
          stnkStatus={activeStnkStatus}
          onSelectChoice={handleSelectDialogueChoice}
          onBackToOpening={handleBackToOpeningDialogue}
          onOpenStnk={() => {
            handleCloseDialogue()
            handleSetStnkZoom(1)
          }}
          onClose={handleCloseDialogue}
        />
      )}

      {/* Kontrol interaksi STNK 3D di tangan kiri (Tahap 4: balik, lihat dekat, perbesar) */}
      {playing && active && !feedback && !showStnkModal && !decisionModal && !activeDialogueOpen && activeStnkStatus === 'held' && (
        stnkInspect3D.zoom === 0 ? (
          <div className="pointer-events-auto absolute bottom-28 left-4 z-20 flex items-center gap-2 rounded-xl border border-amber-400/50 bg-slate-900/90 px-3 py-2 text-xs text-slate-100 shadow-xl backdrop-blur-sm">
            <span className="font-bold text-amber-300">STNK di Tangan Kiri</span>
            <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300">
              {stnkInspect3D.flipped ? 'Belakang' : 'Depan'}
            </span>
            <button
              type="button"
              onClick={() => handleSetStnkZoom(1)}
              className="rounded-lg bg-amber-400 px-2.5 py-1 text-[11px] font-extrabold text-slate-950 transition hover:bg-amber-300"
            >
              Lihat Dekat
            </button>
            <button
              type="button"
              onClick={handleToggleStnkFlip}
              className="rounded-lg border border-sky-400/50 bg-sky-500/15 px-2.5 py-1 text-[11px] font-bold text-sky-200 transition hover:bg-sky-500/25"
              title="Balik STNK (tombol F)"
            >
              Balik
            </button>
          </div>
        ) : (
          <>
            <div ref={stnkCloseRef} className="pointer-events-auto absolute z-30" style={{ opacity: 0 }}>
              <CloseButton onClick={handleResetStnk3DView} title="Tutup tampilan zoom STNK (Esc)" size="lg" />
            </div>
            <div className="pointer-events-auto absolute bottom-28 left-1/2 z-20 flex w-max max-w-[94vw] -translate-x-1/2 flex-wrap items-center justify-center gap-2 rounded-2xl border-2 border-amber-400/60 bg-slate-900/95 px-4 py-2.5 text-xs text-slate-100 shadow-2xl backdrop-blur-sm">
              <span className="rounded-md bg-amber-500/20 px-2 py-1 font-bold text-amber-300 uppercase">
                {stnkInspect3D.flipped ? 'Sisi Belakang' : 'Sisi Depan'}
              </span>
              <button
                type="button"
                onClick={handleToggleStnkFlip}
                className="rounded-lg border border-sky-400/60 bg-sky-500/20 px-3 py-1.5 font-bold text-sky-200 transition hover:bg-sky-500/30"
                title="Putar & balik sisi depan/belakang STNK (tombol F)"
              >
                ↻ Balik STNK (F)
              </button>
              <div className="flex items-center gap-1 rounded-lg bg-slate-800/90 p-1">
                {[
                  [1, 'Dekat'],
                  [2, 'Perbesar'],
                ].map(([lvl, label]) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => handleSetStnkZoom(lvl)}
                    className={`rounded px-2.5 py-1 text-[11px] font-bold transition ${
                      stnkInspect3D.zoom === lvl
                        ? 'bg-amber-400 text-slate-950'
                        : 'text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={handleOpenStnk}
                className="rounded-lg bg-emerald-500 px-3 py-1.5 font-extrabold text-slate-950 transition hover:bg-emerald-400"
                title="Buka panel STNK 2D untuk menandai baris yang janggal"
              >
                Tandai Baris ({activeMarkedCount}/{STNK_FIELDS.length})
              </button>
            </div>
          </>
        )
      )}

      {/* Rider speech bubble (tetap di dekat kepala pengendara) */}
      {!showStnkModal && (bubble || (activeDialogueOpen && currentDialogueNode)) && (() => {
        const text = bubble ? bubble.text : currentDialogueNode.npcLine.text
        const shown = bubble ? bubble.shown : text.length
        return (
          <div
            ref={bubbleRef}
            className="pointer-events-none absolute z-30 w-80 max-w-[90vw] rounded-2xl rounded-bl-sm border-2 border-slate-800 bg-white px-3.5 py-2 text-sm leading-snug font-medium text-slate-900 shadow-xl"
          >
            <span className="mb-0.5 block text-[10px] font-bold tracking-wider text-sky-700 uppercase">
              {active?.riderName ?? 'Pengendara'}
            </span>
            {text.slice(0, shown)}
            <span className="invisible">{text.slice(shown)}</span>
          </div>
        )
      })()}

      {/* STNK viewer */}
      {showStnkModal && (
        <StnkDocumentModal
          vehicle={active}
          fieldMarks={activeMarks}
          onToggleFieldMark={handleToggleFieldMark}
          onClose={handleCloseStnk}
          riderSpeech={bubble ? { name: active.riderName, text: bubble.text.slice(0, bubble.shown) } : null}
          onAskRider={handleAskRider}
          todayLabel={GAME_TODAY}
        />
      )}

      {bookOpen && playing && !feedback && (
        <FactoryBookModal page={bookPage} onPageChange={setBookPage} onClose={toggleBook} />
      )}

      {decisionModal && playing && active && !feedback && (
        <DecisionModal
          vehicle={active}
          initialAction={decisionModal.initialAction}
          initialTab={decisionModal.initialTab}
          fieldMarks={activeMarks}
          findings={activeFindings}
          note={activeNote}
          engineChecked={engineCheckedId === activeId}
          dbChecked={activeDbChecked}
          sidesVisitedCount={activeSidesVisitedCount}
          onToggleFinding={handleToggleFinding}
          onNoteChange={handleNoteChange}
          onOpenStnk={() => {
            setDecisionModal(null)
            handleOpenStnk()
          }}
          onClose={() => setDecisionModal(null)}
          onConfirm={handleDecide}
        />
      )}

      {feedback && (
        <FeedbackOverlay
          result={feedback.result}
          vehicleLabel={feedback.vehicleLabel}
          plate={feedback.plate}
          isLast={feedback.isLast}
          onNext={handleNext}
        />
      )}
      {helpOpen && <HelpModal onClose={() => setHelpOpen(false)} />}
      {phase === 'start' && (
        <StartScreen
          progression={progression}
          onStart={startShift}
          onResetProgression={() => setProgression(resetProgression())}
        />
      )}
      {phase === 'result' && (
        <ResultScreen game={game} progression={progression} onRestart={startShift} />
      )}
    </div>
  )
}
