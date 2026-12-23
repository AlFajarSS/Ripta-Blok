/* Menu awal: Main -> pilihan mode -> (Bot) pilihan kesulitan.
   Tombol dengan data-mode memanggil Tetris.features[mode].start() jika sudah terdaftar. */
Tetris.menu = {
  panels: ['home', 'modes', 'levels', 'together', 'solodiff'],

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
  showTogether() { this.open('together'); },
  showSoloLevels() { this.open('solodiff'); },

  init() {
    Tetris.$('play').onclick = () => this.showModes();
    Tetris.$('back').onclick = () => this.showHome();
    Tetris.$('backLevels').onclick = () => this.showModes();
    Tetris.$('backTogether').onclick = () => this.showModes();
    Tetris.$('backSolo').onclick = () => this.showModes();

    document.querySelectorAll('[data-mode]').forEach(btn => {
      btn.onclick = () => {
        if (btn.dataset.mode === 'together') { this.showTogether(); return; }
        const feature = Tetris.features[btn.dataset.mode];
        if (feature && feature.start) feature.start();
        else Tetris.ui.toast(btn.dataset.soon || 'Segera hadir');
      };
    });
    document.querySelectorAll('[data-diff]').forEach(btn => {       // tingkat Solo
      btn.onclick = () => Tetris.features.solo.play(btn.dataset.diff);
    });
    document.querySelectorAll('[data-net]').forEach(btn => {        // Wi-Fi atau kabel LAN
      btn.onclick = () => Tetris.features.lan.start(btn.dataset.net);
    });
    document.querySelectorAll('[data-level]').forEach(btn => {
      btn.onclick = () => Tetris.features.bot.play(btn.dataset.level);
    });

    document.addEventListener('keydown', e => {
      if (e.key !== 'Escape') return;
      Tetris.ui.closeModal();
      if (Tetris.$('menu').classList.contains('hide')) return;  // sedang di dalam permainan
      if (Tetris.$('together').style.display === 'block' || Tetris.$('solodiff').style.display === 'block') this.showModes();
      else if (Tetris.$('levels').style.display === 'block') this.showModes();
      else if (Tetris.$('modes').style.display === 'block') this.showHome();
    });
  }
};
