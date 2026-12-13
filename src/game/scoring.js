import { STNK_FIELDS } from './stnkData'

export const SHIFT_SIZE = 8

const POINTS = {
  correct: 100,
  wrong: -75,
  wrongDangerous: -150, // let an AMANKAN case go
  flagHit: 25,
  flagMiss: -10,
  streakStep: 10,
  streakCap: 50,
}

const fieldLabel = (key) => STNK_FIELDS.find((f) => f.key === key)?.label ?? key

/**
 * Judge one decision against the answer key and the player's field marks.
 * marks: { fieldKey: 'checked' | 'flagged' }
 */
export function judgeDecision({ action, stnk, marks = {}, streak = 0 }) {
  const { verdict } = stnk
  const correct = action === verdict.action
  const expectedFields = verdict.flawFields
  const flagged = Object.keys(marks).filter((k) => marks[k] === 'flagged')

  const hits = flagged.filter((k) => expectedFields.includes(k))
  const falseFlags = flagged.filter((k) => !expectedFields.includes(k))
  const missed = expectedFields.filter((k) => !flagged.includes(k))

  let points = 0
  const breakdown = []
  if (correct) {
    points += POINTS.correct
    breakdown.push(['Keputusan tepat', POINTS.correct])
    const bonus = Math.min(streak * POINTS.streakStep, POINTS.streakCap)
    if (bonus > 0) {
      points += bonus
      breakdown.push([`Beruntun ${streak}x`, bonus])
    }
  } else {
    const loss = verdict.action === 'amankan' && action === 'loloskan' ? POINTS.wrongDangerous : POINTS.wrong
    points += loss
    breakdown.push([loss === POINTS.wrongDangerous ? 'Meloloskan kasus berat' : 'Keputusan keliru', loss])
  }
  if (hits.length) {
    const v = hits.length * POINTS.flagHit
    points += v
    breakdown.push([`Kejanggalan terdeteksi (${hits.length})`, v])
  }
  if (falseFlags.length) {
    const v = Math.max(falseFlags.length * POINTS.flagMiss, -30)
    points += v
    breakdown.push([`Salah tandai (${falseFlags.length})`, v])
  }

  return {
    correct,
    expected: verdict.action,
    chosen: action,
    reason: verdict.reason,
    points,
    breakdown,
    hits: hits.map(fieldLabel),
    missed: missed.map(fieldLabel),
    falseFlags: falseFlags.map(fieldLabel),
  }
}

export function gradeFor(correctCount, total) {
  const ratio = total === 0 ? 0 : correctCount / total
  if (ratio >= 0.95) return { title: 'Petugas Teladan', note: 'Hampir tidak ada yang lolos dari mata Anda.' }
  if (ratio >= 0.75) return { title: 'Petugas Teliti', note: 'Kerja bagus. Beberapa detail masih bisa dipertajam.' }
  if (ratio >= 0.5) return { title: 'Petugas Magang', note: 'Cukup, tapi banyak kasus yang terlewat. Periksa tiap baris STNK.' }
  return { title: 'Perlu Pelatihan', note: 'Banyak keputusan keliru. Bandingkan STNK dengan pelat, fisik, dan tanggal hari ini.' }
}
