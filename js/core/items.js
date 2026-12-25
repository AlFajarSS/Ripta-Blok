/* Katalog Toko. Harga: kelipatan 500 — makin bagus makin mahal.
   Untuk menambah item baru cukup tambah satu baris di kategorinya. */
Tetris.ITEMS = {
  // LATAR: mengubah warna latar & warna aksen seluruh game
  theme: [
    { id: 'default', name: 'Pixel Hitam', price: 0,
      vars: { '--bg1':'#0d0d0f','--bg2':'#1e1e24','--bg3':'#050506','--neon':'#39ff8f','--neon2':'#14994f','--glow1':'#ffffff12','--glow2':'#39ff8f1a' } },
    { id: 'biru', name: 'Biru Malam', price: 500,
      vars: { '--bg1':'#07101f','--bg2':'#12315c','--bg3':'#030812','--neon':'#4de1ff','--neon2':'#1a8fb3','--glow1':'#4d7bff33','--glow2':'#4de1ff22' } },
    { id: 'kopi', name: 'Kopi Malam', price: 500,
      vars: { '--bg1':'#140e08','--bg2':'#3a2515','--bg3':'#0a0603','--neon':'#e0b070','--neon2':'#a8742a','--glow1':'#c08a4a33','--glow2':'#e0b07022' } },
    { id: 'hutan', name: 'Hutan Pixel', price: 1000,
      vars: { '--bg1':'#08140c','--bg2':'#16361f','--bg3':'#030a05','--neon':'#a6ff4d','--neon2':'#5aa81a','--glow1':'#3dff6b22','--glow2':'#a6ff4d22' } },
    { id: 'es', name: 'Es Kutub', price: 1000,
      vars: { '--bg1':'#08121a','--bg2':'#1d3b52','--bg3':'#03080c','--neon':'#bfefff','--neon2':'#5fb0d0','--glow1':'#9fe0ff33','--glow2':'#ffffff18' } },
    { id: 'senja', name: 'Senja', price: 1500,
      vars: { '--bg1':'#1a0c08','--bg2':'#4a1f12','--bg3':'#0d0504','--neon':'#ffb04d','--neon2':'#c26a10','--glow1':'#ff6a3d33','--glow2':'#ffb04d22' } },
    { id: 'sakura', name: 'Sakura', price: 2000,
      vars: { '--bg1':'#1a0a12','--bg2':'#4d1e35','--bg3':'#0c0408','--neon':'#ff9ec7','--neon2':'#c24a82','--glow1':'#ff7eb633','--glow2':'#ffc2dd22' } },
    { id: 'samudra', name: 'Samudra', price: 2500,
      vars: { '--bg1':'#04161a','--bg2':'#0b4a52','--bg3':'#020b0d','--neon':'#3dffe0','--neon2':'#12a08a','--glow1':'#00d4ff33','--glow2':'#3dffe022' } },
    { id: 'matrix', name: 'Matriks', price: 3000,
      vars: { '--bg1':'#000a00','--bg2':'#032a05','--bg3':'#000300','--neon':'#00ff41','--neon2':'#00a02a','--glow1':'#00ff4122','--glow2':'#00ff4122' } },
    { id: 'emas', name: 'Emas Kerajaan', price: 3500,
      vars: { '--bg1':'#151004','--bg2':'#4a3a0c','--bg3':'#0a0702','--neon':'#ffd24d','--neon2':'#b8860b','--glow1':'#ffd24d33','--glow2':'#fff2a822' } },
    { id: 'api', name: 'Merah Api', price: 4000,
      vars: { '--bg1':'#1a0507','--bg2':'#5a0f15','--bg3':'#0c0203','--neon':'#ff5f5f','--neon2':'#b01c1c','--glow1':'#ff2a2a33','--glow2':'#ffd24d22' } },
    { id: 'galaksi', name: 'Galaksi', price: 5000,
      vars: { '--bg1':'#0a0720','--bg2':'#2a1a66','--bg3':'#04020e','--neon':'#b9a0ff','--neon2':'#6a4de0','--glow1':'#7a5cff33','--glow2':'#b9a0ff22' } }
  ],

  // BALOK: tampilan kotak Tetris (digambar di js/game/render.js -> Tetris.render.skins)
  block: [
    { id: 'default',  name: 'Klasik', price: 0 },
    { id: 'flat',     name: 'Datar', price: 500 },
    { id: 'dots',     name: 'Titik Pixel', price: 1000 },
    { id: 'outline',  name: 'Garis Tepi', price: 1500 },
    { id: 'retro',    name: 'Retro 8-bit', price: 1500 },
    { id: 'neon',     name: 'Neon', price: 2000 },
    { id: 'glass',    name: 'Kaca', price: 2500 },
    { id: 'candy',    name: 'Permen', price: 3000 },
    { id: 'metal',    name: 'Logam', price: 3500 },
    { id: 'gem',      name: 'Permata', price: 4500 },
    { id: 'crystal',  name: 'Kristal', price: 5000 },
    { id: 'hologram', name: 'Hologram', price: 6000 }
  ],

  // EFEK: animasi saat baris hancur (digambar di js/game/fx.js)
  fx: [
    { id: 'default',   name: 'Kilat Putih', price: 0 },
    { id: 'pixel',     name: 'Pecahan Pixel', price: 500 },
    { id: 'laser',     name: 'Sinar Laser', price: 1000 },
    { id: 'lightning', name: 'Petir', price: 1500 },
    { id: 'confetti',  name: 'Konfeti', price: 2000 },
    { id: 'fire',      name: 'Api', price: 2500 },
    { id: 'shatter',   name: 'Pecah Kaca', price: 3000 },
    { id: 'ring',      name: 'Gelombang', price: 3500 },
    { id: 'star',      name: 'Bintang', price: 4000 },
    { id: 'rainbow',   name: 'Sapuan Pelangi', price: 5000 }
  ],

  // KOTAK: bingkai papan permainan (gaya di css/game.css, kelas .fr-<id>)
  frame: [
    { id: 'default', name: 'Baja', price: 0 },
    { id: 'brick',   name: 'Bata', price: 500 },
    { id: 'wood',    name: 'Kayu', price: 500 },
    { id: 'ice',     name: 'Es', price: 1000 },
    { id: 'carbon',  name: 'Karbon', price: 1000 },
    { id: 'pink',    name: 'Neon Pink', price: 1500 },
    { id: 'emerald', name: 'Zamrud', price: 2000 },
    { id: 'gold',    name: 'Emas', price: 2500 },
    { id: 'lava',    name: 'Lava', price: 3000 },
    { id: 'galaxy',  name: 'Galaksi', price: 3500 },
    { id: 'rainbow', name: 'Pelangi', price: 4000 },
    { id: 'diamond', name: 'Berlian', price: 5000 }
  ]
};
