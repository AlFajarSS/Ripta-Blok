/* Satu-satunya tempat mencatat versi.
   Label pojok kiri bawah, kotak "Baru di versi ini", dan jendela
   catatan versi semua dibuat otomatis dari data di bawah.
   Tiap kali menambah fitur: tambahkan entri BARU di paling atas CHANGELOG. */
Tetris.CHANGELOG = [
  { v: '0.11.0', title: 'Aturan Tetris modern',
    items: ['Rotasi SRS dengan tendangan dinding standar', 'T-spin (mini dan penuh) dengan skor dan serangan', 'Back-to-Back dan Perfect Clear', 'Bot Sulit dan Master memakai Tahan; Master menyelipkan balok ke celah'] },
  { v: '0.10.0', title: 'Pengaturan & kontrol',
    items: ['Menu Pengaturan: ubah tombol (2 slot per aksi)', 'Kecepatan geser saat tombol ditahan bisa diatur', 'Putar berlawanan arah jarum jam (Z)', 'Pratinjau 1-5 balok berikutnya', 'Bayangan dan garis kotak bisa dimatikan', 'Volume musik dan efek suara terpisah'] },
  { v: '0.9.1', title: 'Kode QR untuk Wi-Fi',
    items: ['Mode Wi-Fi menampilkan kode QR di lobi', 'HP tinggal memindai untuk membuka game', 'Pembuat QR bawaan, tanpa library'] },
  { v: '0.9.0', title: 'Toko lebih lengkap',
    items: ['Latar: 12 tema (+6 baru)', 'Balok: 12 skin (+6 baru)', 'Efek hancur: 10 efek (+5 baru)', 'Bingkai: 12 bingkai (+6 baru)', 'Harga mulai 500 sampai 6000 koin'] },
  { v: '0.8.2', title: 'Tingkat prediksi balok',
    items: ['Lawan Bot: urutan balok mengikuti kesulitan (Mudah paling bisa ditebak, Master paling sulit)', 'Bermain Bersama: mulai tingkat sedang, makin sulit ditebak seiring waktu', 'Kotak ACAK menampilkan tingkatnya'] },
  { v: '0.8.1', title: 'Balok lebih sulit ditebak',
    items: ['Urutan balok diacak murni (bukan 7-bag)', 'Berlaku di semua mode', 'Pengaman: tidak lebih dari 2 balok sama berturut-turut'] },
  { v: '0.8.0', title: 'Bermain Bersama 2-6 pemain',
    items: ['Ruangan: buat atau gabung, 2 sampai 6 pemain', 'Papanmu besar, papan lawan kecil + nama & poin', 'Layar hasil: pemenang maju ke depan dan membesar', 'Tombol Main Lagi dan Kembali'] },
  { v: '0.7.2', title: 'Percepatan saat terkena batu',
    items: ['Terkena batu: kecepatan jatuh kedua pemain naik sedikit', 'Berlaku di Lawan Bot dan Bermain Bersama', 'Kotak TEMPO menampilkan kecepatan saat ini'] },
  { v: '0.7.1', title: 'Jeda kunci & tingkat Solo',
    items: ['Jeda sebelum balok dikunci di dasar (balok meredup)', 'Solo: Santai, Mudah, Sulit, Extreme', 'Rekor terpisah tiap tingkat Solo', 'Tempo musik Santai tetap'] },
  { v: '0.7.0', title: 'Bermain Bersama: Wi-Fi',
    items: ['Menu LAN menjadi Bermain Bersama', 'Pilihan: Online (segera hadir), Wi-Fi, LAN', 'Main lewat Wi-Fi yang sama (HP & komputer)', 'Alamat server tampil otomatis di lobi'] },
  { v: '0.6.0', title: 'Mode LAN',
    items: ['Main bersama lewat kabel LAN (server.js)', 'Lobi perangkat tersambung: tantang & terima', 'Papan lawan tampil langsung, serangan batu antar-pemain', 'Main Lagi (rematch) tanpa kembali ke lobi'] },
  { v: '0.5.0', title: 'Tutorial & Serangan Batu',
    items: ['Tutorial 5 halaman: tujuan, tombol, mode, serangan batu, koin', 'Baris lawan jadi batu yang naik dari bawah', 'Kombo: baris hancur beruntun menambah batu', 'Fitur skill dihapus'] },
  { v: '0.4.1', title: 'Perbaikan suara & serangan',
    items: ['Efek visual saat mengirim/menerima serangan', 'Efek suara: baris hancur, jatuh, serangan, menang, kalah', 'Musik berbeda untuk lobi dan permainan', 'Kecepatan naik lebih halus; tempo musik naik sedikit tiap level'] },
  { v: '0.4.0', title: 'Toko & Koin',
    items: ['Koin: 10 koin per baris yang dihancurkan', 'Toko: latar, skin balok, efek hancur, kotak permainan', 'Harga mulai 500 koin', 'Item tersimpan di perangkat'] },
  { v: '0.3.0', title: 'Lawan Bot + Musik',
    items: ['Mode Lawan Bot: Mudah, Sedang, Sulit, Master', 'Serangan baris sampah antar pemain', 'Musik latar + tombol musik', 'Nama game: Ripta-Blok', 'Label versi pindah ke kanan bawah', 'Tombol R untuk ulang dihapus'] },
  { v: '0.2.0', title: 'Mode Solo',
    items: ['Mode Solo bisa dimainkan', 'Kontrol A S D W / panah, Spasi, C, P, R, Esc', 'Bayangan balok, tahan balok, skor, level, rekor'] },
  { v: '0.1.4', title: 'Kode dirapikan',
    items: ['Kode dipisah: HTML, CSS, dan JavaScript', 'Folder siap untuk fitur berikutnya'] },
  { v: '0.1.3', title: 'Efek tambahan',
    items: ['Layar menyala seperti CRT', 'Garis scan bergerak & judul glitch', 'Kilau tombol & ledakan pixel saat klik'] },
  { v: '0.1.2', title: 'Tema hitam',
    items: ['Warna tema diganti dari ungu menjadi hitam'] },
  { v: '0.1.1', title: 'Menu di dalam komputer',
    items: ['Menu awal tampil di layar komputer retro di atas meja', 'Tombol Main ada di dalam layar'] },
  { v: '0.1.0', title: 'Tahap 1',
    items: ['Layar loading', 'Menu awal + tombol Main', 'Pilihan mode: Solo, Bot, LAN', 'Sistem tema latar', 'Penanda versi'] }
];

Tetris.VERSION = Tetris.CHANGELOG[0].v;

Tetris.ROADMAP = 'Rencana: menyusul';
