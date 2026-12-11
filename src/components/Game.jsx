import { useState, useEffect, useMemo, useCallback } from 'react'
import { CATALOG, POINTS, ACTIONS } from '../game/data'
import {
  inspect, judge, TIMEOUT_RESULT, flawForField, suspicionLevel, SUSPICION_LABEL, fmtDate, FLAWS,
} from '../game/rules'

const clamp = (n) => Math.max(0, Math.min(100, n))

const ROWS = [
  { key: 'tipe', label: 'Merek / Tipe', mark: true },
  { key: 'tahun', label: 'Tahun', mark: true },
  { key: 'warna', label: 'Warna', mark: false },
  { key: 'cc', label: 'Kapasitas mesin', mark: true },
  { key: 'rangka', label: 'No. rangka', mark: true },
  { key: 'mesin', label: 'No. mesin', mark: true },
  { key: 'nama', label: 'Nama pemilik', mark: true },
  { key: 'plat', label: 'Plat nomor', mark: false },
  { key: 'pajak', label: 'Pajak berlaku s/d', mark: true },
  { key: 'stnk', label: 'STNK berlaku s/d', mark: true },
]

function stnkValue(c, key) {
  const s = c.stnk
  if (key === 'cc') return `${s.cc} cc`
  if (key === 'pajak' || key === 'stnk') return fmtDate(s[key])
  return String(s[key])
}

function factoryRow(c, key, tab, today, dayLabel) {
  const m = CATALOG[tab]
  switch (key) {
    case 'tipe': return { label: 'Tipe terdaftar', value: tab }
    case 'tahun': return { label: 'Masa produksi', value: `${m.years[0]} - ${m.years[1]}` }
    case 'warna': return { label: 'Warna tersedia', value: m.colors.join(', ') }
    case 'cc': return { label: 'Kapasitas mesin', value: `${m.cc} cc` }
    case 'rangka': return { label: 'Format no. rangka', value: `${m.frame}.. (16 karakter)` }
    case 'mesin': return { label: 'Format no. mesin', value: `${m.engine}-....... ` }
    case 'nama': return { label: 'KTP pengemudi', value: c.ktp }
    case 'plat': return { label: 'Plat', value: 'dicek di fisik motor' }
    case 'pajak': return { label: 'Hari ini', value: today }
    default: return { label: 'Hari ini', value: `${dayLabel}` }
  }
}

export default function Game({ dayCfg, queue, stats, onDayEnd, onHelp }) {
  const total = queue.length
  const [idx, setIdx] = useState(0)
  const [used, setUsed] = useState({})
  const [marks, setMarks] = useState({})
  const [found, setFound] = useState([])
  const [log, setLog] = useState([])
  const [revealed, setRevealed] = useState(false)
  const [timeLeft, setTimeLeft] = useState(dayCfg.patience)
  const [feedback, setFeedback] = useState(null)
  const [records, setRecords] = useState([])
  const [local, setLocal] = useState({ score: 0, rep: stats.rep, trust: stats.trust })
  const [shake, setShake] = useState('')
  const [toast, setToast] = useState('')
  const [tab, setTab] = useState(queue[0].factoryKey || Object.keys(CATALOG)[0])
  const [helpOpen, setHelpOpen] = useState(false)

  const c = queue[idx]
  const today = fmtDate(dayCfg.iso)
  const dayLabel = `${dayCfg.name}, ${today}`
  const pointsLeft = dayCfg.points - Object.keys(used).length
  const sus = suspicionLevel(found.length)

  const flash = useCallback((msg) => {
    setToast(msg)
    setTimeout(() => setToast(''), 2200)
  }, [])

  const paused = !!feedback || helpOpen
  useEffect(() => {
    if (paused) return undefined
    const t = setInterval(() => setTimeLeft((v) => Math.max(0, v - 0.2)), 200)
    return () => clearInterval(t)
  }, [paused])

  const finishMotor = useCallback((choice, res, extra = {}) => {
    const next = {
      score: local.score + res.score,
      rep: clamp(local.rep + res.rep + (res.kind === 'correct' ? 2 : 0)),
      trust: clamp(local.trust + res.trust + (res.kind === 'correct' ? 2 : 0)),
    }
    setLocal(next)
    setRecords((r) => [...r, {
      c, choice, res, found: [...found], used: Object.keys(used), ...extra,
    }])
    setFeedback({ choice, res, ...extra, over: next.rep <= 0 || next.trust <= 0 })
  }, [c, found, used, local])

  useEffect(() => {
    if (timeLeft <= 0 && !feedback) finishMotor(null, TIMEOUT_RESULT, { bonus: 0 })
  }, [timeLeft, feedback, finishMotor])

  const markRow = (row) => {
    if (feedback || !row.mark || marks[row.key]) return
    const flaw = flawForField(c, row.key)
    if (flaw) {
      setMarks((m) => ({ ...m, [row.key]: 'ok' }))
      setFound((f) => (f.includes(flaw) ? f : [...f, flaw]))
      setLog((l) => [...l, { title: `Ditandai: ${row.label}`, lines: [{ tone: 'bad', t: `${row.label} pada STNK tidak cocok.` }] }])
    } else {
      setMarks((m) => ({ ...m, [row.key]: 'no' }))
      setTimeLeft((t) => Math.max(0, t - 3))
      setShake(row.key)
      setTimeout(() => setShake(''), 400)
      flash('Bagian itu cocok. Waktu terbuang 3 detik.')
    }
  }

  const doInspect = (pt) => {
    if (feedback || used[pt.id] || pointsLeft <= 0) return
    const r = inspect(c, pt.id, dayCfg.iso)
    setUsed((u) => ({ ...u, [pt.id]: true }))
    setFound((f) => [...f, ...r.finds.filter((x) => !f.includes(x))])
    setLog((l) => [...l, { title: pt.title, lines: r.lines }])
    if (pt.id === 'bodi') setRevealed(true)
  }

  const decide = (choice) => {
    if (feedback) return
    const res = judge(c, choice)
    let bonus = 0
    if (res.kind === 'correct') {
      bonus = pointsLeft + Math.round((5 * timeLeft) / dayCfg.patience)
      res.score += bonus
    }
    finishMotor(choice, res, { bonus })
  }

  const next = () => {
    const over = feedback.over
    if (idx + 1 >= total || over) {
      onDayEnd({ records, score: local.score, rep: local.rep, trust: local.trust, gameOver: over })
      return
    }
    const n = queue[idx + 1]
    setIdx(idx + 1)
    setUsed({})
    setMarks({})
    setFound([])
    setLog([])
    setRevealed(false)
    setTimeLeft(dayCfg.patience)
    setFeedback(null)
    setTab(n.factoryKey || Object.keys(CATALOG)[0])
  }

  const pct = (timeLeft / dayCfg.patience) * 100
  const m = CATALOG[tab]
  const viewingOther = tab !== c.stnk.tipe
  const waiting = total - idx - 1
  const lastFlaws = useMemo(() => c.flaws.map((f) => FLAWS[f]), [c])

  return (
    <div className="booth">
      {/* ===== JENDELA POS ===== */}
      <section className="win" style={{ '--sbg': c.bg }}>
        <div className="sky" /><div className="far" /><div className="road" />
        <div className="art-scene" />
        <div className="shadow" />
        <img
          key={c.id}
          className="motor"
          src={c.img}
          alt="Kendaraan yang diperiksa"
          style={{ filter: revealed ? (c.imgFilter || 'none') : 'grayscale(.9) contrast(.92) brightness(.97)' }}
        />
        <div className="queue" title="Kendaraan yang masih menunggu">
          {Array.from({ length: waiting }).map((_, i) => <i key={i} />)}
        </div>

        <div className="bubble">
          <b>{c.ktp} <span className={`mood m${sus}`}>{SUSPICION_LABEL[sus]}</span></b>
          <p>“{c.statement}”{c.pressure && <em> “{c.pressure}”</em>}</p>
        </div>

        <div className="frame" />
        <div className="art-frame" />

        <header className="tags">
          <div className="tag-chip day"><b>HARI {dayCfg.day}</b><span>{dayCfg.name}</span></div>
          <div className="tag-chip"><small>antrean</small><b>{idx + 1}/{total}</b></div>
          <div className="tag-chip"><small>skor</small><b>{stats.score + local.score}</b></div>
          <div className="tag-chip gauges">
            <label>reputasi<i><u className={local.rep < 40 ? 'low' : ''} style={{ width: `${local.rep}%` }} /></i></label>
            <label>percaya<i><u className={local.trust < 40 ? 'low' : ''} style={{ width: `${local.trust}%` }} /></i></label>
          </div>
          <button className="btn-help" onClick={() => setHelpOpen(true)} title="Panduan">?</button>
        </header>
        <div className="timebar" title={`${Math.ceil(timeLeft)} detik`}>
          <i className={pct < 25 ? 'low' : ''} style={{ width: `${pct}%` }} />
          <span>{Math.ceil(timeLeft)}″</span>
        </div>
        <div className="cap">{revealed ? 'warna asli terlihat dari dekat' : 'berdebu & jauh, warna belum pasti'}</div>
      </section>

      {/* ===== MEJA KERJA ===== */}
      <section className="desk">
        <div className="art-desk" />

        <aside className="note">
          <h4>catatan</h4>
          {log.length === 0 && <p className="blank">Belum ada temuan. Cocokkan STNK dengan buku pabrik, coret yang janggal, pakai alat periksa.</p>}
          {log.map((e, i) => (
            <div className="n-entry" key={i}>
              <b>{e.title}</b>
              {e.lines.map((l, j) => <p key={j} className={`t-${l.tone}`}>{l.t}</p>)}
            </div>
          ))}
        </aside>

        <article className="doc stnk-doc">
          <h3>STNK <small>klik baris yang tidak cocok</small></h3>
          {ROWS.map((r) => {
            const mk = marks[r.key]
            return (
              <button
                key={r.key}
                className={`row ${r.mark ? 'markable' : ''} ${mk === 'ok' ? 'hit' : ''} ${mk === 'no' ? 'miss' : ''} ${shake === r.key ? 'shake' : ''}`}
                onClick={() => markRow(r)}
                disabled={!r.mark || !!mk || !!feedback}
              >
                <span className="lab">{r.label}</span>
                <span className="val">{stnkValue(c, r.key)}</span>
                <span className="tag">{mk === 'ok' ? 'TIDAK COCOK' : mk === 'no' ? 'cocok' : ''}</span>
              </button>
            )
          })}
        </article>

        <article className="doc book-doc">
          <h3>
            Buku Pabrik
            <span className="tabs">
              {Object.keys(CATALOG).map((k) => (
                <button key={k} className={k === tab ? 'on' : ''} onClick={() => setTab(k)}>{k}</button>
              ))}
            </span>
          </h3>
          {viewingOther && (
            <div className="warn-line">
              {c.factoryKey
                ? `Entri yang dibuka bukan tipe di STNK (${c.stnk.tipe}).`
                : `Tidak ada entri "${c.stnk.tipe}" di buku pabrik.`}
            </div>
          )}
          {ROWS.map((r) => {
            const f = factoryRow(c, r.key, tab, today, dayLabel)
            return (
              <div className="row static" key={r.key}>
                <span className="lab">{f.label}</span>
                <span className="val">{f.value}</span>
              </div>
            )
          })}
          <div className="std"><b>Standar pabrik:</b> Ban {m.tire}. Lampu: {m.light}. Knalpot: {m.exhaust}.</div>
        </article>

        <div className="tools">
          <span className="tools-l">alat periksa <em>{Array.from({ length: dayCfg.points }).map((_, i) => <i key={i} className={i < pointsLeft ? 'on' : ''} />)}</em></span>
          {POINTS.map((p) => (
            <button
              key={p.id}
              className={`tool ${used[p.id] ? 'done' : ''}`}
              onClick={() => doInspect(p)}
              disabled={!!used[p.id] || pointsLeft <= 0 || !!feedback}
              title={p.desc}
            >
              <span>{p.icon}</span>{p.title}
            </button>
          ))}
        </div>

        <div className="stamps">
          {Object.entries(ACTIONS).map(([k, a]) => (
            <button key={k} className={`stampbtn ${k}`} onClick={() => decide(k)} disabled={!!feedback}>
              <b>{a.label}</b><small>{a.hint}</small>
            </button>
          ))}
        </div>
      </section>

      {toast && <div className="toast">{toast}</div>}

      {/* ================= UMPAN BALIK ================= */}
      {feedback && (
        <div className="overlay">
          <div className={`fb ${feedback.res.kind}`}>
            <div className="stamp">{feedback.res.label}</div>
            <p className="fb-line">
              {feedback.choice
                ? <>Keputusan Anda: <b>{ACTIONS[feedback.choice].label}</b>. Seharusnya: <b>{ACTIONS[c.expected].label}</b>.</>
                : <>Antrean menumpuk karena terlalu lama memeriksa. Motor berlalu tanpa keputusan.</>}
            </p>
            <ul className="fb-why">
              {lastFlaws.length === 0 && <li>Motor ini bersih. Semua dokumen cocok dengan data pabrik dan fisiknya.</li>}
              {lastFlaws.map((f, i) => <li key={i}><b>{f.title}.</b> {f.why}</li>)}
            </ul>
            <div className="chips">
              <span className={feedback.res.score >= 0 ? 'pos' : 'neg'}>Skor {feedback.res.score >= 0 ? '+' : ''}{feedback.res.score}</span>
              {feedback.res.rep !== 0 && <span className="neg">Reputasi {feedback.res.rep}</span>}
              {feedback.res.trust !== 0 && <span className="neg">Kepercayaan {feedback.res.trust}</span>}
              {feedback.res.kind === 'correct' && <span className="pos">Bonus efisiensi +{feedback.bonus}</span>}
            </div>
            {feedback.over && <p className="over">Reputasi atau kepercayaan Anda habis. Anda dimutasi dari pos ini.</p>}
            <button className="btn primary" onClick={next}>
              {feedback.over ? 'Lihat rekap' : idx + 1 >= total ? 'Akhiri jaga hari ini' : 'Motor berikutnya'}
            </button>
          </div>
        </div>
      )}

      {helpOpen && (
        <div className="overlay" onClick={() => setHelpOpen(false)}>
          <div className="fb help" onClick={(e) => e.stopPropagation()}>
            <div className="stamp neutral">PANDUAN KEPUTUSAN</div>
            <ul className="fb-why">
              <li><b>LOLOSKAN</b>: dokumen dan fisik cocok. Aksesori legal (stiker, spion custom, lampu LED standar) tidak boleh ditolak.</li>
              <li><b>TILANG</b>: pelanggaran administratif dan modifikasi: pajak mati, STNK habis, nama tidak cocok, plat beda, warna beda, knalpot bising, lampu atau ban tidak standar.</li>
              <li><b>AMANKAN</b>: dugaan dokumen palsu atau motor curian: tipe tidak ada di katalog, kapasitas atau tahun mustahil, nomor rangka/mesin dikikir atau berbeda.</li>
              <li>Jika ada beberapa kejanggalan, pilih yang paling berat (Amankan lebih berat dari Tilang).</li>
              <li>Titik periksa terbatas, dan waktu per motor terus berjalan. Jangan terpancing bujukan pengemudi.</li>
            </ul>
            <button className="btn primary" onClick={() => { setHelpOpen(false); onHelp?.() }}>Mengerti</button>
          </div>
        </div>
      )}
    </div>
  )
}
