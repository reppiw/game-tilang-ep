/**
 * Fictional STNK document variations, field definitions, answer key (verdict),
 * and rider dialog lines. All names and numbers are fictional (for learning only).
 */

export const ACTION_ORDER = ['loloskan', 'tilang', 'amankan']

/** In-game "today" used to judge expiry. Shown in the STNK viewer. */
export const GAME_TODAY = '15-06-2026'

export const ACTIONS = {
  loloskan: { label: 'LOLOSKAN', hint: 'Dokumen dan fisik cocok', icon: '✅' },
  tilang: { label: 'TILANG', hint: 'Pelanggaran administratif', icon: '📝' },
  amankan: { label: 'AMANKAN', hint: 'Dokumen palsu / janggal berat', icon: '🚨' },
}

export const STNK_FIELDS = [
  { key: 'nomorRegistrasi', label: 'Nomor Registrasi', code: 'NO. REG' },
  { key: 'namaPemilik', label: 'Nama Pemilik', code: 'PEMILIK' },
  { key: 'merek', label: 'Merek Kendaraan', code: 'MEREK' },
  { key: 'tipe', label: 'Tipe Kendaraan', code: 'TIPE' },
  { key: 'jenis', label: 'Jenis Kendaraan', code: 'JENIS' },
  { key: 'tahunPembuatan', label: 'Tahun Pembuatan', code: 'TAHUN' },
  { key: 'nomorRangka', label: 'Nomor Rangka', code: 'NO. RANGKA' },
  { key: 'nomorMesin', label: 'Nomor Mesin', code: 'NO. MESIN' },
  { key: 'kapasitasMesin', label: 'Kapasitas Mesin', code: 'ISI SILINDER' },
  { key: 'masaBerlaku', label: 'Masa Berlaku STNK', code: 'BERLAKU S/D' },
  { key: 'statusPajak', label: 'Status Pajak', code: 'PAJAK PKB' },
]

export const STNK_VARIATIONS = [
  {
    id: 'stnk-matic-valid',
    engineCc: 125, // cc fisik motor (termasuk modifikasi), menentukan suara mesin
    gender: 'L',
    verdict: { action: 'loloskan', flawFields: [], reason: 'Semua data STNK sesuai dan masih berlaku. Nomor registrasi sama dengan pelat, jenis sesuai fisik, pajak aktif.' },
    lines: {
      salam: 'Selamat siang, Pak. Ada pemeriksaan rutin ya? Silakan, Pak.',
      stnk: 'Ini STNK-nya, Pak. Semua lengkap kok, baru diperpanjang.',
      alasan: 'Motor ini baru saya beli tahun lalu, Pak. Pajaknya selalu saya bayar tepat waktu.',
    },
    vehicleCategory: 'matic',
    plateOnVehicle: 'B 3492 UMP',
    regDateLabel: '18-09-2023',
    samsatOffice: 'SAMSAT JAKARTA SELATAN',
    data: {
      nomorRegistrasi: 'B 3492 UMP',
      namaPemilik: 'RAKA PRATAMA',
      merek: 'HONDA',
      tipe: 'VARIO 125 CBS-ISS',
      jenis: 'SEPEDA MOTOR MATIC',
      tahunPembuatan: '2023',
      nomorRangka: 'MH1KF7120PK208411',
      nomorMesin: 'KF71E-2208390',
      kapasitasMesin: '125 CC',
      masaBerlaku: '18-09-2028',
      statusPajak: 'LUNAS / AKTIF S/D 18-09-2027',
    },
  },
  {
    id: 'stnk-bebek-pajak-mati',
    engineCc: 125, // cc fisik motor (termasuk modifikasi), menentukan suara mesin
    gender: 'P',
    verdict: { action: 'tilang', flawFields: ['statusPajak'], reason: 'Pajak kendaraan mati sejak 10-04-2024, sudah lewat dari tanggal hari ini. Ini pelanggaran administratif, bukan pemalsuan.' },
    lines: {
      salam: 'Siang, Pak. Aduh, saya buru-buru mau ke pasar, Pak.',
      stnk: 'Ini STNK-nya, Pak. Agak lecek, maaf ya.',
      alasan: 'Iya Pak, pajaknya belum sempat saya bayar. Kemarin buat biaya sekolah anak, Pak.',
    },
    vehicleCategory: 'bebek',
    plateOnVehicle: 'D 5104 VBR',
    regDateLabel: '10-04-2019',
    samsatOffice: 'SAMSAT BANDUNG TIMUR',
    data: {
      nomorRegistrasi: 'D 5104 VBR',
      namaPemilik: 'SITI AMINAH',
      merek: 'HONDA',
      tipe: 'SUPRA X 125 FI',
      jenis: 'SEPEDA MOTOR BEBEK',
      tahunPembuatan: '2019',
      nomorRangka: 'MH1JB9118KK042917',
      nomorMesin: 'JB91E-1042815',
      kapasitasMesin: '125 CC',
      masaBerlaku: '10-04-2024',
      statusPajak: 'TERLAMBAT / MATI SEJAK 10-04-2024',
    },
  },
  {
    id: 'stnk-sport-jenis-beda',
    engineCc: 150, // cc fisik motor (termasuk modifikasi), menentukan suara mesin
    gender: 'L',
    verdict: { action: 'amankan', flawFields: ['tipe', 'jenis', 'kapasitasMesin'], reason: 'STNK menyebut Beat Street (matic), tetapi fisiknya motor sport. STNK ini bukan milik motor tersebut, dugaan dokumen palsu atau motor hasil kejahatan.' },
    lines: {
      salam: 'Siang, Pak. Ada apa ya, Pak? Saya lagi mau ke kampus.',
      stnk: 'Ini, Pak. STNK-nya asli kok, Pak. Beneran.',
      alasan: 'Motor ini beli dari teman, Pak. Suratnya ya cuma itu yang dikasih.',
    },
    vehicleCategory: 'sport',
    plateOnVehicle: 'B 6729 TZX',
    regDateLabel: '22-11-2022',
    samsatOffice: 'SAMSAT BEKASI KOTA',
    data: {
      nomorRegistrasi: 'B 6729 TZX',
      namaPemilik: 'DIMAS NUGROHO',
      merek: 'HONDA',
      tipe: 'BEAT STREET',
      jenis: 'SEPEDA MOTOR MATIC',
      tahunPembuatan: '2022',
      nomorRangka: 'MH1JFZ112NK551029',
      nomorMesin: 'JFZ1E-1551004',
      kapasitasMesin: '110 CC',
      masaBerlaku: '22-11-2027',
      statusPajak: 'LUNAS / AKTIF S/D 22-11-2027',
    },
  },
  {
    id: 'stnk-matic-nopol-beda',
    engineCc: 155, // cc fisik motor (termasuk modifikasi), menentukan suara mesin
    gender: 'P',
    verdict: { action: 'tilang', flawFields: ['nomorRegistrasi'], reason: 'Nomor registrasi di STNK (L 8810 QWE) berbeda dengan pelat di motor (B 5519 KTR). Pelat tidak sesuai dokumen: pelanggaran, ditilang.' },
    lines: {
      salam: 'Siang, Pak. Saya mau ke kantor, Pak.',
      stnk: 'Ini STNK-nya, Pak.',
      alasan: 'Platnya? Oh itu pinjam dari motor saudara, Pak. Plat motor saya lagi diurus.',
    },
    vehicleCategory: 'matic',
    plateOnVehicle: 'B 5519 KTR',
    regDateLabel: '09-07-2024',
    samsatOffice: 'SAMSAT SURABAYA TIMUR',
    data: {
      nomorRegistrasi: 'L 8810 QWE',
      namaPemilik: 'NADIA KUSUMA',
      merek: 'YAMAHA',
      tipe: 'AEROX 155 CONNECTED',
      jenis: 'SEPEDA MOTOR MATIC',
      tahunPembuatan: '2024',
      nomorRangka: 'MH3SG4610RK118204',
      nomorMesin: 'G3J1E-0118192',
      kapasitasMesin: '155 CC',
      masaBerlaku: '09-07-2029',
      statusPajak: 'LUNAS / AKTIF S/D 09-07-2027',
    },
  },
  {
    id: 'stnk-bebek-valid',
    engineCc: 115, // cc fisik motor (termasuk modifikasi), menentukan suara mesin
    gender: 'L',
    verdict: { action: 'loloskan', flawFields: [], reason: 'Data lengkap dan cocok dengan fisik. Masa berlaku STNK dan pajak masih aktif.' },
    lines: {
      salam: 'Siang, Pak! Silakan, saya siap diperiksa.',
      stnk: 'Ini STNK dan pajaknya, Pak. Masih berlaku semua.',
      alasan: 'Motor ini buat kerja harian, Pak. Rutin servis dan bayar pajak kok.',
    },
    vehicleCategory: 'bebek',
    plateOnVehicle: 'B 4127 HPR',
    regDateLabel: '12-06-2022',
    samsatOffice: 'SAMSAT TANGERANG SELATAN',
    data: {
      nomorRegistrasi: 'B 4127 HPR',
      namaPemilik: 'HENDRA WIJAYA',
      merek: 'YAMAHA',
      tipe: 'VEGA FORCE DB',
      jenis: 'SEPEDA MOTOR BEBEK',
      tahunPembuatan: '2022',
      nomorRangka: 'MH3UE1110NK309482',
      nomorMesin: 'E3R8E-0309410',
      kapasitasMesin: '115 CC',
      masaBerlaku: '12-06-2027',
      statusPajak: 'LUNAS / AKTIF S/D 12-06-2027',
    },
  },
  {
    id: 'stnk-sport-valid',
    engineCc: 150, // cc fisik motor (termasuk modifikasi), menentukan suara mesin
    gender: 'L',
    verdict: { action: 'loloskan', flawFields: [], reason: 'Tipe, jenis, tahun, nomor rangka, dan masa berlaku semuanya wajar dan cocok dengan motor sport di depan Anda.' },
    lines: {
      salam: 'Selamat siang, Pak. Silakan diperiksa, Pak.',
      stnk: 'Ini STNK-nya, Pak. Baru saya perpanjang bulan lalu.',
      alasan: 'Motor ini hobi akhir pekan saja, Pak. Selalu saya rawat.',
    },
    vehicleCategory: 'sport',
    plateOnVehicle: 'B 1844 SRK',
    regDateLabel: '14-03-2023',
    samsatOffice: 'SAMSAT DEPOK',
    data: {
      nomorRegistrasi: 'B 1844 SRK',
      namaPemilik: 'FIKRI RAMADHAN',
      merek: 'HONDA',
      tipe: 'CBR150R',
      jenis: 'SEPEDA MOTOR SPORT',
      tahunPembuatan: '2023',
      nomorRangka: 'MH1KC4210PK118203',
      nomorMesin: 'KC42E-1118190',
      kapasitasMesin: '150 CC',
      masaBerlaku: '14-03-2028',
      statusPajak: 'LUNAS / AKTIF S/D 14-03-2027',
    },
  },
  {
    id: 'stnk-naked-valid',
    engineCc: 150, // cc fisik motor (termasuk modifikasi), menentukan suara mesin
    gender: 'L',
    verdict: { action: 'loloskan', flawFields: [], reason: 'Dokumen lengkap, nomor registrasi sama dengan pelat, jenis sesuai fisik naked, pajak dan STNK masih aktif.' },
    lines: {
      salam: 'Siang, Pak. Wah, ada razia ya. Silakan, Pak.',
      stnk: 'Ini STNK-nya, Pak. Lengkap, Pak.',
      alasan: 'Saya pakai motor ini buat ngojek online, Pak. Surat harus selalu lengkap.',
    },
    vehicleCategory: 'naked',
    plateOnVehicle: 'T 4408 NKD',
    regDateLabel: '20-08-2022',
    samsatOffice: 'SAMSAT KARAWANG',
    data: {
      nomorRegistrasi: 'T 4408 NKD',
      namaPemilik: 'YOGA PRASETYO',
      merek: 'HONDA',
      tipe: 'CB150R STREETFIRE',
      jenis: 'SEPEDA MOTOR NAKED',
      tahunPembuatan: '2022',
      nomorRangka: 'MH1KC2110NK204815',
      nomorMesin: 'KC21E-1204799',
      kapasitasMesin: '150 CC',
      masaBerlaku: '20-08-2027',
      statusPajak: 'LUNAS / AKTIF S/D 20-08-2027',
    },
  },
  {
    id: 'stnk-naked-rangka-janggal',
    engineCc: 155, // cc fisik motor (termasuk modifikasi), menentukan suara mesin
    gender: 'L',
    verdict: { action: 'amankan', flawFields: ['nomorRangka'], reason: 'Nomor rangka tidak lengkap dan tertulis TIDAK LENGKAP (MH3-XXXX-0000). Nomor rangka dikikir atau dipalsukan, dugaan motor curian.' },
    lines: {
      salam: 'Selamat siang, Pak. Sudah lama saya nggak kena razia, hehe.',
      stnk: 'Nih, Pak. Silakan dicek. Jangan lama-lama ya, Pak.',
      alasan: 'Nomor rangka? Wah, saya kurang paham, Pak. Dari dulu sudah begitu.',
    },
    vehicleCategory: 'naked',
    plateOnVehicle: 'F 2948 KLA',
    regDateLabel: '05-01-2024',
    samsatOffice: 'SAMSAT BOGOR KOTA',
    data: {
      nomorRegistrasi: 'F 2948 KLA',
      namaPemilik: 'BUDI SANTOSO',
      merek: 'YAMAHA',
      tipe: 'XSR 155 / MT-15',
      jenis: 'SEPEDA MOTOR NAKED',
      tahunPembuatan: '2024',
      nomorRangka: 'MH3-XXXX-0000 (TIDAK LENGKAP)',
      nomorMesin: 'G3N4E-0098123',
      kapasitasMesin: '155 CC',
      masaBerlaku: '05-01-2029',
      statusPajak: 'LUNAS / AKTIF S/D 05-01-2027',
    },
  },
  {
    id: 'stnk-sport-stnk-habis',
    engineCc: 155, // cc fisik motor (termasuk modifikasi), menentukan suara mesin
    gender: 'L',
    verdict: { action: 'tilang', flawFields: ['masaBerlaku'], reason: 'Masa berlaku STNK berakhir 03-03-2026, sudah lewat dari hari ini. STNK harus diperpanjang lima tahunan, jadi ditilang.' },
    lines: {
      salam: 'Siang, Pak. Ada yang bisa saya bantu?',
      stnk: 'Ini, Pak. Hmm, mudah-mudahan masih berlaku ya.',
      alasan: 'Wah, saya kira lima tahunnya masih tahun depan, Pak. Lupa ngecek tanggalnya.',
    },
    vehicleCategory: 'sport',
    plateOnVehicle: 'E 2285 ANT',
    regDateLabel: '03-03-2021',
    samsatOffice: 'SAMSAT CIREBON',
    data: {
      nomorRegistrasi: 'E 2285 ANT',
      namaPemilik: 'ANTON WIJAYA',
      merek: 'YAMAHA',
      tipe: 'R15 V3 VVA',
      jenis: 'SEPEDA MOTOR SPORT',
      tahunPembuatan: '2018',
      nomorRangka: 'MH3RG3110JK050992',
      nomorMesin: 'G3C2E-0050981',
      kapasitasMesin: '155 CC',
      masaBerlaku: '03-03-2026',
      statusPajak: 'LUNAS / AKTIF S/D 03-03-2027',
    },
  },
  {
    id: 'stnk-matic-tahun-mustahil',
    engineCc: 110, // cc fisik motor (termasuk modifikasi), menentukan suara mesin
    gender: 'P',
    verdict: { action: 'amankan', flawFields: ['tahunPembuatan'], reason: 'Tahun pembuatan 2031 berada di masa depan, padahal STNK terdaftar 2024. Tahun mustahil: dokumen dipalsukan atau diubah.' },
    lines: {
      salam: 'Selamat siang, Pak. Saya mau antar anak sekolah, Pak.',
      stnk: 'Ini STNK-nya, Pak. Tolong cepat ya, Pak.',
      alasan: 'Tahunnya? Saya nggak lihat, Pak. Dapat suratnya dari biro jasa, Pak.',
    },
    vehicleCategory: 'matic',
    plateOnVehicle: 'B 9021 LIA',
    regDateLabel: '11-05-2024',
    samsatOffice: 'SAMSAT JAKARTA TIMUR',
    data: {
      nomorRegistrasi: 'B 9021 LIA',
      namaPemilik: 'LIA AMELIA',
      merek: 'HONDA',
      tipe: 'SCOOPY STYLISH',
      jenis: 'SEPEDA MOTOR MATIC',
      tahunPembuatan: '2031',
      nomorRangka: 'MH1JM0210RK300415',
      nomorMesin: 'JM02E-1300402',
      kapasitasMesin: '110 CC',
      masaBerlaku: '11-05-2029',
      statusPajak: 'LUNAS / AKTIF S/D 11-05-2027',
    },
  },
]

/** Human-readable owner name from STNK (UPPERCASE -> Title Case). */
export function ownerDisplayName(stnk) {
  return stnk.data.namaPemilik.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase())
}

/**
 * Selects a matching STNK variation for the spawned vehicle category,
 * cycling through variations so both valid and discrepant documents appear.
 */
export function pickStnkVariation(category, spawnSequenceIndex = 0) {
  const candidates = STNK_VARIATIONS.filter((entry) => entry.vehicleCategory === category)
  if (candidates.length === 0) {
    return STNK_VARIATIONS[spawnSequenceIndex % STNK_VARIATIONS.length]
  }
  return candidates[spawnSequenceIndex % candidates.length]
}
