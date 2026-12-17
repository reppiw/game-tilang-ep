import { ACTIONS, GAME_TODAY } from '../game/stnkData'
import { SHIFT_SIZE, summarizeShiftPerformance } from '../game/scoring'
import CloseButton from './CloseButton'

const ACTION_STYLE = {
  loloskan: { ring: 'border-emerald-400', text: 'text-emerald-300', bg: 'bg-emerald-500/15' },
  tilang: { ring: 'border-amber-400', text: 'text-amber-300', bg: 'bg-amber-500/15' },
  amankan: { ring: 'border-rose-400', text: 'text-rose-300', bg: 'bg-rose-500/15' },
}

const RULES = [
  ['PEMERIKSAAN SELESAI', 'bg-emerald-500/20 text-emerald-300', 'Pemeriksaan selesai dan tidak ditemukan ketidaksesuaian. Dokumen, buku data pabrik, dan fisik cocok (termasuk modifikasi legal seperti spion custom standar, stiker, atau LED SNI).'],
  ['PEMERIKSAAN LANJUTAN', 'bg-amber-500/20 text-amber-300', 'Membutuhkan pemeriksaan lanjutan: pajak mati, STNK habis, pelat tidak sama dengan STNK, CC bore up, atau knalpot/lampu melanggar aturan.'],
  ['RUJUK PETUGAS BERWENANG', 'bg-rose-500/20 text-rose-300', 'Perlu dirujuk kepada petugas berwenang: dugaan STNK palsu, nomor rangka janggal/dikikir, tipe motor tidak cocok, atau data tidak sesuai buku data pabrik.'],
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

export function StartScreen({ progression, onStart, onResetProgression, tutorialEnabled, onTutorialChange }) {
  const day = progression?.day ?? 1
  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
      <div className="max-h-full w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-700 bg-slate-900 p-6 text-slate-100 shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold tracking-[0.25em] text-amber-400 uppercase">Simulasi Edukasi</p>
          <span className="rounded-md border border-amber-400/40 bg-amber-500/15 px-2.5 py-0.5 font-mono text-xs font-bold text-amber-300">
            Hari Kerja #{day}
          </span>
        </div>
        <h1 className="mt-1 text-3xl font-black tracking-wide uppercase">Tukang Tilang</h1>
        <p className="mt-3 text-sm text-slate-300">
          Anda petugas di pos pemeriksaan. Motor datang satu per satu dan pengendaranya turun menghadap Anda.
          Periksa STNK, cocokkan dengan buku data pabrik, lihat motor dari empat sisi, dengarkan keterangan pengendara, lalu putuskan.
          Satu shift berisi <b className="text-white">{SHIFT_SIZE} motor</b>. Penilaian mengutamakan <b className="text-amber-300">ketelitian dan kelengkapan pemeriksaan</b>, bukan kecepatan.
        </p>
        {progression?.totalInspected > 0 && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-700/80 bg-slate-950/60 px-3 py-2 text-xs text-slate-300">
            <span>
              Progres tersimpan: <b className="text-white">{progression.totalInspected}</b> motor ·{' '}
              <b className="text-emerald-300">{progression.totalCorrect}</b> tepat · Skor terbaik{' '}
              <b className="text-amber-300">{progression.bestShiftScore ?? 0}</b>
            </span>
            {onResetProgression && (
              <button
                type="button"
                onClick={onResetProgression}
                className="text-[11px] font-semibold text-rose-300 underline hover:text-rose-200"
              >
                Reset Progres
              </button>
            )}
          </div>
        )}
        <div className="mt-4 rounded-xl border border-slate-700/70 bg-slate-950/50 p-4">
          <RuleList />
        </div>
        <ol className="mt-4 list-decimal space-y-1 pl-5 text-sm text-slate-300">
          <li>Klik <b className="text-white">STNK</b> yang diberikan pengendara, lalu seret mouse untuk memutarnya.</li>
          <li>Klik <b className="text-white">papan cek</b> di meja, lalu jawab tiap pertanyaan dengan tanda sesuai atau janggal berdasarkan STNK dan motor.</li>
          <li>Klik <b className="text-white">kendaraan</b>, lalu seret mouse untuk memutarnya. Bandingkan pelat fisik dengan STNK dan lihat modifikasinya.</li>
          <li>Buka <b className="text-white">Buku Pabrik</b> dan klik <b className="text-white">Cek Mesin</b>, lalu bandingkan CC-nya. Tandai baris Kapasitas Mesin jika tidak cocok.</li>
          <li>Klik <b className="text-white">Tanya Pengendara</b> kalau ada yang mencurigakan.</li>
          <li>Klik <b className="text-white">Buat Keputusan</b>. Di sana ada <b className="text-white">Cek Ulang Catatan</b> dan <b className="text-white">Cek Ulang STNK</b> sebelum memilih keputusan.</li>
        </ol>
        <p className="mt-3 text-xs text-slate-400">
          Tanggal hari ini di game: <b className="text-slate-200">{GAME_TODAY}</b>. Semua nama dan data fiktif.
        </p>
        <button
          type="button"
          onClick={onStart}
          className="mt-5 w-full rounded-xl bg-amber-400 py-3 text-base font-extrabold tracking-wider text-slate-950 uppercase transition hover:bg-amber-300"
        >
          Mulai Hari Kerja #{day}
        </button>
        {onTutorialChange && (
          <label className="mt-3 flex cursor-pointer items-center gap-2 rounded-lg border border-slate-700 bg-slate-950/50 px-3 py-2 text-xs text-slate-200">
            <input
              type="checkbox"
              checked={Boolean(tutorialEnabled)}
              onChange={(e) => onTutorialChange(e.target.checked)}
              className="h-4 w-4 accent-amber-400"
            />
            <span>
              <b className="text-white">Main dengan panduan tutorial</b> (dipandu langkah demi langkah di motor pertama, bisa dilewati kapan saja)
            </span>
          </label>
        )}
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
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="text-lg font-bold">Panduan Keputusan</h2>
          <CloseButton onClick={onClose} title="Tutup Panduan" />
        </div>
        <RuleList />
        <p className="mt-3 text-xs text-slate-400">
          Bila ada beberapa kejanggalan, pilih yang paling berat: Amankan lebih berat dari Tilang.
          Tanggal hari ini: {GAME_TODAY}.
        </p>
      </div>
    </div>
  )
}

export function FeedbackOverlay({ result, vehicleLabel, plate, isLast, onNext }) {
  const style = ACTION_STYLE[result.expected]
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-xs">
      <div className="max-h-full w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-700 bg-slate-900 p-5 text-slate-100 shadow-2xl">
        <div
          className={`mx-auto w-fit -rotate-2 rounded-md border-4 px-5 py-1 text-xl font-black tracking-[0.15em] ${
            result.correct ? 'border-emerald-400 text-emerald-300' : 'border-rose-400 text-rose-300'
          }`}
        >
          {result.correct ? 'KEPUTUSAN SESUAI' : 'KEPUTUSAN TIDAK SESUAI'}
        </div>

        <p className="mt-3 text-center text-xs text-slate-400">
          {vehicleLabel} · <span className="font-mono">{plate}</span>
        </p>
        <div className="mt-2 rounded-lg bg-slate-950/60 p-3 text-center text-xs">
          <p>
            Keputusan Anda: <b className="text-white">{ACTIONS[result.chosen].fullLabel}</b>
          </p>
          {!result.correct && (
            <p className="mt-1">
              Seharusnya: <b className={style.text}>{ACTIONS[result.expected].fullLabel}</b>
            </p>
          )}
        </div>

        <div className={`mt-3 rounded-lg border ${style.ring} ${style.bg} p-3 text-xs leading-relaxed`}>
          <div className="mb-1 text-[10px] font-bold tracking-wider uppercase opacity-80">Alasan Keputusan</div>
          <p>{result.reason}</p>
        </div>

        {result.education && (
          <div className="mt-2.5 rounded-lg border border-sky-500/40 bg-sky-500/10 p-3 text-xs leading-relaxed text-sky-100">
            <div className="mb-1 text-[10px] font-bold tracking-wider text-sky-300 uppercase">Penjelasan Edukatif</div>
            <p>{result.education}</p>
          </div>
        )}

        <div className="mt-3 rounded-lg border border-slate-700/70 bg-slate-950/40 p-3 text-xs">
          <div className="mb-1.5 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
            Evaluasi Temuan Pemeriksaan
          </div>
          {result.hits.length === 0 && result.missed.length === 0 && result.falseFlags.length === 0 ? (
            <p className="text-slate-400">Tidak ada ketidaksesuaian pada kasus ini dan tidak ada salah tandai.</p>
          ) : (
            <ul className="space-y-1">
              {result.hits.map((f) => (
                <li key={`h-${f}`} className="text-emerald-300">✓ Berhasil ditemukan: {f}</li>
              ))}
              {result.missed.map((f) => (
                <li key={`m-${f}`} className="text-amber-300">• Temuan terlewat: {f}</li>
              ))}
              {result.falseFlags.map((f) => (
                <li key={`f-${f}`} className="text-rose-300">✗ Salah tandai (bukan pelanggaran): {f}</li>
              ))}
            </ul>
          )}
          {result.note && (
            <p className="mt-2 border-t border-slate-800 pt-1.5 text-[11px] text-slate-300">
              <span className="font-semibold text-slate-400">Catatan Anda:</span> {result.note}
            </p>
          )}
        </div>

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

export function ResultScreen({ game, progression, onRestart }) {
  const summary = summarizeShiftPerformance(game)
  const completedDay = Math.max(1, (progression?.day ?? 2) - 1)
  const nextDay = progression?.day ?? 2

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm">
      <div className="max-h-full w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-700 bg-slate-900 p-6 text-slate-100 shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <div>
            <p className="text-xs font-semibold tracking-[0.25em] text-amber-400 uppercase">
              Laporan Akhir Hari Kerja #{completedDay}
            </p>
            <h2 className="mt-0.5 text-2xl font-black uppercase sm:text-3xl">{summary.grade.title}</h2>
            <p className="mt-0.5 text-xs text-slate-300">{summary.grade.note}</p>
          </div>
          <div className="rounded-xl border border-amber-400/40 bg-amber-500/10 px-4 py-2 text-right">
            <div className="text-[10px] font-bold tracking-wider text-amber-300 uppercase">Nilai Keseluruhan</div>
            <div className="font-mono text-2xl font-black text-amber-300">{summary.overallScore}</div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {[
            ['Kendaraan Diperiksa', `${summary.totalInspected}`, 'text-white'],
            ['Pemeriksaan Tepat', `${summary.totalCorrect} (${summary.accuracyRate}%)`, 'text-emerald-300'],
            ['Kesalahan Identifikasi', `${summary.totalMistakes}`, 'text-rose-300'],
            ['Temuan Dikenali', `${summary.totalHits} (Terlewat: ${summary.totalMissed})`, 'text-sky-300'],
          ].map(([label, value, color]) => (
            <div key={label} className="rounded-lg border border-slate-800 bg-slate-950/60 p-3">
              <div className="text-[10px] tracking-wider text-slate-400 uppercase">{label}</div>
              <div className={`mt-1 font-mono text-base font-bold ${color}`}>{value}</div>
            </div>
          ))}
        </div>

        <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/50 p-3.5">
          <p className="mb-2 text-[11px] font-bold tracking-wider text-amber-400 uppercase">
            Evaluasi Parameter Kinerja Petugas
          </p>
          <div className="grid grid-cols-1 gap-2 text-xs sm:grid-cols-3">
            <div className="flex justify-between rounded bg-slate-900/80 px-2.5 py-1.5">
              <span className="text-slate-400">Ketepatan Keputusan</span>
              <span className="font-mono font-bold text-white">{summary.accuracyRate}%</span>
            </div>
            <div className="flex justify-between rounded bg-slate-900/80 px-2.5 py-1.5">
              <span className="text-slate-400">Ketelitian Dokumen</span>
              <span className="font-mono font-bold text-white">{summary.thoroughRate}%</span>
            </div>
            <div className="flex justify-between rounded bg-slate-900/80 px-2.5 py-1.5">
              <span className="text-slate-400">Kelengkapan Periksa</span>
              <span className="font-mono font-bold text-white">{summary.avgCompleteness}%</span>
            </div>
            <div className="flex justify-between rounded bg-slate-900/80 px-2.5 py-1.5">
              <span className="text-slate-400">Temuan Dikenali</span>
              <span className="font-mono font-bold text-emerald-300">{summary.totalHits}</span>
            </div>
            <div className="flex justify-between rounded bg-slate-900/80 px-2.5 py-1.5">
              <span className="text-slate-400">Temuan Terlewat</span>
              <span className="font-mono font-bold text-amber-300">{summary.totalMissed}</span>
            </div>
          </div>
        </div>

        <div className="mt-4 rounded-xl border border-sky-500/30 bg-sky-500/10 p-3.5 text-left">
          <p className="text-[11px] font-bold tracking-wider text-sky-300 uppercase">
            Materi Edukasi yang Perlu Dipelajari Kembali
          </p>
          {summary.reviewMaterials.length === 0 ? (
            <p className="mt-1 text-xs text-sky-100">
              Luar biasa! Tidak ada materi yang terlewat pada hari kerja ini. Pertahankan ketelitian Anda.
            </p>
          ) : (
            <ul className="mt-2 max-h-36 space-y-2 overflow-y-auto pr-1 text-xs">
              {summary.reviewMaterials.map((item) => (
                <li key={item.id} className="rounded-lg border border-sky-500/20 bg-slate-950/50 p-2.5">
                  <div className="font-bold text-amber-300">{item.label}</div>
                  <p className="mt-0.5 text-slate-200">{item.education}</p>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="mt-4 max-h-36 space-y-1 overflow-y-auto text-left text-xs">
          {game.log.map((row) => (
            <div key={row.n} className="flex items-center justify-between gap-2 rounded bg-slate-800/70 px-2.5 py-1.5">
              <span className="truncate text-slate-300">
                #{row.n} · {row.label}
              </span>
              <div className="flex shrink-0 items-center gap-2">
                <span className="font-mono text-[10px] text-slate-400">Periksa {row.completenessPct ?? 0}%</span>
                <span className={row.correct ? 'text-emerald-300' : 'text-rose-300'}>
                  {ACTIONS[row.chosen].label}{!row.correct && ` → ${ACTIONS[row.expected].label}`}
                </span>
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={onRestart}
          className="mt-5 w-full rounded-xl bg-amber-400 py-3 text-sm font-extrabold tracking-wider text-slate-950 uppercase hover:bg-amber-300"
        >
          Mulai Hari Kerja #{nextDay}
        </button>
      </div>
    </div>
  )
}
