/* Tema latar: data tema ada di Tetris.ITEMS.theme (js/core/items.js).
   Tema yang dipakai disimpan lewat Tetris.save. */
Tetris.theme = {
  apply(id) {
    const list = Tetris.ITEMS.theme;
    const t = list.find(i => i.id === id) || list[0];
    for (const k in t.vars) document.documentElement.style.setProperty(k, t.vars[k]);
  },
  init() { this.apply(Tetris.save.data.equip.theme); }
};
