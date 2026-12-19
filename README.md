# Ripta-Blok

Repositori: https://github.com/AlFajarSS/Ripta-Blok

Game Tetris bergaya pixel art dengan tema hitam + neon hijau. Dibuat bertahap, satu fitur per versi.

**Versi saat ini: v0.3.0** (loading, menu awal, mode Solo, mode Lawan Bot, musik)

## Cara menjalankan
Buka `index.html` di browser (klik dua kali). Tidak perlu instalasi.
Font pixel dimuat dari Google Fonts; kalau offline, otomatis pakai font monospace.

## Struktur folder
```
tetris-game/
├── index.html            Halaman utama (HANYA struktur HTML)
├── css/                  Semua gaya (CSS)
│   ├── base.css          Variabel warna, reset, latar belakang
│   ├── components.css    Tombol, panel, notifikasi, label versi
│   ├── loading.css       Layar loading
│   ├── menu.css          Komputer & meja di menu awal
│   ├── game.css          Layar permainan
│   └── effects.css       Semua animasi/efek
├── js/                   Semua logika (JavaScript)
│   ├── core/             config, theme (tema latar), version (catatan versi), ui
│   ├── screens/          loading.js, menu.js
│   ├── game/             engine.js (aturan), render.js, ai.js (bot), session.js (layar main)
│   ├── audio/            music.js
│   ├── effects/          background.js, burst.js
│   └── main.js           Titik awal
├── features/             Fitur berikutnya (tiap folder punya README spesifikasi)
│   ├── solo/   bot/   lan/   shop/   tutorial/   skills/
└── assets/               audio, images, fonts, themes
```

## Cara menambah fitur baru
1. Buat file di folder fiturnya, mis. `features/solo/solo.js`.
2. Daftarkan fitur: `Tetris.features.solo = { start() { ... } };`
3. Tambahkan `<script src="features/solo/solo.js"></script>` di `index.html` (sebelum `js/main.js`).
4. Tombol di menu sudah punya `data-mode="solo"`, jadi otomatis memanggil `start()`.
5. Tambahkan entri baru di paling atas `Tetris.CHANGELOG` pada `js/core/version.js`.
   Label versi, kotak "Baru di versi ini", dan catatan versi akan ikut berubah otomatis.
