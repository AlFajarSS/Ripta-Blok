<div align="center">

# 🎮 Panduan Bermain Bersama

**Wi-Fi & Kabel LAN untuk 2-6 pemain**

</div>

---

## 📑 Daftar Isi

- [Ringkasan Cepat](#ringkasan-cepat)
- [Pilih Cara Menyambung](#pilih-cara-menyambung)
- [Langkah 1: Persiapan](#langkah-1-persiapan-sekali-saja)
- [Langkah 2: Sambungkan Perangkat](#langkah-2-sambungkan-perangkat)
- [Langkah 3: Jalankan Server](#langkah-3-jalankan-server-di-host)
- [Langkah 4: Bermain](#langkah-4-bermain)
- [Jika Tidak Berhasil](#jika-tidak-berhasil)
- [Pertanyaan Umum](#pertanyaan-umum)

---

## Ringkasan Cepat

1. Satu komputer jadi **host** dan menjalankan `server.js`.
2. Semua pemain (termasuk host) membuka **alamat yang tampil di jendela server** lewat browser.
3. Masuk ke **Main → Bermain Bersama**, pilih **Wi-Fi** atau **LAN**, lalu buat atau gabung ruangan.

| Yang dibutuhkan | Host | Pemain lain |
|---|:---:|:---:|
| Browser (Chrome, Edge, Firefox, dll.) | ✅ | ✅ |
| [Node.js](https://nodejs.org) versi LTS | ✅ | ❌ tidak perlu |
| Salinan folder game | ✅ | ❌ tidak perlu |
| Jaringan yang sama (Wi-Fi atau kabel) | ✅ | ✅ |

> 💡 Pemain lain boleh memakai **HP atau tablet**. Hanya host yang harus berupa komputer.

---

## Pilih Cara Menyambung

| Cara | Cocok untuk | Yang dilakukan |
|---|---|---|
| 📶 **Wi-Fi** | Bermain di rumah, banyak perangkat (termasuk HP) | Semua perangkat tersambung ke Wi-Fi yang sama, atau hotspot dari HP. Lewati Langkah 2. |
| 🔌 **Kabel LAN lewat router/switch** | Koneksi paling stabil | Colok semua komputer ke router atau switch yang sama. |
| 🔗 **Kabel LAN langsung** (2 komputer) | Tanpa router sama sekali | Colok satu kabel di antara dua komputer, lalu atur alamat IP manual (Langkah 2B). |
| 🌍 **Online** | Main lewat internet | *Segera hadir.* |

> ⚠️ **Wi-Fi umum atau "Wi-Fi Tamu"** (kafe, kampus, hotel) sering memblokir komunikasi antar-perangkat. Jika alamat host tidak bisa dibuka dari perangkat lain, pakai Wi-Fi rumah atau nyalakan **hotspot dari HP**.

---

## Langkah 1: Persiapan (sekali saja)

1. Di komputer **host**, pasang **Node.js** (pilih versi *LTS*) dari <https://nodejs.org>, lalu restart komputer.
2. Salin folder game ini ke komputer host.
3. Laptop tanpa colokan LAN? Pakai adapter **USB ke LAN**.

---

## Langkah 2: Sambungkan Perangkat

### 2A. Lewat Wi-Fi atau router

Cukup pastikan semua perangkat ada di jaringan yang sama, lalu lanjut ke Langkah 3.

### 2B. Kabel langsung antar dua komputer

1. Colok satu kabel LAN di antara kedua komputer.
2. Atur alamat IP manual di **kedua** komputer (Windows 10/11): *Pengaturan → Jaringan & Internet → Ethernet → klik adapter → Penetapan IP → Edit → Manual → aktifkan IPv4*.

   | Komputer | Alamat IP | Subnet |
   |---|---|---|
   | Host | `192.168.10.1` | `255.255.255.0` (atau panjang prefiks `24`) |
   | Pemain 2 | `192.168.10.2` | `255.255.255.0` (atau panjang prefiks `24`) |

   Kolom *Gateway* dan *DNS* dikosongkan.
3. Ubah profil jaringan Ethernet ke **Pribadi (Private)** di halaman pengaturan yang sama. Profil *Publik* membuat firewall memblokir koneksi.
4. Uji: di komputer 2 buka **Command Prompt**, ketik `ping 192.168.10.1`. Jika ada balasan, kabel sudah benar.

---

## Langkah 3: Jalankan Server (di host)

| Sistem | Cara |
|---|---|
| Windows | Klik dua kali **`jalankan-server.bat`** |
| Semua sistem | Buka terminal di folder game, ketik `node server.js` (atau `npm start`) |

Jendela server menampilkan alamat seperti ini:

```
=== Ripta-Blok Server berjalan ===

   http://192.168.1.5:3000    (Wi-Fi: wlan0)
   http://192.168.10.1:3000   (Kabel LAN: Ethernet)
```

- Saat Windows menanyakan **izin firewall**, pilih **Izinkan akses** (jaringan Pribadi).
- Biarkan jendela server **tetap terbuka** selama bermain. Tekan `Ctrl+C` untuk berhenti.
- Alamat bisa berubah tiap router dihidupkan ulang, jadi baca lagi alamatnya setiap kali menjalankan server.

---

## Langkah 4: Bermain

1. **Semua pemain** (termasuk host) membuka alamat dari jendela server di browser, misalnya `http://192.168.1.5:3000`.
   Di mode **Wi-Fi**, HP tinggal memindai **kode QR** yang tampil di layar Sambungkan atau lobi, lalu membuka link-nya.
   Jangan membuka `index.html` dengan klik dua kali untuk mode ini.
2. Pilih **Main → Bermain Bersama → Menggunakan Wi-Fi** (atau **Menggunakan LAN**).
3. Isi namamu, lalu tekan **Sambungkan**.
4. Satu pemain menekan **Buat Ruangan** dan memilih jumlah pemain maksimal (**2 sampai 6**). Pemain lain menekan **Gabung** pada ruangan itu.
5. Pembuat ruangan menekan **Mulai Pertandingan** (minimal 2 pemain).
6. Papanmu tampil besar, papan lawan kecil lengkap dengan nama dan poin. Hancurkan banyak baris untuk mengirim **batu** ke lawan.
7. Pemain terakhir yang bertahan menang. Di layar hasil, pemenang tampil besar disusul pemain lain beserta poinnya.
8. Tekan **Main Lagi** (semua pemain harus menekannya) atau **Kembali** untuk keluar ruangan.

> Keluar di tengah pertandingan dihitung kalah.

---

## Jika Tidak Berhasil

| Masalah | Penyebab dan solusi |
|---|---|
| "Mode ini harus dibuka lewat server" | Kamu membuka `index.html` langsung. Buka alamat `http://...` dari jendela server. |
| "Tidak bisa tersambung ke server" | Pastikan jendela server masih terbuka dan alamatnya benar. |
| Pemain lain tidak bisa membuka alamat host | Cek Wi-Fi/kabel pada kedua perangkat. Izinkan **Node.js** di firewall host atau buka port `3000`. Di Wi-Fi umum, pakai hotspot HP. |
| `ping` tidak ada balasan padahal kabel terpasang | Ubah profil jaringan ke **Pribadi**. Cek juga alamat IP manual (harus satu kelompok, misalnya `192.168.10.x`). |
| Pesan "koneksi terputus" saat bermain | Periksa kabel atau sinyal Wi-Fi, dan pastikan `server.js` masih berjalan. |
| Port `3000` sedang dipakai program lain | Jalankan server di port lain, lalu pakai port itu di alamatnya (lihat di bawah). |
| Ruangan tidak muncul di daftar | Ruangan yang sudah penuh atau sedang bermain tidak bisa dimasuki. Minta pembuatnya membuat ruangan baru. |

**Mengganti port**

| Sistem | Perintah |
|---|---|
| Windows (Command Prompt) | `set PORT=3100 && node server.js` |
| Windows (PowerShell) | `$env:PORT=3100; node server.js` |
| macOS / Linux | `PORT=3100 node server.js` |

Lalu buka `http://alamat-host:3100`.

**Melihat alamat IP komputer**

- Windows: buka Command Prompt, ketik `ipconfig`, lihat bagian *IPv4 Address*.
- macOS / Linux: ketik `ifconfig` atau `ip a`.

---

## Pertanyaan Umum

**Apakah HP bisa jadi host?**
Belum. Host harus komputer yang bisa menjalankan Node.js. HP hanya bisa jadi pemain.

**Berapa pemain maksimal?**
6 pemain per ruangan. Kamu bisa membuat beberapa ruangan sekaligus di satu server.

**Perlu internet?**
Tidak. Cukup jaringan lokal (Wi-Fi atau kabel). Internet hanya dipakai untuk memuat font pixel dari Google Fonts; tanpa internet, game memakai font cadangan.

**Apakah data pemain tersimpan di server?**
Tidak. Server hanya meneruskan data pertandingan. Koin, item, dan rekor tersimpan di browser masing-masing pemain.

**Apakah mode Online sudah ada?**
Belum. Mode Online masih *segera hadir*.
