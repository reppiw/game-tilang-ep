/**
 * Fictional STNK document variations and field definitions for Stage 4.
 * Strictly visual/educational document data (no factory spec database or final verdict system).
 */

export const STNK_FIELDS = [
  { key: 'nomorRegistrasi', label: 'Nomor Registrasi', code: 'NO. REG' },
  { key: 'namaPemilik', label: 'Nama Pemilik', code: 'PEMILIK' },
  { key: 'merek', label: 'Merek Kendaraan', code: 'MEREK' },
  { key: 'tipe', label: 'Tipe Kendaraan', code: 'TIPE' },
  { key: 'jenis', label: 'Jenis Kendaraan', code: 'JENIS' },
  { key: 'tahunPembuatan', label: 'Tahun Pembuatan', code: 'TAHUN' },
  { key: 'nomorRangka', label: 'Nomor Rangka', code: 'NO. RANGKA' },
  { key: 'nomorMesin', label: 'Nomor Mesin', code: 'NO. MESIN' },
  { key: 'masaBerlaku', label: 'Masa Berlaku STNK', code: 'BERLAKU S/D' },
  { key: 'statusPajak', label: 'Status Pajak', code: 'PAJAK PKB' },
]

export const STNK_VARIATIONS = [
  {
    id: 'stnk-matic-valid',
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
      masaBerlaku: '18-09-2028',
      statusPajak: 'LUNAS / AKTIF S/D 18-09-2027',
    },
  },
  {
    id: 'stnk-bebek-pajak-mati',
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
      masaBerlaku: '10-04-2024',
      statusPajak: 'TERLAMBAT / MATI SEJAK 10-04-2024',
    },
  },
  {
    id: 'stnk-sport-jenis-beda',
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
      masaBerlaku: '22-11-2027',
      statusPajak: 'LUNAS / AKTIF S/D 22-11-2027',
    },
  },
  {
    id: 'stnk-naked-rangka-janggal',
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
      masaBerlaku: '05-01-2029',
      statusPajak: 'LUNAS / AKTIF S/D 05-01-2027',
    },
  },
  {
    id: 'stnk-matic-nopol-beda',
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
      masaBerlaku: '09-07-2029',
      statusPajak: 'LUNAS / AKTIF S/D 09-07-2027',
    },
  },
  {
    id: 'stnk-bebek-valid',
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
      masaBerlaku: '12-06-2027',
      statusPajak: 'LUNAS / AKTIF S/D 12-06-2027',
    },
  },
]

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
