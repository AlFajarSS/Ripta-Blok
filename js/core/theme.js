/* Sistem tema latar.
   Sekarang baru ada 1 tema. Toko (v0.4) akan menambah tema lain di sini
   dan memanggil Tetris.theme.apply('id-tema'). */
Tetris.theme = {
  list: {
    default: { name: 'Pixel Hitam', vars: { '--bg1':'#0d0d0f', '--bg2':'#1e1e24', '--bg3':'#050506' } }
  },

  apply(id) {
    const t = this.list[id] || this.list.default;
    for (const k in t.vars) document.documentElement.style.setProperty(k, t.vars[k]);
    try { localStorage.setItem('tetris-theme', id); } catch (e) {}
  },

  init() {
    let saved = 'default';
    try { saved = localStorage.getItem('tetris-theme') || 'default'; } catch (e) {}
    this.apply(saved);
  }
};
