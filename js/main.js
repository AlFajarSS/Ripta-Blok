/* Titik awal game: menyalakan semua modul lalu menjalankan loading -> menu */
document.addEventListener('DOMContentLoaded', () => {
  Tetris.theme.init();
  Tetris.ui.init();
  Tetris.music.init();
  Tetris.background.init();
  Tetris.burst.init();
  Tetris.menu.init();
  Tetris.loading.start(() => Tetris.menu.show());
});
