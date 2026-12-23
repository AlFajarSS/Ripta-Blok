# Mode LAN (v0.6)
- Server: `server.js` di folder utama (hanya Node.js, tanpa library tambahan).
- Klien: `lan.js` (lobi) + `js/game/session.js` (mode `lan`).
- Alur: panduan kabel → Sambungkan → daftar perangkat → Tantang/Terima → main → Main Lagi / Keluar.
- Data yang dikirim tiap ~60 ms: papan, balok aktif, jumlah baris. Serangan dan "kalah" dikirim sebagai pesan terpisah.
- Panduan pemakaian: `PANDUAN-LAN.md`.
