import {
  CATALOG, FAKE_TYPES, NAMES, PLATE_AREAS, HINTS, PRESSURE, COLOR_FILTER, POINTS,
} from './data'

const rand = (arr) => arr[Math.floor(Math.random() * arr.length)]
const int = (a, b) => a + Math.floor(Math.random() * (b - a + 1))
const digits = (n) => Array.from({ length: n }, () => int(0, 9)).join('')
const LETTERS = 'ABCDEFGHJKLMNPRSTUVWXYZ'
const letters = (n) => Array.from({ length: n }, () => LETTERS[int(0, LETTERS.length - 1)]).join('')
const shuffle = (arr) => {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

const DAY_MS = 86400000
const toMs = (iso) => Date.parse(iso + 'T00:00:00Z')
export const addDays = (iso, n) => new Date(toMs(iso) + n * DAY_MS).toISOString().slice(0, 10)
export const fmtDate = (iso) => {
  const [y, m, d] = iso.split('-')
  return `${d}-${m}-${y}`
}
const fmtStamp = (iso) => {
  const [y, m] = iso.split('-')
  return `${m}.${y.slice(2)}`
}

export const FLAWS = {
  TYPE_UNKNOWN: {
    action: 'amankan', group: 'STNK vs pabrik', field: 'tipe',
    title: 'Tipe motor tidak ada di katalog pabrik',
    why: 'Tipe yang tertulis di STNK tidak pernah diproduksi pabrik. Ini tanda STNK dipalsukan atau diubah.',
    how: 'Terlihat langsung dengan membandingkan STNK dan buku data pabrik. Tandai baris Tipe.',
  },
  CC_MISMATCH: {
    action: 'amankan', group: 'STNK vs pabrik', field: 'cc',
    title: 'Kapasitas mesin di STNK tidak sesuai pabrik',
    why: 'Kapasitas mesin pada STNK berbeda dari spesifikasi pabrik untuk tipe itu. Data STNK diduga dipalsukan.',
    how: 'Terlihat dengan membandingkan STNK dan data pabrik. Tandai baris Kapasitas mesin. Cek Modifikasi juga menunjukkan kapasitas sebenarnya.',
  },
  YEAR_IMPOSSIBLE: {
    action: 'amankan', group: 'STNK vs pabrik', field: 'tahun',
    title: 'Tahun produksi mustahil',
    why: 'Tahun di STNK berada di luar masa produksi tipe tersebut (sebelum diluncurkan, sudah disetop, atau di masa depan). STNK diduga palsu.',
    how: 'Terlihat dengan membandingkan tahun di STNK dengan masa produksi di buku pabrik.',
  },
  TAX_EXPIRED: {
    action: 'tilang', group: 'Dokumen', field: 'pajak',
    title: 'Pajak kendaraan mati',
    why: 'Tanggal pajak di STNK sudah lewat dari hari ini. Pemilik wajib melunasi pajak sebelum kendaraan layak jalan.',
    how: 'Terbaca di STNK dengan membandingkan tanggal pajak dengan tanggal hari ini. Cek Plat & Pajak juga memperlihatkan tanda masa berlaku di plat.',
  },
  STNK_EXPIRED: {
    action: 'tilang', group: 'Dokumen', field: 'stnk',
    title: 'Masa berlaku STNK habis',
    why: 'STNK berlaku lima tahun dan harus diperpanjang. STNK yang lewat masa berlaku tidak sah dipakai di jalan.',
    how: 'Terbaca di STNK dengan membandingkan masa berlaku STNK dengan tanggal hari ini.',
  },
  OWNER_MISMATCH: {
    action: 'tilang', group: 'Dokumen', field: 'nama',
    title: 'Nama pemilik tidak cocok dengan pengemudi yang mengaku pemilik',
    why: 'Pengemudi mengaku motor miliknya sendiri, tetapi nama di STNK berbeda dengan KTP. Kemungkinan belum balik nama atau dokumen tidak sah.',
    how: 'Terlihat dengan membandingkan nama di STNK dengan nama di KTP pengemudi.',
  },
  PLATE_MISMATCH: {
    action: 'tilang', group: 'Fisik vs dokumen', point: 'plat',
    title: 'Plat fisik berbeda dari STNK',
    why: 'Nomor plat yang terpasang tidak sama dengan yang tercantum di STNK. Plat tukar sering dipakai menyamarkan identitas motor.',
    how: 'Cek Plat & Pajak.',
  },
  TAX_PLATE: {
    action: 'tilang', group: 'Dokumen', point: 'plat',
    title: 'Tanda pajak di plat sudah lewat, tidak cocok dengan STNK',
    why: 'STNK tampak masih berlaku, tetapi tanda masa berlaku di plat sudah lewat. Pajak belum dibayar atau data STNK tidak sesuai.',
    how: 'Cek Plat & Pajak.',
  },
  FRAME_TAMPER: {
    action: 'amankan', group: 'Fisik vs dokumen', point: 'rangka',
    title: 'Nomor rangka dikikir / berbeda dari STNK',
    why: 'Nomor rangka adalah identitas utama motor. Bekas dikikir atau nomor yang berbeda adalah ciri khas motor curian.',
    how: 'Cek Nomor Rangka. Kadang format nomor di STNK pun sudah tidak sesuai data pabrik.',
  },
  ENGINE_TAMPER: {
    action: 'amankan', group: 'Fisik vs dokumen', point: 'mesin',
    title: 'Nomor mesin dikikir / berbeda dari STNK',
    why: 'Nomor mesin yang dihaluskan atau berbeda dari STNK menandakan mesin diganti atau motor hasil kejahatan.',
    how: 'Cek Nomor Mesin. Kadang format nomor di STNK pun sudah tidak sesuai data pabrik.',
  },
  COLOR_MISMATCH: {
    action: 'tilang', group: 'Fisik vs dokumen', point: 'bodi',
    title: 'Warna fisik tidak sesuai STNK (dicat ulang)',
    why: 'Warna motor berbeda dari STNK dan ada bekas cat ulang. Perubahan warna wajib dilaporkan ke Samsat.',
    how: 'Cek Bodi & Warna.',
  },
  EXHAUST_RACING: {
    action: 'tilang', group: 'Modifikasi', point: 'modif',
    title: 'Knalpot racing / bising',
    why: 'Knalpot tanpa peredam melebihi ambang batas kebisingan dan melanggar aturan lalu lintas.',
    how: 'Cek Modifikasi.',
  },
  LIGHT_NONSTD: {
    action: 'tilang', group: 'Modifikasi', point: 'modif',
    title: 'Lampu tidak standar',
    why: 'Lampu strobo, rotator, atau yang menyilaukan tidak sesuai ketentuan dan membahayakan pengguna jalan lain.',
    how: 'Cek Modifikasi.',
  },
  TIRE_NONSTD: {
    action: 'tilang', group: 'Modifikasi', point: 'modif',
    title: 'Ban tidak sesuai standar',
    why: 'Ukuran ban tidak sesuai spesifikasi pabrik sehingga mengganggu keselamatan berkendara.',
    how: 'Cek Modifikasi.',
  },
}

export const LEGAL = {
  MIRROR_CUSTOM: { title: 'Spion custom', why: 'Spion custom yang masih memenuhi standar adalah aksesori legal. Tidak boleh ditilang.' },
  STICKER: { title: 'Stiker dekoratif', why: 'Stiker dekoratif tidak mengubah identitas atau keselamatan motor. Bukan pelanggaran.' },
  LED_LEGAL: { title: 'Lampu LED standar ber-SNI', why: 'Lampu LED yang sesuai standar boleh dipakai. Bedakan dari lampu strobo atau yang menyilaukan.' },
  SPOUSE: { title: 'Pengemudi bukan pemilik tapi keluarga', why: 'Pengemudi tidak mengaku sebagai pemilik, dan nama keluarga sama dengan STNK. Meminjam motor keluarga bukan pelanggaran.' },
  RUST: { title: 'Rangka berkarat karena usia', why: 'Karat karena usia bukan tanda pemalsuan selama nomor masih terbaca jelas dan cocok dengan STNK.' },
}

const DECOYS = [
  'Kendaraan ini saya beli bekas, Pak, tapi sudah balik nama dan suratnya lengkap.',
  'Mesinnya baru dirawat di bengkel resmi, Pak. Nomornya masih sama kok.',
  'Platnya baru diganti sesuai STNK, Pak. Silakan dicek.',
]

export const actionOf = (flaws) => {
  if (!flaws.length) return 'loloskan'
  return flaws.some((f) => FLAWS[f].action === 'amankan') ? 'amankan' : 'tilang'
}

function tamperNumber(num, count = 3) {
  const chars = num.split('')
  const idx = shuffle([...Array(Math.max(chars.length - 8, 1)).keys()].map((i) => i + 8)).slice(0, count)
  idx.forEach((i) => { if (i < chars.length) chars[i] = '▒' })
  return chars.join('')
}

export function makeCase(dayCfg, spec, id) {
  const flaws = spec.flaws || []
  const legal = spec.legal || []
  const has = (f) => flaws.includes(f)
  const today = dayCfg.iso

  const physName = rand(Object.keys(CATALOG))
  const phys = CATALOG[physName]

  let stnkModelName = physName
  let model = phys
  let stnkCC = phys.cc
  if (has('TYPE_UNKNOWN')) {
    const fake = rand(FAKE_TYPES.filter((t) => t.name.startsWith(phys.brand)))
    stnkModelName = fake.name
    model = null
    stnkCC = fake.cc
  }

  let year
  if (model) {
    const [a, b] = model.years
    year = int(a, b)
    if (has('YEAR_IMPOSSIBLE')) year = Math.random() < 0.5 ? a - int(1, 3) : b + int(1, 3)
  } else {
    year = int(2019, 2025)
  }

  if (has('CC_MISMATCH') && model) {
    stnkCC = rand(model.altCC || [110, 125, 200, 250].filter((c) => c !== model.cc))
  }

  const physColor = rand(phys.bodyColors)
  let stnkColor = physColor
  if (has('COLOR_MISMATCH')) stnkColor = rand(phys.colors.filter((c) => c !== physColor))

  const yy = String(year).slice(2)
  const fPrefix = phys.frame
  const ePrefix = phys.engine
  let stnkFrame = `${fPrefix}${yy}${letters(2)}${digits(6)}`
  let stnkEngine = `${ePrefix}-${digits(7)}`
  const docMismatch = []
  let frameState = 'ok'
  let engineState = 'ok'
  let physFrame = stnkFrame
  let physEngine = stnkEngine

  if (has('FRAME_TAMPER')) {
    frameState = Math.random() < 0.5 ? 'kikir' : 'beda'
    if (Math.random() < 0.55) {
      stnkFrame = `MH${int(5, 9)}${letters(2)}${int(2, 9)}${yy}${letters(2)}${digits(6)}`
      docMismatch.push('rangka')
    }
    physFrame = frameState === 'kikir'
      ? tamperNumber(stnkFrame)
      : `${fPrefix}${yy}${letters(2)}${digits(6)}`
  }
  if (has('ENGINE_TAMPER')) {
    engineState = Math.random() < 0.5 ? 'kikir' : 'beda'
    if (Math.random() < 0.55) {
      stnkEngine = `${letters(2)}${int(1, 9)}${letters(1)}${int(1, 9)}-${digits(7)}`
      docMismatch.push('mesin')
    }
    physEngine = engineState === 'kikir'
      ? tamperNumber(stnkEngine, 3)
      : `${ePrefix}-${digits(7)}`
  }

  const area = rand(PLATE_AREAS)
  const stnkPlate = `${area} ${int(1000, 9999)} ${letters(3)}`
  const physPlate = has('PLATE_MISMATCH') ? `${area} ${int(1000, 9999)} ${letters(3)}` : stnkPlate
  const pajak = has('TAX_EXPIRED') ? addDays(today, -int(25, 300)) : addDays(today, int(50, 330))
  const stnkValid = has('STNK_EXPIRED') ? addDays(today, -int(30, 500)) : addDays(today, int(300, 1500))
  const platTaxIso = has('TAX_PLATE') ? addDays(today, -int(40, 200)) : pajak
  let owner = rand(NAMES)
  let ktp = owner
  if (has('OWNER_MISMATCH')) {
    const sur = owner.split(' ').pop()
    ktp = rand(NAMES.filter((n) => n.split(' ').pop() !== sur))
  } else if (legal.includes('SPOUSE')) {
    const sur = owner.split(' ').pop()
    const first = rand(NAMES.filter((n) => n.split(' ')[0] !== owner.split(' ')[0])).split(' ')[0]
    ktp = `${first} ${sur}`
  }
  const mods = { exhaust: 'std', db: int(76, 84), light: 'std', lightText: '', tire: 'std', tireText: '', mirror: 'std', sticker: false }
  if (has('EXHAUST_RACING')) { mods.exhaust = 'racing'; mods.db = int(97, 110) }
  if (has('LIGHT_NONSTD')) {
    mods.light = 'nonstd'
    mods.lightText = rand(['strobo biru-merah', 'HID kebiruan yang menyilaukan', 'lampu rotator tambahan'])
  }
  if (has('TIRE_NONSTD')) {
    mods.tire = 'nonstd'
    mods.tireText = rand(['ban balap berukuran lebih kecil', 'ban terlalu tipis untuk velgnya', 'ban offroad berukuran besar'])
  }
  if (legal.includes('MIRROR_CUSTOM')) mods.mirror = 'custom'
  if (legal.includes('STICKER')) mods.sticker = true
  if (legal.includes('LED_LEGAL')) mods.light = 'led_legal'
  const day = dayCfg.day
  const hintP = [0.85, 0.7, 0.6, 0.5, 0.45][day - 1]
  const docFlaws = ['TAX_EXPIRED', 'STNK_EXPIRED', 'TYPE_UNKNOWN', 'CC_MISMATCH', 'YEAR_IMPOSSIBLE']
  let statement
  const topics = [...flaws, ...legal]
  if (topics.length) {
    const t = rand(topics)
    if (legal.includes(t) || Math.random() < hintP) {
      statement = docFlaws.includes(t) ? rand(HINTS.DOC) : rand(HINTS[t])
    } else {
      statement = rand(HINTS.CLEAN)
    }
  } else if (day >= 3 && Math.random() < 0.3) {
    statement = rand(DECOYS)
  } else {
    statement = rand(HINTS.CLEAN)
  }
  const pressureP = spec.pressure ?? ([0.1, 0.3, 0.4, 0.5, 0.6][day - 1] + (flaws.length ? 0.15 : 0))
  const pressure = Math.random() < pressureP ? rand(PRESSURE) : ''
  flaws.forEach((f) => {
    const field = FLAWS[f].field
    if (field && !docMismatch.includes(field)) docMismatch.push(field)
  })

  return {
    id,
    flaws,
    legal,
    expected: actionOf(flaws),
    physModel: physName,
    img: phys.img,
    bg: phys.bg,
    imgFilter: COLOR_FILTER[physColor] || '',
    factoryKey: model ? stnkModelName : null,
    stnk: {
      nama: owner,
      tipe: stnkModelName,
      tahun: year,
      warna: stnkColor,
      cc: stnkCC,
      rangka: stnkFrame,
      mesin: stnkEngine,
      plat: stnkPlate,
      pajak,
      stnk: stnkValid,
    },
    ktp,
    phys: {
      plat: physPlate,
      platTaxIso,
      rangka: physFrame,
      rangkaState: frameState,
      mesin: physEngine,
      mesinState: engineState,
      color: physColor,
      repaint: has('COLOR_MISMATCH'),
      realCC: phys.cc,
      mods,
      rust: legal.includes('RUST'),
    },
    docMismatch,
    statement,
    pressure,
  }
}
export function flawForField(c, field) {
  if (!c.docMismatch.includes(field)) return null
  const map = {
    tipe: 'TYPE_UNKNOWN', tahun: 'YEAR_IMPOSSIBLE', cc: 'CC_MISMATCH', pajak: 'TAX_EXPIRED',
    stnk: 'STNK_EXPIRED', nama: 'OWNER_MISMATCH', rangka: 'FRAME_TAMPER', mesin: 'ENGINE_TAMPER',
  }
  return map[field] && c.flaws.includes(map[field]) ? map[field] : null
}
export function inspect(c, point, todayIso) {
  const p = c.phys
  const lines = []
  const finds = []
  const L = (tone, t) => lines.push({ tone, t })

  if (point === 'plat') {
    L('info', `Plat fisik: ${p.plat}   |   STNK: ${c.stnk.plat}`)
    if (p.plat !== c.stnk.plat) {
      L('bad', 'Plat fisik BERBEDA dari STNK.')
      finds.push('PLATE_MISMATCH')
    } else L('ok', 'Plat cocok dengan STNK.')
    const stamp = fmtStamp(p.platTaxIso)
    L('info', `Tanda masa berlaku di plat: ${stamp}`)
    if (c.flaws.includes('TAX_PLATE')) {
      L('bad', `Tanda pajak di plat sudah lewat, padahal STNK menyebut pajak berlaku s/d ${fmtDate(c.stnk.pajak)}.`)
      finds.push('TAX_PLATE')
    } else if (c.flaws.includes('TAX_EXPIRED')) {
      L('bad', 'Tanda pajak di plat sudah lewat. Pajak mati.')
      finds.push('TAX_EXPIRED')
    } else if (p.platTaxIso < todayIso) {
      L('bad', 'Tanda pajak di plat sudah lewat.')
    } else L('ok', 'Tanda pajak di plat masih berlaku.')
  }

  if (point === 'rangka' || point === 'mesin') {
    const isF = point === 'rangka'
    const label = isF ? 'rangka' : 'mesin'
    const num = isF ? p.rangka : p.mesin
    const st = isF ? p.rangkaState : p.mesinState
    const flawId = isF ? 'FRAME_TAMPER' : 'ENGINE_TAMPER'
    L('info', `Nomor ${label} fisik: ${num}`)
    L('info', `Nomor ${label} STNK: ${isF ? c.stnk.rangka : c.stnk.mesin}`)
    if (st === 'kikir') {
      L('bad', `Ada bekas dikikir/dihaluskan pada nomor ${label}. Beberapa karakter hilang dan tidak bisa dicocokkan.`)
      finds.push(flawId)
    } else if (st === 'beda') {
      L('bad', `Nomor ${label} fisik BERBEDA dari STNK.`)
      finds.push(flawId)
    } else {
      L('ok', `Nomor ${label} terbaca jelas dan cocok dengan STNK.`)
      if (isF && p.rust) L('legal', 'Ada karat karena usia, tapi nomor tetap terbaca. Bukan pelanggaran.')
    }
  }

  if (point === 'bodi') {
    L('info', `Warna fisik: ${p.color}   |   STNK: ${c.stnk.warna}`)
    if (p.color !== c.stnk.warna) {
      L('bad', 'Warna fisik TIDAK sesuai STNK.')
      if (p.repaint) L('bad', 'Ada bekas cat ulang di sambungan bodi dan baut.')
      finds.push('COLOR_MISMATCH')
    } else L('ok', 'Warna sesuai STNK, cat tampak asli.')
    if (p.mods.sticker) L('legal', 'Ada stiker dekoratif di bodi. Aksesori legal, bukan pelanggaran.')
  }

  if (point === 'modif') {
    const m = p.mods
    if (c.flaws.includes('CC_MISMATCH')) {
      L('bad', `Kapasitas blok mesin ${p.realCC} cc, sedangkan STNK menulis ${c.stnk.cc} cc.`)
      finds.push('CC_MISMATCH')
    } else L('ok', `Kapasitas mesin ${p.realCC} cc, tidak ada tanda bore-up.`)
    if (m.exhaust === 'racing') {
      L('bad', `Knalpot racing tanpa peredam, sekitar ${m.db} dB. Terlalu bising.`)
      finds.push('EXHAUST_RACING')
    } else L('ok', `Knalpot standar pabrik, sekitar ${m.db} dB.`)
    if (m.light === 'nonstd') {
      L('bad', `Lampu tidak standar: ${m.lightText}.`)
      finds.push('LIGHT_NONSTD')
    } else if (m.light === 'led_legal') L('legal', 'Lampu LED sesuai standar (ber-SNI). Legal.')
    else L('ok', 'Lampu standar pabrik.')
    if (m.tire === 'nonstd') {
      L('bad', `Ban tidak sesuai: ${m.tireText}.`)
      finds.push('TIRE_NONSTD')
    } else L('ok', 'Ban sesuai ukuran standar.')
    if (m.mirror === 'custom') L('legal', 'Spion custom, masih memenuhi standar. Legal.')
    else L('ok', 'Spion standar.')
  }

  return { lines, finds }
}
export function judge(c, choice) {
  const exp = c.expected
  if (choice === exp) return { kind: 'correct', score: 10, rep: 0, trust: 0, label: 'KEPUTUSAN TEPAT' }
  if (choice === 'loloskan') return { kind: 'missed', score: -10, rep: -15, trust: 0, label: 'KECOLONGAN' }
  if (exp === 'loloskan') {
    return choice === 'amankan'
      ? { kind: 'falsepos', score: -12, rep: 0, trust: -20, label: 'MOTOR BERSIH DITOLAK' }
      : { kind: 'falsepos', score: -10, rep: 0, trust: -15, label: 'MOTOR BERSIH DITOLAK' }
  }
  if (exp === 'amankan' && choice === 'tilang') return { kind: 'under', score: -4, rep: -8, trust: 0, label: 'KURANG TEGAS' }
  return { kind: 'over', score: -4, rep: 0, trust: -8, label: 'TERLALU BERLEBIHAN' }
}

export const TIMEOUT_RESULT = { kind: 'timeout', score: -5, rep: 0, trust: -5, label: 'ANTREAN MENUMPUK' }

export function suspicionLevel(n) {
  if (n >= 2) return 2
  return n
}
export const SUSPICION_LABEL = ['AMAN', 'WASPADA', 'MENCURIGAKAN']

export function pointTitle(id) {
  return POINTS.find((p) => p.id === id)?.title ?? id
}
const GROUPS = [['TYPE_UNKNOWN', 'CC_MISMATCH', 'YEAR_IMPOSSIBLE'], ['TAX_EXPIRED', 'TAX_PLATE']]
const compatible = (fl) => GROUPS.every((g) => fl.filter((f) => g.includes(f)).length <= 1)

function pickFlaws(pool, n) {
  for (let tries = 0; tries < 60; tries++) {
    const pick = shuffle(pool).slice(0, n)
    if (compatible(pick)) return pick
  }
  return shuffle(pool).slice(0, 1)
}

function pickLegal(flaws, n) {
  let pool = ['MIRROR_CUSTOM', 'STICKER', 'LED_LEGAL', 'SPOUSE', 'RUST']
  if (flaws.includes('LIGHT_NONSTD')) pool = pool.filter((l) => l !== 'LED_LEGAL')
  if (flaws.includes('OWNER_MISMATCH')) pool = pool.filter((l) => l !== 'SPOUSE')
  if (flaws.includes('FRAME_TAMPER') || flaws.includes('ENGINE_TAMPER')) pool = pool.filter((l) => l !== 'RUST')
  return shuffle(pool).slice(0, n)
}

const ALL_DOC = ['TAX_EXPIRED', 'STNK_EXPIRED', 'TYPE_UNKNOWN', 'CC_MISMATCH', 'YEAR_IMPOSSIBLE', 'OWNER_MISMATCH']
const ALL_PHYS = ['PLATE_MISMATCH', 'TAX_PLATE', 'FRAME_TAMPER', 'ENGINE_TAMPER', 'COLOR_MISMATCH', 'EXHAUST_RACING', 'LIGHT_NONSTD', 'TIRE_NONSTD']
const ALL = [...ALL_DOC, ...ALL_PHYS]

export function planDay(dayCfg) {
  const specs = []
  const clean = () => specs.push({ flaws: [], legal: [] })
  const single = (pool) => specs.push({ flaws: pickFlaws(pool, 1), legal: [] })
  const double = (pool) => specs.push({ flaws: pickFlaws(pool, 2), legal: [] })
  const gray = () => specs.push({ flaws: [], legal: pickLegal([], 1) })
  const grayFlawed = (pool) => {
    const f = pickFlaws(pool, 1)
    specs.push({ flaws: f, legal: pickLegal(f, 1) })
  }
  const d = dayCfg.day

  if (d === 1) {
    clean(); clean()
    const pool = shuffle(['TAX_EXPIRED', 'STNK_EXPIRED', 'TYPE_UNKNOWN', 'CC_MISMATCH', 'YEAR_IMPOSSIBLE', 'EXHAUST_RACING', 'FRAME_TAMPER'])
    pool.slice(0, 3).forEach((f) => specs.push({ flaws: [f], legal: [] }))
  } else if (d === 2) {
    clean()
    shuffle(['FRAME_TAMPER', 'ENGINE_TAMPER', 'PLATE_MISMATCH', 'TAX_PLATE', 'OWNER_MISMATCH', 'TYPE_UNKNOWN', 'TAX_EXPIRED'])
      .slice(0, 3).forEach((f) => specs.push({ flaws: [f], legal: [] }))
    double(['FRAME_TAMPER', 'ENGINE_TAMPER', 'PLATE_MISMATCH', 'TAX_EXPIRED', 'OWNER_MISMATCH'])
    double(['FRAME_TAMPER', 'ENGINE_TAMPER', 'PLATE_MISMATCH', 'TAX_PLATE', 'EXHAUST_RACING'])
  } else if (d === 3) {
    clean(); clean()
    single(ALL_PHYS); single(ALL)
    double(ALL); double(['COLOR_MISMATCH', 'PLATE_MISMATCH', 'FRAME_TAMPER', 'ENGINE_TAMPER', 'LIGHT_NONSTD', 'EXHAUST_RACING', 'TIRE_NONSTD'])
    double(['COLOR_MISMATCH', 'PLATE_MISMATCH', 'EXHAUST_RACING', 'TIRE_NONSTD', 'TAX_PLATE', 'STNK_EXPIRED'])
  } else if (d === 4) {
    clean(); clean()
    gray(); gray(); gray()
    single(['EXHAUST_RACING', 'LIGHT_NONSTD', 'TIRE_NONSTD', 'COLOR_MISMATCH'])
    grayFlawed(['EXHAUST_RACING', 'LIGHT_NONSTD', 'TIRE_NONSTD', 'PLATE_MISMATCH'])
    double(ALL)
  } else {
    clean(); clean()
    gray(); gray(); gray()
    grayFlawed(ALL); grayFlawed(['FRAME_TAMPER', 'ENGINE_TAMPER', 'EXHAUST_RACING', 'COLOR_MISMATCH'])
    double(ALL); single(ALL_PHYS)
  }

  return shuffle(specs).slice(0, dayCfg.count).map((s, i) => makeCase(dayCfg, s, `${d}-${i + 1}`))
}
