/* Mode Solo (v0.2) — papan 10x20, 7 balok, ghost, tahan, skor, level.
   Terdaftar di Tetris.features.solo; dipanggil dari tombol "Solo" di menu. */
(function () {
  const COLS = 10, ROWS = 20, CELL = 30;
  const NAMES = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'];          // urutan sama dengan Tetris.COLORS
  const SHAPES = {
    I: [[0,0,0,0],[1,1,1,1],[0,0,0,0],[0,0,0,0]], O: [[1,1],[1,1]],
    T: [[0,1,0],[1,1,1],[0,0,0]], S: [[0,1,1],[1,1,0],[0,0,0]],
    Z: [[1,1,0],[0,1,1],[0,0,0]], J: [[1,0,0],[1,1,1],[0,0,0]], L: [[0,0,1],[1,1,1],[0,0,0]]
  };
  const KICKS = [[0,0],[-1,0],[1,0],[-2,0],[2,0],[0,-1],[-1,-1],[1,-1]];
  const LINE_SCORE = [0, 100, 300, 500, 800];

  const S = {};                       // state permainan
  let root, ctx, holdCtx, nextCtx, msg, raf = 0, last = 0, acc = 0, active = false, padTimer;

  const rotate = m => m[0].map((_, i) => m.map(r => r[i]).reverse());
  const clone  = m => m.map(r => r.slice());
  const interval = () => Math.max(90, 800 - (S.level - 1) * 70);

  /* ---------- Tampilan (DOM) ---------- */
  function build() {
    root = document.createElement('section');
    root.id = 'solo';
    root.className = 'screen hide';
    root.innerHTML = `
      <div class="solo-wrap">
        <div class="solo-side">
          <div class="box"><h4>TAHAN</h4><canvas id="solo-hold" width="100" height="100"></canvas></div>
          <div class="box"><h4>SKOR</h4><div class="stat" id="s-score">0</div>
            <h4>BARIS</h4><div class="stat" id="s-lines">0</div>
            <h4>LEVEL</h4><div class="stat" id="s-level">1</div></div>
        </div>
        <div id="solo-board-wrap">
          <canvas id="solo-board" width="${COLS * CELL}" height="${ROWS * CELL}"></canvas>
          <div id="solo-msg"></div>
        </div>
        <div class="solo-side">
          <div class="box"><h4>BERIKUT</h4><canvas id="solo-next" width="100" height="100"></canvas></div>
          <div class="box"><h4>REKOR</h4><div class="stat" id="s-best">0</div></div>
          <div class="box keys">A/D ←/→ geser<br>W ↑ putar<br>S ↓ turun<br>SPASI jatuh<br>C tahan<br>P jeda<br>R ulang<br>ESC menu</div>
        </div>
      </div>
      <div class="pad">
        <button data-act="left">◀</button><button data-act="rotate">⟳</button><button data-act="right">▶</button>
        <button data-act="down">▼</button><button data-act="drop">⤓</button><button data-act="hold">H</button>
      </div>`;
    document.body.appendChild(root);

    ctx = Tetris.$('solo-board').getContext('2d');
    holdCtx = Tetris.$('solo-hold').getContext('2d');
    nextCtx = Tetris.$('solo-next').getContext('2d');
    msg = Tetris.$('solo-msg');

    // tombol layar sentuh
    root.querySelectorAll('[data-act]').forEach(b => {
      const run = () => { if (S.state === 'play') ACT[b.dataset.act](); };
      b.addEventListener('pointerdown', e => {
        e.preventDefault(); run();
        if (['left', 'right', 'down'].includes(b.dataset.act)) {
          clearInterval(padTimer); padTimer = setInterval(run, 110);
        }
      });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, () => clearInterval(padTimer)));
    });

    document.addEventListener('visibilitychange', () => { if (active && document.hidden) pause(); });
  }

  /* ---------- Logika permainan ---------- */
  function refillBag() {
    const b = [0, 1, 2, 3, 4, 5, 6];
    for (let i = 6; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
    S.bag.push(...b);
  }
  function pull() {
    while (S.queue.length < 5) { if (!S.bag.length) refillBag(); S.queue.push(S.bag.shift()); }
    return S.queue.shift();
  }

  function collide(m, x, y) {
    for (let r = 0; r < m.length; r++) for (let c = 0; c < m[r].length; c++) {
      if (!m[r][c]) continue;
      const nx = x + c, ny = y + r;
      if (nx < 0 || nx >= COLS || ny >= ROWS) return true;
      if (ny >= 0 && S.grid[ny][nx]) return true;
    }
    return false;
  }

  function spawn(id) {
    const m = clone(SHAPES[NAMES[id]]);
    S.cur = { id, m, x: Math.floor((COLS - m.length) / 2), y: id === 0 ? -1 : 0 };
    S.canHold = true;
    if (collide(m, S.cur.x, S.cur.y)) gameOver();
  }

  function move(dx, dy) {
    if (collide(S.cur.m, S.cur.x + dx, S.cur.y + dy)) return false;
    S.cur.x += dx; S.cur.y += dy; return true;
  }
  function turn() {
    const nm = rotate(S.cur.m);
    for (const [kx, ky] of KICKS) if (!collide(nm, S.cur.x + kx, S.cur.y + ky)) {
      S.cur.m = nm; S.cur.x += kx; S.cur.y += ky; return;
    }
  }
  function softDrop() { if (move(0, 1)) { S.score += 1; stats(); } else lock(); }
  function hardDrop() { let n = 0; while (move(0, 1)) n++; S.score += n * 2; lock(); }
  function hold() {
    if (!S.canHold) return;
    const id = S.cur.id;
    if (S.hold === null) { S.hold = id; spawn(pull()); }
    else { const h = S.hold; S.hold = id; spawn(h); }
    S.canHold = false;
  }

  function lock() {
    const { m, x, y } = S.cur;
    for (let r = 0; r < m.length; r++) for (let c = 0; c < m[r].length; c++) {
      if (!m[r][c]) continue;
      if (y + r < 0) return gameOver();
      S.grid[y + r][x + c] = S.cur.id + 1;
    }
    let cleared = 0;
    for (let r = ROWS - 1; r >= 0; r--) {
      if (S.grid[r].every(v => v)) { S.grid.splice(r, 1); S.grid.unshift(Array(COLS).fill(0)); cleared++; r++; }
    }
    if (cleared) {
      S.score += LINE_SCORE[cleared] * S.level;
      S.lines += cleared;
      S.level = Math.floor(S.lines / 10) + 1;
    }
    acc = 0;
    stats();
    spawn(pull());
  }

  function stats() {
    Tetris.$('s-score').textContent = S.score;
    Tetris.$('s-lines').textContent = S.lines;
    Tetris.$('s-level').textContent = S.level;
    Tetris.$('s-best').textContent = Math.max(S.best, S.score);
  }

  /* ---------- Status: main / jeda / selesai ---------- */
  function reset() {
    Object.assign(S, {
      grid: Array.from({ length: ROWS }, () => Array(COLS).fill(0)),
      bag: [], queue: [], hold: null, canHold: true,
      score: 0, lines: 0, level: 1, state: 'play', best: 0
    });
    try { S.best = +localStorage.getItem('tetris-solo-best') || 0; } catch (e) {}
    msg.classList.remove('on');
    acc = 0;
    spawn(pull());
    stats();
  }
  function showMsg(title, line, buttons) {
    msg.innerHTML = `<h2>${title}</h2>${line ? `<p>${line}</p>` : ''}` +
      buttons.map(([t, id]) => `<button class="btn" data-m="${id}">${t}</button>`).join('');
    msg.classList.add('on');
    msg.querySelectorAll('[data-m]').forEach(b => b.onclick = () => MSG[b.dataset.m]());
  }
  function pause()  { if (S.state !== 'play') return; S.state = 'pause'; showMsg('JEDA', '', [['Lanjut', 'resume'], ['Ulang', 'restart'], ['Keluar', 'exit']]); }
  function resume() { if (S.state !== 'pause') return; S.state = 'play'; msg.classList.remove('on'); }
  function gameOver() {
    S.state = 'over';
    if (S.score > S.best) { S.best = S.score; try { localStorage.setItem('tetris-solo-best', S.best); } catch (e) {} }
    stats();
    showMsg('GAME OVER', 'Skor: ' + S.score, [['Main Lagi', 'restart'], ['Keluar', 'exit']]);
  }
  const MSG = { resume, restart: () => reset(), exit: () => stop() };
  const ACT = { left: () => move(-1, 0), right: () => move(1, 0), down: softDrop, rotate: turn, drop: hardDrop, hold };

  /* ---------- Gambar ---------- */
  // Satu-satunya tempat menggambar kotak -> nanti dipakai Toko untuk skin balok
  function drawCell(g, x, y, s, color, alpha) {
    g.globalAlpha = alpha || 1;
    g.fillStyle = color; g.fillRect(x, y, s, s);
    g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(x, y, s, 3); g.fillRect(x, y, 3, s);
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x, y + s - 3, s, 3); g.fillRect(x + s - 3, y, 3, s);
    g.globalAlpha = 1;
  }
  function preview(g, id) {
    g.clearRect(0, 0, 100, 100);
    if (id === null) return;
    const m = SHAPES[NAMES[id]], s = 22;
    let r0 = 9, r1 = -1, c0 = 9, c1 = -1;
    m.forEach((row, r) => row.forEach((v, c) => { if (v) { r0 = Math.min(r0, r); r1 = Math.max(r1, r); c0 = Math.min(c0, c); c1 = Math.max(c1, c); } }));
    const ox = (100 - (c1 - c0 + 1) * s) / 2, oy = (100 - (r1 - r0 + 1) * s) / 2;
    m.forEach((row, r) => row.forEach((v, c) => { if (v) drawCell(g, ox + (c - c0) * s, oy + (r - r0) * s, s, Tetris.COLORS[id]); }));
  }
  function draw() {
    ctx.clearRect(0, 0, COLS * CELL, ROWS * CELL);
    ctx.strokeStyle = 'rgba(255,255,255,.05)';
    for (let i = 1; i < COLS; i++) { ctx.beginPath(); ctx.moveTo(i * CELL, 0); ctx.lineTo(i * CELL, ROWS * CELL); ctx.stroke(); }
    for (let i = 1; i < ROWS; i++) { ctx.beginPath(); ctx.moveTo(0, i * CELL); ctx.lineTo(COLS * CELL, i * CELL); ctx.stroke(); }

    S.grid.forEach((row, r) => row.forEach((v, c) => { if (v) drawCell(ctx, c * CELL, r * CELL, CELL, Tetris.COLORS[v - 1]); }));

    if (S.state !== 'over' && S.cur) {
      let gy = S.cur.y; while (!collide(S.cur.m, S.cur.x, gy + 1)) gy++;          // bayangan (ghost)
      S.cur.m.forEach((row, r) => row.forEach((v, c) => {
        if (!v) return;
        if (gy + r >= 0) drawCell(ctx, (S.cur.x + c) * CELL, (gy + r) * CELL, CELL, Tetris.COLORS[S.cur.id], .22);
        if (S.cur.y + r >= 0) drawCell(ctx, (S.cur.x + c) * CELL, (S.cur.y + r) * CELL, CELL, Tetris.COLORS[S.cur.id]);
      }));
    }
    preview(holdCtx, S.hold);
    preview(nextCtx, S.queue[0] === undefined ? null : S.queue[0]);
  }

  function loop(t) {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(100, t - last); last = t;
    if (S.state === 'play') {
      acc += dt;
      if (acc >= interval()) { acc = 0; if (!move(0, 1)) lock(); }
    }
    draw();
  }

  /* ---------- Keyboard ---------- */
  function onKey(e) {
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(k)) e.preventDefault();
    if (k === 'Escape' || k === 'p') { if (e.repeat) return; S.state === 'play' ? pause() : resume(); return; }
    if (k === 'r') { if (!e.repeat) reset(); return; }
    if (S.state !== 'play') return;
    switch (k) {
      case 'a': case 'ArrowLeft':  move(-1, 0); break;
      case 'd': case 'ArrowRight': move(1, 0); break;
      case 's': case 'ArrowDown':  softDrop(); break;
      case 'w': case 'ArrowUp':    if (!e.repeat) turn(); break;
      case ' ':                    if (!e.repeat) hardDrop(); break;
      case 'c': case 'Shift':      if (!e.repeat) hold(); break;
    }
  }

  /* ---------- Masuk / keluar ---------- */
  function start() {
    if (!root) build();
    Tetris.$('menu').classList.add('hide');
    root.classList.remove('hide');
    reset();
    active = true; last = performance.now();
    document.addEventListener('keydown', onKey);
    cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
  }
  function stop() {
    active = false;
    cancelAnimationFrame(raf);
    clearInterval(padTimer);
    document.removeEventListener('keydown', onKey);
    root.classList.add('hide');
    Tetris.menu.show();
    Tetris.menu.showModes();
  }

  Tetris.features.solo = { start, stop };
})();
