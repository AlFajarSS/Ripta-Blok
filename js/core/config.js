/* Namespace global + data umum (warna & bentuk balok) */
window.Tetris = window.Tetris || {};

// Warna 7 balok Tetris
Tetris.COLORS = ['#4de1ff','#ffd24d','#b57bff','#39ff8f','#ff5f7a','#4d7bff','#ff9a3d'];

// Bentuk 7 balok (koordinat [x, y] tiap kotak)
Tetris.SHAPES = [
  [[0,0],[1,0],[2,0],[3,0]], // I
  [[0,0],[1,0],[0,1],[1,1]], // O
  [[0,0],[1,0],[2,0],[1,1]], // T
  [[1,0],[2,0],[0,1],[1,1]], // S
  [[0,0],[1,0],[1,1],[2,1]], // Z
  [[0,0],[0,1],[1,1],[2,1]], // J
  [[2,0],[0,1],[1,1],[2,1]]  // L
];

// Daftar file musik (taruh file di assets/audio/music/). Kalau file belum ada,
// otomatis dipakai musik chiptune bawaan. Lihat assets/audio/music/README.md
Tetris.MUSIC_FILES = ['game.mp3', 'flowerbed_fields.mp3'];
Tetris.MUSIC_LOBBY = ['assets/audio/music/lobi.mp3'];

// Tempat fitur-fitur baru mendaftarkan diri (lihat folder /features)
// Contoh: Tetris.features.solo = { start(){ ... } };
Tetris.features = {};

// Helper kecil
Tetris.$ = (id) => document.getElementById(id);
