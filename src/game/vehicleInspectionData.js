import mirrorInspectionImage from '../assets/komponen_spion_standar.png'
import handlebarInspectionImage from '../assets/komponen_setang_standar.png'
import wheelInspectionImage from '../assets/komponen_ban.png'
import headlightInspectionImage from '../assets/komponen_lampu_depan.png'
import taillightInspectionImage from '../assets/komponen_lampu_belakang.png'
import exhaustInspectionImage from '../assets/komponen_knalpot_standar.png'
import motorOneMirrorImage from '../assets/motor1_spion.png'
import motorOneMirrorMountImage from '../assets/motor1_dudukan_spion.png'
import motorTwoHornImage from '../assets/motor2_klakson_corong.png'
import motorTwoExhaustImage from '../assets/motor2_knalpot_modifikasi.png'
import motorThreeHeadlightImage from '../assets/motor3_lampu_modifikasi.png'
import motorThreeExhaustImage from '../assets/motor3_knalpot_besar.png'
import motorFourStrobeImage from '../assets/motor4_strobo.png'
import motorFourHandlebarImage from '../assets/motor4_setang_tinggi.png'

/**
 * vehicleInspectionData.js
 *
 * Data hotspot inspeksi 3D per kategori kendaraan.
 * Setiap hotspot berisi:
 *   - id          : identifikasi unik
 *   - label       : nama komponen
 *   - anchor      : posisi world-space relatif terhadap vehicle group (THREE.Vector3-like)
 *   - standard    : spesifikasi standar pabrik
 *   - note        : catatan pemeriksaan (konteks hukum / teknis)
 *
 * Modifikasi fisik per motor (urutan spawn):
 *   Motor 1 (matic)  : spion hanya sebelah
 *   Motor 2 (bebek)  : klakson toa + knalpot aftermarket
 *   Motor 3 (sport)  : knalpot sangat besar + lampu depan dimodifikasi
 *   Motor 4 (naked)  : lampu strobo merah-biru + setang tinggi chopper
 *
 * Kondisi actual per kendaraan diatur di VEHICLE_PHYSICAL_MODS di bawah.
 */

// ─── Hotspot anchors ─────────────────────────────────────────────────────────
// Posisi anchor adalah koordinat LOCAL relative ke root vehicle group.
// Kendaraan berdiri di Y=0.045 (BAY_FLOOR_Y), jadi:
//   - roda depan: x=+0.65..0.72, y=wheelR, z=0
//   - setang:     x=+0.36..0.42, y≈0.97, z=0
//   - spion:      x=+0.36, y≈1.1, z=±0.3
//   - lampu depan: x≈+0.64, y≈0.67, z=0
//   - knalpot:    x≈-0.62, y≈0.28, z=+0.19
//   - lampu belakang: x≈-0.88, y≈0.64, z=0
//   - roda belakang:  x≈-0.62..0.68, y=wheelR, z=0

const HOTSPOTS_MATIC = [
  {
    id: 'mirrors',
    label: 'Spion',
    anchor: { x: 0.36, y: 1.12, z: 0.3 },
    standard: 'Dua buah spion terpasang di kiri dan kanan stang.',
    note: 'Spion wajib ada dua sisi. Tidak boleh dilepas atau hanya dipasang satu sisi.',
  },
  {
    id: 'headlight',
    label: 'Lampu Depan',
    anchor: { x: 0.645, y: 0.67, z: 0 },
    standard: 'Lampu depan standar pabrik, warna putih/kuning, berfungsi normal.',
    note: 'Warna dan bentuk lampu tidak boleh dimodifikasi di luar ketentuan.',
  },
  {
    id: 'handlebar',
    label: 'Setang',
    anchor: { x: 0.36, y: 1.02, z: 0.0 },
    standard: 'Setang standar pabrik, lebar dan tinggi tidak melebihi batas regulasi.',
    note: 'Setang terlalu tinggi atau terlalu lebar dapat membahayakan pengemudi dan pengguna jalan lain.',
  },
  {
    id: 'exhaust',
    label: 'Knalpot',
    anchor: { x: -0.62, y: 0.3, z: 0.22 },
    standard: 'Knalpot standar pabrik dengan peredam suara utuh, maks. 85 dB.',
    note: 'Knalpot aftermarket yang mengeluarkan suara berlebih melanggar batas kebisingan.',
  },
  {
    id: 'front_wheel',
    label: 'Ban Depan',
    anchor: { x: 0.65, y: 0.26, z: 0.14 },
    standard: 'Ban depan ukuran 80/90-14, kondisi baik, tidak gundul.',
    note: 'Ukuran ban harus sesuai spesifikasi. Ban gundul atau retak wajib diganti.',
  },
  {
    id: 'rear_wheel',
    label: 'Ban Belakang',
    anchor: { x: -0.62, y: 0.26, z: 0.14 },
    standard: 'Ban belakang ukuran 90/90-14, kondisi baik, tidak gundul.',
    note: 'Periksa juga kedalaman alur ban dan kondisi velg.',
  },
  {
    id: 'taillight',
    label: 'Lampu Belakang',
    anchor: { x: -0.88, y: 0.65, z: 0.0 },
    standard: 'Lampu belakang dan rem berwarna merah, berfungsi normal.',
    note: 'Lampu strobo atau warna non-standar tidak diperbolehkan.',
  },
]

const HOTSPOTS_BEBEK = [
  {
    id: 'mirrors',
    label: 'Spion',
    anchor: { x: 0.4, y: 1.1, z: 0.3 },
    standard: 'Dua buah spion terpasang di kiri dan kanan stang.',
    note: 'Spion wajib ada dua sisi. Tidak boleh dilepas atau hanya dipasang satu sisi.',
  },
  {
    id: 'handlebar',
    label: 'Setang',
    anchor: { x: 0.42, y: 1.0, z: 0.0 },
    standard: 'Setang standar pabrik, kokoh, dan mudah dikendalikan.',
    note: 'Periksa posisi dan kondisi setang serta kontrol kemudi.',
  },
  {
    id: 'horn',
    label: 'Klakson',
    anchor: { x: 0.46, y: 0.78, z: 0.12 },
    standard: 'Klakson standar, terpasang baik, dan berbunyi normal.',
    note: 'Periksa bentuk dan kondisi klakson secara langsung.',
  },
  {
    id: 'headlight',
    label: 'Lampu Depan',
    anchor: { x: 0.475, y: 0.99, z: 0 },
    standard: 'Lampu depan standar, berfungsi normal.',
    note: 'Periksa kondisi lampu, reflektor, dan kaca pelindung.',
  },
  {
    id: 'exhaust',
    label: 'Knalpot',
    anchor: { x: -0.6, y: 0.26, z: 0.22 },
    standard: 'Knalpot standar pabrik dengan peredam suara utuh, maks. 85 dB.',
    note: 'Knalpot aftermarket dengan desain tidak biasa perlu diperiksa tingkat kebisingannya.',
  },
  {
    id: 'front_wheel',
    label: 'Ban Depan',
    anchor: { x: 0.66, y: 0.3, z: 0.14 },
    standard: 'Ban depan jari-jari 17", kondisi baik.',
    note: 'Periksa kondisi ban dan kekencangan jari-jari.',
  },
  {
    id: 'rear_wheel',
    label: 'Ban Belakang',
    anchor: { x: -0.64, y: 0.3, z: 0.14 },
    standard: 'Ban belakang jari-jari 17", kondisi baik.',
    note: 'Periksa kondisi ban, rantai, dan kekencangan jari-jari.',
  },
  {
    id: 'taillight',
    label: 'Lampu Belakang',
    anchor: { x: -0.84, y: 0.68, z: 0.0 },
    standard: 'Lampu belakang merah, berfungsi normal.',
    note: 'Lampu rem harus menyala saat tuas rem ditekan.',
  },
]

const HOTSPOTS_SPORT = [
  {
    id: 'headlight',
    label: 'Lampu Depan',
    anchor: { x: 0.75, y: 0.78, z: 0 },
    standard: 'Lampu depan LED standar pabrik dengan visor, warna putih/kuning.',
    note: 'Modifikasi desain lampu yang mengubah distribusi cahaya dapat membahayakan pengguna jalan lain.',
  },
  {
    id: 'mirrors',
    label: 'Spion',
    anchor: { x: 0.42, y: 1.1, z: 0.28 },
    standard: 'Dua spion terpasang, posisi standar, visibilitas baik.',
    note: 'Spion harus memberikan visibilitas ke belakang yang memadai.',
  },
  {
    id: 'handlebar',
    label: 'Setang & Stang Jepit',
    anchor: { x: 0.4, y: 1.05, z: 0.0 },
    standard: 'Stang jepit (clip-on) standar pabrik, posisi nyaman.',
    note: 'Perubahan posisi stang yang ekstrem dapat mengganggu kontrol kendaraan.',
  },
  {
    id: 'exhaust',
    label: 'Knalpot',
    anchor: { x: -0.68, y: 0.3, z: 0.22 },
    standard: 'Knalpot standar pabrik, ukuran proporsional, maks. 85 dB.',
    note: 'Knalpot berukuran sangat besar mengindikasikan modifikasi yang perlu diperiksa tingkat kebisingannya.',
  },
  {
    id: 'front_wheel',
    label: 'Ban Depan',
    anchor: { x: 0.72, y: 0.31, z: 0.14 },
    standard: 'Ban depan 110/70-17, kondisi baik, USD fork berfungsi normal.',
    note: 'Periksa kondisi ban dan fork teleskopik.',
  },
  {
    id: 'rear_wheel',
    label: 'Ban Belakang',
    anchor: { x: -0.68, y: 0.31, z: 0.14 },
    standard: 'Ban belakang 140/70-17, kondisi baik.',
    note: 'Periksa juga kondisi rantai dan sproket.',
  },
  {
    id: 'taillight',
    label: 'Lampu Belakang',
    anchor: { x: -0.86, y: 0.7, z: 0.0 },
    standard: 'Lampu belakang merah standar, berfungsi normal.',
    note: 'Periksa kondisi lampu rem dan sein.',
  },
]

const HOTSPOTS_NAKED = [
  {
    id: 'handlebar',
    label: 'Setang',
    anchor: { x: 0.42, y: 1.08, z: 0.0 },
    standard: 'Setang standar, tinggi tidak melebihi batas regulasi.',
    note: 'Setang bergaya chopper yang terlalu tinggi dapat membatasi kontrol dan visibilitas pengemudi.',
  },
  {
    id: 'headlight',
    label: 'Lampu Depan & Strobo',
    anchor: { x: 0.652, y: 0.83, z: 0 },
    standard: 'Lampu depan bulat standar, warna putih/kuning. Tidak ada lampu strobo.',
    note: 'Lampu strobo merah-biru adalah atribut kendaraan dinas. Penggunaan oleh kendaraan sipil melanggar hukum dan dapat mengelabui pengguna jalan.',
  },
  {
    id: 'mirrors',
    label: 'Spion',
    anchor: { x: 0.42, y: 1.14, z: 0.3 },
    standard: 'Dua spion terpasang, posisi standar.',
    note: 'Spion wajib ada dua sisi dan memberikan visibilitas yang baik.',
  },
  {
    id: 'exhaust',
    label: 'Knalpot',
    anchor: { x: -0.62, y: 0.3, z: 0.22 },
    standard: 'Knalpot standar pabrik, maks. 85 dB.',
    note: 'Periksa kondisi peredam suara dan kebocoran pada sambungan pipa.',
  },
  {
    id: 'front_wheel',
    label: 'Ban Depan',
    anchor: { x: 0.66, y: 0.305, z: 0.14 },
    standard: 'Ban depan standar, kondisi baik.',
    note: 'Periksa tekanan angin dan kondisi alur ban.',
  },
  {
    id: 'rear_wheel',
    label: 'Ban Belakang',
    anchor: { x: -0.62, y: 0.305, z: 0.14 },
    standard: 'Ban belakang standar, kondisi baik.',
    note: 'Periksa juga kondisi rantai dan sistem pengereman belakang.',
  },
  {
    id: 'taillight',
    label: 'Lampu Belakang',
    anchor: { x: -0.84, y: 0.9, z: 0.0 },
    standard: 'Lampu belakang merah standar, berfungsi normal.',
    note: 'Periksa lampu rem dan sein belakang.',
  },
]

export const HOTSPOTS_BY_CATEGORY = {
  matic:  HOTSPOTS_MATIC,
  bebek:  HOTSPOTS_BEBEK,
  sport:  HOTSPOTS_SPORT,
  naked:  HOTSPOTS_NAKED,
}

const COMPONENT_IMAGE_BY_ID = {
  mirrors: mirrorInspectionImage,
  headlight: headlightInspectionImage,
  handlebar: handlebarInspectionImage,
  exhaust: exhaustInspectionImage,
  front_wheel: wheelInspectionImage,
  rear_wheel: wheelInspectionImage,
  taillight: taillightInspectionImage,
}

// ─── Modifikasi fisik per posisi spawn (urutan: matic→bebek→sport→naked) ──────
// Key = spawnIndex (0-based), value = array modifikasi fisik yang terlihat
// Ini TERPISAH dari modifikasi data STNK (bore-up / cc-palsu di modifications.js)
// dan hanya mempengaruhi tampilan panel callout inspeksi fisik.
export const PHYSICAL_MODS_BY_SPAWN = {
  0: [
    // Motor 1 — matic — spion sebelah
    {
      hotspotId: 'mirrors',
      image: [motorOneMirrorImage, motorOneMirrorMountImage],
      condition: 'Satu spion terpasang, satu spion hilang.',
      status: 'violation',  // 'ok' | 'note' | 'violation'
    },
  ],
  1: [
    // Motor 2 — bebek — klakson toa + knalpot aftermarket
    {
      hotspotId: 'horn',
      image: motorTwoHornImage,
      condition: 'Klakson berbentuk corong besar seperti toa.',
      status: 'violation',
    },
    {
      hotspotId: 'exhaust',
      image: motorTwoExhaustImage,
      condition: 'Knalpot aftermarket dengan bentuk tidak biasa.',
      status: 'note',
    },
  ],
  2: [
    // Motor 3 — sport — knalpot besar + lampu dimodifikasi
    {
      hotspotId: 'exhaust',
      image: motorThreeExhaustImage,
      condition: 'Knalpot berukuran sangat besar.',
      status: 'violation',
    },
    {
      hotspotId: 'headlight',
      image: motorThreeHeadlightImage,
      condition: 'Desain lampu depan dimodifikasi.',
      status: 'note',
    },
  ],
  3: [
    // Motor 4 — naked — strobo + setang chopper
    {
      hotspotId: 'headlight',
      image: motorFourStrobeImage,
      condition: 'Lampu strobo merah-biru dekoratif terpasang.',
      status: 'violation',
    },
    {
      hotspotId: 'handlebar',
      image: motorFourHandlebarImage,
      condition: 'Setang tinggi bergaya chopper.',
      status: 'violation',
    },
  ],
}

/**
 * Ambil modifikasi fisik untuk kendaraan tertentu.
 * @param {number} spawnIndex - urutan spawn kendaraan (0-based, dalam shift)
 * @returns {Array} array modifikasi fisik, atau [] jika tidak ada
 */
export function getPhysicalMods(spawnIndex) {
  return PHYSICAL_MODS_BY_SPAWN[spawnIndex % 4] ?? []
}

/**
 * Ambil hotspot list untuk kategori kendaraan, dengan info kondisi
 * dimerge dari modifikasi fisik yang ada.
 * @param {string} category
 * @param {number} spawnIndex
 */
export function getHotspotsWithCondition(category, spawnIndex) {
  const base = HOTSPOTS_BY_CATEGORY[category] ?? []
  const mods = getPhysicalMods(spawnIndex)

  return base.map((hs) => {
    const mod = mods.find((m) => m.hotspotId === hs.id)
    return {
      ...hs,
      image: mod?.image ?? hs.image ?? COMPONENT_IMAGE_BY_ID[hs.id] ?? null,
      condition: mod?.condition || 'Baik',
      status:    mod?.status    ?? 'ok',
    }
  })
}
