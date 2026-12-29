/* Kecerdasan bot. Untuk tiap balok, bot mencoba semua posisi + rotasi, menilai papan hasilnya
   (tinggi tumpukan, lubang, kerataan, baris hancur), lalu memilih yang terbaik.
   Tingkat kesulitan mengatur: kecepatan, peluang salah pilih, melihat balok berikutnya (look),
   memakai Tahan (hold), menyelipkan balok ke celah dengan menggeser setelah mendarat (tuck),
   dan sadar serangan masuk (aware: lebih mengejar baris saat ada batu yang akan masuk). */
Tetris.AI = (function () {
  const levels = {
    easy:   { name: 'Mudah',  tick: 450, mistake: .5,  topN: 10, look: false, gen: 'bag7',   hold: false, tuck: false, aware: false },
    normal: { name: 'Sedang', tick: 260, mistake: .25, topN: 5,  look: false, gen: 'bag14',  hold: false, tuck: false, aware: false },
    hard:   { name: 'Sulit',  tick: 130, mistake: .08, topN: 3,  look: false, gen: 'random', hold: true,  tuck: false, aware: true },
    master: { name: 'Master', tick: 55,  mistake: 0,   topN: 1,  look: true,  gen: 'wild',   hold: true,  tuck: true,  aware: true }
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

  // Semua posisi akhir yang mungkin untuk satu balok. o.tuck: juga posisi yang dicapai dengan menggeser setelah mendarat.
  function placements(grid, m0, y0, id, cols, rows, o) {
    const out = []; let m = m0;
    const extra = lines => (o.lineBonus || 0) * lines + (lines === 4 ? (o.tetrisBonus || 0) : 0);
    for (let rot = 0; rot < (id === 1 ? 1 : 4); rot++) {
      for (let x = -2; x < cols; x++) {
        if (hit(grid, m, x, y0, cols, rows)) continue;
        let y = y0; while (!hit(grid, m, x, y + 1, cols, rows)) y++;
        const res = merge(grid, m, x, y, cols, rows);
        if (res) out.push({ rot, x, tx: x, grid: res.grid, score: evaluate(res.grid, res.lines, cols, rows) + extra(res.lines) });
        if (o.tuck && res) {
          for (const dir of [-1, 1]) {
            let nx = x;
            for (let step = 0; step < 4; step++) {
              if (hit(grid, m, nx + dir, y, cols, rows)) break;
              nx += dir;
              if (!hit(grid, m, nx, y + 1, cols, rows)) {                 // ada celah di bawah: balok menyelip turun
                let ny = y + 1; while (!hit(grid, m, nx, ny + 1, cols, rows)) ny++;
                const r2 = merge(grid, m, nx, ny, cols, rows);
                if (r2) out.push({ rot, x, tx: nx, tuck: true, grid: r2.grid, score: evaluate(r2.grid, r2.lines, cols, rows) + extra(r2.lines) });
                break;
              }
            }
          }
        }
      }
      m = Tetris.rotate(m);
    }
    return out;
  }

  class Bot {
    constructor(game, cfg) { this.g = game; this.cfg = cfg; this.t = 0; this.cur = null; this.plan = null; this.rots = 0; this.landed = false; }

    // Daftar posisi terurut dari terbaik untuk satu balok (nextId: balok sesudahnya, untuk Master)
    candidates(id, m0, y0, nextId) {
      const g = this.g, c = this.cfg;
      const o = { tuck: c.tuck, lineBonus: c.aware ? Math.min(g.pending, 8) * .12 : 0, tetrisBonus: c.aware ? 1 : 0 };
      const list = placements(g.grid, m0, y0, id, g.cols, g.rows, o);
      list.forEach(p => {
        p.total = p.score;
        if (c.look && nextId !== undefined) {
          const n = placements(p.grid, Tetris.PIECES[nextId], nextId === 0 ? -1 : 0, nextId, g.cols, g.rows, {});
          p.total += n.length ? Math.max(...n.map(q => q.score)) : -99;
        }
      });
      return list.sort((a, b) => b.total - a.total);
    }

    think() {
      const g = this.g, c = this.cfg;
      const A = this.candidates(g.cur.id, g.cur.m, g.cur.y, g.queue[0]);
      let list = A, hold = false;
      if (c.hold && g.canHold) {                                 // bandingkan dengan balok simpanan (atau balok berikutnya)
        const hid = g.hold !== null ? g.hold : g.queue[0], nxt = g.hold !== null ? g.queue[0] : g.queue[1];
        const B = this.candidates(hid, Tetris.PIECES[hid], hid === 0 ? -1 : 0, nxt);
        if (B.length && (!A.length || B[0].total > A[0].total + .05)) { list = B; hold = true; }
      }
      if (!list.length) return { rot: 0, x: g.cur.x, tx: g.cur.x, hold: false };
      const pick = Math.random() < c.mistake ? list[Math.floor(Math.random() * Math.min(c.topN, list.length))] : list[0];
      return Object.assign({}, pick, { hold });
    }

    // Dipanggil tiap frame; bot melakukan satu langkah tiap "tick"
    update(dt) {
      const g = this.g;
      if (g.over) return;
      this.t += dt;
      if (this.t < this.cfg.tick) return;
      this.t = 0;
      if (this.cur !== g.cur) {
        this.cur = g.cur; this.plan = this.think(); this.rots = 0; this.landed = false;
        if (this.plan.hold) { this.plan = null; this.cur = null; g.holdPiece(); return; }
      }
      const p = this.plan;
      if (this.rots < p.rot) { g.turn(1); this.rots++; return; }
      if (g.cur.x !== p.x && !this.landed) { if (!g.move(Math.sign(p.x - g.cur.x), 0)) g.hardDrop(); return; }
      if (p.tuck && !this.landed) { while (g.move(0, 1)); this.landed = true; return; }   // turun dulu sampai mendarat
      if (g.cur.x !== p.tx) { if (!g.move(Math.sign(p.tx - g.cur.x), 0)) g.hardDrop(); return; }   // lalu geser menyelip
      g.hardDrop();
    }
  }

  return { levels, Bot };
})();
