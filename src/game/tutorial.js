const STORAGE_KEY = 'tukang_tilang_tutorial_seen_v1'

export function hasSeenTutorial() {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === '1'
  } catch {
    return false
  }
}

export function markTutorialSeen() {
  try {
    window.localStorage.setItem(STORAGE_KEY, '1')
  } catch {
    return
  }
}

export const TUTORIAL_STEPS = [
  {
    id: 'greet',
    title: 'Pengendara menyapa',
    body: 'Tunggu motor berhenti dan pengendara turun. Di panel dialog, pilih "Tolong tunjukkan STNK kendaraan Anda."',
    done: (c) => c.handoff !== 'none' || c.stnkOpened,
  },
  {
    id: 'viewStnk',
    title: 'Lihat STNK',
    body: 'Klik tombol "Lihat STNK" di dialog, atau klik STNK yang dipegang pengendara. STNK akan membesar. Scroll mouse untuk zoom, tekan F untuk membalik sisi.',
    done: (c) => c.stnkOpened,
  },
  {
    id: 'mark',
    title: 'Periksa dan tandai data',
    body: 'Klik "Periksa Data" untuk membaca detail STNK. Tandai baris yang menurutmu janggal (pajak, masa berlaku, pelat, dll). Boleh juga lewat papan cek (clipboard) di meja. Kalau tidak ada yang janggal, lewati langkah ini.',
    done: (c) => c.markedCount > 0,
  },
  {
    id: 'sides',
    title: 'Lihat motornya',
    body: 'Tutup STNK dulu (Esc atau tombol X). Lalu tekan panah kiri atau kanan untuk memutar sudut pandang. Cocokkan pelat fisik dengan STNK, dan lihat modifikasi seperti knalpot dan lampu. Idealnya lihat keempat sisi.',
    done: (c) => c.sidesCount >= 2,
  },
  {
    id: 'book',
    title: 'Buka Buku Pabrik',
    body: 'Tutup dialog pengendara bila masih terbuka, lalu klik tombol "Buku Pabrik" yang berkedip di bawah layar. Isinya spesifikasi asli tiap tipe motor.',
    highlight: 'book',
    done: (c) => c.bookOpen || c.engineChecked,
  },
  {
    id: 'engine',
    title: 'Cek mesin',
    body: 'Di buku, klik "Cek Mesin", lalu bandingkan CC hasil cek dengan CC di STNK dan buku. Kalau berbeda, tandai baris Kapasitas Mesin di STNK.',
    done: (c) => c.engineChecked,
  },
  {
    id: 'decide',
    title: 'Saatnya memutuskan',
    body: 'Tutup buku (tombol X), lalu klik "Buat Keputusan" yang berkedip. Kalau masih ragu, "Tanya Pengendara" bisa dipakai kapan saja.',
    highlight: 'decide',
    done: (c) => c.decisionOpen,
  },
  {
    id: 'choose',
    title: 'Pilih keputusan',
    body: 'Tinjau tab temuan, klik "Cek Database" bila ada, lalu pilih: Pemeriksaan Selesai (tidak ada masalah), Pemeriksaan Lanjutan (pajak mati, pelat beda, CC bore up, dll), atau Rujuk Petugas Berwenang (dugaan STNK palsu, rangka janggal). Kalau ada beberapa kejanggalan, pilih yang paling berat.',
    done: (c) => c.feedbackShown,
  },
]
