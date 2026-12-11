import { ACTIONS, RANKS, TIPS } from '../game/data'
import { FLAWS, LEGAL, pointTitle } from '../game/rules'

export function Intro({ onStart }) {
  return (
    <div className="screen center">
      <div className="paper intro">
        <div className="badge">POS PERIKSA MOTOR</div>
        <h1>Tukang Tilang</h1>
        <p className="lead">
          Anda petugas pos pemeriksaan. Setiap motor yang lewat harus layak jalan, dokumennya asli dan cocok
          dengan data pabrik, dan fisiknya sesuai dokumen. <b>Jangan biarkan motor bermasalah lolos.</b>
        </p>
        <ol className="how">
          <li><b>Pagi</b>: briefing aturan atau modus baru hari itu.</li>
          <li><b>Siang</b>: periksa antrean motor. Bandingkan STNK dengan data pabrik, gunakan titik periksa yang terbatas, lalu putuskan: Loloskan, Tilang, atau Amankan.</li>
          <li><b>Malam</b>: rekap skor, benar dan salah, plus penjelasan kenapa.</li>
        </ol>
        <p className="muted">Game berjalan 5 hari kerja. Data pabrik dan kejadian dalam game ini fiktif, hanya untuk pembelajaran.</p>
        <button className="btn primary big" onClick={onStart}>Mulai bertugas</button>
      </div>
    </div>
  )
}

export function Briefing({ dayCfg, onOpen }) {
  return (
    <div className="screen center">
      <div className="paper memo">
        <div className="badge">PAGI • BRIEFING</div>
        <h2>Hari {dayCfg.day} <span>{dayCfg.name}, {dayCfg.date}</span></h2>
        <p className="lead">{dayCfg.briefing}</p>
        <div className="facts">
          <div><small>Antrean</small><b>{dayCfg.count} motor</b></div>
          <div><small>Titik periksa per motor</small><b>{dayCfg.points} dari 5</b></div>
          <div><small>Batas waktu per motor</small><b>{dayCfg.patience} detik</b></div>
        </div>
        <p className="focus">Fokus hari ini: {dayCfg.focus}</p>
        <button className="btn primary big" onClick={onOpen}>Buka pos</button>
      </div>
    </div>
  )
}

const KIND_ICON = { correct: '✓', missed: '✗', falsepos: '✗', under: '!', over: '!', timeout: '⏱' }

export function Recap({ dayCfg, result, stats, tip, last, onNext }) {
  const recs = result.records
  const good = recs.filter((r) => r.res.kind === 'correct').length
  return (
    <div className="screen scroll">
      <div className="paper recap">
        <div className="badge">MALAM • REKAP HARI {dayCfg.day}</div>
        <h2>{good} dari {recs.length} keputusan tepat</h2>
        <div className="facts">
          <div><small>Skor hari ini</small><b>{result.score}</b></div>
          <div><small>Total skor</small><b>{stats.score}</b></div>
          <div><small>Reputasi</small><b>{stats.rep}</b></div>
          <div><small>Kepercayaan</small><b>{stats.trust}</b></div>
        </div>

        <div className="tip">
          <b>Tahukah Anda?</b>
          <p>{tip}</p>
        </div>

        <div className="rc-list">
          {recs.map((r, i) => {
            const c = r.c
            return (
              <article className={`rc ${r.res.kind}`} key={c.id}>
                <header>
                  <span className="rc-ico">{KIND_ICON[r.res.kind]}</span>
                  <div>
                    <b>{i + 1}. {c.stnk.tipe}, {c.stnk.plat}</b>
                    <small>{c.stnk.nama} • {c.statement}</small>
                  </div>
                  <span className={`rc-sc ${r.res.score >= 0 ? 'pos' : 'neg'}`}>{r.res.score >= 0 ? '+' : ''}{r.res.score}</span>
                </header>
                <p className="rc-line">
                  {r.choice
                    ? <>Keputusan Anda: <b>{ACTIONS[r.choice].label}</b>. Seharusnya: <b>{ACTIONS[c.expected].label}</b>. <em>{r.res.label}</em></>
                    : <>Tidak ada keputusan (waktu habis). Seharusnya: <b>{ACTIONS[c.expected].label}</b>.</>}
                </p>
                <ul>
                  {c.flaws.length === 0 && c.legal.length === 0 && (
                    <li>Motor bersih. Semua dokumen cocok dengan data pabrik dan fisik.</li>
                  )}
                  {c.flaws.map((f) => {
                    const hit = r.found.includes(f)
                    const F = FLAWS[f]
                    return (
                      <li key={f}>
                        <span className={`pill ${hit ? 'ok' : 'bad'}`}>{hit ? 'ditemukan' : 'terlewat'}</span>
                        <b> {F.title}.</b> {F.why}
                        {!hit && <span className="how"> Cara menemukan: {F.how}</span>}
                      </li>
                    )
                  })}
                  {c.legal.map((l) => (
                    <li key={l}><span className="pill legal">legal</span> <b>{LEGAL[l].title}.</b> {LEGAL[l].why}</li>
                  ))}
                </ul>
                {r.used.length > 0 && (
                  <small className="rc-used">Titik diperiksa: {r.used.map(pointTitle).join(', ')}</small>
                )}
              </article>
            )
          })}
        </div>

        <button className="btn primary big" onClick={onNext}>
          {last ? 'Lihat pangkat akhir' : 'Lanjut ke hari berikutnya'}
        </button>
      </div>
    </div>
  )
}

export function End({ history, stats, gameOver, onRestart }) {
  const all = history.flatMap((h) => h.records)
  const good = all.filter((r) => r.res.kind === 'correct').length
  const missed = all.filter((r) => r.res.kind === 'missed').length
  const falsepos = all.filter((r) => r.res.kind === 'falsepos').length
  const pct = all.length ? Math.round((good / all.length) * 100) : 0
  const rank = [...RANKS].reverse().find((r) => pct >= r.min)
  const tip = TIPS[0]
  return (
    <div className="screen center">
      <div className="paper intro">
        <div className="badge">{gameOver ? 'DIMUTASI DARI POS' : 'AKHIR PEKAN'}</div>
        <h1 className="rank">{rank.title}</h1>
        <p className="lead">
          {gameOver
            ? 'Reputasi atau kepercayaan Anda habis sebelum pekan berakhir. '
            : ''}
          {rank.text}
        </p>
        <div className="facts">
          <div><small>Keputusan tepat</small><b>{good} / {all.length} ({pct}%)</b></div>
          <div><small>Kecolongan</small><b>{missed}</b></div>
          <div><small>Motor bersih ditolak</small><b>{falsepos}</b></div>
          <div><small>Skor akhir</small><b>{stats.score}</b></div>
        </div>
        <div className="tip"><b>Ingat selalu</b><p>{tip}</p></div>
        <button className="btn primary big" onClick={onRestart}>Main lagi</button>
      </div>
    </div>
  )
}
