# Panduan Memasang Suara

Game ini sudah punya sistem suara. Kamu tinggal **menaruh file audio** di folder `public/audio/`
dengan nama yang tepat, tanpa mengubah kode. Tidak perlu restart: refresh browser saja.

Kalau sebuah file belum ada, game tetap berbunyi:
- **Efek suara** diganti suara buatan sederhana dari browser.
- **Suara pengendara** dibacakan oleh text-to-speech browser (bahasa Indonesia kalau tersedia di perangkatmu).

Format yang didukung: `.mp3` (disarankan), `.ogg`, `.wav`. Pakai nama persis seperti di tabel,
huruf kecil semua. Browser baru boleh memutar suara setelah pemain menekan tombol **Mulai Shift**,
jadi jangan khawatir soal autoplay.

## 1. Efek suara

Taruh di `public/audio/`.

| Nama file | Kapan diputar | Saran |
|---|---|---|
| `stnk-buka` | Pemain membuka STNK | Suara kertas / dompet dibuka, 0,5 s |
| `stempel` | Pemain menekan Loloskan / Tilang / Amankan | Suara stempel "dug", 0,3 s |
| `benar` | Keputusan benar | Dentingan senang, 1 s |
| `salah` | Keputusan salah | Bunyi "bzzt" rendah, 1 s |
| `motor-datang` | Motor mulai masuk ke pos | Suara mesin mendekat, 2-3 s |
| `motor-berhenti` | Motor berhenti di titik periksa | Mesin mati / idle turun, 1-2 s |
| `motor-pergi` | Motor pergi setelah diperiksa | Mesin digas menjauh, 3 s |
| `kereta` | Otomatis, acak tiap 30-55 detik selama shift | Kereta api lewat, klakson + gemuruh, 5-10 s |
| `suasana` | Berputar terus selama shift (opsional) | Ambience jalan raya, bisa di-loop |

> Soal "suara kereta": saya anggap maksudmu **kereta api yang lewat** (`kereta`).
> Kalau yang kamu maksud suara **motor/kendaraan** (di sebagian daerah motor disebut "kereta"),
> pakai tiga file `motor-datang`, `motor-berhenti`, `motor-pergi`; ketiganya sudah ada.

## 2. Suara pengendara bicara

Taruh di `public/audio/suara/`. Nama file = **ID kalimat** di tabel bawah.
Contoh: rekaman untuk kalimat pertama disimpan sebagai
`public/audio/suara/stnk-matic-valid_salam.mp3`.

Kamu tidak harus merekam semuanya. Kalimat yang belum direkam tetap dibacakan text-to-speech.

Ada tiga jenis kalimat per motor, ditandai akhiran:

- `_salam`: diucapkan sendiri saat pengendara sudah turun dan menghadap petugas.
- `_stnk`: diucapkan saat pemain pertama kali membuka STNK.
- `_alasan`: diucapkan saat pemain menekan **Tanya Pengendara**. Biasanya berisi petunjuk.

Kalimat `reaksi-*` diucapkan setelah pemain mengambil keputusan.

| Nama file (tanpa ekstensi) | Yang diucapkan |
|---|---|
| `stnk-matic-valid_salam` | Selamat siang, Pak. Ada pemeriksaan rutin ya? Silakan, Pak. |
| `stnk-matic-valid_stnk` | Ini STNK-nya, Pak. Semua lengkap kok, baru diperpanjang. |
| `stnk-matic-valid_alasan` | Motor ini baru saya beli tahun lalu, Pak. Pajaknya selalu saya bayar tepat waktu. |
| `stnk-bebek-pajak-mati_salam` | Siang, Pak. Aduh, saya buru-buru mau ke pasar, Pak. |
| `stnk-bebek-pajak-mati_stnk` | Ini STNK-nya, Pak. Agak lecek, maaf ya. |
| `stnk-bebek-pajak-mati_alasan` | Iya Pak, pajaknya belum sempat saya bayar. Kemarin buat biaya sekolah anak, Pak. |
| `stnk-sport-jenis-beda_salam` | Siang, Pak. Ada apa ya, Pak? Saya lagi mau ke kampus. |
| `stnk-sport-jenis-beda_stnk` | Ini, Pak. STNK-nya asli kok, Pak. Beneran. |
| `stnk-sport-jenis-beda_alasan` | Motor ini beli dari teman, Pak. Suratnya ya cuma itu yang dikasih. |
| `stnk-matic-nopol-beda_salam` | Siang, Pak. Saya mau ke kantor, Pak. |
| `stnk-matic-nopol-beda_stnk` | Ini STNK-nya, Pak. |
| `stnk-matic-nopol-beda_alasan` | Platnya? Oh itu pinjam dari motor saudara, Pak. Plat motor saya lagi diurus. |
| `stnk-bebek-valid_salam` | Siang, Pak! Silakan, saya siap diperiksa. |
| `stnk-bebek-valid_stnk` | Ini STNK dan pajaknya, Pak. Masih berlaku semua. |
| `stnk-bebek-valid_alasan` | Motor ini buat kerja harian, Pak. Rutin servis dan bayar pajak kok. |
| `stnk-sport-valid_salam` | Selamat siang, Pak. Silakan diperiksa, Pak. |
| `stnk-sport-valid_stnk` | Ini STNK-nya, Pak. Baru saya perpanjang bulan lalu. |
| `stnk-sport-valid_alasan` | Motor ini hobi akhir pekan saja, Pak. Selalu saya rawat. |
| `stnk-naked-valid_salam` | Siang, Pak. Wah, ada razia ya. Silakan, Pak. |
| `stnk-naked-valid_stnk` | Ini STNK-nya, Pak. Lengkap, Pak. |
| `stnk-naked-valid_alasan` | Saya pakai motor ini buat ngojek online, Pak. Surat harus selalu lengkap. |
| `stnk-naked-rangka-janggal_salam` | Selamat siang, Pak. Sudah lama saya nggak kena razia, hehe. |
| `stnk-naked-rangka-janggal_stnk` | Nih, Pak. Silakan dicek. Jangan lama-lama ya, Pak. |
| `stnk-naked-rangka-janggal_alasan` | Nomor rangka? Wah, saya kurang paham, Pak. Dari dulu sudah begitu. |
| `stnk-sport-stnk-habis_salam` | Siang, Pak. Ada yang bisa saya bantu? |
| `stnk-sport-stnk-habis_stnk` | Ini, Pak. Hmm, mudah-mudahan masih berlaku ya. |
| `stnk-sport-stnk-habis_alasan` | Wah, saya kira lima tahunnya masih tahun depan, Pak. Lupa ngecek tanggalnya. |
| `stnk-matic-tahun-mustahil_salam` | Selamat siang, Pak. Saya mau antar anak sekolah, Pak. |
| `stnk-matic-tahun-mustahil_stnk` | Ini STNK-nya, Pak. Tolong cepat ya, Pak. |
| `stnk-matic-tahun-mustahil_alasan` | Tahunnya? Saya nggak lihat, Pak. Dapat suratnya dari biro jasa, Pak. |
| `reaksi-loloskan-1` | Terima kasih, Pak. Hati-hati bertugas ya. |
| `reaksi-loloskan-2` | Siap, Pak. Saya jalan dulu ya. Terima kasih! |
| `reaksi-tilang-1` | Waduh... iya, Pak, saya terima. Nanti saya urus. |
| `reaksi-tilang-2` | Yah, Pak... baik deh. Lain kali saya tertib. |
| `reaksi-amankan-1` | Lho, Pak?! Itu beneran punya saya, Pak! |
| `reaksi-amankan-2` | Ampun, Pak, jangan diamankan, Pak... saya bisa jelaskan! |

## 3. Mengubah kalimat atau menambah suara baru

- **Ganti isi kalimat pengendara**: edit teks `lines` pada tiap STNK di `src/game/stnkData.js`
  (dan daftar `reaksi-*` di `src/game/riderDialog.js`). Rekaman tetap memakai nama file yang sama.
- **Ganti nama atau tambah efek suara**: daftar ada di `SFX` pada `src/audio/audioManager.js`
  (`name` = nama file tanpa ekstensi). Putar dengan `audio.play('id-efek')`.
- **Atur jeda kereta lewat**: konstanta `TRAIN_MIN_MS` dan `TRAIN_MAX_MS` di file yang sama.
- **Volume tiap efek**: field `volume` (0 sampai 1) pada `SFX`.

## 4. Tips rekaman

- Rekam satu kalimat per file, hindari hening panjang di awal (mulut karakter bergerak selama file diputar).
- Pakai suara laki-laki untuk motor dengan `gender: 'L'` dan perempuan untuk `'P'` di `stnkData.js`
  (Siti Aminah, Nadia Kusuma, Lia Amelia adalah pengendara perempuan).
- Kompres ke mp3 mono 96-128 kbps supaya ringan.
- Suara bebas hak cipta bisa dicari di freesound.org, pixabay.com/sound-effects, atau mixkit.co
  (cek lisensinya sebelum dipakai di tugas atau rilis publik).
