/* Mode Solo: pilih tingkat (Santai, Mudah, Sulit, Extreme) lalu langsung main.
   Kecepatan tiap tingkat diatur di Tetris.PROFILES (js/game/engine.js). Logika layar ada di js/game/session.js */
Tetris.features.solo = {
  start() { Tetris.menu.showSoloLevels(); },
  play(diff) { Tetris.session.start({ mode: 'solo', diff }); }
};
