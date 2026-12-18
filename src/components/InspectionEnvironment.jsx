import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createInspectionScene } from '../scene/createInspectionScene'
import { INSPECT_SIDES } from '../scene/vehicles/VehicleQueueManager'
import { SHIFT_SIZE, judgeDecision, summarizeShiftPerformance } from '../game/scoring'
import { loadProgression, resetProgression, saveShiftProgression } from '../game/progression'
import { buildOpeningDialogue, getReactionLine } from '../game/riderDialog'
import { FACTORY_BOOK } from '../game/factoryBook'
import { audio } from '../audio/audioManager'
import topHudImage from '../assets/atas.png'
import FactoryBookModal from './FactoryBookModal'
import DecisionModal from './DecisionModal'
import DialoguePanel, { DialogueCard } from './DialoguePanel'
import CloseButton from './CloseButton'
import TutorialCoach from './TutorialCoach'
import { TUTORIAL_STEPS, hasSeenTutorial, markTutorialSeen } from '../game/tutorial'
import {
  FeedbackOverlay,
  ResultScreen,
  StartScreen,
} from './GameOverlays'
import VehicleInspectionOverlay from './VehicleInspectionOverlay'
import { getHotspotsWithCondition } from '../game/vehicleInspectionData'

const emptyGame = () => ({
  score: 0,
  correct: 0,
  wrong: 0,
  streak: 0,
  bestStreak: 0,
  decided: 0,
  log: [],
})

const VEHICLE_BUTTON_ANCHOR = { x: 0.1, y: 1.6, z: 0 }
const TUTORIAL_VEHICLE_ANCHOR = { x: 0.1, y: 0.65, z: 0 }
const EMPTY_MARKS = Object.freeze({})

export default function InspectionEnvironment() {
  const containerRef = useRef(null)
  const sceneApiRef = useRef(null)
  const bubbleRef = useRef(null)
  const clipboardCloseRef = useRef(null)
  const vehicleInspectRef = useRef(false)

  const [queueState, setQueueState] = useState({ queueSpacing: 3.2, activeVehicle: null, vehicles: [] })
  const [vehicleInspect, setVehicleInspect] = useState(false)
  const [clipboardOpen, setClipboardOpen] = useState(false)
  const [stnkMarksByVehicle, setStnkMarksByVehicle] = useState({})
  const [stnkOpenedByVehicle, setStnkOpenedByVehicle] = useState({})
  const [sidesVisitedByVehicle, setSidesVisitedByVehicle] = useState({})
  const [decisionModal, setDecisionModal] = useState(null)
  const [progression, setProgression] = useState(loadProgression)

  const [phase, setPhase] = useState('start')
  const [tutorialEnabled, setTutorialEnabled] = useState(() => !hasSeenTutorial())
  const [tutorialStep, setTutorialStep] = useState(null)
  const [game, setGame] = useState(emptyGame)
  const [feedback, setFeedback] = useState(null)
  const [bookOpen, setBookOpen] = useState(false)
  const [bookPage, setBookPage] = useState(0)
  const [engineCheckedId, setEngineCheckedId] = useState(null)
  const [bubble, setBubble] = useState(null)
  const [dialogue, setDialogue] = useState(null)
  const [stnkHandoffByVehicle, setStnkHandoffByVehicle] = useState({})
  const [stnkInspect3D, setStnkInspect3D] = useState({ flipped: false, zoom: 0 })

  // ── Orbital inspection state ──────────────────────────────────────────────
  // phase: 'idle' | 'entering' | 'active' | 'exiting'
  const [orbitalPhase, setOrbitalPhase] = useState('idle')

  const phaseRef = useRef('start')
  const spawnedRef = useRef(SHIFT_SIZE)
  const greetedRef = useRef(null)
  const speechToken = useRef(0)
  const gameRef = useRef(game)
  const sayRef = useRef(null)

  useEffect(() => {
    phaseRef.current = phase
  }, [phase])
  useEffect(() => {
    vehicleInspectRef.current = vehicleInspect
  }, [vehicleInspect])
  useEffect(() => {
    gameRef.current = game
  }, [game])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return undefined

    let api
    try {
      api = createInspectionScene(container, {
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
            sceneApiRef.current?.setVehicleInspect(false)
            setVehicleInspect(false)
            setDialogue((prev) => (prev ? { ...prev, open: false } : null))
            setStnkOpenedByVehicle((prev) => ({ ...prev, [evt.vehicleId]: true }))
            setStnkInspect3D((prev) => {
              const nextZoom = prev.zoom === 0 ? 1 : 0
              sceneApiRef.current?.setStnkZoom(nextZoom)
              return { ...prev, zoom: nextZoom }
            })
            audio.play('stnk')
          }
          if (evt.type === 'clipboard_pickup' && evt.vehicleId) {
            sceneApiRef.current?.setStnkFlipped(false)
            sceneApiRef.current?.setStnkZoom(0)
            setStnkInspect3D({ flipped: false, zoom: 0 })
            sceneApiRef.current?.setVehicleInspect(false)
            setVehicleInspect(false)
            setDialogue((prev) => (prev ? { ...prev, open: false } : null))
            sceneApiRef.current?.openClipboard()
            setClipboardOpen(true)
          }
          if (evt.type === 'vehicle_clicked' && evt.vehicleId) {
            const next = !vehicleInspectRef.current
            vehicleInspectRef.current = next
            setVehicleInspect(next)
            sceneApiRef.current?.setVehicleInspect(next)
            if (next) {
              sceneApiRef.current?.setStnkFlipped(false)
              sceneApiRef.current?.setStnkZoom(0)
              setStnkInspect3D({ flipped: false, zoom: 0 })
              setDialogue((current) => (current ? { ...current, open: false } : null))
            }
          }
          if (evt.type === 'clipboard_field_clicked' && evt.vehicleId && evt.fieldKey) {
            setStnkMarksByVehicle((prev) => {
              const currentMarks = prev[evt.vehicleId] ?? {}
              const currentMark = currentMarks[evt.fieldKey]
              const nextMarks = { ...currentMarks }
              if (currentMark === evt.markType) delete nextMarks[evt.fieldKey]
              else nextMarks[evt.fieldKey] = evt.markType
              return { ...prev, [evt.vehicleId]: nextMarks }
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

  useEffect(() => {
    let raf = 0
    const tick = () => {
      const el = bubbleRef.current
      if (el) {
        const p = sceneApiRef.current?.projectRiderHead()
        const w = window.innerWidth
        if (p) {
          const x = Math.min(Math.max(p.x, 240), w - 240)
          el.style.left = `${x}px`
          el.style.top = `${Math.max(p.y - 28, 125)}px`
          el.style.bottom = 'auto'
          el.style.transform = 'translate(-50%, -100%)'
        } else {
          el.style.left = '50%'
          el.style.top = 'auto'
          el.style.bottom = '120px'
          el.style.transform = 'translateX(-50%)'
        }
      }
      const clipboardCloseEl = clipboardCloseRef.current
      if (clipboardCloseEl) {
        const p = sceneApiRef.current?.projectClipboardTopRight()
        if (p && p.x >= 20 && p.x <= window.innerWidth - 20 && p.y >= 20 && p.y <= window.innerHeight - 20) {
          clipboardCloseEl.style.left = `${p.x}px`
          clipboardCloseEl.style.top = `${p.y}px`
          clipboardCloseEl.style.transform = 'translate(-50%, -50%)'
          clipboardCloseEl.style.opacity = '1'
        } else {
          clipboardCloseEl.style.opacity = '0'
        }
      }
      raf = window.requestAnimationFrame(tick)
    }
    raf = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(raf)
  }, [])

  const active = queueState.activeVehicle
  const activeId = active?.id ?? null

  const activeInspectSide = active?.inspectSide ?? 0

  const handleRotateSide = useCallback((delta) => {
    sceneApiRef.current?.rotateInspectSide(delta)
  }, [])

  useEffect(() => {
    if (activeId === null) return
    setSidesVisitedByVehicle((prev) => {
      const current = prev[activeId] ?? [0]
      if (current.includes(activeInspectSide)) return prev
      return { ...prev, [activeId]: [...current, activeInspectSide] }
    })
  }, [activeId, activeInspectSide])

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

  const handleExitVehicleInspect = useCallback(() => {
    sceneApiRef.current?.setVehicleInspect(false)
    setVehicleInspect(false)
  }, [])

  // ── Handler orbital inspection ────────────────────────────────────────────
  const handleEnterOrbital = useCallback(() => {
    if (!active || feedback || clipboardOpen || decisionModal || bookOpen) return
    // Tutup UI lain yang mungkin terbuka
    setDialogue((prev) => (prev ? { ...prev, open: false } : null))
    sceneApiRef.current?.setVehicleInspect(false)
    setVehicleInspect(false)
    setOrbitalPhase('entering')
    sceneApiRef.current?.enterOrbitalInspect(() => {
      setOrbitalPhase('active')
    })
  }, [active, feedback, clipboardOpen, decisionModal, bookOpen])

  const handleExitOrbital = useCallback(() => {
    if (orbitalPhase === 'idle') return
    setOrbitalPhase('exiting')
    sceneApiRef.current?.exitOrbitalInspect(() => {
      setOrbitalPhase('idle')
    })
  }, [orbitalPhase])

  const handleCloseClipboard = useCallback(() => {
    sceneApiRef.current?.closeClipboard()
    setClipboardOpen(false)
  }, [])

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && clipboardOpen) {
        handleCloseClipboard()
        return
      }
      if (decisionModal || phase !== 'playing') return
      if (e.key === 'Escape' && orbitalPhase !== 'idle') {
        handleExitOrbital()
        return
      }
      if (e.key === 'Escape' && vehicleInspect) {
        handleExitVehicleInspect()
        return
      }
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
    orbitalPhase,
    handleExitOrbital,
    vehicleInspect,
    handleExitVehicleInspect,
    clipboardOpen,
    handleCloseClipboard,
    decisionModal,
    phase,
    handleRotateSide,
    active,
    stnkHandoffByVehicle,
    stnkInspect3D.zoom,
    handleToggleStnkFlip,
    handleResetStnk3DView,
  ])

  const activeMarks = active ? stnkMarksByVehicle[active.id] ?? EMPTY_MARKS : EMPTY_MARKS
  const activeMarkedCount = Object.keys(activeMarks).length
  const activeSidesVisitedCount = active ? (sidesVisitedByVehicle[active.id]?.length ?? 1) : 1
  const activeStnkStatus = active ? (stnkHandoffByVehicle[active.id] ?? 'none') : 'none'
  const dialogueNodes = active?.stnk ? buildOpeningDialogue(active.stnk) : null
  const activeDialogueOpen = Boolean(
    dialogue && active && dialogue.vehicleId === active.id && dialogue.open && !feedback && !decisionModal,
  )
  const currentDialogueNode =
    dialogueNodes && dialogue ? (dialogueNodes[dialogue.nodeId] ?? dialogueNodes.opening) : null

  useEffect(() => {
    sceneApiRef.current?.setClipboardContent(activeMarks)
  }, [activeId, activeMarks])

  const startShift = () => {
    audio.unlock()
    stopSay()
    sceneApiRef.current?.closeClipboard()
    sceneApiRef.current?.setVehicleInspect(false)
    setVehicleInspect(false)
    // Reset orbital jika sedang aktif
    if (sceneApiRef.current?.isOrbitalInspectActive()) {
      sceneApiRef.current?.exitOrbitalInspect(null)
    }
    setOrbitalPhase('idle')
    setClipboardOpen(false)
    setBookOpen(false)
    setEngineCheckedId(null)
    setFeedback(null)
    setDecisionModal(null)
    setDialogue(null)
    setStnkMarksByVehicle({})
    setStnkOpenedByVehicle({})
    setStnkHandoffByVehicle({})
    setStnkInspect3D({ flipped: false, zoom: 0 })
    sceneApiRef.current?.setStnkFlipped(false)
    sceneApiRef.current?.setStnkZoom(0)
    setSidesVisitedByVehicle({})
    sceneApiRef.current?.setFocusVehicle(false)
    greetedRef.current = null
    spawnedRef.current = SHIFT_SIZE
    setGame(emptyGame())
    audio.stopAmbient()
    setTutorialStep(tutorialEnabled ? 0 : null)
    phaseRef.current = 'playing'
    sceneApiRef.current?.resetQueue()
    setPhase('playing')
    audio.startAmbient()
  }

  const toggleBook = () => {
    audio.play('buku')
    setBookOpen((open) => !open)
  }

  const handleOpenFactoryBook = () => {
    if (!active) return
    const matchingPage = FACTORY_BOOK.findIndex((entry) => entry.tipe === active.stnk.data.tipe)
    setBookPage(matchingPage >= 0 ? matchingPage : 0)
    setBookOpen(true)
  }

  const handleCheckEngine = () => {
    if (!active) return
    setEngineCheckedId(active.id)
  }

  const handleOpenDecision = () => {
    if (!active) return
    setDecisionModal({})
  }

  const handleRecheckNotes = () => {
    if (!active) return
    setDecisionModal(null)
    handleCloseDialogue()
    sceneApiRef.current?.setVehicleInspect(false)
    setVehicleInspect(false)
    sceneApiRef.current?.setStnkFlipped(false)
    sceneApiRef.current?.setStnkZoom(0)
    setStnkInspect3D({ flipped: false, zoom: 0 })
    sceneApiRef.current?.openClipboard()
    setClipboardOpen(true)
  }

  const handleRecheckStnk = () => {
    if (!active) return
    setDecisionModal(null)
    handleCloseDialogue()
    sceneApiRef.current?.setVehicleInspect(false)
    setVehicleInspect(false)
    handleSetStnkZoom(1)
    audio.play('stnk')
  }

  const handleSelectDialogueChoice = (choice) => {
    if (!active || !dialogueNodes) return
    const next = dialogueNodes[choice.nextNode]
    if (!next) return
    setDialogue({ vehicleId: active.id, open: true, nodeId: next.id })
    say(next.npcLine, active.riderGender)
    if (choice.id === 'ask_stnk') {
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
      streak: g.streak,
      inspection: {
        stnkOpened: Boolean(stnkOpenedByVehicle[active.id]),
        engineChecked: engineCheckedId === active.id,
        sidesVisitedCount: activeSidesVisitedCount,
      },
    })
    const n = g.decided + 1

    stopSay()
    audio.play('stempel')
    window.setTimeout(() => audio.play(result.correct ? 'benar' : 'salah'), 450)
    window.setTimeout(() => say(getReactionLine(action), active.riderGender), 900)

    setDecisionModal(null)
    setDialogue(null)
    sceneApiRef.current?.closeClipboard()
    setClipboardOpen(false)
    setStnkInspect3D({ flipped: false, zoom: 0 })
    sceneApiRef.current?.setStnkFlipped(false)
    sceneApiRef.current?.setStnkZoom(0)
    sceneApiRef.current?.setVehicleInspect(false)
    setVehicleInspect(false)
    // Keluar orbital jika aktif saat buat keputusan
    if (sceneApiRef.current?.isOrbitalInspectActive()) {
      sceneApiRef.current?.exitOrbitalInspect(null)
    }
    setOrbitalPhase('idle')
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

  const playing = phase === 'playing'
  const endTutorial = useCallback(() => {
    markTutorialSeen()
    setTutorialEnabled(false)
    setTutorialStep(null)
  }, [])

  // ── Variabel turunan orbital inspection ──────────────────────────────────
  const orbitalActive       = orbitalPhase !== 'idle'
  const orbitalReady        = orbitalPhase === 'active'
  const orbitalTransitioning = orbitalPhase === 'entering' || orbitalPhase === 'exiting'
  // Kendaraan ada di pos dan pengendara sudah berdiri
  const vehicleAtBay = Boolean(
    active && active.status === 'inspecting' && active.riderMode === 'standing',
  )
  // Hotspot data — gabungkan berdasarkan kategori & urutan spawn
  // spawnIndex diambil dari active.id - 1 (id mulai dari 1, spawn dari 0)
  const activeCategory = active?.category
  const activeVehicleId = active?.id
  const activeHotspots = useMemo(
    () => vehicleAtBay && activeCategory
      ? getHotspotsWithCondition(activeCategory, (activeVehicleId - 1) % 4)
      : [],
    [vehicleAtBay, activeCategory, activeVehicleId],
  )
  // Fungsi proyeksi anchor ke screen — diserahkan ke overlay via callback
  const projectHotspot = useCallback((anchor) => {
    return sceneApiRef.current?.projectVehicleAnchor(anchor) ?? null
  }, [])
  const getTutorialWorldTarget = useCallback((target) => {
    const scene = sceneApiRef.current
    if (target === 'stnk') return scene?.projectStnkCenter() ?? null
    if (target === 'clipboard') return scene?.projectClipboardCenter() ?? null
    if (target === 'vehicle') return scene?.projectVehicleAnchor(TUTORIAL_VEHICLE_ANCHOR) ?? null
    return null
  }, [])

  // Posisi tombol kaca pembesar di atas kendaraan (diupdate tiap frame via RAF)
  const [vehicleButtonPos, setVehicleButtonPos] = useState(null)
  useEffect(() => {
    if (!vehicleAtBay || orbitalActive) {
      setVehicleButtonPos(null)
      return undefined
    }
    let raf = 0
    const tick = () => {
      const p = sceneApiRef.current?.projectVehicleAnchor(VEHICLE_BUTTON_ANCHOR)
      setVehicleButtonPos(p ?? null)
      raf = window.requestAnimationFrame(tick)
    }
    raf = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(raf)
  }, [vehicleAtBay, orbitalActive])

  const tutorialStepDef = tutorialStep !== null ? TUTORIAL_STEPS[tutorialStep] : null
  const tutorialTarget = tutorialStepDef?.id === 'book' && activeDialogueOpen
    ? 'bookEntry'
    : tutorialStepDef?.target
  const inspectionRequested = tutorialStep === null
    ? activeDialogueOpen && currentDialogueNode?.id === 'wait_response'
    : tutorialTarget === 'sides' || tutorialTarget === 'bookEntry'
  const tutorialCtx = {
    handoff: activeStnkStatus,
    stnkOpened: Boolean(active && stnkOpenedByVehicle[active.id]),
    markedCount: activeMarkedCount,
    sidesCount: activeSidesVisitedCount,
    vehicleInspectionActive: orbitalActive || vehicleInspect,
    bookOpen,
    engineChecked: engineCheckedId !== null && engineCheckedId === activeId,
    decisionOpen: Boolean(decisionModal),
    feedbackShown: Boolean(feedback),
  }
  const tutorialDone = Boolean(tutorialStepDef?.done(tutorialCtx))
  const tutorialFeedbackJump = Boolean(feedback) && tutorialStep !== null && tutorialStep < TUTORIAL_STEPS.length
  const tutorialAfterFeedback = !feedback && tutorialStep !== null && tutorialStep >= TUTORIAL_STEPS.length

  useEffect(() => {
    if (tutorialFeedbackJump) setTutorialStep(TUTORIAL_STEPS.length)
    else if (tutorialDone) setTutorialStep((n) => (n === null ? n : n + 1))
    else if (tutorialAfterFeedback) endTutorial()
  }, [tutorialFeedbackJump, tutorialDone, tutorialAfterFeedback, tutorialStep, endTutorial])

  const queueCount = queueState.vehicles.filter(
    (vehicle) => vehicle.status === 'waiting' || vehicle.status === 'approaching',
  ).length

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#9ecae8] select-none">
      <div
        ref={containerRef}
        className={`h-full w-full ${clipboardOpen ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing'}`}
        aria-label="Sudut Pandang Petugas Pos Pemeriksaan Motor"
        onWheelCapture={(e) => {
          if (clipboardOpen) {
            e.preventDefault()
            e.stopPropagation()
          }
        }}
      />

      {playing && !feedback && (
        <div
          aria-hidden={orbitalActive}
          className={`pointer-events-none absolute inset-x-0 top-0 z-20 flex h-28 justify-center transition-transform transition-opacity duration-500 ease-in-out ${orbitalActive ? '-translate-y-full opacity-0' : 'translate-y-0 opacity-100'}`}
        >
          <img
            src={topHudImage}
            alt=""
            className="absolute left-1/2 top-0 h-auto w-full max-w-[1280px] -translate-x-1/2"
          />
          <div className="absolute left-1/2 top-2 flex w-[min(540px,84vw)] -translate-x-1/2 items-center justify-center gap-2 text-center sm:gap-6">
            <div className="w-[4.5rem] shrink-0 sm:w-32">
              <p className="text-xs font-bold tracking-wider text-white drop-shadow sm:text-base">ANTREAN</p>
              <p className="text-2xl font-black leading-none text-white drop-shadow sm:text-4xl">{queueCount}</p>
            </div>
            <span aria-hidden="true" className="h-8 w-px shrink-0 bg-white/40" />
            <div className="w-[4.5rem] shrink-0 sm:w-32">
              <p className="text-xs font-bold tracking-wider text-white drop-shadow sm:text-base">SKOR</p>
              <p className="text-2xl font-black leading-none text-amber-300 drop-shadow sm:text-4xl">{game.score}</p>
            </div>
            <span aria-hidden="true" className="h-8 w-px shrink-0 bg-white/40" />
            <div className="w-[4.5rem] shrink-0 sm:w-32">
              <p className="text-xs font-bold tracking-wider text-white drop-shadow sm:text-base">STREAK</p>
              <p className="text-2xl font-black leading-none text-emerald-300 drop-shadow sm:text-4xl">{game.streak}x</p>
            </div>
          </div>
        </div>
      )}

      {clipboardOpen && playing && active && !feedback && (
        <div ref={clipboardCloseRef} className="pointer-events-auto absolute z-40" style={{ opacity: 0 }}>
          <CloseButton onClick={handleCloseClipboard} title="Letakkan kembali papan pemeriksaan" size="lg" />
        </div>
      )}

      {playing && active && !feedback && !decisionModal && !bookOpen && !clipboardOpen && !activeDialogueOpen && !vehicleInspect && stnkInspect3D.zoom === 0 && (
        <div
          aria-hidden={orbitalActive}
          className={`absolute inset-x-0 bottom-4 z-20 mx-auto w-[min(56rem,96vw)] rounded-xl border border-slate-700 bg-slate-950/90 p-3 text-slate-100 shadow-xl backdrop-blur-sm transition-transform transition-opacity duration-500 ease-in-out ${orbitalActive ? 'pointer-events-none translate-y-full opacity-0' : 'pointer-events-auto translate-y-0 opacity-100'}`}
        >
          <p className="mb-2 text-center text-sm font-bold text-amber-300">
            Lanjutkan pemeriksaan: klik STNK, papan cek di meja, atau kendaraan, lalu gunakan alat berikut.
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={handleOpenFactoryBook}
              data-tutorial-target="book"
              className="rounded-lg border border-sky-400/50 bg-sky-500/15 px-4 py-2 text-sm font-bold text-sky-100 transition hover:bg-sky-500/30"
            >
              Buku Pabrik
            </button>
            <button
              type="button"
              onClick={handleBackToOpeningDialogue}
              className="rounded-lg border border-slate-500 bg-slate-800 px-4 py-2 text-sm font-bold text-slate-100 transition hover:bg-slate-700"
            >
              Tanya Pengendara
            </button>
            <button
              type="button"
              onClick={handleOpenDecision}
              data-tutorial-target="decide"
              className="rounded-lg bg-amber-400 px-5 py-2 text-sm font-extrabold text-slate-950 transition hover:bg-amber-300"
            >
              Buat Keputusan
            </button>
          </div>
        </div>
      )}

      {activeDialogueOpen && currentDialogueNode && (
        <DialoguePanel
          riderName={active.riderName}
          node={currentDialogueNode}
          typedBubble={bubble}
          stnkStatus={activeStnkStatus}
          onSelectChoice={handleSelectDialogueChoice}
          onBackToOpening={handleBackToOpeningDialogue}
          onOpenStnk={() => {
            handleCloseDialogue()
            handleSetStnkZoom(1)
          }}
          tutorialTarget={tutorialStepDef?.target}
        />
      )}

      {playing && active && !feedback && !decisionModal && !activeDialogueOpen && activeStnkStatus === 'held' && stnkInspect3D.zoom > 0 && (
        <>
          <div className="pointer-events-auto absolute top-20 right-6 z-30">
            <CloseButton onClick={handleResetStnk3DView} title="Tutup tampilan STNK (Esc)" size="lg" />
          </div>
          <div className="pointer-events-none absolute bottom-8 left-1/2 z-20 w-max max-w-[94vw] -translate-x-1/2 rounded-sm border border-[#2c3a4f] bg-[#111927] px-3 py-2 text-center font-mono text-[11px] font-bold text-[#eab308] shadow-xl">
            SERET MOUSE UNTUK MEMUTAR STNK · SCROLL UNTUK ZOOM · F UNTUK BALIK · KLIK PAPAN UNTUK PERIKSA DATA
          </div>
        </>
      )}

      {playing && active && !feedback && !decisionModal && !bookOpen && !clipboardOpen && vehicleInspect && (
        <>
          <div className="pointer-events-auto absolute top-20 right-6 z-30">
            <CloseButton onClick={handleExitVehicleInspect} title="Selesai memeriksa fisik kendaraan (Esc)" size="lg" />
          </div>
          <div className="pointer-events-none absolute bottom-8 left-1/2 z-20 w-max max-w-[94vw] -translate-x-1/2 rounded-sm border border-[#2c3a4f] bg-[#111927] px-3 py-2 text-center font-mono text-[11px] font-bold text-[#eab308] shadow-xl">
            SERET MOUSE UNTUK MEMUTAR KENDARAAN · PANAH KIRI/KANAN LONCAT ANTAR SISI · SISI: {INSPECT_SIDES[activeInspectSide]?.label?.toUpperCase()}
          </div>
        </>
      )}

      {!activeDialogueOpen && bubble && (
        <div ref={bubbleRef} className="pointer-events-none absolute z-30 w-[26rem] max-w-[92vw]">
          <DialogueCard
            speakerName={active?.riderName}
            text={bubble.text}
            shownLength={bubble.shown}
            className="aspect-[790/192] w-full"
            nameClass="h-6 min-w-[8.5rem] px-5 sm:h-7 sm:min-w-[9.5rem] sm:px-6"
            textClass="px-4 py-1 text-[13px] sm:text-sm"
          />
        </div>
      )}

      {bookOpen && playing && !feedback && (
        <FactoryBookModal
          page={bookPage}
          onPageChange={setBookPage}
          onClose={toggleBook}
          measuredCc={active?.stnk.engineCc}
          engineChecked={engineCheckedId === activeId}
          onCheckEngine={handleCheckEngine}
          tutorialTarget={tutorialStepDef?.target}
        />
      )}

      {decisionModal && playing && active && !feedback && (
        <DecisionModal
          vehicle={active}
          markedCount={activeMarkedCount}
          canRecheckStnk={activeStnkStatus === 'held'}
          onRecheckNotes={handleRecheckNotes}
          onRecheckStnk={handleRecheckStnk}
          onClose={() => setDecisionModal(null)}
          onConfirm={handleDecide}
          tutorialTarget={tutorialStepDef?.target}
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
      {phase === 'start' && (
        <StartScreen
          progression={progression}
          onStart={startShift}
          onResetProgression={() => setProgression(resetProgression())}
          tutorialEnabled={tutorialEnabled}
          onTutorialChange={setTutorialEnabled}
        />
      )}
      {playing && tutorialStep !== null && (
        <TutorialCoach
          step={tutorialStep}
          onSkipStep={() => setTutorialStep((n) => (n === null ? n : n + 1))}
          onEnd={endTutorial}
          getWorldTarget={getTutorialWorldTarget}
          showPointer
          compact={orbitalActive || vehicleInspect || clipboardOpen || stnkInspect3D.zoom > 0}
          targetOverride={tutorialTarget}
        />
      )}
      {phase === 'result' && (
        <ResultScreen game={game} progression={progression} onRestart={startShift} />
      )}

      {/* ── Orbital 3D Vehicle Inspection ─────────────────────────────────── */}
      {playing && !feedback && !decisionModal && !clipboardOpen && !bookOpen && (
        <VehicleInspectionOverlay
          key={orbitalActive ? 'inspection' : 'booth'}
          vehicleAtBay={vehicleAtBay}
          inspectionActive={orbitalActive}
          inspectionReady={orbitalReady}
          isTransitioning={orbitalTransitioning}
          hotspots={activeHotspots}
          projectHotspot={projectHotspot}
          vehicleButtonPos={vehicleButtonPos}
          inspectionRequested={inspectionRequested}
          tutorialTarget={tutorialTarget}
          onEnter={handleEnterOrbital}
          onExit={handleExitOrbital}
        />
      )}
    </div>
  )
}
