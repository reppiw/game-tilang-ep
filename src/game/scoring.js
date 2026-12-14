import { INSPECTION_FINDINGS, STNK_FIELDS } from './stnkData.js'

export const SHIFT_SIZE = 8

const POINTS = {
  correct: 100,
  wrong: -75,
  wrongDangerous: -150, // meloloskan kasus berisiko tinggi
  flagHit: 25,
  flagMiss: -15,
  falseFlag: -15,
  stnkThorough: 15,
  dbMatch: 15,
  completenessFull: 20,
  completenessPartial: 10,
  streakStep: 10,
  streakCap: 50,
}

const fieldLabel = (key) => STNK_FIELDS.find((f) => f.key === key)?.label ?? key
const findingLabel = (key) => INSPECTION_FINDINGS.find((f) => f.key === key)?.label ?? key

/**
 * Menilai satu keputusan petugas berdasarkan:
 * - Ketepatan keputusan
 * - Temuan yang berhasil diidentifikasi vs terlewat / salah tandai
 * - Ketelitian pemeriksaan STNK & pencocokan database
 * - Kelengkapan langkah pemeriksaan (buka STNK, cek database, cek mesin, inspeksi fisik >= 2 sisi)
 */
export function judgeDecision({
  action,
  stnk,
  marks = {},
  findings = [],
  note = '',
  streak = 0,
  inspection = {},
}) {
  const { verdict } = stnk
  const correct = action === verdict.action
  const expectedFields = verdict.flawFields ?? []
  const expectedFindings = verdict.expectedFindings ?? []
  const flagged = Object.keys(marks).filter((k) => marks[k] === 'flagged')
  const markedTotal = Object.keys(marks).length

  const fieldHits = flagged.filter((k) => expectedFields.includes(k))
  const fieldFalseFlags = flagged.filter((k) => !expectedFields.includes(k))
  const fieldMissed = expectedFields.filter((k) => !flagged.includes(k))

  const findingHits = findings.filter((k) => expectedFindings.includes(k))
  const findingFalseFlags = findings.filter((k) => !expectedFindings.includes(k))
  const findingMissed = expectedFindings.filter((k) => !findings.includes(k))

  const totalHits = fieldHits.length + findingHits.length
  const totalMissed = fieldMissed.length + findingMissed.length
  const totalFalseFlags = fieldFalseFlags.length + findingFalseFlags.length

  const steps = [
    Boolean(inspection.stnkOpened),
    Boolean(inspection.dbChecked),
    Boolean(inspection.engineChecked),
    (inspection.sidesVisitedCount ?? 1) >= 2,
  ]
  const stepsCompleted = steps.filter(Boolean).length
  const completenessPct = Math.round((stepsCompleted / steps.length) * 100)

  let points = 0
  const breakdown = []

  // 1. Ketepatan keputusan
  if (correct) {
    points += POINTS.correct
    breakdown.push(['Ketepatan keputusan', POINTS.correct])
    const bonus = Math.min(streak * POINTS.streakStep, POINTS.streakCap)
    if (bonus > 0) {
      points += bonus
      breakdown.push([`Konsistensi beruntun (${streak}x)`, bonus])
    }
  } else {
    const loss = verdict.action === 'amankan' && action === 'loloskan' ? POINTS.wrongDangerous : POINTS.wrong
    points += loss
    breakdown.push([loss === POINTS.wrongDangerous ? 'Meloloskan kasus berisiko tinggi' : 'Keputusan tidak tepat', loss])
  }

  // 2. Temuan berhasil diidentifikasi
  if (totalHits > 0) {
    const v = totalHits * POINTS.flagHit
    points += v
    breakdown.push([`Temuan teridentifikasi (${totalHits})`, v])
  }

  // 3. Temuan terlewat
  if (totalMissed > 0) {
    const v = Math.max(totalMissed * POINTS.flagMiss, -45)
    points += v
    breakdown.push([`Temuan terlewat (${totalMissed})`, v])
  }

  // 4. Kesalahan identifikasi (salah tandai)
  if (totalFalseFlags > 0) {
    const v = Math.max(totalFalseFlags * POINTS.falseFlag, -45)
    points += v
    breakdown.push([`Kesalahan identifikasi (${totalFalseFlags})`, v])
  }

  // 5. Ketelitian pemeriksaan & pencocokan data
  const thorough = Boolean(inspection.stnkOpened) && markedTotal >= 3 && totalFalseFlags === 0
  if (thorough) {
    points += POINTS.stnkThorough
    breakdown.push(['Ketelitian pemeriksaan dokumen', POINTS.stnkThorough])
  }
  if (inspection.dbChecked) {
    points += POINTS.dbMatch
    breakdown.push(['Pencocokan data database', POINTS.dbMatch])
  }

  // 6. Kelengkapan pemeriksaan
  if (stepsCompleted === steps.length) {
    points += POINTS.completenessFull
    breakdown.push(['Kelengkapan pemeriksaan (100%)', POINTS.completenessFull])
  } else if (stepsCompleted === steps.length - 1) {
    points += POINTS.completenessPartial
    breakdown.push(['Kelengkapan pemeriksaan (75%)', POINTS.completenessPartial])
  }

  return {
    correct,
    expected: verdict.action,
    chosen: action,
    reason: verdict.reason,
    education: verdict.education ?? '',
    caseId: stnk.id,
    caseTitle: `${stnk.data.merek} ${stnk.data.tipe}`,
    note: note.trim(),
    points,
    breakdown,
    completenessPct,
    stepsCompleted,
    stepsTotal: steps.length,
    dbChecked: Boolean(inspection.dbChecked),
    thorough,
    hitsCount: totalHits,
    missedCount: totalMissed,
    falseFlagsCount: totalFalseFlags,
    hits: [...fieldHits.map(fieldLabel), ...findingHits.map(findingLabel)],
    missed: [...fieldMissed.map(fieldLabel), ...findingMissed.map(findingLabel)],
    falseFlags: [...fieldFalseFlags.map(fieldLabel), ...findingFalseFlags.map(findingLabel)],
  }
}

export function gradeFor(correctCount, total, avgCompleteness = 100) {
  const ratio = total === 0 ? 0 : correctCount / total
  const weighted = ratio * 0.8 + (avgCompleteness / 100) * 0.2
  if (weighted >= 0.92 && ratio >= 0.9) {
    return { title: 'Petugas Teladan', note: 'Ketelitian, pencocokan data, dan ketepatan keputusan sangat baik.' }
  }
  if (weighted >= 0.75) {
    return { title: 'Petugas Teliti', note: 'Kinerja baik. Pertahankan ketelitian pemeriksaan fisik dan database.' }
  }
  if (weighted >= 0.5) {
    return { title: 'Petugas Berkembang', note: 'Cukup baik, namun beberapa temuan atau langkah pemeriksaan masih terlewat.' }
  }
  return { title: 'Perlu Pembinaan', note: 'Banyak ketidaksesuaian terlewat. Tinjau ulang STNK, database, dan fisik motor.' }
}

/**
 * Menghasilkan laporan kinerja harian petugas dari seluruh kendaraan yang diperiksa dalam satu shift.
 */
export function summarizeShiftPerformance(game) {
  const log = game?.log ?? []
  const totalInspected = game?.decided ?? log.length
  const totalCorrect = game?.correct ?? log.filter((r) => r.correct).length
  const totalHits = log.reduce((acc, r) => acc + (r.hitsCount ?? 0), 0)
  const totalMissed = log.reduce((acc, r) => acc + (r.missedCount ?? 0), 0)
  const totalFalseFlags = log.reduce((acc, r) => acc + (r.falseFlagsCount ?? 0), 0)
  const totalWrongDecisions = log.filter((r) => !r.correct).length
  const totalMistakes = totalWrongDecisions + totalFalseFlags

  const avgCompleteness =
    log.length === 0
      ? 0
      : Math.round(log.reduce((acc, r) => acc + (r.completenessPct ?? 0), 0) / log.length)
  const dataMatchRate =
    log.length === 0
      ? 0
      : Math.round((log.filter((r) => r.dbChecked).length / log.length) * 100)
  const thoroughRate =
    log.length === 0
      ? 0
      : Math.round((log.filter((r) => r.thorough).length / log.length) * 100)
  const accuracyRate = totalInspected === 0 ? 0 : Math.round((totalCorrect / totalInspected) * 100)

  const seenTopics = new Set()
  const reviewMaterials = []
  for (const row of log) {
    const needsReview = !row.correct || (row.missedCount ?? 0) > 0 || (row.falseFlagsCount ?? 0) > 0
    if (!needsReview || !row.education) continue
    const key = row.caseId ?? row.education
    if (seenTopics.has(key)) continue
    seenTopics.add(key)
    reviewMaterials.push({
      id: key,
      label: row.label,
      education: row.education,
      reason: row.reason,
    })
  }

  return {
    totalInspected,
    totalCorrect,
    totalWrongDecisions,
    totalMistakes,
    totalHits,
    totalMissed,
    totalFalseFlags,
    accuracyRate,
    avgCompleteness,
    dataMatchRate,
    thoroughRate,
    overallScore: game?.score ?? 0,
    grade: gradeFor(totalCorrect, totalInspected, avgCompleteness),
    reviewMaterials,
  }
}
