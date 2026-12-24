/* Kecerdasan bot. Cara kerja: untuk tiap balok, bot mencoba semua posisi + rotasi,
   menilai papan hasilnya (tinggi tumpukan, lubang, kerataan, baris hancur),
   lalu memilih yang terbaik. Tingkat kesulitan mengatur: kecepatan, peluang salah pilih,
   dan apakah bot melihat balok berikutnya. */
Tetris.AI = (function () {
  const levels = {
    easy:   { name: 'Mudah',  tick: 450, mistake: .5,  topN: 10, look: false, gen: 'bag7' },
    normal: { name: 'Sedang', tick: 260, mistake: .25, topN: 5,  look: false, gen: 'bag14' },
    hard:   { name: 'Sulit',  tick: 130, mistake: .08, topN: 3,  look: false, gen: 'random' },
    master: { name: 'Master', tick: 55,  mistake: 0,   topN: 1,  look: true,  gen: 'wild' }
  };

  function hit(grid, m, x, y, cols, rows) {
    for (let r = 0; r < m.length; r++) for (let c = 0; c < m[r].length; c++) {
      if (!m[r][c]) continue;
      const nx = x + c, ny = y + r;
      if (nx < 0 || nx >= cols || ny >= rows) return true;
      if (ny >= 0 && grid[ny][nx]) return true;
    }
    return false;
  }

  function merge(grid, m, x, y, cols, rows) {
    const g = grid.map(r => r.slice());
    for (let r = 0; r < m.length; r++) for (let c = 0; c < m[r].length; c++) {
      if (!m[r][c]) continue;
      if (y + r < 0) return null;
      g[y + r][x + c] = 1;
    }
    const keep = g.filter(r => !r.every(v => v)), lines = rows - keep.length;
    while (keep.length < rows) keep.unshift(Array(cols).fill(0));
    return { grid: keep, lines };
  }

  function evaluate(g, lines, cols, rows) {
    const h = Array(cols).fill(0); let holes = 0, agg = 0, bump = 0;
    for (let c = 0; c < cols; c++) {
      let seen = false;
      for (let r = 0; r < rows; r++) {
        if (g[r][c]) { if (!seen) { h[c] = rows - r; seen = true; } } else if (seen) holes++;
      }
      agg += h[c]; if (c) bump += Math.abs(h[c] - h[c - 1]);
    }
    return -0.51 * agg + 0.76 * lines - 0.36 * holes - 0.18 * bump;
  }

  // Semua posisi akhir yang mungkin untuk satu balok
  function placements(grid, m0, y0, id, cols, rows) {
    const out = []; let m = m0;
    for (let rot = 0; rot < (id === 1 ? 1 : 4); rot++) {
      for (let x = -2; x < cols; x++) {
        if (hit(grid, m, x, y0, cols, rows)) continue;
        let y = y0; while (!hit(grid, m, x, y + 1, cols, rows)) y++;
        const res = merge(grid, m, x, y, cols, rows);
        if (res) out.push({ rot, x, grid: res.grid, score: evaluate(res.grid, res.lines, cols, rows) });
      }
      m = Tetris.rotate(m);
    }
    return out;
  }

  class Bot {
    constructor(game, cfg) { this.g = game; this.cfg = cfg; this.t = 0; this.cur = null; this.plan = null; this.rots = 0; }

    think() {
      const g = this.g, c = this.cfg;
      const list = placements(g.grid, g.cur.m, g.cur.y, g.cur.id, g.cols, g.rows);
      if (!list.length) return { rot: 0, x: g.cur.x };
      list.forEach(p => {
        p.total = p.score;
        if (c.look) {                                           // Master: ikut menilai balok berikutnya
          const nid = g.queue[0];
          const n = placements(p.grid, Tetris.PIECES[nid], nid === 0 ? -1 : 0, nid, g.cols, g.rows);
          p.total += n.length ? Math.max(...n.map(q => q.score)) : -99;
        }
      });
      list.sort((a, b) => b.total - a.total);
      return Math.random() < c.mistake ? list[Math.floor(Math.random() * Math.min(c.topN, list.length))] : list[0];
    }

    // Dipanggil tiap frame; bot melakukan satu langkah tiap "tick"
    update(dt) {
      const g = this.g;
      if (g.over) return;
      this.t += dt;
      if (this.t < this.cfg.tick) return;
      this.t = 0;
      if (this.cur !== g.cur) { this.cur = g.cur; this.plan = this.think(); this.rots = 0; }
      if (this.rots < this.plan.rot) { g.turn(); this.rots++; return; }
      if (g.cur.x !== this.plan.x) { if (!g.move(Math.sign(this.plan.x - g.cur.x), 0)) g.hardDrop(); }
      else g.hardDrop();
    }
  }

  return { levels, Bot };
})();
