import { ACTIONS, GAME_TODAY } from '../game/stnkData'
import { SHIFT_SIZE, gradeFor } from '../game/scoring'

const ACTION_STYLE = {
  loloskan: { ring: 'border-emerald-400', text: 'text-emerald-300', bg: 'bg-emerald-500/15' },
  tilang: { ring: 'border-amber-400', text: 'text-amber-300', bg: 'bg-amber-500/15' },
  amankan: { ring: 'border-rose-400', text: 'text-rose-300', bg: 'bg-rose-500/15' },
}

const RULES = [
  ['LOLOSKAN', 'bg-emerald-500/20 text-emerald-300', 'Dokumen dan fisik cocok, pajak dan STNK masih berlaku.'],
  ['TILANG', 'bg-amber-500/20 text-amber-300', 'Pelanggaran administratif: pajak mati, STNK habis, pelat tidak sama dengan STNK, CC mesin fisik beda dari STNK (bore up).'],
  ['AMANKAN', 'bg-rose-500/20 text-rose-300', 'Dugaan dokumen palsu atau motor curian: tahun mustahil, nomor rangka janggal, STNK bukan milik motor itu, CC di STNK beda dari buku pabrik.'],
]

function RuleList() {
  return (
    <ul className="space-y-2 text-sm text-slate-200">
      {RULES.map(([name, badge, text]) => (
        <li key={name} className="flex gap-3">
          <span className={`mt-0.5 h-fit shrink-0 rounded px-2 py-0.5 text-[11px] font-bold tracking-wider ${badge}`}>
            {name}
          </span>
          <span>{text}</span>
        </li>
      ))}
    </ul>
  )
}

export function StartScreen({ onStart }) {
  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
      <div className="max-h-full w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-700 bg-slate-900 p-6 text-slate-100 shadow-2xl">
        <p className="text-xs font-semibold tracking-[0.25em] text-amber-400 uppercase">Simulasi Edukasi</p>
        <h1 className="mt-1 text-3xl font-black tracking-wide uppercase">Tukang Tilang</h1>
        <p className="mt-3 text-sm text-slate-300">
          Anda petugas di pos pemeriksaan. Motor datang satu per satu dan pengendaranya turun menghadap Anda.
          Periksa STNK, lihat motor dari empat sisi, dengarkan keterangan pengendara, lalu putuskan.
          Satu shift berisi <b className="text-white">{SHIFT_SIZE} motor</b>.
        </p>
        <div className="mt-4 rounded-xl border border-slate-700/70 bg-slate-950/50 p-4">
          <RuleList />
        </div>
        <ol className="mt-4 list-decimal space-y-1 pl-5 text-sm text-slate-300">
          <li>Klik <b className="text-white">Buka STNK</b>, lalu tandai baris yang janggal.</li>
          <li>Putar sisi motor dengan panah kiri/kanan. Bandingkan pelat fisik dengan STNK.</li>
          <li>Buka <b className="text-white">Buku Pabrik</b> dan klik <b className="text-white">Cek Mesin</b>, lalu bandingkan CC-nya. Tandai baris Kapasitas Mesin jika tidak cocok.</li>
          <li>Klik <b className="text-white">Tanya Pengendara</b> kalau ada yang mencurigakan.</li>
          <li>Pilih <b className="text-white">Loloskan, Tilang, atau Amankan</b>.</li>
        </ol>
        <p className="mt-3 text-xs text-slate-400">
          Tanggal hari ini di game: <b className="text-slate-200">{GAME_TODAY}</b>. Semua nama dan data fiktif.
        </p>
        <button
          type="button"
          onClick={onStart}
          className="mt-5 w-full rounded-xl bg-amber-400 py-3 text-base font-extrabold tracking-wider text-slate-950 uppercase transition hover:bg-amber-300"
        >
          Mulai Shift
        </button>
        <p className="mt-2 text-center text-[11px] text-slate-500">Nyalakan suara untuk pengalaman terbaik.</p>
      </div>
    </div>
  )
}

export function HelpModal({ onClose }) {
  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4" onClick={onClose}>
      <div
        className="w-full max-w-lg rounded-2xl border border-slate-700 bg-slate-900 p-5 text-slate-100 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="mb-3 text-lg font-bold">Panduan Keputusan</h2>
        <RuleList />
        <p className="mt-3 text-xs text-slate-400">
          Bila ada beberapa kejanggalan, pilih yang paling berat: Amankan lebih berat dari Tilang.
          Tanggal hari ini: {GAME_TODAY}.
        </p>
        <button
          type="button"
          onClick={onClose}
          className="mt-4 w-full rounded-lg bg-amber-400 py-2 text-sm font-bold text-slate-950 hover:bg-amber-300"
        >
          Mengerti
        </button>
      </div>
    </div>
  )
}

export function FeedbackOverlay({ result, vehicleLabel, plate, isLast, onNext }) {
  const style = ACTION_STYLE[result.expected]
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs">
      <div className="max-h-full w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-700 bg-slate-900 p-5 text-slate-100 shadow-2xl">
        <div
          className={`mx-auto w-fit -rotate-2 rounded-md border-4 px-5 py-1 text-2xl font-black tracking-[0.2em] ${
            result.correct ? 'border-emerald-400 text-emerald-300' : 'border-rose-400 text-rose-300'
          }`}
        >
          {result.correct ? 'BENAR' : 'SALAH'}
        </div>

        <p className="mt-3 text-center text-xs text-slate-400">
          {vehicleLabel} · <span className="font-mono">{plate}</span>
        </p>
        <p className="mt-1 text-center text-sm">
          Keputusan Anda: <b>{ACTIONS[result.chosen].label}</b>
          {!result.correct && (
            <>
              {' '}· Seharusnya: <b className={style.text}>{ACTIONS[result.expected].label}</b>
            </>
          )}
        </p>

        <p className={`mt-3 rounded-lg border ${style.ring} ${style.bg} p-3 text-sm leading-relaxed`}>{result.reason}</p>

        {(result.hits.length > 0 || result.missed.length > 0 || result.falseFlags.length > 0) && (
          <ul className="mt-3 space-y-1 text-xs">
            {result.hits.map((f) => (
              <li key={`h-${f}`} className="text-emerald-300">✓ Terdeteksi: {f}</li>
            ))}
            {result.missed.map((f) => (
              <li key={`m-${f}`} className="text-amber-300">• Terlewat: {f}</li>
            ))}
            {result.falseFlags.map((f) => (
              <li key={`f-${f}`} className="text-rose-300">✗ Salah tandai: {f}</li>
            ))}
          </ul>
        )}

        <div className="mt-3 rounded-lg bg-slate-950/60 p-3 text-xs">
          {result.breakdown.map(([label, value]) => (
            <div key={label} className="flex justify-between py-0.5">
              <span className="text-slate-300">{label}</span>
              <span className={`font-mono ${value >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>
                {value >= 0 ? '+' : ''}{value}
              </span>
            </div>
          ))}
          <div className="mt-1 flex justify-between border-t border-slate-700 pt-1 font-bold">
            <span>Total</span>
            <span className={`font-mono ${result.points >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>
              {result.points >= 0 ? '+' : ''}{result.points}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onNext}
          className="mt-4 w-full rounded-xl bg-amber-400 py-2.5 text-sm font-extrabold tracking-wider text-slate-950 uppercase hover:bg-amber-300"
        >
          {isLast ? 'Lihat Hasil Shift' : 'Lanjut ke Motor Berikutnya'}
        </button>
      </div>
    </div>
  )
}

export function ResultScreen({ game, onRestart }) {
  const grade = gradeFor(game.correct, game.decided)
  const accuracy = game.decided ? Math.round((game.correct / game.decided) * 100) : 0
  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm">
      <div className="max-h-full w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-700 bg-slate-900 p-6 text-center text-slate-100 shadow-2xl">
        <p className="text-xs font-semibold tracking-[0.25em] text-amber-400 uppercase">Shift Selesai</p>
        <h2 className="mt-1 text-3xl font-black uppercase">{grade.title}</h2>
        <p className="mt-1 text-sm text-slate-300">{grade.note}</p>

        <div className="mt-5 grid grid-cols-2 gap-3 text-left sm:grid-cols-4">
          {[
            ['Skor', game.score],
            ['Akurasi', `${accuracy}%`],
            ['Benar', `${game.correct}/${game.decided}`],
            ['Beruntun terbaik', `${game.bestStreak}x`],
          ].map(([label, value]) => (
            <div key={label} className="rounded-lg bg-slate-950/60 p-3">
              <div className="text-[10px] tracking-wider text-slate-400 uppercase">{label}</div>
              <div className="mt-0.5 font-mono text-xl font-bold">{value}</div>
            </div>
          ))}
        </div>

        <div className="mt-4 max-h-40 space-y-1 overflow-y-auto text-left text-xs">
          {game.log.map((row) => (
            <div key={row.n} className="flex items-center justify-between rounded bg-slate-800/70 px-2.5 py-1">
              <span className="truncate text-slate-300">
                #{row.n} · {row.label}
              </span>
              <span className={row.correct ? 'text-emerald-300' : 'text-rose-300'}>
                {ACTIONS[row.chosen].label}{!row.correct && ` → ${ACTIONS[row.expected].label}`}
              </span>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={onRestart}
          className="mt-5 w-full rounded-xl bg-amber-400 py-3 text-sm font-extrabold tracking-wider text-slate-950 uppercase hover:bg-amber-300"
        >
          Main Lagi
        </button>
      </div>
    </div>
  )
}
