/* Menu awal: Main -> pilihan mode -> (Bot) pilihan kesulitan.
   Tombol dengan data-mode memanggil Tetris.features[mode].start() jika sudah terdaftar. */
Tetris.menu = {
  panels: ['home', 'modes', 'levels'],

  show() {
    Tetris.$('loading').classList.add('hide');
    Tetris.$('menu').classList.remove('hide');
    Tetris.$('menu-coins').textContent = Tetris.save.data.coins;
    Tetris.music.play('lobby');
    Tetris.$('play').focus();
  },

  open(id) { this.panels.forEach(p => { Tetris.$(p).style.display = p === id ? 'block' : 'none'; }); },
  showHome()   { this.open('home'); },
  showModes()  { this.open('modes'); },
  showLevels() { this.open('levels'); },

  init() {
    Tetris.$('play').onclick = () => this.showModes();
    Tetris.$('back').onclick = () => this.showHome();
    Tetris.$('backLevels').onclick = () => this.showModes();

    document.querySelectorAll('[data-mode]').forEach(btn => {
      btn.onclick = () => {
        const feature = Tetris.features[btn.dataset.mode];
        if (feature && feature.start) feature.start();
        else Tetris.ui.toast(btn.dataset.soon || 'Segera hadir');
      };
    });
    document.querySelectorAll('[data-level]').forEach(btn => {
      btn.onclick = () => Tetris.features.bot.play(btn.dataset.level);
    });

    document.addEventListener('keydown', e => {
      if (e.key !== 'Escape') return;
      Tetris.ui.closeModal();
      if (Tetris.$('menu').classList.contains('hide')) return;  // sedang di dalam permainan
      if (Tetris.$('levels').style.display === 'block') this.showModes();
      else if (Tetris.$('modes').style.display === 'block') this.showHome();
    });
  }
};
