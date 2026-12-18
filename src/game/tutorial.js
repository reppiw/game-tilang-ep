import { GAME_TODAY } from './stnkData.js'

const STORAGE_KEY = 'tukang_tilang_tutorial_seen_v2'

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
    target: 'greet',
    title: 'Minta STNK ke pengendara',
    body: 'Tunggu motor berhenti di pos dan pengendara turun. Panel dialog akan muncul di bawah layar.',
    actions: [
      'Pilih pilihan dialog pertama: "Tolong tunjukkan STNK kendaraan Anda."',
      'Tunggu pengendara menyerahkan STNK. STNK akan berpindah ke tangan kiri Anda (kiri bawah layar).',
    ],
    done: (c) => c.handoff !== 'none' || c.stnkOpened,
  },
  {
    id: 'viewStnk',
    target: 'viewStnk',
    worldTarget: 'stnk',
    title: 'Lihat STNK dari dekat',
    body: 'Setelah STNK ada di tangan Anda, buka dan baca isinya.',
    actions: [
      'Klik tombol "Lihat STNK" di panel dialog, atau klik langsung STNK di tangan kiri Anda.',
      'Tahan klik kiri lalu geser mouse untuk memutar STNK ke segala arah. Scroll untuk memperbesar atau memperkecil.',
      'Tekan F untuk membalik cepat ke sisi belakang, lalu tekan F lagi untuk kembali ke sisi depan.',
      'Baca tiap baris: nomor registrasi, nama pemilik, merek, tipe, jenis, tahun, nomor rangka, nomor mesin, kapasitas mesin, masa berlaku, dan status pajak.',
    ],
    done: (c) => c.stnkOpened,
  },
  {
    id: 'mark',
    target: 'mark',
    worldTarget: 'clipboard',
    title: 'Jawab pertanyaan di papan cek',
    body: 'Papan cek (papan cokelat berklip di atas meja) hanya berisi pertanyaan untuk tiap baris STNK, tanpa menampilkan datanya. Jawab dengan membandingkan STNK dan motor.',
    actions: [
      'Klik papan cek di meja. Kalau STNK masih terbuka, klik papan akan menutup STNK dan langsung membuka papan.',
      'Baca pertanyaan di tiap baris, cek jawabannya di STNK, lalu klik kotak ✓ jika sesuai atau kotak × jika janggal. Klik kotak yang sama sekali lagi untuk membatalkan tanda.',
      'Kalau perlu melihat data lagi, tutup papan lalu klik STNK. Klik papan saat STNK terbuka akan berpindah ke papan.',
      'Tutup papan dengan tombol X di dekat pojok kanan atas papan, atau tekan Esc.',
    ],
    note: `Contoh data janggal: masa berlaku sudah lewat dari tanggal hari ini di game (${GAME_TODAY}), status pajak mati, atau nomor registrasi berbeda dengan pelat di motor. Kalau semua data tampak benar, klik "Lewati langkah".`,
    done: (c) => c.markedCount > 0,
  },
  {
    id: 'sides',
    target: 'sides',
    worldTarget: 'vehicle',
    title: 'Periksa fisik kendaraan',
    body: 'Cocokkan motor yang asli dengan STNK dan cari modifikasi yang melanggar aturan.',
    actions: [
      'Tutup STNK atau papan dulu kalau masih terbuka (tombol X atau Esc).',
      'Klik ikon kaca pembesar "Periksa kendaraan" di dekat motor untuk membuka inspeksi fisik.',
      'Seret mouse untuk mengorbitkan kamera. Gunakan panah kiri atau kanan untuk berpindah cepat antar sisi.',
      'Klik ikon kaca pembesar di dekat komponen untuk melihat detail gambar, lalu cocokkan dengan STNK.',
      'Bandingkan pelat nomor di motor dengan nomor registrasi di STNK.',
      'Setelah memeriksa minimal 2 sisi, tekan tombol "Kembali" atau Esc untuk menutup inspeksi dan melanjutkan.',
    ],
    done: (c) => c.sidesCount >= 2 && !c.vehicleInspectionActive,
  },
  {
    id: 'book',
    target: 'book',
    title: 'Buka Buku Pabrik',
    body: 'Buku Pabrik berisi spesifikasi asli tiap tipe motor, untuk dibandingkan dengan data di STNK.',
    actions: [
      'Jika dialog masih terbuka, buka inspeksi lewat ikon kaca pembesar dekat motor, lalu tekan "Kembali" untuk melanjutkan.',
      'Klik tombol "Buku Pabrik" yang berkedip di bawah layar. Buku langsung terbuka di halaman tipe motor ini.',
    ],
    highlight: 'book',
    done: (c) => c.bookOpen || c.engineChecked,
  },
  {
    id: 'engine',
    target: 'engine',
    title: 'Cek mesin',
    body: 'Ukur kapasitas mesin motor yang asli, lalu bandingkan dengan STNK dan buku.',
    actions: [
      'Di bagian bawah buku, klik "Cek Mesin". Hasil ukur (CC) akan muncul.',
      'Bandingkan hasil ukur dengan "Kapasitas Mesin" di STNK dan dengan "Kapasitas mesin" di buku.',
      'Kalau berbeda, buka papan cek nanti dan tandai baris Kapasitas Mesin dengan ×.',
    ],
    done: (c) => c.engineChecked,
  },
  {
    id: 'decide',
    target: 'decide',
    title: 'Buka jendela keputusan',
    body: 'Kalau merasa pemeriksaan sudah cukup, saatnya mengambil keputusan.',
    actions: [
      'Tutup buku dengan tombol X.',
      'Klik tombol "Buat Keputusan" yang berkedip di bawah layar.',
      'Di jendela itu, "Cek Ulang Catatan" membuka papan cek lagi, dan "Cek Ulang STNK" menampilkan STNK lagi.',
    ],
    note: 'Masih ragu? Tombol "Tanya Pengendara" di bawah layar bisa dipakai kapan saja untuk mendengar keterangan pengendara.',
    highlight: 'decide',
    done: (c) => c.decisionOpen,
  },
  {
    id: 'choose',
    target: 'choose',
    title: 'Pilih keputusan',
    body: 'Pilih salah satu dari tiga keputusan, lalu klik "Tetapkan Keputusan".',
    actions: [
      'Opsi 1, pemeriksaan selesai: data STNK, buku pabrik, dan fisik motor semuanya sesuai. Modifikasi legal seperti spion custom standar atau stiker tidak masalah.',
      'Opsi 2, pemeriksaan lanjutan: ada ketidaksesuaian administratif atau modifikasi yang melanggar, misalnya pajak atau STNK mati, pelat berbeda, CC bore up, atau knalpot bising.',
      'Opsi 3, rujuk petugas berwenang: dugaan STNK palsu, nomor rangka janggal, atau tipe motor tidak cocok.',
    ],
    note: 'Kalau ada beberapa masalah sekaligus, pilih keputusan yang paling berat.',
    done: (c) => c.feedbackShown,
  },
]
