/* Penggambar papan & kotak. Skin balok dari Toko nanti cukup mengubah file ini. */
Tetris.render = {
  CELL: 30,

  color(v) { return v === 8 ? '#6a6a75' : Tetris.COLORS[v - 1]; },

  cell(g, x, y, s, color, alpha) {
    g.globalAlpha = alpha || 1;
    g.fillStyle = color; g.fillRect(x, y, s, s);
    g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(x, y, s, 3); g.fillRect(x, y, 3, s);
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x, y + s - 3, s, 3); g.fillRect(x + s - 3, y, 3, s);
    g.globalAlpha = 1;
  },

  // Pratinjau balok (kotak "Tahan" dan "Berikut", kanvas 100x100)
  preview(g, id) {
    g.clearRect(0, 0, 100, 100);
    if (id === null || id === undefined) return;
    const m = Tetris.PIECES[id], s = 22;
    let r0 = 9, r1 = -1, c0 = 9, c1 = -1;
    m.forEach((row, r) => row.forEach((v, c) => { if (v) { r0 = Math.min(r0, r); r1 = Math.max(r1, r); c0 = Math.min(c0, c); c1 = Math.max(c1, c); } }));
    const ox = (100 - (c1 - c0 + 1) * s) / 2, oy = (100 - (r1 - r0 + 1) * s) / 2;
    m.forEach((row, r) => row.forEach((v, c) => { if (v) this.cell(g, ox + (c - c0) * s, oy + (r - r0) * s, s, Tetris.COLORS[id]); }));
  },

  // Papan permainan lengkap (kotak, bayangan, balok aktif)
  board(g, game) {
    const C = this.CELL, W = game.cols * C, H = game.rows * C;
    g.clearRect(0, 0, W, H);
    g.strokeStyle = 'rgba(255,255,255,.05)';
    for (let i = 1; i < game.cols; i++) { g.beginPath(); g.moveTo(i * C, 0); g.lineTo(i * C, H); g.stroke(); }
    for (let i = 1; i < game.rows; i++) { g.beginPath(); g.moveTo(0, i * C); g.lineTo(W, i * C); g.stroke(); }

    game.grid.forEach((row, r) => row.forEach((v, c) => { if (v) this.cell(g, c * C, r * C, C, this.color(v)); }));

    if (game.over || !game.cur) return;
    const gy = game.ghostY(), { m, x, y, id } = game.cur;
    m.forEach((row, r) => row.forEach((v, c) => {
      if (!v) return;
      if (gy + r >= 0) this.cell(g, (x + c) * C, (gy + r) * C, C, Tetris.COLORS[id], .22);
      if (y + r >= 0) this.cell(g, (x + c) * C, (y + r) * C, C, Tetris.COLORS[id]);
    }));
  }
};
