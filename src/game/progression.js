const STORAGE_KEY = 'tukang_tilang_progression_v1'

export function createInitialProgression() {
  return {
    day: 1,
    totalInspected: 0,
    totalCorrect: 0,
    totalHits: 0,
    bestShiftScore: null,
    history: [],
  }
}

export function loadProgression() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return createInitialProgression()
    }
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return createInitialProgression()
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return createInitialProgression()
    return {
      ...createInitialProgression(),
      ...parsed,
      history: Array.isArray(parsed.history) ? parsed.history : [],
    }
  } catch {
    return createInitialProgression()
  }
}

export function saveShiftProgression(current, shiftSummary) {
  const next = {
    day: (current?.day ?? 1) + 1,
    totalInspected: (current?.totalInspected ?? 0) + shiftSummary.totalInspected,
    totalCorrect: (current?.totalCorrect ?? 0) + shiftSummary.totalCorrect,
    totalHits: (current?.totalHits ?? 0) + shiftSummary.totalHits,
    bestShiftScore:
      current?.bestShiftScore === null || current?.bestShiftScore === undefined
        ? shiftSummary.overallScore
        : Math.max(current.bestShiftScore, shiftSummary.overallScore),
    history: [
      ...(current?.history ?? []).slice(-19),
      {
        day: current?.day ?? 1,
        score: shiftSummary.overallScore,
        correct: shiftSummary.totalCorrect,
        inspected: shiftSummary.totalInspected,
        completeness: shiftSummary.avgCompleteness,
        gradeTitle: shiftSummary.grade.title,
        savedAt: new Date().toISOString(),
      },
    ],
  }

  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    }
  } catch {
    // Abaikan jika penyimpanan browser penuh atau diblokir
  }

  return next
}

export function resetProgression() {
  const fresh = createInitialProgression()
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(STORAGE_KEY)
    }
  } catch {
    // Abaikan jika penyimpanan tidak tersedia
  }
  return fresh
}
