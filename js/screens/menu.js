/* Menu awal: tombol Main -> pilihan mode.
   Tombol dengan atribut data-mode akan memanggil Tetris.features[mode].start()
   jika fitur itu sudah terdaftar; kalau belum, tampil notifikasi "segera hadir". */
Tetris.menu = {
  show() {
    Tetris.$('loading').classList.add('hide');
    Tetris.$('menu').classList.remove('hide');
    Tetris.$('play').focus();
  },

  showHome()  { Tetris.$('modes').style.display = 'none';  Tetris.$('home').style.display = 'block'; },
  showModes() { Tetris.$('home').style.display  = 'none';  Tetris.$('modes').style.display = 'block'; },

  init() {
    Tetris.$('play').onclick = () => this.showModes();
    Tetris.$('back').onclick = () => this.showHome();

    document.querySelectorAll('[data-mode]').forEach(btn => {
      btn.onclick = () => {
        const feature = Tetris.features[btn.dataset.mode];
        if (feature && feature.start) feature.start();
        else Tetris.ui.toast(btn.dataset.soon || 'Segera hadir');
      };
    });

    document.addEventListener('keydown', e => {
      if (e.key !== 'Escape') return;
      Tetris.ui.closeModal();
      if (Tetris.$('modes').style.display === 'block') this.showHome();
    });
  }
};
