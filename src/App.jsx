import { useState } from 'react'
import { DAYS, TIPS } from './game/data'
import { planDay } from './game/rules'
import Game from './components/Game'
import { Intro, Briefing, Recap, End } from './components/Screens'
import './App.css'
import './booth.css'

const START = { score: 0, rep: 100, trust: 100 }

export default function App() {
  const [phase, setPhase] = useState('intro')
  const [dayIdx, setDayIdx] = useState(0)
  const [queue, setQueue] = useState([])
  const [stats, setStats] = useState(START)
  const [history, setHistory] = useState([])
  const [lastResult, setLastResult] = useState(null)
  const [gameOver, setGameOver] = useState(false)
  const [runId, setRunId] = useState(0)

  const dayCfg = DAYS[dayIdx]

  const startRun = () => {
    setDayIdx(0)
    setStats(START)
    setHistory([])
    setGameOver(false)
    setLastResult(null)
    setRunId((n) => n + 1)
    setPhase('briefing')
  }

  const openPost = () => {
    setQueue(planDay(dayCfg))
    setPhase('play')
  }

  const endDay = (res) => {
    const ns = { score: stats.score + res.score, rep: res.rep, trust: res.trust }
    setStats(ns)
    setHistory((h) => [...h, res])
    setLastResult(res)
    setGameOver(res.gameOver)
    setPhase('recap')
  }

  const afterRecap = () => {
    if (gameOver || dayIdx + 1 >= DAYS.length) {
      setPhase('end')
    } else {
      setDayIdx(dayIdx + 1)
      setPhase('briefing')
    }
  }

  return (
    <main className="app">
      {phase === 'intro' && <Intro onStart={startRun} />}
      {phase === 'briefing' && <Briefing key={`${runId}-${dayIdx}`} dayCfg={dayCfg} onOpen={openPost} />}
      {phase === 'play' && (
        <Game key={`${runId}-${dayIdx}`} dayCfg={dayCfg} queue={queue} stats={stats} onDayEnd={endDay} />
      )}
      {phase === 'recap' && (
        <Recap
          dayCfg={dayCfg}
          result={lastResult}
          stats={stats}
          tip={TIPS[dayIdx % TIPS.length]}
          last={gameOver || dayIdx + 1 >= DAYS.length}
          onNext={afterRecap}
        />
      )}
      {phase === 'end' && <End history={history} stats={stats} gameOver={gameOver} onRestart={startRun} />}
    </main>
  )
}
