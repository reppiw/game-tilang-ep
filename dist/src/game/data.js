import varioImg from '../assets/motor-vario.webp'
import xsrImg from '../assets/motor-xsr.webp'
import hrvImg from '../assets/hrv.webp'
import rushImg from '../assets/rush.webp'
import beatImg from '../assets/beat.webp'
import aeroxImg from '../assets/aerox.webp'
import calyaImg from '../assets/calya.webp'

export const CATALOG = {
  'Honda Vario 150': {
    brand: 'Honda',
    years: [2018, 2021],
    cc: 150,
    colors: ['Hitam', 'Putih', 'Merah', 'Biru'],
    frame: 'MH1KF1',
    engine: 'KF11E',
    tire: '80/90-14 (depan) • 90/90-14 (belakang)',
    light: 'Halogen / LED standar pabrik',
    exhaust: 'Standar pabrik, peredam utuh (maks. 85 dB)',
    img: varioImg,
    bg: '#8f8d87',
    bodyColors: ['Hitam'],
  },
  'Yamaha XSR 155': {
    brand: 'Yamaha',
    years: [2019, 2026],
    cc: 155,
    colors: ['Hijau', 'Hitam', 'Abu-abu', 'Putih'],
    frame: 'MH3RG4',
    engine: 'G3E4E',
    tire: '110/70-17 (depan) • 140/70-17 (belakang)',
    light: 'LED bulat standar pabrik',
    exhaust: 'Standar pabrik, peredam utuh (maks. 85 dB)',
    img: xsrImg,
    bg: '#8c8a84',
    bodyColors: ['Hijau', 'Abu-abu'],
  },
  'Honda HR-V': {
    brand: 'Honda',
    years: [2021, 2026],
    cc: 1500,
    altCC: [1200, 1800, 2000],
    colors: ['Perak', 'Hitam', 'Putih', 'Merah'],
    frame: 'MRHRV1',
    engine: 'L15B',
    tire: '215/60 R17 (semua roda)',
    light: 'LED standar pabrik',
    exhaust: 'Standar pabrik, peredam utuh (maks. 85 dB)',
    img: hrvImg,
    bg: '#8f9298',
    bodyColors: ['Perak'],
  },
  'Toyota Rush GR Sport': {
    brand: 'Toyota',
    years: [2018, 2026],
    cc: 1500,
    altCC: [1200, 1800, 2000],
    colors: ['Hitam', 'Putih', 'Perak', 'Merah'],
    frame: 'MHKE8F',
    engine: '2NR',
    tire: '215/60 R17 (semua roda)',
    light: 'LED proyektor standar pabrik',
    exhaust: 'Standar pabrik, peredam utuh (maks. 85 dB)',
    img: rushImg,
    bg: '#85888c',
    bodyColors: ['Hitam'],
  },
  'Honda BeAT Street': {
    brand: 'Honda',
    years: [2020, 2026],
    cc: 110,
    colors: ['Abu-abu', 'Hitam', 'Putih', 'Merah'],
    frame: 'MH1JM0',
    engine: 'JM05E',
    tire: '80/90-14 (depan) • 90/90-14 (belakang)',
    light: 'LED standar pabrik',
    exhaust: 'Standar pabrik, peredam utuh (maks. 85 dB)',
    img: beatImg,
    bg: '#8e8c86',
    bodyColors: ['Abu-abu'],
  },
  'Yamaha Aerox 155': {
    brand: 'Yamaha',
    years: [2021, 2026],
    cc: 155,
    colors: ['Hitam', 'Biru', 'Abu-abu', 'Merah'],
    frame: 'MH3SG6',
    engine: 'G3H4E',
    tire: '110/80-14 (depan) • 140/70-14 (belakang)',
    light: 'LED standar pabrik',
    exhaust: 'Standar pabrik, peredam utuh (maks. 85 dB)',
    img: aeroxImg,
    bg: '#8a8a88',
    bodyColors: ['Hitam'],
  },
  'Toyota Calya': {
    brand: 'Toyota',
    years: [2019, 2026],
    cc: 1200,
    altCC: [1000, 1500, 1800],
    colors: ['Merah', 'Putih', 'Perak', 'Hitam'],
    frame: 'MHKA6G',
    engine: '3NR',
    tire: '185/65 R15 (semua roda)',
    light: 'Halogen standar pabrik',
    exhaust: 'Standar pabrik, peredam utuh (maks. 85 dB)',
    img: calyaImg,
    bg: '#8d8984',
    bodyColors: ['Merah'],
  },
}

export const FAKE_TYPES = [
  { name: 'Honda Vario 175', cc: 175 },
  { name: 'Yamaha XSR 200', cc: 200 },
  { name: 'Honda Vario 150X', cc: 150 },
  { name: 'Yamaha XSR 155 Turbo', cc: 155 },
  { name: 'Yamaha Aerox 250', cc: 250 },
  { name: 'Honda HR-V 2000', cc: 2000 },
  { name: 'Honda BeAT 160', cc: 160 },
  { name: 'Toyota Rush 2500', cc: 2500 },
  { name: 'Toyota Calya Turbo', cc: 1300 },
]

export const COLOR_FILTER = {
  Hijau: '',
  Hitam: '',
  'Abu-abu': 'grayscale(1) contrast(1.05)',
}

export const DAYS = [
  {
    day: 1,
    name: 'Senin',
    iso: '2026-12-14',
    date: '14 Desember 2026',
    count: 5,
    points: 4,
    patience: 90,
    briefing:
      'Selamat pagi, Pak/Bu. Hari pertama jaga. Hari ini waspadai satu kejanggalan yang cukup jelas pada tiap motor: bandingkan STNK dengan buku data pabrik, tandai bagian yang tidak cocok, lalu putuskan.',
    focus: 'STNK vs data pabrik, dokumen kedaluwarsa',
  },
  {
    day: 2,
    name: 'Selasa',
    iso: '2026-12-15',
    date: '15 Desember 2026',
    count: 6,
    points: 3,
    patience: 75,
    briefing:
      'Ada laporan motor curian beredar di wilayah ini. Hari ini waspadai nomor rangka dan nomor mesin yang dikikir atau diganti. Titik periksa sekarang terbatas, jadi pilih yang paling mencurigakan. Satu motor bisa membawa lebih dari satu masalah.',
    focus: 'Nomor rangka/mesin dikikir, plat tukar',
  },
  {
    day: 3,
    name: 'Rabu',
    iso: '2026-12-16',
    date: '16 Desember 2026',
    count: 7,
    points: 3,
    patience: 60,
    briefing:
      'Modus baru: motor dicat ulang dan plat ditukar supaya tidak dikenali. Selain itu ada motor yang dimodifikasi berlebihan. Dua kejanggalan sekaligus mulai sering muncul. Ingat: motor bermasalah sering tampak normal dari luar.',
    focus: 'Cat ulang, plat tukar, modifikasi',
  },
  {
    day: 4,
    name: 'Kamis',
    iso: '2026-12-17',
    date: '17 Desember 2026',
    count: 8,
    points: 3,
    patience: 48,
    briefing:
      'Mulai hari ini ada kasus abu-abu. Aksesori legal (spion custom, stiker, lampu LED sesuai standar) tidak boleh ditilang. Knalpot bising dan lampu tidak standar adalah pelanggaran. Jangan menolak motor bersih, tapi jangan juga kecolongan. Antrean makin cepat.',
    focus: 'Kasus abu-abu: aksesori legal vs pelanggaran',
  },
  {
    day: 5,
    name: 'Jumat',
    iso: '2026-12-18',
    date: '18 Desember 2026',
    count: 9,
    points: 3,
    patience: 38,
    briefing:
      'Hari terakhir pekan ini dan antrean paling padat. Modus campuran, kasus abu-abu, dan pengemudi yang mencoba membujuk atau menekan Anda. Tetap teliti, bandingkan dokumen dengan fisik, dan jangan terpancing omongan pengemudi.',
    focus: 'Modus campuran dan tekanan pengemudi',
  },
]

export const POINTS = [
  {
    id: 'plat',
    icon: '🔢',
    title: 'Cek Plat & Pajak',
    desc: 'Cocokkan plat fisik dengan STNK, lihat tanda masa berlaku pajak di plat. Dokumen mati atau plat berbeda.',
  },
  {
    id: 'rangka',
    icon: '🔩',
    title: 'Cek Nomor Rangka',
    desc: 'Bandingkan dengan STNK. Cari bekas dikikir. Biasanya dipalsukan pada kasus motor curian.',
  },
  {
    id: 'mesin',
    icon: '⚙️',
    title: 'Cek Nomor Mesin',
    desc: 'Sama seperti nomor rangka: cocokkan dengan STNK dan cari bekas dikikir atau ditimpa.',
  },
  {
    id: 'bodi',
    icon: '🎨',
    title: 'Cek Bodi & Warna',
    desc: 'Warna di STNK versus kenyataan. Cari bekas cat ulang di sambungan bodi.',
  },
  {
    id: 'modif',
    icon: '🔧',
    title: 'Cek Modifikasi',
    desc: 'Knalpot, lampu, ban, spion, dan kapasitas mesin. Ada yang legal, ada yang melanggar.',
  },
]

export const ACTIONS = {
  loloskan: { label: 'LOLOSKAN', hint: 'Motor layak jalan', icon: '✅' },
  tilang: { label: 'TILANG', hint: 'Pelanggaran administratif / modifikasi', icon: '📝' },
  amankan: { label: 'AMANKAN', hint: 'Dokumen palsu / dugaan motor curian', icon: '🚨' },
}

export const NAMES = [
  'Budi Santoso', 'Rizal Hakim', 'Dewi Anggraini', 'Agus Pratama', 'Siti Rahmawati',
  'Hendra Wijaya', 'Rina Marlina', 'Joko Susilo', 'Ayu Lestari', 'Fajar Nugroho',
  'Dedi Kurniawan', 'Maya Puspita', 'Andi Saputra', 'Yusuf Maulana', 'Nur Aini',
  'Bagas Firmansyah', 'Lia Permata', 'Tono Hartono', 'Eko Prasetyo', 'Wulan Sari',
  'Iwan Setiadi', 'Putri Ramadhani', 'Rudi Hermawan', 'Citra Dewanti',
]

export const PLATE_AREAS = ['B', 'D', 'F', 'H', 'L', 'N', 'AB', 'AD']

export const HINTS = {
  PLATE_MISMATCH: [
    'Plat? Oh, baru ganti, Pak. Yang lama pecah kena jatuh.',
    'Platnya saya pasang yang baru, Pak, biar rapi.',
  ],
  TAX_PLATE: [
    'Pajaknya baru dibayar kemarin kok, Pak. Platnya belum sempat diganti.',
    'Itu tanda di platnya memang belum diganti, Pak. STNK-nya kan sudah jalan.',
  ],
  FRAME_TAMPER: [
    'Kendaraan ini saya beli bekas dari teman, Pak.',
    'Ini motor titipan saudara, Pak. Saya cuma pakai.',
    'Waktu dicuci rangkanya memang agak kotor, Pak.',
  ],
  ENGINE_TAMPER: [
    'Mesinnya baru turun mesin, Pak, makanya agak kusam.',
    'Mesin saya ganti bulan lalu, Pak, yang lama jebol.',
  ],
  COLOR_MISMATCH: [
    'Baru saya cat ulang biar kinclong, Pak.',
    'Warnanya memang saya ganti, Pak, bosan yang lama.',
  ],
  EXHAUST_RACING: [
    'Knalpot baru, Pak. Biar suaranya mantap.',
    'Saya ganti knalpot, Pak. Masih aman kok.',
  ],
  LIGHT_NONSTD: [
    'Lampunya saya upgrade, Pak, biar terang di jalan gelap.',
    'Lampu baru, Pak. Murah tapi terang banget.',
  ],
  TIRE_NONSTD: [
    'Ban baru, Pak, biar cengkeramannya mantap.',
    'Saya ganti ban, Pak. Yang ini lagi tren.',
  ],
  OWNER_MISMATCH: [
    'Ini motor saya sendiri, Pak. Belum sempat balik nama.',
    'Motor saya, Pak. Beli dari orang, suratnya masih atas nama lama.',
  ],
  DOC: [
    'Surat-suratnya lengkap kok, Pak.',
    'STNK-nya baru diurus kemarin, Pak.',
    'Dokumennya asli semua, Pak. Silakan dicek.',
  ],
  MIRROR_CUSTOM: ['Cuma ganti spion, Pak, biar keren.'],
  STICKER: ['Stiker doang, Pak, buat gaya.'],
  LED_LEGAL: ['Lampunya LED standar, Pak. Ada tulisan SNI-nya.'],
  SPOUSE: ['Ini motor suami saya, Pak. Saya disuruh antar ke bengkel.'],
  RUST: ['Kendaraannya sudah tua, Pak, jadi agak karatan. Tapi surat lengkap.'],
  CLEAN: [
    'Mau ke kantor, Pak.',
    'Baru servis kemarin, Pak.',
    'Antar anak sekolah, Pak.',
    'Cuma lewat saja, Pak.',
    'Mau ke pasar, Pak.',
  ],
}

export const PRESSURE = [
  'Tenang Pak, nanti saya urus.',
  'Buru-buru, Pak, bos di kantor sudah menunggu.',
  'Ayolah Pak, saya sudah telat.',
  'Sudahlah Pak, kita sama-sama paham.',
  'Pak, jangan lama-lama, anak saya sakit.',
  'Saya kenal komandan Bapak, lho.',
]

export const TIPS = [
  'Kecocokan nomor rangka dan nomor mesin di fisik adalah pemeriksaan terpenting sebelum membeli motor bekas.',
  'Pajak kendaraan dibayar tiap tahun dan masa berlaku STNK lima tahunan. Dua tanggal ini wajib dicek, termasuk tanda masa berlaku di plat.',
  'Motor bermasalah sering terlihat normal dari luar. Membandingkan dokumen dengan fisik lebih penting daripada tampilan atau omongan penjual.',
  'Jangan tergiur harga murah tanpa surat lengkap. Nama di STNK, nomor rangka, dan nomor mesin harus cocok dengan fisik motornya.',
  'Aksesori kosmetik seperti stiker atau spion custom umumnya aman, tetapi knalpot bising dan lampu tidak standar melanggar aturan lalu lintas.',
]

export const RANKS = [
  { min: 0, title: 'Pemeriksa Pemula', text: 'Anda baru mulai. Banyak motor bermasalah masih lolos. Pelajari lagi cara membandingkan dokumen dengan fisik.' },
  { min: 50, title: 'Pemeriksa Cakap', text: 'Dasar-dasarnya sudah benar, tinggal lebih jeli memilih titik periksa dan tidak terpancing bujukan.' },
  { min: 72, title: 'Pemeriksa Teliti', text: 'Pengamatan Anda tajam. Hanya sedikit motor bermasalah yang lolos dari pos ini.' },
  { min: 88, title: 'Pemeriksa Handal', text: 'Hampir tidak ada yang lolos dari mata Anda. Pos ini aman di tangan Anda.' },
]
