/* Komponen UI bersama: notifikasi, jendela versi, dan tampilan versi */
Tetris.ui = {
  _timer: null,

  // Notifikasi kecil di bawah layar
  toast(text) {
    const el = Tetris.$('toast');
    el.textContent = text;
    el.classList.add('on');
    clearTimeout(this._timer);
    this._timer = setTimeout(() => el.classList.remove('on'), 2200);
  },

  openModal()  { Tetris.$('modal').classList.add('on'); },
  closeModal() { Tetris.$('modal').classList.remove('on'); },

  // Isi label versi dan catatan versi dari Tetris.CHANGELOG
  renderVersion() {
    const latest = Tetris.CHANGELOG[0];
    Tetris.$('ver').textContent = 'v' + Tetris.VERSION;

    Tetris.$('changelog').innerHTML =
      Tetris.CHANGELOG.map(c =>
        '<p><b>v' + c.v + '</b> — ' + c.title + '<br>• ' + c.items.join('<br>• ') + '</p>').join('') +
      '<p style="color:var(--muted)">' + Tetris.ROADMAP + '</p>';
  },

  init() {
    this.renderVersion();
    Tetris.$('ver').onclick = () => this.openModal();
    Tetris.$('closeM').onclick = () => this.closeModal();
  }
};
