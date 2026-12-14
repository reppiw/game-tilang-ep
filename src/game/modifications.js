/**
 * Kejanggalan CC yang diacak tiap shift:
 * - BORE_UP: mesin fisik dinaikkan jadi 200 cc, STNK tetap sesuai pabrik  -> minimal TILANG
 * - BORE_UP_COUNT motor terkena bore up, FORGED_COUNT motor STNK-nya menulis CC palsu -> AMANKAN
 */
import { pickStnkVariation } from './stnkData'

const BORE_UP_CC = 200
const BORE_UP_COUNT = 2
const FORGED_COUNT = 1
const CATEGORIES = ['matic', 'bebek', 'sport', 'naked']

const shuffle = (list) => {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** Menentukan urutan motor ke berapa (mulai 0) yang kena kejanggalan apa. */
export function planShiftMods(shiftSize = 8) {
  const spawns = Array.from({ length: shiftSize }, (_, i) => ({
    i,
    stnk: pickStnkVariation(CATEGORIES[i % 4], Math.floor(i / 4)),
  }))
  const plan = {}
  shuffle(spawns.filter((s) => s.stnk.verdict.action !== 'amankan'))
    .slice(0, BORE_UP_COUNT)
    .forEach((s) => { plan[s.i] = 'bore-up' })
  shuffle(spawns.filter((s) => s.stnk.verdict.action === 'loloskan' && !plan[s.i]))
    .slice(0, FORGED_COUNT)
    .forEach((s) => { plan[s.i] = 'cc-palsu' })
  return plan
}

/** Mengembalikan salinan STNK yang sudah diberi kejanggalan (data asli tidak diubah). */
export function applyMod(stnk, mod) {
  if (!mod) return stnk
  const { verdict, lines, data } = stnk
  const flawFields = [...new Set([...verdict.flawFields, 'kapasitasMesin'])]
  const clean = verdict.action === 'loloskan'

  if (mod === 'bore-up') {
    const note = `Mesin fisik ${BORE_UP_CC} cc, padahal STNK dan data pabrik ${stnk.engineCc} cc: modifikasi bore up.`
    const expectedFindings = [...new Set([...(verdict.expectedFindings ?? []), 'ccFisikBeda'])]
    return {
      ...stnk,
      engineCc: BORE_UP_CC,
      verdict: {
        action: 'tilang',
        flawFields,
        expectedFindings,
        reason: clean ? note : `${verdict.reason} ${note}`,
        education: 'Modifikasi bore up mengubah kapasitas mesin melebihi spesifikasi standar STNK tanpa uji tipe ulang, sehingga membutuhkan pemeriksaan lanjutan.',
      },
      lines: clean ? { ...lines, alasan: 'Baru turun mesin di bengkel, Pak. Tarikannya jadi enak sekarang.' } : lines,
    }
  }

  const fakeCc = shuffle([110, 125, 150, 155, 200].filter((c) => c !== stnk.engineCc))[0]
  const expectedFindings = [...new Set([...(verdict.expectedFindings ?? []), 'dataDbTidakCocok'])]
  return {
    ...stnk,
    data: { ...data, kapasitasMesin: `${fakeCc} CC` },
    verdict: {
      action: 'amankan',
      flawFields,
      expectedFindings,
      reason: `STNK menulis ${fakeCc} cc, padahal data pabrik ${data.tipe} adalah ${stnk.engineCc} cc. Data STNK diduga dipalsukan.`,
      education: 'Ketidaksesuaian spesifikasi inti pada STNK terhadap data pabrikan mengindikasikan dokumen palsu atau tidak sah, sehingga perlu dirujuk kepada petugas berwenang.',
    },
    lines: { ...lines, alasan: 'Suratnya saya urus lewat calo, Pak. Saya tidak sempat baca isinya.' },
  }
}
