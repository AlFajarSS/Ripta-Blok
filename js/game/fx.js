/* Efek saat baris hancur. Jenis efek dipilih dari Toko (Tetris.ITEMS.fx).
   add(list, rows, data, jenis, ukuranKotak)  -> tambah efek ke daftar
   step(list, dt) / draw(ctx, list)          -> dipanggil tiap frame */
Tetris.fx = {
  add(list, rows, data, type, C) {
    const rnd = Math.random, W = data[0].length * C;
    rows.forEach((r, i) => {
      if (type === 'default') { list.push({ k: 'flash', y: r * C, h: C, W, life: 320, max: 320 }); return; }
      if (type === 'laser')   { list.push({ k: 'laser', y: r * C, h: C, W, life: 420, max: 420 }); return; }
      if (type === 'ring')    { list.push({ k: 'ring', y: r * C, h: C, W, life: 520, max: 520 }); return; }
      if (type === 'rainbow') { list.push({ k: 'sweep', y: r * C, h: C, W, life: 650, max: 650 }); return; }
      if (type === 'lightning') {                                // petir bergerigi melintasi baris
        const pts = [];
        for (let k = 0; k <= 8; k++) pts.push([k * W / 8, r * C + C / 2 + (k === 0 || k === 8 ? 0 : (rnd() - .5) * C * .9)]);
        list.push({ k: 'bolt', pts, y: r * C, h: C, W, life: 380, max: 380 }); return;
      }
      data[i].forEach((v, c) => {
        const col = Tetris.render.color(v), cx = c * C + C / 2, cy = r * C + C / 2;
        if (type === 'pixel') {
          for (let n = 0; n < 2; n++) list.push({ k: 'p', x: cx, y: cy, w: C * .25, h: C * .25, vx: (rnd() - .5) * .3, vy: -(rnd() * .25 + .05), g: .0008, life: 650, max: 650, col });
        } else if (type === 'confetti') {
          list.push({ k: 'p', x: cx, y: cy, w: C * .2, h: C * .35, vx: (rnd() - .5) * .25, vy: -(rnd() * .4 + .1), g: .0006, life: 1100, max: 1100, col: Tetris.COLORS[Math.floor(rnd() * 7)] });
        } else if (type === 'fire') {
          for (let n = 0; n < 2; n++) list.push({ k: 'p', x: cx + (rnd() - .5) * C * .6, y: cy, w: C * .22, h: C * .3, vx: (rnd() - .5) * .08, vy: -(rnd() * .18 + .05), g: -.0002, life: 750, max: 750, col: ['#ff3d00', '#ff9100', '#ffd24d'][Math.floor(rnd() * 3)] });
        } else if (type === 'star') {
          const ang = rnd() * 6.283, sp = rnd() * .18 + .06;
          list.push({ k: 's', x: cx, y: cy, w: C * .45, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, g: .0003, life: 850, max: 850, col: rnd() < .5 ? '#ffd24d' : '#fff' });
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
      if (p.k === 'p' || p.k === 's') { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; }
    }
  },

  draw(g, list) {
    if (!list.length) return;
    const neon = getComputedStyle(document.documentElement).getPropertyValue('--neon').trim() || '#39ff8f';
    list.forEach(p => {
      const a = Math.max(0, p.life / p.max);
      g.save();
      if (p.k === 'flash') { g.globalAlpha = a * .9; g.fillStyle = '#fff'; g.fillRect(0, p.y, p.W, p.h); }
      else if (p.k === 'laser') {
        const hh = Math.max(2, p.h * a * .6);
        g.globalAlpha = a * .5; g.fillStyle = '#fff'; g.fillRect(0, p.y, p.W, p.h);
        g.globalAlpha = 1; g.shadowColor = getComputedStyle(document.documentElement).getPropertyValue('--neon') || '#39ff8f';
        g.shadowBlur = 14; g.fillStyle = '#fff'; g.fillRect(0, p.y + p.h / 2 - hh / 2, p.W, hh);
      } else if (p.k === 'bolt') {
        g.globalAlpha = Math.min(1, a * 1.6); g.shadowColor = '#4de1ff'; g.shadowBlur = 12;
        g.strokeStyle = '#bff4ff'; g.lineWidth = Math.max(2, p.h * .12);
        g.beginPath(); p.pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
        g.strokeStyle = '#fff'; g.lineWidth = Math.max(1, p.h * .05); g.stroke();
      } else if (p.k === 'ring') {
        g.globalAlpha = a; g.strokeStyle = neon; g.shadowColor = neon; g.shadowBlur = 10; g.lineWidth = Math.max(2, p.h * .5 * a);
        g.beginPath(); g.ellipse(p.W / 2, p.y + p.h / 2, (1 - a) * p.W * .55 + 4, Math.max(3, p.h * .6), 0, 0, 6.283); g.stroke();
      } else if (p.k === 'sweep') {
        const head = (1 - a) * p.W * 1.4, x0 = Math.max(0, head - p.W * .4), w = Math.min(p.W, head) - x0;
        if (w > 0) {
          const gr = g.createLinearGradient(x0, 0, head, 0), cols = ['#ff5f7a', '#ffd24d', '#39ff8f', '#4de1ff', '#b57bff'];
          cols.forEach((c, i) => gr.addColorStop(i / (cols.length - 1), c));
          g.globalAlpha = .9; g.fillStyle = gr; g.fillRect(x0, p.y, w, p.h);
        }
      } else if (p.k === 's') {
        g.globalAlpha = a; g.fillStyle = p.col; g.fillRect(p.x - p.w / 2, p.y - 1, p.w, 2); g.fillRect(p.x - 1, p.y - p.w / 2, 2, p.w);
      } else { g.globalAlpha = a; g.fillStyle = p.col; g.fillRect(p.x - p.w / 2, p.y - p.h / 2, p.w, p.h); }
      g.restore();
    });
  }
};
