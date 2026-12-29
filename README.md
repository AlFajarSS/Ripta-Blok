<div align="center">

# RIPTA-BLOK

**Susun Balok, Hancurkan Baris, dan Kalahkan Lawanmu: Solo, Lawan Bot, hingga Bermain Bersama 2-6 Pemain!**
*Stack Blocks, Clear Lines, and Beat Your Rivals: Solo, vs Bot, and 2-6 Player Multiplayer!*

![Version](https://img.shields.io/badge/Version-v0.11.0-0a7bbd?style=flat-square)
![Platform](https://img.shields.io/badge/Platform-Web%20Browser%20(Desktop%20%26%20Mobile)-3fb618?style=flat-square)
![Mode](https://img.shields.io/badge/Mode-Solo%20%7C%20Bot%20%7C%20Wi--Fi%20%26%20LAN-e07b39?style=flat-square)
![Tech](https://img.shields.io/badge/Tech-HTML5%20%7C%20CSS3%20%7C%20Vanilla%20JS%20%7C%20Node.js-d4aa00?style=flat-square)

### 🌐 Pilih Bahasa / Select Language

[🇮🇩 Bahasa Indonesia](#indonesia) &nbsp;|&nbsp; [🇬🇧 English](#english)

</div>

---

<a id="indonesia"></a>

## 🇮🇩 Bahasa Indonesia

> 💡 Ingin membaca dalam bahasa Inggris? Klik [🇬🇧 English](#english).

### 📑 Daftar Isi

- [Tentang Game](#tentang-game)
- [Fitur Utama](#fitur-utama)
- [Mode Permainan](#mode-permainan)
- [Kontrol](#kontrol)
- [Serangan Batu](#serangan-batu)
- [Toko & Koin](#toko--koin)
- [Audio](#audio)
- [Cara Menjalankan](#cara-menjalankan)
- [Struktur Proyek](#struktur-proyek)
- [Riwayat Versi](#riwayat-versi)

### Tentang Game

**Ripta-Blok** adalah game Tetris bergaya pixel art yang berjalan langsung di browser, di komputer maupun HP. Susun balok yang jatuh menjadi baris penuh, kumpulkan koin untuk berbelanja di toko, lalu adu kemampuan melawan bot atau teman lewat Wi-Fi dan kabel LAN.

### Fitur Utama

- 🎮 **3 cara bermain:** Solo, Lawan Bot, dan Bermain Bersama 2-6 pemain (Online segera hadir).
- ⏱️ **Jeda kunci balok:** balok tidak langsung terkunci di dasar, jadi masih sempat digeser atau diputar.
- 🎲 **Urutan balok sulit ditebak:** tingkat acaknya mengikuti kesulitan yang dipilih.
- 🪨 **Serangan batu:** hancurkan banyak baris untuk mengirim baris batu ke lawan.
- 🌀 **Aturan Tetris modern:** rotasi SRS, T-spin, Back-to-Back, dan Perfect Clear.
- 🛒 **Toko dan koin:** tema latar, skin balok, efek hancur baris, dan bingkai papan.
- 🎵 **Musik dan efek suara:** musik berbeda untuk lobi dan permainan.
- ⚙️ **Pengaturan:** ubah tombol, kecepatan geser saat ditahan, jumlah balok berikutnya (1-5), bayangan, dan volume.
- 📱 **Layar sentuh:** tombol kontrol muncul otomatis di HP dan tablet.
- 📖 **Tutorial** 5 halaman di dalam game.

### Mode Permainan

| Mode | Penjelasan |
|---|---|
| **Solo** | Main sendiri dan kejar rekor. Pilih tingkat: Santai, Mudah, Sulit, atau Extreme. |
| **Lawan Bot** | Adu cepat melawan bot dengan 4 tingkat kesulitan. Makin tinggi, bot makin cepat dan jarang salah. |
| **Bermain Bersama** | 2-6 pemain lewat Wi-Fi yang sama atau kabel LAN. Pemain terakhir yang bertahan menang. |
| **Online** | *Segera hadir.* |

**Tingkat Solo**

| Tingkat | Kecepatan | Jeda kunci |
|---|---|---|
| Santai | Tetap dari awal sampai akhir | 1,5 detik |
| Mudah | Naik pelan | 1 detik |
| Sulit | Naik lebih cepat dari Mudah | 0,7 detik |
| Extreme | Sangat cepat dari awal | 0,4 detik |

**Tingkat Lawan Bot**

| Tingkat | Urutan balok |
|---|---|
| Mudah | Paling mudah ditebak (7-bag) |
| Sedang | Cukup bisa ditebak (dua kantong diacak) |
| Sulit | Acak murni; bot memakai Tahan dan sadar batu yang akan masuk |
| Master | Acak murni dan paling sulit ditebak; bot melihat balok berikutnya, memakai Tahan, dan menyelipkan balok ke celah |

**Bermain Bersama:** buat ruangan atau gabung (maksimal 6 pemain). Papanmu tampil besar, papan lawan kecil lengkap dengan nama dan poin. Di akhir, pemenang tampil besar di layar hasil, disusul pemain lain beserta poinnya. Urutan balok mulai dari tingkat sedang dan makin sulit ditebak seiring waktu.

### Kontrol

| Aksi | Keyboard |
|---|---|
| Geser kiri / kanan | `A` `D` atau `←` `→` |
| Putar searah jarum jam | `W` atau `↑` |
| Putar berlawanan | `Z` atau `Ctrl` |
| Turun lebih cepat | `S` atau `↓` |
| Jatuhkan langsung | `Spasi` |
| Simpan balok (Tahan) | `C` atau `Shift` |
| Jeda / menu | `P` atau `Esc` |

Semua tombol bisa diubah di menu **Pengaturan**. Di layar sentuh, tombol kontrol muncul di bawah papan.

### Serangan Batu

Di mode Lawan Bot dan Bermain Bersama, menghancurkan baris sekaligus mengirim **baris batu** ke lawan. Batu naik dari dasar papan lawan dan memiliki satu lubang.

| Baris dihancurkan | Batu terkirim |
|---|---|
| 2 baris | 1 |
| 3 baris | 2 |
| 4 baris | 4 |

- **Kombo:** menghancurkan baris beruntun menambah batu.
- **T-spin:** memutar balok T ke celah sempit. T-spin Single mengirim 2 batu, Double 4, Triple 6.
- **Back-to-Back:** Tetris atau T-spin beruntun menambah 1 batu dan skor x1,5.
- **Perfect Clear:** papan jadi kosong, menambah 8 batu.
- **Bar merah** di kiri papan menunjukkan batu yang akan masuk. Hancurkan baris sebelum balok mendarat untuk membatalkannya.
- Setiap ada pemain terkena batu, kecepatan jatuh balok semua pemain naik sedikit.

### Toko & Koin

Setiap **1 baris** yang dihancurkan memberi **10 koin**. Koin dan item tersimpan di browser.

| Kategori | Isi | Harga |
|---|---|---|
| Latar | 12 tema warna | 500 - 5.000 |
| Balok | 12 skin balok | 500 - 6.000 |
| Efek | 10 efek hancur baris | 500 - 5.000 |
| Kotak | 12 bingkai papan | 500 - 5.000 |

Daftar item ada di `js/core/items.js`.

### Audio

- **Musik lobi** dan **musik permainan** berbeda. Tempo musik permainan naik sedikit seiring level.
- Tanpa file tambahan, game memakai musik bawaan yang dibuat oleh kode.
- Mau memakai lagu sendiri? Taruh file di `assets/audio/music/` lalu daftarkan di `js/core/config.js`. Langkah lengkap dan sumber lagu gratis ada di [`assets/audio/music/README.md`](assets/audio/music/README.md).
- Tombol ♪ di kanan atas mematikan musik dan efek suara.

### Cara Menjalankan

**Solo dan Lawan Bot** (tanpa instalasi): buka `index.html` di browser.

**Bermain Bersama** (Wi-Fi atau LAN):

1. Di satu komputer (host), pasang [Node.js](https://nodejs.org) lalu jalankan `jalankan-server.bat` atau ketik `node server.js`.
2. Semua pemain membuka alamat yang tampil di jendela server, misalnya `http://192.168.1.5:3000`. Di mode Wi-Fi, HP tinggal memindai **kode QR** yang tampil di lobi.
3. Pilih **Main → Bermain Bersama → Menggunakan Wi-Fi / LAN**, lalu buat atau gabung ruangan.

Panduan lengkap (termasuk kabel langsung antar komputer dan firewall): [`PANDUAN-LAN.md`](PANDUAN-LAN.md).

### Struktur Proyek

```
Ripta-Blok/
├── index.html          Halaman utama
├── server.js           Server Bermain Bersama (Node.js)
├── css/                Gaya tampilan
├── js/                 Logika game (core, game, audio, screens, effects)
├── features/           Solo, Bot, Toko, Tutorial, Bermain Bersama
└── assets/             Audio dan aset lain
```

### Riwayat Versi

| Versi | Isi |
|---|---|
| v0.11.0 | Rotasi SRS, T-spin, Back-to-Back, Perfect Clear, bot lebih pintar |
| v0.10.0 | Menu Pengaturan, putar dua arah, pratinjau 1-5 balok, auto-repeat tombol |
| v0.9.x | Toko diperluas (12 tema, 12 skin balok, 10 efek, 12 bingkai) dan kode QR untuk Wi-Fi |
| v0.8.x | Bermain Bersama 2-6 pemain, layar hasil, tingkat prediksi balok |
| v0.7.x | Bermain lewat Wi-Fi, tingkat Solo, jeda kunci, percepatan saat terkena batu |
| v0.6.0 | Mode LAN (server.js) |
| v0.5.0 | Tutorial dan serangan batu |
| v0.4.x | Toko, koin, efek suara, musik lobi dan permainan |
| v0.3.0 | Lawan Bot dan musik |
| v0.2.0 | Mode Solo |
| v0.1.x | Layar loading, menu awal, efek |

Catatan lengkap tiap versi bisa dilihat di dalam game (klik label versi di kanan bawah).

---

<a id="english"></a>

## 🇬🇧 English

> 💡 Prefer Indonesian? Click [🇮🇩 Bahasa Indonesia](#indonesia).

### 📑 Table of Contents

- [About](#about)
- [Key Features](#key-features)
- [Game Modes](#game-modes)
- [Controls](#controls)
- [Stone Attacks](#stone-attacks)
- [Shop & Coins](#shop--coins)
- [Audio](#audio-1)
- [How to Run](#how-to-run)

### About

**Ripta-Blok** is a pixel-art Tetris game that runs right in your browser, on desktop or mobile. Stack the falling blocks into full lines, collect coins to spend in the shop, and challenge a bot or your friends over Wi-Fi or a LAN cable.

### Key Features

- 🎮 **3 ways to play:** Solo, vs Bot, and 2-6 player Multiplayer (Online coming soon).
- ⏱️ **Lock delay:** a piece does not lock the instant it lands, so you can still slide or rotate it.
- 🎲 **Hard-to-predict piece order:** the randomness follows the selected difficulty.
- 🪨 **Stone attacks:** clear several lines at once to send stone rows to your opponents.
- 🌀 **Modern Tetris rules:** SRS rotation, T-spins, Back-to-Back, and Perfect Clear.
- 🛒 **Shop and coins:** background themes, block skins, line-clear effects, and board frames.
- 🎵 **Music and sound effects:** separate music for the lobby and in-game.
- ⚙️ **Settings:** remap keys, tune hold-to-repeat speed, choose 1-5 next pieces, toggle the ghost piece, and set volumes.
- 📱 **Touch controls** appear automatically on phones and tablets.
- 📖 **5-page tutorial** built into the game.

### Game Modes

| Mode | Description |
|---|---|
| **Solo** | Play alone and chase high scores. Choose Relaxed (Santai), Easy (Mudah), Hard (Sulit), or Extreme. |
| **vs Bot** | Race a bot on 4 difficulty levels. Higher levels mean a faster, more accurate bot. |
| **Multiplayer** | 2-6 players over the same Wi-Fi or a LAN cable. Last player standing wins. |
| **Online** | *Coming soon.* |

**Solo levels:** Santai keeps a constant speed, Mudah speeds up slowly, Sulit speeds up faster, and Extreme is very fast from the start. The lock delay shrinks from 1.5 s (Santai) to 0.4 s (Extreme).

**vs Bot levels:** the piece order gets harder to predict with the difficulty: Mudah uses a 7-bag, Sedang uses two shuffled bags, Sulit is fully random, and Master is fully random with looser guards while the bot also looks at the next piece. Hard and Master bots use Hold, and Master slides pieces into gaps.

**Multiplayer:** create a room or join one (up to 6 players). Your board is large and your rivals' boards are small, each with a name and points. At the end, the winner is shown big on the results screen, followed by everyone else with their points. The piece order starts at medium predictability and gets harder as time passes.

### Controls

| Action | Keyboard |
|---|---|
| Move left / right | `A` `D` or `←` `→` |
| Rotate clockwise | `W` or `↑` |
| Rotate counter-clockwise | `Z` or `Ctrl` |
| Soft drop | `S` or `↓` |
| Hard drop | `Space` |
| Hold | `C` or `Shift` |
| Pause / menu | `P` or `Esc` |

All keys can be remapped in **Settings**. On touch screens, control buttons appear under the board.

### Stone Attacks

In vs Bot and Multiplayer, clearing lines sends **stone rows** to your opponent. Stones rise from the bottom of their board, each with one gap.

| Lines cleared | Stones sent |
|---|---|
| 2 lines | 1 |
| 3 lines | 2 |
| 4 lines | 4 |

- **Combos:** clearing lines back to back adds more stones.
- **T-spins:** rotate a T piece into a tight slot. T-spin Single sends 2 stones, Double 4, Triple 6.
- **Back-to-Back:** consecutive Tetrises or T-spins add 1 stone and x1.5 score.
- **Perfect Clear:** emptying the board adds 8 stones.
- The **red bar** beside your board shows incoming stones. Clear lines before your piece lands to cancel them.
- Whenever a player is hit by stones, everyone's falling speed increases slightly.

### Shop & Coins

Every **line** you clear earns **10 coins**. Coins and items are saved in your browser.

| Category | Contents | Price |
|---|---|---|
| Themes | 12 color themes | 500 - 5,000 |
| Blocks | 12 block skins | 500 - 6,000 |
| Effects | 10 line-clear effects | 500 - 5,000 |
| Frames | 12 board frames | 500 - 5,000 |

### Audio

- The **lobby** and the **game** have different music; the in-game tempo rises slightly with the level.
- Without extra files, the game plays built-in music generated by code.
- To use your own songs, put them in `assets/audio/music/` and list them in `js/core/config.js`. See [`assets/audio/music/README.md`](assets/audio/music/README.md).
- The ♪ button (top right) mutes music and sound effects.

### How to Run

**Solo and vs Bot** (no install): open `index.html` in a browser.

**Multiplayer** (Wi-Fi or LAN):

1. On one computer (the host), install [Node.js](https://nodejs.org), then run `jalankan-server.bat` or type `node server.js`.
2. Every player opens the address shown in the server window, for example `http://192.168.1.5:3000`. In Wi-Fi mode, phones can simply scan the **QR code** shown in the lobby.
3. Choose **Play → Play Together → Wi-Fi / LAN**, then create or join a room.

Full guide (direct cable between two computers, firewall): [`PANDUAN-LAN.md`](PANDUAN-LAN.md) (Indonesian).

---

<div align="center">

Dibuat oleh / Made by [AlFajarSS](https://github.com/AlFajarSS)

</div>
