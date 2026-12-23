/* Penggambar papan & kotak. Skin balok ada di Tetris.render.skins (dipilih dari Toko). */
Tetris.render = {
  CELL: 30,

  color(v) { return v === 8 ? '#6a6a75' : Tetris.COLORS[v - 1]; },

  rr(g, x, y, w, h, r) {                                       // kotak bersudut bulat
    g.beginPath(); g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
  },

  // Tiap skin: (g, x, y, s, color)
  skins: {
    default(g, x, y, s, c) {
      g.fillStyle = c; g.fillRect(x, y, s, s);
      g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(x, y, s, 3); g.fillRect(x, y, 3, s);
      g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x, y + s - 3, s, 3); g.fillRect(x + s - 3, y, 3, s);
    },
    flat(g, x, y, s, c) {
      g.fillStyle = c; g.fillRect(x, y, s, s);
      g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 1; g.strokeRect(x + .5, y + .5, s - 1, s - 1);
    },
    dots(g, x, y, s, c) {
      g.fillStyle = c; g.fillRect(x, y, s, s);
      const k = s / 5; g.fillStyle = 'rgba(0,0,0,.28)';
      for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) if ((i + j) % 2 === 0) g.fillRect(x + i * k, y + j * k, k, k);
      g.strokeStyle = 'rgba(0,0,0,.6)'; g.strokeRect(x + .5, y + .5, s - 1, s - 1);
    },
    neon(g, x, y, s, c) {
      g.fillStyle = 'rgba(0,0,0,.65)'; g.fillRect(x, y, s, s);
      g.shadowColor = c; g.shadowBlur = 8; g.strokeStyle = c; g.lineWidth = 2;
      g.strokeRect(x + 3, y + 3, s - 6, s - 6);
      g.shadowBlur = 0; g.globalAlpha *= .55; g.fillStyle = c; g.fillRect(x + s * .3, y + s * .3, s * .4, s * .4);
    },
    candy(g, x, y, s, c) {
      Tetris.render.rr(g, x + 1, y + 1, s - 2, s - 2, s * .28); g.fillStyle = c; g.fill();
      g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1.5; g.stroke();
      Tetris.render.rr(g, x + s * .16, y + s * .12, s * .68, s * .24, s * .12);
      g.fillStyle = 'rgba(255,255,255,.5)'; g.fill();
    },
    crystal(g, x, y, s, c) {
      const gr = g.createLinearGradient(x, y, x + s, y + s);
      gr.addColorStop(0, '#fff'); gr.addColorStop(.35, c); gr.addColorStop(1, 'rgba(0,0,0,.6)');
      g.fillStyle = c; g.fillRect(x, y, s, s); g.fillStyle = gr; g.fillRect(x, y, s, s);
      g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1;
      g.beginPath(); g.moveTo(x, y + s); g.lineTo(x + s, y); g.moveTo(x + s / 2, y); g.lineTo(x + s, y + s / 2); g.stroke();
      g.fillStyle = '#fff'; g.fillRect(x + 3, y + 3, 3, 3);
    }
  },

  // Baris batu (serangan lawan)
  stone(g, x, y, s) {
    g.fillStyle = '#6f6f7a'; g.fillRect(x, y, s, s);
    g.fillStyle = '#8c8c98'; g.fillRect(x, y, s, 2); g.fillRect(x, y, 2, s);
    g.fillStyle = '#4a4a54'; g.fillRect(x, y + s - 2, s, 2); g.fillRect(x + s - 2, y, 2, s);
    g.fillStyle = '#5a5a65'; g.fillRect(x + s * .2, y + s * .25, s * .25, s * .2); g.fillRect(x + s * .6, y + s * .6, s * .22, s * .2);
    g.strokeStyle = '#3a3a42'; g.lineWidth = 1;
    g.beginPath(); g.moveTo(x + s * .55, y + 2); g.lineTo(x + s * .45, y + s * .45); g.lineTo(x + s * .62, y + s * .72); g.stroke();
  },

  cell(g, x, y, s, color, alpha, skin) {
    g.save();
    g.globalAlpha = alpha || 1;
    (this.skins[skin || Tetris.save.data.equip.block] || this.skins.default)(g, x, y, s, color);
    g.restore();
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
  board(g, game, rise) {
    const C = this.CELL, W = game.cols * C, H = game.rows * C;
    g.clearRect(0, 0, W, H);
    g.strokeStyle = 'rgba(255,255,255,.05)';
    for (let i = 1; i < game.cols; i++) { g.beginPath(); g.moveTo(i * C, 0); g.lineTo(i * C, H); g.stroke(); }
    for (let i = 1; i < game.rows; i++) { g.beginPath(); g.moveTo(0, i * C); g.lineTo(W, i * C); g.stroke(); }

    g.save(); g.translate(0, rise || 0);                       // rise: baris batu "naik" dari bawah
    game.grid.forEach((row, r) => row.forEach((v, c) => {
      if (!v) return;
      if (v === 8) this.stone(g, c * C, r * C, C); else this.cell(g, c * C, r * C, C, this.color(v));
    }));
    g.restore();

    if (game.over || !game.cur) return;
    const gy = game.ghostY(), { m, x, y, id } = game.cur;
    const la = game.lockT > 0 ? 1 - .45 * Math.min(1, game.lockT / game.profile.lock) : 1;   // meredup saat menunggu dikunci
    m.forEach((row, r) => row.forEach((v, c) => {
      if (!v) return;
      if (gy + r >= 0) this.cell(g, (x + c) * C, (gy + r) * C, C, Tetris.COLORS[id], .22);
      if (y + r >= 0) this.cell(g, (x + c) * C, (y + r) * C, C, Tetris.COLORS[id], la);
    }));
  }
};
