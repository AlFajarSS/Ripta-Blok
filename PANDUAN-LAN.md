# Panduan Bermain Bersama (Wi-Fi & LAN) — Ripta-Blok

Yang dibutuhkan: 2 komputer, 1 kabel LAN (Ethernet), dan **Node.js** di komputer yang jadi HOST.

## Pilih cara: Wi-Fi atau kabel LAN
- **Wi-Fi:** semua perangkat tersambung ke Wi-Fi yang sama (atau hotspot HP). Lewati bagian B, langsung ke C dan D.
  Pemain lain boleh memakai HP atau tablet; hanya HOST yang harus komputer dengan Node.js.
  Menu: Main → Bermain Bersama → Menggunakan Wi-Fi.
- **Kabel LAN:** ikuti bagian B. Menu: Main → Bermain Bersama → Menggunakan LAN.
- **Online (lewat internet):** segera hadir.

Catatan Wi-Fi: Wi-Fi umum atau "Wi-Fi Tamu" (kafe, kampus, hotel) sering memblokir komunikasi antar-perangkat.
Jika alamat host tidak terbuka dari perangkat lain, pakai Wi-Fi rumah atau nyalakan hotspot dari HP.

## A. Persiapan (sekali saja)
1. Di komputer **HOST**, pasang Node.js (versi LTS) dari https://nodejs.org lalu restart komputer.
2. Salin folder game ini ke komputer HOST. Komputer pemain kedua **tidak perlu** Node.js maupun salinan game, cukup browser.
3. Komputer tanpa colokan LAN (laptop tipis): pakai adapter **USB ke LAN**.

## B. Sambungkan kabel
**Pilihan 1 — lewat router/switch (paling mudah):** colok kedua komputer ke router yang sama. Selesai.
(Komputer yang tersambung Wi-Fi ke router yang sama juga bisa ikut.)

**Pilihan 2 — kabel langsung antar dua komputer (tanpa router):**
1. Colok satu kabel LAN di antara kedua komputer.
2. Atur alamat manual (Windows): Pengaturan → Jaringan & Internet → Ethernet → Edit pengaturan IP → Manual → IPv4 aktif.
   - Komputer HOST: IP `192.168.10.1`, Subnet mask `255.255.255.0`
   - Komputer pemain 2: IP `192.168.10.2`, Subnet mask `255.255.255.0`
   (Gateway dan DNS dikosongkan.)
3. Uji: di komputer 2 buka Command Prompt, ketik `ping 192.168.10.1`. Jika ada balasan, kabel sudah benar.

## C. Jalankan server (di komputer HOST)
- Windows: klik dua kali **jalankan-server.bat**
- Atau buka terminal di folder game lalu ketik: `node server.js`

Jendela server akan menampilkan alamat, misalnya `http://192.168.10.1:3000`.
Saat Windows menanyakan izin firewall, pilih **Izinkan akses** (jaringan Pribadi).

## D. Main
1. **Semua pemain** (termasuk HOST) membuka alamat dari jendela server di browser.
   - Pemain 2 mengetik alamat itu di browser, misalnya `http://192.168.10.1:3000`
2. Menu → **Main** → **Bermain Bersama** → **Menggunakan Wi-Fi** (atau **Menggunakan LAN**) → isi nama → **Sambungkan**.
3. Satu pemain menekan **Buat Ruangan** (pilih jumlah pemain maksimal 2-6). Pemain lain menekan **Gabung** pada ruangan itu.
4. Setelah semua masuk, pembuat ruangan menekan **Mulai Pertandingan** (minimal 2 pemain).
5. Papanmu tampil besar, papan lawan kecil lengkap dengan nama dan poin. Hancurkan banyak baris untuk mengirim batu ke lawan.
6. Pemain terakhir yang bertahan menang. Di layar hasil tekan **Main Lagi** (semua pemain harus menekannya) atau **Kembali**.

## Jika tidak berhasil
- "Tidak bisa tersambung ke server": pastikan jendela server masih terbuka dan alamatnya benar.
- Pemain 2 tidak bisa membuka alamat: cek kabel (`ping`) dan izinkan Node.js di firewall HOST
  (atau buka port 3000 di Windows Defender Firewall).
- Jangan buka `index.html` dengan klik dua kali untuk mode LAN; harus lewat alamat `http://...` dari server.
- Port 3000 dipakai program lain: jalankan `set PORT=3100` lalu `node server.js`, dan pakai port 3100 di alamatnya.
