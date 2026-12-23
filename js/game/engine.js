/* Mesin permainan (tanpa DOM): papan, balok, kontrol, skor, dan baris sampah (garbage).
   Dipakai oleh mode Solo (1 mesin) dan mode Bot (2 mesin: pemain & bot). */
(function () {
  const NAMES = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'];          // urutan sama dengan Tetris.COLORS
  const SHAPES = {
    I: [[0,0,0,0],[1,1,1,1],[0,0,0,0],[0,0,0,0]], O: [[1,1],[1,1]],
    T: [[0,1,0],[1,1,1],[0,0,0]], S: [[0,1,1],[1,1,0],[0,0,0]],
    Z: [[1,1,0],[0,1,1],[0,0,0]], J: [[1,0,0],[1,1,1],[0,0,0]], L: [[0,0,1],[1,1,1],[0,0,0]]
  };
  const KICKS = [[0,0],[-1,0],[1,0],[-2,0],[2,0],[0,-1],[-1,-1],[1,-1]];
  const LINE_SCORE = [0, 100, 300, 500, 800];
  const ATTACK = [0, 0, 1, 2, 4];                              // baris sampah yang dikirim ke lawan
  const GARBAGE = 8;                                           // kode warna baris sampah di grid

  const rotate = m => m[0].map((_, i) => m.map(r => r[i]).reverse());
  const clone = m => m.map(r => r.slice());

  Tetris.PIECES = NAMES.map(n => SHAPES[n]);
  Tetris.rotate = rotate;

  Tetris.Game = class {
    constructor(cols = 10, rows = 20) {
      this.cols = cols; this.rows = rows;
      this.onAttack = null; this.onOver = null; this.onLines = null; this.onGarbage = null;
      this.reset();
    }

    reset() {
      this.grid = Array.from({ length: this.rows }, () => Array(this.cols).fill(0));
      this.bag = []; this.queue = []; this.hold = null; this.canHold = true;
      this.score = 0; this.lines = 0; this.level = 1;
      this.over = false; this.pending = 0; this.acc = 0; this.combo = 0;
      this.spawn(this.pull());
    }

    // Naik pelan: tiap level sekitar 7% lebih cepat (level 5 ≈ 600ms, level 10 ≈ 417ms, minimal 150ms)
    get interval() { return Math.max(150, 800 * Math.pow(.93, this.level - 1)); }

    pull() {
      while (this.queue.length < 5) {
        if (!this.bag.length) {
          const b = [0, 1, 2, 3, 4, 5, 6];
          for (let i = 6; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
          this.bag.push(...b);
        }
        this.queue.push(this.bag.shift());
      }
      return this.queue.shift();
    }

    collide(m, x, y) {
      for (let r = 0; r < m.length; r++) for (let c = 0; c < m[r].length; c++) {
        if (!m[r][c]) continue;
        const nx = x + c, ny = y + r;
        if (nx < 0 || nx >= this.cols || ny >= this.rows) return true;
        if (ny >= 0 && this.grid[ny][nx]) return true;
      }
      return false;
    }

    spawn(id) {
      const m = clone(Tetris.PIECES[id]);
      this.cur = { id, m, x: Math.floor((this.cols - m.length) / 2), y: id === 0 ? -1 : 0 };
      this.canHold = true;
      if (this.collide(m, this.cur.x, this.cur.y)) this.finish();
    }

    finish() { if (this.over) return; this.over = true; if (this.onOver) this.onOver(); }

    move(dx, dy) {
      if (this.over || this.collide(this.cur.m, this.cur.x + dx, this.cur.y + dy)) return false;
      this.cur.x += dx; this.cur.y += dy; return true;
    }
    turn() {
      if (this.over) return;
      const nm = rotate(this.cur.m);
      for (const [kx, ky] of KICKS) if (!this.collide(nm, this.cur.x + kx, this.cur.y + ky)) {
        this.cur.m = nm; this.cur.x += kx; this.cur.y += ky; return;
      }
    }
    softDrop() { if (this.move(0, 1)) this.score += 1; else this.lock(); }
    hardDrop() { let n = 0; while (this.move(0, 1)) n++; this.score += n * 2; this.lock(); }
    holdPiece() {
      if (this.over || !this.canHold) return;
      const id = this.cur.id;
      if (this.hold === null) { this.hold = id; this.spawn(this.pull()); }
      else { const h = this.hold; this.hold = id; this.spawn(h); }
      this.canHold = false;
    }
    ghostY() { let y = this.cur.y; while (!this.collide(this.cur.m, this.cur.x, y + 1)) y++; return y; }

    // Gravitasi: panggil tiap frame dengan selisih waktu (ms)
    tick(dt) {
      if (this.over) return;
      this.acc += dt;
      if (this.acc >= this.interval) { this.acc = 0; if (!this.move(0, 1)) this.lock(); }
    }

    lock() {
      const { m, x, y, id } = this.cur;
      for (let r = 0; r < m.length; r++) for (let c = 0; c < m[r].length; c++) {
        if (!m[r][c]) continue;
        if (y + r < 0) return this.finish();
        this.grid[y + r][x + c] = id + 1;
      }
      const rows = [];
      this.grid.forEach((row, r) => { if (row.every(v => v)) rows.push(r); });
      const n = rows.length;
      if (n) {
        const data = rows.map(r => this.grid[r].slice());
        this.grid = this.grid.filter((_, r) => !rows.includes(r));
        while (this.grid.length < this.rows) this.grid.unshift(Array(this.cols).fill(0));
        if (this.onLines) this.onLines(n, rows, data, this.combo + 1);   // koin, efek, kombo
      }
      if (n) { this.score += LINE_SCORE[n] * this.level; this.lines += n; this.level = Math.floor(this.lines / 10) + 1; }

      this.combo = n ? this.combo + 1 : 0;                      // kombo: baris hancur beruntun
      let out = ATTACK[n] + (n && this.combo >= 2 ? Math.floor(this.combo / 2) : 0);                                      // serangan: dibatalkan dulu oleh sampah yang masuk
      if (out && this.pending) { const c = Math.min(out, this.pending); out -= c; this.pending -= c; }
      if (out && this.onAttack) this.onAttack(out);

      this.acc = 0;
      if (!n && this.pending) { this.addGarbage(this.pending); this.pending = 0; }
      if (!this.over) this.spawn(this.pull());
    }

    addGarbage(k) {
      const hole = Math.floor(Math.random() * this.cols);
      for (let i = 0; i < k; i++) {
        if (this.grid[0].some(v => v)) return this.finish();
        this.grid.shift();
        const row = Array(this.cols).fill(GARBAGE); row[hole] = 0;
        this.grid.push(row);
      }
      if (this.onGarbage) this.onGarbage(k);
    }
  };
})();
