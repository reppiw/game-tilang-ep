import { useCallback, useEffect, useRef, useState } from 'react'
import { createInspectionScene } from '../scene/createInspectionScene'
import { INSPECT_SIDES } from '../scene/vehicles/VehicleQueueManager'
import { GAME_TODAY, STNK_FIELDS } from '../game/stnkData'
import { SHIFT_SIZE, judgeDecision, summarizeShiftPerformance } from '../game/scoring'
import { loadProgression, resetProgression, saveShiftProgression } from '../game/progression'
import { buildOpeningDialogue, getReactionLine, getRiderLines } from '../game/riderDialog'
import { FACTORY_BOOK } from '../game/factoryBook'
import { audio } from '../audio/audioManager'
import topHudImage from '../assets/atas.png'
import StnkDocumentModal from './StnkDocumentModal'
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

const emptyGame = () => ({
  score: 0,
  correct: 0,
  wrong: 0,
  streak: 0,
  bestStreak: 0,
  decided: 0,
  log: [],
})

const EMPTY_MARKS = Object.freeze({})

export default function InspectionEnvironment() {
  const containerRef = useRef(null)
  const sceneApiRef = useRef(null)
  const bubbleRef = useRef(null)
  const stnkCloseRef = useRef(null)
  const clipboardCloseRef = useRef(null)

  const [queueState, setQueueState] = useState({ queueSpacing: 3.2, activeVehicle: null, vehicles: [] })
  const [isStnkOpen, setIsStnkOpen] = useState(false)
  const [clipboardOpen, setClipboardOpen] = useState(false)
  const [stnkMarksByVehicle, setStnkMarksByVehicle] = useState({})
  const [findingsByVehicle, setFindingsByVehicle] = useState({})
  const [notesByVehicle, setNotesByVehicle] = useState({})
  const [dbCheckedByVehicle, setDbCheckedByVehicle] = useState({})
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
  const [stnkTexRevision, setStnkTexRevision] = useState(0)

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
          if (evt.type === 'stnk_textures_ready') {
            setStnkTexRevision((v) => v + 1)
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
            audio.play('stnk')
          }
          if (evt.type === 'clipboard_pickup' && evt.vehicleId) {
            sceneApiRef.current?.openClipboard()
            setClipboardOpen(true)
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
      const closeEl = stnkCloseRef.current
      if (closeEl) {
        const sp = sceneApiRef.current?.projectStnkTopRight()
        if (sp && sp.x >= 20 && sp.x <= window.innerWidth - 20 && sp.y >= 20 && sp.y <= window.innerHeight - 20) {
          closeEl.style.left = `${sp.x}px`
          closeEl.style.top = `${sp.y}px`
          closeEl.style.transform = 'translate(-50%, -50%)'
          closeEl.style.opacity = '1'
        } else {
          closeEl.style.opacity = '0'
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

  const showStnkModal = isStnkOpen && Boolean(active) && !feedback
  const activeMarks = active ? stnkMarksByVehicle[active.id] ?? EMPTY_MARKS : EMPTY_MARKS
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

  useEffect(() => {
    sceneApiRef.current?.setClipboardContent(active?.stnk?.data ?? null, activeMarks)
  }, [activeId, active?.stnk?.data, activeMarks])

  const startShift = () => {
    audio.unlock()
    stopSay()
    sceneApiRef.current?.closeClipboard()
    setIsStnkOpen(false)
    setClipboardOpen(false)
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
    sceneApiRef.current?.setFocusVehicle(false)
    greetedRef.current = null
    stnkSpokenRef.current = null
    spawnedRef.current = 4
    setGame(emptyGame())
    audio.stopAmbient()
    setTutorialStep(tutorialEnabled ? 0 : null)
    phaseRef.current = 'playing'
    sceneApiRef.current?.resetQueue()
    setPhase('playing')
    audio.startAmbient()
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
    setDecisionModal({ initialAction: null, initialTab: 'temuan' })
  }

  const handleCheckDatabase = () => {
    if (!active) return
    setDbCheckedByVehicle((prev) => ({ ...prev, [active.id]: true }))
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
    sceneApiRef.current?.closeClipboard()
    setClipboardOpen(false)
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

  const playing = phase === 'playing'
  const endTutorial = useCallback(() => {
    markTutorialSeen()
    setTutorialEnabled(false)
    setTutorialStep(null)
  }, [])

  const tutorialStepDef = tutorialStep !== null ? TUTORIAL_STEPS[tutorialStep] : null
  const tutorialCtx = {
    handoff: activeStnkStatus,
    stnkOpened: Boolean(active && stnkOpenedByVehicle[active.id]),
    markedCount: activeMarkedCount,
    sidesCount: activeSidesVisitedCount,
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

  const hl = (id) =>
    tutorialStepDef?.highlight === id
      ? 'animate-pulse ring-4 ring-amber-300 ring-offset-2 ring-offset-slate-950'
      : ''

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
            return
          }
          if (
            !playing ||
            !active ||
            feedback ||
            showStnkModal ||
            decisionModal ||
            activeDialogueOpen ||
            activeStnkStatus !== 'held' ||
            stnkInspect3D.zoom <= 0
          ) return
          e.preventDefault()
          e.stopPropagation()
          handleSetStnkZoom(e.deltaY < 0 ? 2 : 1)
        }}
      />

      {playing && !feedback && (
        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex justify-center">
          <img
            src={topHudImage}
            alt=""
            className="absolute left-1/2 top-0 h-auto w-full max-w-[1280px] -translate-x-1/2"
          />
          <div className="absolute left-1/2 top-2 flex w-[min(680px,53.125vw)] -translate-x-1/2 items-start justify-between text-center">
            <div className="min-w-0 flex-1">
              <p className="text-[9px] font-bold tracking-wider text-white drop-shadow sm:text-xs">ANTREAN</p>
              <p className="text-base font-black leading-none text-white drop-shadow sm:text-2xl">{queueCount}</p>
            </div>
            <span aria-hidden="true" className="mt-1 h-8 w-px shrink-0 bg-white/40" />
            <div className="min-w-0 flex-1">
              <p className="text-[9px] font-bold tracking-wider text-white drop-shadow sm:text-xs">SKOR</p>
              <p className="text-base font-black leading-none text-amber-300 drop-shadow sm:text-2xl">{game.score}</p>
            </div>
            <span aria-hidden="true" className="mt-1 h-8 w-px shrink-0 bg-white/40" />
            <div className="min-w-0 flex-1">
              <p className="text-[9px] font-bold tracking-wider text-white drop-shadow sm:text-xs">STREAK</p>
              <p className="text-base font-black leading-none text-emerald-300 drop-shadow sm:text-2xl">{game.streak}x</p>
            </div>
          </div>
        </div>
      )}

      {clipboardOpen && playing && active && !feedback && (
        <div ref={clipboardCloseRef} className="pointer-events-auto absolute z-40" style={{ opacity: 0 }}>
          <CloseButton onClick={handleCloseClipboard} title="Letakkan kembali papan pemeriksaan" size="lg" />
        </div>
      )}

      {playing && active && !feedback && !showStnkModal && !decisionModal && !bookOpen && !clipboardOpen && !activeDialogueOpen && stnkInspect3D.zoom === 0 && (
        <div className="pointer-events-auto absolute inset-x-0 bottom-4 z-20 mx-auto w-[min(56rem,96vw)] rounded-xl border border-slate-700 bg-slate-950/90 p-3 text-slate-100 shadow-xl backdrop-blur-sm">
          <p className="mb-2 text-center text-sm font-bold text-amber-300">
            Lanjutkan pemeriksaan: klik STNK dan papan cek di meja, lalu gunakan alat berikut.
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={handleOpenFactoryBook}
              className={`rounded-lg border border-sky-400/50 bg-sky-500/15 px-4 py-2 text-sm font-bold text-sky-100 transition hover:bg-sky-500/30 ${hl('book')}`}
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
              className={`rounded-lg bg-amber-400 px-5 py-2 text-sm font-extrabold text-slate-950 transition hover:bg-amber-300 ${hl('decide')}`}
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
          onClose={handleCloseDialogue}
        />
      )}

      {playing && active && !feedback && !showStnkModal && !decisionModal && !activeDialogueOpen && activeStnkStatus === 'held' && stnkInspect3D.zoom > 0 && (
        <>
          <div ref={stnkCloseRef} className="pointer-events-auto absolute z-30" style={{ opacity: 0 }}>
            <CloseButton onClick={handleResetStnk3DView} title="Tutup tampilan zoom STNK (Esc)" size="lg" />
          </div>
          <div
            className="pointer-events-auto absolute bottom-24 left-1/2 z-20 flex w-max max-w-[94vw] -translate-x-1/2 flex-wrap items-center justify-center gap-2 rounded-sm border border-[#2c3a4f] bg-[#111927] px-3 py-2 text-xs text-[#e2e8f0] shadow-xl"
          >
            <span className="basis-full animate-pulse text-center font-mono text-[11px] font-bold text-[#eab308]">
              SCROLL UNTUK MEMPERBESAR / MEMPERKECIL STNK
            </span>
            <span className="border border-[#2c3a4f] bg-[#162032] px-2 py-1 font-mono text-[11px] font-semibold text-[#94a3b8] uppercase">
              {stnkInspect3D.flipped ? 'Sisi Belakang' : 'Sisi Depan'}
            </span>
            <button
              type="button"
              onClick={handleToggleStnkFlip}
              className="border border-[#2c3a4f] bg-[#1b283b] px-3 py-1 text-[11px] font-semibold text-[#e2e8f0] transition hover:bg-[#25354d]"
              title="Putar & balik sisi depan/belakang STNK (tombol F)"
            >
              ↻ Balik (F)
            </button>
            <button
              type="button"
              onClick={handleOpenStnk}
              className="border border-[#2c3a4f] bg-[#1b283b] px-3 py-1 text-[11px] font-semibold text-[#4ade80] transition hover:bg-[#25354d]"
              title="Buka tampilan detail STNK dan data kasus aktif"
            >
              Periksa Data ({activeMarkedCount}/{STNK_FIELDS.length})
            </button>
          </div>
        </>
      )}

      {!showStnkModal && !activeDialogueOpen && bubble && (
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

      {showStnkModal && (
        <StnkDocumentModal
          vehicle={active}
          fieldMarks={activeMarks}
          onToggleFieldMark={handleToggleFieldMark}
          onClose={handleCloseStnk}
          getStnkCanvases={(s) => sceneApiRef.current?.getStnkCanvases(s)}
          texRevision={stnkTexRevision}
          flipped={stnkInspect3D.flipped}
          onFlipChange={(nextFlipped) => {
            setStnkInspect3D((prev) => ({ ...prev, flipped: nextFlipped }))
            sceneApiRef.current?.setStnkFlipped(nextFlipped)
          }}
          todayLabel={GAME_TODAY}
        />
      )}

      {bookOpen && playing && !feedback && (
        <FactoryBookModal
          page={bookPage}
          onPageChange={setBookPage}
          onClose={toggleBook}
          measuredCc={active?.stnk.engineCc}
          engineChecked={engineCheckedId === activeId}
          onCheckEngine={handleCheckEngine}
        />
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
          onCheckDatabase={handleCheckDatabase}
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
        />
      )}
      {phase === 'result' && (
        <ResultScreen game={game} progression={progression} onRestart={startShift} />
      )}
    </div>
  )
}
