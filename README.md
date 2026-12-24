# Ripta-Blok

Repositori: https://github.com/AlFajarSS/Ripta-Blok

Game Tetris bergaya pixel art dengan tema hitam + neon hijau. Dibuat bertahap, satu fitur per versi.

**Versi saat ini: v0.8.0** (loading, menu, Solo, Lawan Bot, musik, Toko & koin)

## Cara menjalankan
Buka `index.html` di browser (klik dua kali). Tidak perlu instalasi.
Font pixel dimuat dari Google Fonts; kalau offline, otomatis pakai font monospace.

## Struktur folder
```
tetris-game/
├── index.html            Halaman utama (HANYA struktur HTML)
├── server.js             Server mode LAN (jalankan: node server.js)
├── jalankan-server.bat   Pintasan Windows untuk server.js
├── PANDUAN-LAN.md        Cara main LAN langkah demi langkah
├── css/                  Semua gaya (CSS)
│   ├── base.css          Variabel warna, reset, latar belakang
│   ├── components.css    Tombol, panel, notifikasi, label versi
│   ├── loading.css       Layar loading
│   ├── menu.css          Komputer & meja di menu awal
│   ├── game.css          Layar permainan
│   ├── shop.css          Toko
│   ├── tutorial.css      Tutorial
│   ├── lan.css           Bermain Bersama (Wi-Fi & LAN)
│   └── effects.css       Semua animasi/efek
├── js/                   Semua logika (JavaScript)
│   ├── core/             config, save (koin & item), items (katalog Toko), theme, version, ui
│   ├── screens/          loading.js, menu.js
│   ├── game/             engine.js (aturan), render.js (skin balok), fx.js (efek hancur), ai.js (bot), session.js (layar main)
│   ├── audio/            music.js (lobi & permainan), sfx.js (efek suara)
│   ├── effects/          background.js, burst.js
│   └── main.js           Titik awal
├── features/             Fitur berikutnya (tiap folder punya README spesifikasi)
│   ├── solo/   bot/   lan/   shop/   tutorial/
└── assets/               audio, images, fonts, themes
```

## Cara menambah fitur baru
1. Buat file di folder fiturnya, mis. `features/solo/solo.js`.
2. Daftarkan fitur: `Tetris.features.solo = { start() { ... } };`
3. Tambahkan `<script src="features/solo/solo.js"></script>` di `index.html` (sebelum `js/main.js`).
4. Tombol di menu sudah punya `data-mode="solo"`, jadi otomatis memanggil `start()`.
5. Tambahkan entri baru di paling atas `Tetris.CHANGELOG` pada `js/core/version.js`.
   Label versi, kotak "Baru di versi ini", dan catatan versi akan ikut berubah otomatis.
