/* Mode Lawan Bot: klik tombol -> pilih tingkat kesulitan -> main.
   Kecerdasan bot ada di js/game/ai.js */
Tetris.features.bot = {
  start() { Tetris.menu.showLevels(); },
  play(level) { Tetris.session.start({ mode: 'bot', level }); }
};
