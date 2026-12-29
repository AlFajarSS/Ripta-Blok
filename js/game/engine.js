/* Mesin permainan (tanpa DOM): papan, balok, kontrol, skor, dan baris sampah (garbage).
   Dipakai oleh mode Solo (1 mesin) dan mode Bot (2 mesin: pemain & bot). */
(function () {
  const NAMES = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'];          // urutan sama dengan Tetris.COLORS
  const SHAPES = {
    I: [[0,0,0,0],[1,1,1,1],[0,0,0,0],[0,0,0,0]], O: [[1,1],[1,1]],
    T: [[0,1,0],[1,1,1],[0,0,0]], S: [[0,1,1],[1,1,0],[0,0,0]],
    Z: [[1,1,0],[0,1,1],[0,0,0]], J: [[1,0,0],[1,1,1],[0,0,0]], L: [[0,0,1],[1,1,1],[0,0,0]]
  };
  // Tendangan dinding SRS (Super Rotation System, standar Tetris modern). Sumbu Y panduan resmi ke ATAS.
  // Balok J, L, S, T, Z: tendangan = offset(asal) - offset(tujuan). Urutan arah: 0, R, 2, L.
  const OFF = [[[0,0],[0,0],[0,0],[0,0],[0,0]], [[0,0],[1,0],[1,-1],[0,2],[1,2]],
               [[0,0],[0,0],[0,0],[0,0],[0,0]], [[0,0],[-1,0],[-1,-1],[0,2],[-1,2]]];
  const I_KICKS = {
    '01': [[0,0],[-2,0],[1,0],[-2,-1],[1,2]], '10': [[0,0],[2,0],[-1,0],[2,1],[-1,-2]],
    '12': [[0,0],[-1,0],[2,0],[-1,2],[2,-1]], '21': [[0,0],[1,0],[-2,0],[1,-2],[-2,1]],
    '23': [[0,0],[2,0],[-1,0],[2,1],[-1,-2]], '32': [[0,0],[-2,0],[1,0],[-2,-1],[1,2]],
    '30': [[0,0],[1,0],[-2,0],[1,-2],[-2,1]], '03': [[0,0],[-1,0],[2,0],[-1,2],[2,-1]]
  };
  function kicksFor(id, from, to) {
    if (id === 1) return [[0, 0]];                              // balok O tidak butuh tendangan
    if (id === 0) return I_KICKS['' + from + to];
    return OFF[from].map((o, i) => [o[0] - OFF[to][i][0], o[1] - OFF[to][i][1]]);
  }
  const LINE_SCORE = [0, 100, 300, 500, 800];
  const ATTACK = [0, 0, 1, 2, 4];                              // baris sampah yang dikirim ke lawan
  // T-spin: skor & serangan menurut jumlah baris (0, 1, 2, 3). Mini hanya sampai 2 baris.
  const TSPIN_SCORE = { mini: [100, 200, 400], full: [400, 800, 1200, 1600] };
  const TSPIN_ATTACK = { mini: [0, 0, 1], full: [0, 2, 4, 6] };
  const PC_SCORE = [0, 800, 1200, 1800, 2000], PC_ATTACK = 8;   // Perfect Clear (papan kosong)
  const GARBAGE = 8;                                           // kode warna baris sampah di grid

  const rotate = m => m[0].map((_, i) => m.map(r => r[i]).reverse());
  const rotateL = m => m[0].map((_, i) => m.map(r => r[r.length - 1 - i]));      // putar berlawanan arah jarum jam
  const clone = m => m.map(r => r.slice());

  Tetris.PIECES = NAMES.map(n => SHAPES[n]);
  Tetris.rotate = rotate; Tetris.rotateL = rotateL;

  // Profil kecepatan: start = jeda awal (ms) tiap turun 1 kotak, factor = pengali per level (1 = tidak berubah),
  // min = batas tercepat, lock = jeda (ms) sebelum balok dikunci setelah menyentuh dasar.
  Tetris.PROFILES = {
    default: { name: 'Normal',  start: 800, factor: .93, min: 150, lock: 800 },     // Lawan Bot & LAN
    santai:  { name: 'Santai',  start: 800, factor: 1,   min: 800, lock: 1500 },    // kecepatan tetap
    mudah:   { name: 'Mudah',   start: 800, factor: .96, min: 300, lock: 1000 },    // naik pelan
    sulit:   { name: 'Sulit',   start: 700, factor: .90, min: 110, lock: 700 },     // naik lebih cepat
    extreme: { name: 'Extreme', start: 450, factor: .86, min: 45,  lock: 400 }      // sangat cepat
  };

  // Tingkat "bisa ditebaknya" urutan balok:
  //   bag = jumlah kantong 7 balok (1 = 7-bag, 2 = dua kantong diacak, 0 = tanpa kantong)
  //   chaos = peluang balok diambil acak murni (0 = selalu dari kantong, 1 = selalu acak murni)
  //   maxRun / starve = pengaman acak murni (maks. balok sama berturut-turut / paksa muncul setelah N pengambilan)
  Tetris.GENS = {
    bag7:   { bag: 1, chaos: 0 },                                  // paling mudah ditebak
    bag14:  { bag: 2, chaos: 0 },                                  // cukup bisa ditebak
    random: { bag: 0, chaos: 1, maxRun: 2, starve: 21 },           // sulit ditebak (Solo)
    wild:   { bag: 0, chaos: 1, maxRun: 3, starve: 40 },           // paling sulit ditebak
    ramp:   { bag: 2, chaos: 0, maxRun: 2, starve: 21 }            // Bermain Bersama: mulai sedang, makin sulit
  };
  Tetris.LAN_RAMP_MS = 180000;                                     // lama (ms) sampai Bermain Bersama mencapai tingkat sulit

  Tetris.Game = class {
    constructor(cols = 10, rows = 20, profile, gen) {
      this.gen = Object.assign({}, gen || Tetris.GENS.random);
      this.cols = cols; this.rows = rows; this.profile = profile || Tetris.PROFILES.default;
      this.onAttack = null; this.onOver = null; this.onLines = null; this.onGarbage = null; this.onBonus = null;
      this.reset();
    }

    reset() {
      this.grid = Array.from({ length: this.rows }, () => Array(this.cols).fill(0));
      this.bag = []; this.since = Array(7).fill(0); this.hist = []; this.queue = []; this.hold = null; this.canHold = true;
      this.score = 0; this.lines = 0; this.level = 1;
      this.over = false; this.pending = 0; this.acc = 0; this.combo = 0; this.boost = 0; this.b2b = false;
      this.spawn(this.pull());
    }

    // Kecepatan jatuh mengikuti profil (lihat Tetris.PROFILES)
    // boost = percepatan tambahan dari serangan batu (tiap 1 boost ≈ 3% lebih cepat, maksimal 15)
    get interval() {
      const p = this.profile;
      return Math.max(30, Math.max(p.min, p.start * Math.pow(p.factor, this.level - 1)) * Math.pow(.97, this.boost));
    }
    speedUp() { if (this.boost >= 15) return false; this.boost++; return true; }

    // Pengambilan balok sesuai tingkat bisa ditebak (lihat Tetris.GENS)
    draw() {
      const g = this.gen; let id;
      if (g.bag && Math.random() >= g.chaos) {                     // dari kantong: lebih bisa ditebak
        if (!this.bag.length) {
          for (let k = 0; k < g.bag; k++) this.bag.push(0, 1, 2, 3, 4, 5, 6);
          for (let i = this.bag.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [this.bag[i], this.bag[j]] = [this.bag[j], this.bag[i]]; }
        }
        id = this.bag.shift();
      } else {                                                     // acak murni + pengaman
        id = this.since.findIndex(n => n >= g.starve);
        if (id < 0) id = Math.floor(Math.random() * 7);
        const h = this.hist;
        while (h.length >= g.maxRun && h.slice(-g.maxRun).every(v => v === id)) id = Math.floor(Math.random() * 7);
      }
      this.since = this.since.map((n, i) => (i === id ? 0 : n + 1));
      this.hist.push(id); if (this.hist.length > 3) this.hist.shift();
      return id;
    }

    pull() {
      while (this.queue.length < 6) this.queue.push(this.draw());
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
      this.cur = { id, m, rot: 0, x: Math.floor((this.cols - m.length) / 2), y: id === 0 ? -1 : 0 };
      this.lastRot = false; this.kickIdx = -1;
      this.canHold = true;
      this.lockT = 0; this.resets = 0; this.lowY = this.cur.y; this.acc = 0;
      if (this.collide(m, this.cur.x, this.cur.y)) this.finish();
    }

    finish() { if (this.over) return; this.over = true; if (this.onOver) this.onOver(); }

    move(dx, dy) {
      if (this.over || this.collide(this.cur.m, this.cur.x + dx, this.cur.y + dy)) return false;
      this.cur.x += dx; this.cur.y += dy; this.lastRot = false;      // gerakan terakhir bukan memutar
      if (dy > 0 && this.cur.y > this.lowY) { this.lowY = this.cur.y; this.resets = 0; }
      if (dx) this.bump();
      return true;
    }
    // Menggeser/memutar saat sudah di dasar memperpanjang jeda kunci (maksimal 15 kali per posisi)
    bump() { if (this.lockT > 0 && this.resets < 15) { this.lockT = 0; this.resets++; } }
    grounded() { return this.collide(this.cur.m, this.cur.x, this.cur.y + 1); }
    turn(dir) {                                                 // dir: 1 = searah jarum jam, -1 = berlawanan
      if (this.over) return false;
      const c = this.cur, to = (c.rot + (dir < 0 ? 3 : 1)) % 4;
      const nm = dir < 0 ? rotateL(c.m) : rotate(c.m), ks = kicksFor(c.id, c.rot, to);
      for (let i = 0; i < ks.length; i++) {
        const nx = c.x + ks[i][0], ny = c.y - ks[i][1];         // Y panduan ke atas, papan ke bawah
        if (this.collide(nm, nx, ny)) continue;
        c.m = nm; c.x = nx; c.y = ny; c.rot = to;
        this.lastRot = true; this.kickIdx = i; this.bump();
        return true;
      }
      return false;
    }
    softDrop() { if (this.move(0, 1)) this.score += 1; }          // di dasar: menunggu jeda kunci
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
      if (this.grounded()) {                                       // jeda sebelum balok dikunci
        this.lockT += dt;
        if (this.lockT >= this.profile.lock) this.lock();
        return;
      }
      this.lockT = 0; this.acc += dt;
      for (let i = 0; i < 4 && this.acc >= this.interval && !this.over; i++) { this.acc -= this.interval; if (!this.move(0, 1)) break; }
      if (this.acc > this.interval) this.acc = 0;
    }

    // T-spin: balok T yang gerakan terakhirnya memutar dan >= 3 dari 4 sudut sekitarnya terisi (aturan 3 sudut)
    tspinKind() {
      const c = this.cur;
      if (c.id !== 2 || !this.lastRot) return null;
      const filled = (dx, dy) => {
        const x = c.x + dx, y = c.y + dy;
        return x < 0 || x >= this.cols || y >= this.rows || (y >= 0 && this.grid[y][x] !== 0);
      };
      const k = [filled(0, 0), filled(2, 0), filled(0, 2), filled(2, 2)];       // kiri-atas, kanan-atas, kiri-bawah, kanan-bawah
      if (k.filter(Boolean).length < 3) return null;
      const f = [[0, 1], [1, 3], [2, 3], [0, 2]][c.rot];                        // dua sudut di sisi yang ditunjuk balok T
      return (k[f[0]] && k[f[1]]) || this.kickIdx === 4 ? 'full' : 'mini';
    }

    lock() {
      const { m, x, y, id } = this.cur;
      const tspin = this.tspinKind();                           // dicek sebelum balok masuk ke papan
      for (let r = 0; r < m.length; r++) for (let c = 0; c < m[r].length; c++) {
        if (!m[r][c]) continue;
        if (y + r < 0) return this.finish();
        this.grid[y + r][x + c] = id + 1;
      }
      const rows = [];
      this.grid.forEach((row, r) => { if (row.every(v => v)) rows.push(r); });
      const n = rows.length;
      let data = null;
      if (n) {
        data = rows.map(r => this.grid[r].slice());
        this.grid = this.grid.filter((_, r) => !rows.includes(r));
        while (this.grid.length < this.rows) this.grid.unshift(Array(this.cols).fill(0));
      }

      // Skor: T-spin, Back-to-Back (x1,5 untuk Tetris/T-spin beruntun), Perfect Clear
      const pc = n > 0 && this.grid.every(row => row.every(v => !v));
      const difficult = n === 4 || (!!tspin && n > 0);
      const b2b = difficult && this.b2b;
      let pts = tspin ? TSPIN_SCORE[tspin][Math.min(n, tspin === 'mini' ? 2 : 3)] : LINE_SCORE[n];
      pts *= this.level;
      if (b2b) pts = Math.floor(pts * 1.5);
      if (pc) pts += PC_SCORE[n] * this.level;
      this.score += pts;
      if (n) { this.b2b = difficult; this.lines += n; this.level = Math.floor(this.lines / 10) + 1; }
      this.combo = n ? this.combo + 1 : 0;                      // kombo: baris hancur beruntun
      if (n && this.onLines) this.onLines(n, rows, data, this.combo);          // koin, efek, kombo
      if (this.onBonus && (tspin || pc || b2b || n === 4)) this.onBonus({ n, tspin, b2b, pc, combo: this.combo });

      // Serangan batu: baris + T-spin + Back-to-Back + kombo + Perfect Clear
      let out = tspin ? TSPIN_ATTACK[tspin][Math.min(n, tspin === 'mini' ? 2 : 3)] : ATTACK[n];
      if (n) out += (b2b ? 1 : 0) + (this.combo >= 2 ? Math.floor(this.combo / 2) : 0);
      if (pc) out += PC_ATTACK;
      if (out && this.pending) { const c = Math.min(out, this.pending); out -= c; this.pending -= c; }   // dibatalkan sampah yang masuk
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
