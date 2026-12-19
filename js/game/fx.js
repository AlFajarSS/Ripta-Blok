/* Efek saat baris hancur. Jenis efek dipilih dari Toko (Tetris.ITEMS.fx).
   add(list, rows, data, jenis, ukuranKotak)  -> tambah efek ke daftar
   step(list, dt) / draw(ctx, list)          -> dipanggil tiap frame */
Tetris.fx = {
  add(list, rows, data, type, C) {
    const rnd = Math.random, W = data[0].length * C;
    rows.forEach((r, i) => {
      if (type === 'default') { list.push({ k: 'flash', y: r * C, h: C, W, life: 320, max: 320 }); return; }
      if (type === 'laser')   { list.push({ k: 'laser', y: r * C, h: C, W, life: 420, max: 420 }); return; }
      data[i].forEach((v, c) => {
        const col = Tetris.render.color(v), cx = c * C + C / 2, cy = r * C + C / 2;
        if (type === 'pixel') {
          for (let n = 0; n < 2; n++) list.push({ k: 'p', x: cx, y: cy, w: C * .25, h: C * .25, vx: (rnd() - .5) * .3, vy: -(rnd() * .25 + .05), g: .0008, life: 650, max: 650, col });
        } else if (type === 'confetti') {
          list.push({ k: 'p', x: cx, y: cy, w: C * .2, h: C * .35, vx: (rnd() - .5) * .25, vy: -(rnd() * .4 + .1), g: .0006, life: 1100, max: 1100, col: Tetris.COLORS[Math.floor(rnd() * 7)] });
        } else if (type === 'shatter') {
          for (let sx = -1; sx <= 1; sx += 2) for (let sy = -1; sy <= 1; sy += 2)
            list.push({ k: 'p', x: cx + sx * C / 4 - C / 4, y: cy + sy * C / 4 - C / 4, w: C / 2, h: C / 2, vx: sx * (rnd() * .08 + .03), vy: sy * .05 - rnd() * .1, g: .0012, life: 900, max: 900, col });
        }
      });
    });
  },

  step(list, dt) {
    for (let i = list.length - 1; i >= 0; i--) {
      const p = list[i];
      p.life -= dt;
      if (p.life <= 0) { list.splice(i, 1); continue; }
      if (p.k === 'p') { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; }
    }
  },

  draw(g, list) {
    list.forEach(p => {
      const a = Math.max(0, p.life / p.max);
      g.save();
      if (p.k === 'flash') { g.globalAlpha = a * .9; g.fillStyle = '#fff'; g.fillRect(0, p.y, p.W, p.h); }
      else if (p.k === 'laser') {
        const hh = Math.max(2, p.h * a * .6);
        g.globalAlpha = a * .5; g.fillStyle = '#fff'; g.fillRect(0, p.y, p.W, p.h);
        g.globalAlpha = 1; g.shadowColor = getComputedStyle(document.documentElement).getPropertyValue('--neon') || '#39ff8f';
        g.shadowBlur = 14; g.fillStyle = '#fff'; g.fillRect(0, p.y + p.h / 2 - hh / 2, p.W, hh);
      } else { g.globalAlpha = a; g.fillStyle = p.col; g.fillRect(p.x - p.w / 2, p.y - p.h / 2, p.w, p.h); }
      g.restore();
    });
  }
};
