/* Layar permainan untuk Solo & Bot: membuat tampilan, membaca tombol, menjalankan loop. */
Tetris.session = (function () {
  const $ = Tetris.$;
  let root, pctx, bctx, holdCtx, nextCtx, msg, meter, raf = 0, last = 0, statT = 0, padTimer;
  let P, B, bot, mode, cfg, state = 'play', active = false, fxList = [], earned = 0, rise = { p: 0, b: 0 };
  let opp = null, lanMenu = false, sendT = 0, profile = Tetris.PROFILES.default, diff = 'mudah';        // khusus mode LAN

  function build() {
    root = document.createElement('section');
    root.id = 'game'; root.className = 'screen hide';
    root.innerHTML = `
      <div class="g-wrap">
        <div class="g-side">
          <div class="box"><h4>TAHAN</h4><canvas id="g-hold" width="100" height="100"></canvas></div>
          <div class="box"><h4>SKOR</h4><div class="stat" id="s-score">0</div>
            <h4>BARIS</h4><div class="stat" id="s-lines">0</div>
            <h4>LEVEL</h4><div class="stat" id="s-level">1</div>
            <h4>TEMPO</h4><div class="stat" id="s-speed">x1.0</div>
            <h4>KOIN</h4><div class="stat" id="s-coins">0</div></div>
        </div>
        <div class="g-board">
          <canvas id="g-p" width="300" height="600"></canvas>
          <div id="g-meter"><i></i></div>
          <div id="g-msg"></div>
        </div>
        <div class="g-side">
          <div class="box"><h4>BERIKUT</h4><canvas id="g-next" width="100" height="100"></canvas></div>
          <div class="box solo-only"><h4 id="best-title">REKOR</h4><div class="stat" id="s-best">0</div></div>
          <div class="box keys">A/D ←/→ geser<br>W ↑ putar<br>S ↓ turun<br>SPASI jatuh<br>C tahan<br>P/ESC jeda</div>
        </div>
        <div class="g-bot">
          <h4 id="g-botname">BOT</h4>
          <canvas id="g-b" width="300" height="600"></canvas>
          <div class="stat" id="b-lines">BARIS 0</div>
        </div>
      </div>
      <div class="pad">
        <button data-act="left">◀</button><button data-act="rotate">⟳</button><button data-act="right">▶</button>
        <button data-act="down">▼</button><button data-act="drop">⤓</button><button data-act="hold">H</button>
      </div>`;
    document.body.appendChild(root);

    pctx = $('g-p').getContext('2d'); bctx = $('g-b').getContext('2d');
    holdCtx = $('g-hold').getContext('2d'); nextCtx = $('g-next').getContext('2d');
    msg = $('g-msg'); meter = $('g-meter').firstChild;

    root.querySelectorAll('[data-act]').forEach(b => {          // tombol layar sentuh
      const run = () => { if (state === 'play' && !lanMenu) ACT[b.dataset.act](); };
      b.addEventListener('pointerdown', e => {
        e.preventDefault(); run();
        if (['left', 'right', 'down'].includes(b.dataset.act)) { clearInterval(padTimer); padTimer = setInterval(run, 110); }
      });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, () => clearInterval(padTimer)));
    });
    document.addEventListener('visibilitychange', () => { if (active && document.hidden && mode !== 'lan') pause(); });
  }

  /* ---------- Status ---------- */
  function reset() {
    P = new Tetris.Game(10, 20, profile); state = 'play'; msg.classList.remove('on');
    P.onOver = () => { if (mode === 'lan') Tetris.net.send({ t: 'over' }); end(false); };
    fxList = []; earned = 0; rise = { p: 0, b: 0 };
    P.onGarbage = k => { rise.p = k * Tetris.render.CELL; versusSpeedUp(true); };
    P.onLines = (n, rows, data, combo) => {                           // 10 koin per baris + efek hancur
      earned += n * 10; Tetris.save.addCoins(n * 10);
      Tetris.fx.add(fxList, rows, data, Tetris.save.data.equip.fx, Tetris.render.CELL);
      Tetris.sfx.play('clear', n);
      if (combo >= 2) { const r = $('g-p').getBoundingClientRect(); floatText(r.left + r.width / 2, r.top + 60, 'KOMBO x' + combo, false); }
      stats();
    };
    P.best = 0; try { P.best = +localStorage.getItem(bestKey()) || 0; } catch (e) {}
    if (mode === 'bot') {
      B = new Tetris.Game(); bot = new Tetris.AI.Bot(B, cfg);
      P.onAttack = n => { B.pending += n; Tetris.sfx.play('attack', n); attackFx($('g-p'), $('g-b'), n, false); };
      B.onAttack = n => { P.pending += n; Tetris.sfx.play('hit', n);    attackFx($('g-b'), $('g-p'), n, true); };
      B.onOver = () => end(true);
      B.onGarbage = k => { rise.b = k * Tetris.render.CELL; versusSpeedUp(false); };
      $('g-botname').textContent = 'BOT ' + cfg.name.toUpperCase();
    } else if (mode === 'lan') {
      B = new Tetris.Game(); bot = null;                       // B hanya wadah data papan lawan (diterima lewat jaringan)
      lanMenu = false;
      P.onAttack = n => { Tetris.net.send({ t: 'atk', n }); Tetris.sfx.play('attack', n); attackFx($('g-p'), $('g-b'), n, false); };
      $('g-botname').textContent = (opp ? opp.name : 'LAWAN').toUpperCase();
    } else { B = bot = null; }
    stats();
  }

  const bestKey = () => 'tetris-solo-best' + (mode === 'solo' ? '-' + diff : '');   // rekor terpisah tiap tingkat

  function stats() {
    $('s-score').textContent = P.score; $('s-lines').textContent = P.lines; $('s-level').textContent = P.level;
    $('s-speed').textContent = 'x' + (P.profile.start / P.interval).toFixed(2);
    $('s-coins').textContent = Tetris.save.data.coins;
    Tetris.music.setLevel(P.profile.factor < 1 ? P.level : 1);      // Santai: tempo musik tetap
    $('s-best').textContent = Math.max(P.best, P.score);
    if (B) $('b-lines').textContent = 'BARIS ' + B.lines;
    meter.style.height = Math.min(100, P.pending * 8) + '%';
  }

  function showMsg(title, line, buttons) {
    msg.innerHTML = `<h2>${title}</h2>${line ? `<p>${line}</p>` : ''}` +
      buttons.map(([t, id]) => `<button class="btn" data-m="${id}">${t}</button>`).join('');
    msg.classList.add('on');
    msg.querySelectorAll('[data-m]').forEach(b => b.onclick = () => MSG[b.dataset.m]());
  }
  function pause()  {
    if (state !== 'play') return;
    if (mode === 'lan') {                                      // di LAN permainan tidak bisa dijeda
      lanMenu = true; showMsg('KELUAR?', 'Pertandingan tetap berjalan', [['Lanjut', 'lanresume'], ['Keluar (kalah)', 'exit']]); return;
    }
    state = 'pause'; showMsg('JEDA', '', [['Lanjut', 'resume'], ['Ulang', 'restart'], ['Keluar', 'exit']]); }
  function resume() { if (state !== 'pause') return; state = 'play'; msg.classList.remove('on'); }
  function end(win) {
    if (state === 'over') return;
    state = 'over';
    Tetris.sfx.play(mode !== 'solo' && win ? 'win' : 'over');
    if (mode === 'solo') {
      if (P.score > P.best) { P.best = P.score; try { localStorage.setItem(bestKey(), P.best); } catch (e) {} }
      showMsg('GAME OVER', 'Skor: ' + P.score + '<br>Koin: +' + earned, [['Main Lagi', 'restart'], ['Keluar', 'exit']]);
    } else {
      showMsg(win ? 'KAMU MENANG!' : 'KAMU KALAH', 'Skor: ' + P.score + '<br>Koin: +' + earned,
        mode === 'lan' ? [['Main Lagi', 'rematch'], ['Keluar', 'exit']] : [['Main Lagi', 'restart'], ['Keluar', 'exit']]);
    }
    stats();
  }
  function dropIt() { P.hardDrop(); Tetris.sfx.play('drop'); }

  // Efek serangan: peluru pixel terbang dari papan penyerang ke papan target, lalu target bergetar
  function attackFx(fromEl, toEl, n, toPlayer) {
    const a = fromEl.getBoundingClientRect(), b = toEl.getBoundingClientRect();
    const ax = a.left + a.width / 2, ay = a.top + a.height / 2, bx = b.left + b.width / 2, by = b.top + b.height / 2;
    const count = Math.min(n, 4) + 2;
    for (let i = 0; i < count; i++) {
      const s = document.createElement('i'); s.className = 'shot';
      s.style.left = ax + 'px'; s.style.top = ay + 'px';
      document.body.appendChild(s);
      const dx = bx - ax + (Math.random() - .5) * 50, dy = by - ay + (Math.random() - .5) * 120;
      const an = s.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${dx}px,${dy}px) scale(.6)`, opacity: .9 }],
        { duration: 400 + i * 40, delay: i * 50, easing: 'ease-in' });
      an.onfinish = () => { s.remove(); if (i === 0) hit(toEl, bx, by, n, toPlayer); };
    }
  }
  function hit(el, x, y, n, bad) {
    el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit');
    setTimeout(() => el.classList.remove('hit'), 320);
    floatText(x, y, bad ? 'AWAS! BATU +' + n : 'BATU +' + n, bad);
  }
  function floatText(x, y, text, bad) {
    const t = document.createElement('div');
    t.className = 'atk' + (bad ? ' bad' : ''); t.textContent = text;
    t.style.left = x + 'px'; t.style.top = y + 'px';
    document.body.appendChild(t); setTimeout(() => t.remove(), 950);
  }

  // Saat ada pemain terkena batu, kecepatan jatuh KEDUA pemain naik sedikit (Bot & Bermain Bersama)
  function versusSpeedUp(self) {
    if (mode === 'solo') return;
    const up = P.speedUp();
    if (bot) B.speedUp();                                      // lawan bot ikut lebih cepat
    if (mode === 'lan' && self) Tetris.net.send({ t: 'gb' });  // kabari lawan: kecepatannya ikut naik
    if (up) speedFx();
  }
  function speedFx() {
    const r = $('g-p').getBoundingClientRect();
    floatText(r.left + r.width / 2, r.top + 110, 'LEBIH CEPAT!', true);
  }

  // ---------- Mode LAN: data dari / ke lawan ----------
  function sendState() {
    Tetris.net.send({ t: 'st', g: P.grid, c: { id: P.cur.id, m: P.cur.m, x: P.cur.x, y: P.cur.y }, l: P.lines });
  }
  function onNet(m) {
    if (!B || mode !== 'lan') return;
    switch (m.t) {
      case 'st':   B.grid = m.g; B.cur = m.c; B.lines = m.l; break;
      case 'atk':  P.pending += m.n; Tetris.sfx.play('hit', m.n); attackFx($('g-b'), $('g-p'), m.n, true); break;
      case 'gb':   if (P.speedUp()) speedFx(); break;           // lawan terkena batu
      case 'over': end(true); break;
      case 'left':
        if (state === 'play') { end(true); showMsg('KAMU MENANG!', 'Lawan keluar dari pertandingan', [['Keluar', 'exit']]); }
        else showMsg('LAWAN KELUAR', '', [['Keluar', 'exit']]);
        break;
      case 'lost': state = 'over'; showMsg('KONEKSI TERPUTUS', 'Periksa koneksi jaringan', [['Keluar', 'exit']]); break;
      case 'rematchreq': Tetris.ui.toast('Lawan mengajak main lagi'); break;
      case 'start': if (state === 'over') reset(); break;
    }
  }

  const MSG = {
    resume, restart: () => reset(), exit: () => stop(),
    lanresume: () => { lanMenu = false; msg.classList.remove('on'); },
    rematch: () => { Tetris.net.send({ t: 'rematch' }); showMsg('MENUNGGU LAWAN…', 'Lawan juga harus menekan Main Lagi', [['Keluar', 'exit']]); }
  };
  const ACT = {
    left: () => P.move(-1, 0), right: () => P.move(1, 0), down: () => P.softDrop(),
    rotate: () => P.turn(), drop: () => dropIt(), hold: () => P.holdPiece()
  };

  /* ---------- Loop & keyboard ---------- */
  function loop(t) {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(100, t - last); last = t;
    if (state === 'play') {
      P.tick(dt);
      if (bot) { bot.update(dt); B.tick(dt); }
      if (mode === 'lan' && (sendT += dt) > 60) { sendT = 0; sendState(); }
    }
    rise.p = Math.max(0, rise.p - dt * .25); rise.b = Math.max(0, rise.b - dt * .25);
    Tetris.render.board(pctx, P, rise.p);
    Tetris.fx.step(fxList, dt); Tetris.fx.draw(pctx, fxList);
    if (B) Tetris.render.board(bctx, B, rise.b);
    Tetris.render.preview(holdCtx, P.hold);
    Tetris.render.preview(nextCtx, P.queue[0]);
    if ((statT += dt) > 100) { statT = 0; stats(); }
  }

  function onKey(e) {
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(k)) e.preventDefault();
    if (k === 'Escape' || k === 'p') {
      if (e.repeat) return;
      if (mode === 'lan') { if (lanMenu) MSG.lanresume(); else pause(); return; }
      state === 'play' ? pause() : resume(); return;
    }
    if (state !== 'play' || lanMenu) return;
    switch (k) {
      case 'a': case 'ArrowLeft':  P.move(-1, 0); break;
      case 'd': case 'ArrowRight': P.move(1, 0); break;
      case 's': case 'ArrowDown':  P.softDrop(); break;
      case 'w': case 'ArrowUp':    if (!e.repeat) P.turn(); break;
      case ' ':                    if (!e.repeat) dropIt(); break;
      case 'c': case 'Shift':      if (!e.repeat) P.holdPiece(); break;
    }
  }

  /* ---------- Masuk / keluar ---------- */
  function start(opts) {
    if (!root) build();
    mode = opts.mode; cfg = Tetris.AI.levels[opts.level]; opp = opts.opp || null;
    diff = opts.diff || 'mudah';
    profile = (mode === 'solo' && Tetris.PROFILES[diff]) || Tetris.PROFILES.default;
    root.classList.toggle('vs', mode !== 'solo');
    root.querySelector('.g-board').className = 'g-board fr-' + Tetris.save.data.equip.frame;   // bingkai dari Toko
    $('menu').classList.add('hide');
    root.classList.remove('hide');
    Tetris.music.play('game');
    reset();
    $('best-title').textContent = mode === 'solo' ? 'REKOR ' + profile.name.toUpperCase() : 'REKOR';
    active = true; last = performance.now();
    document.addEventListener('keydown', onKey);
    cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
  }
  function stop() {
    active = false; cancelAnimationFrame(raf); clearInterval(padTimer);
    document.removeEventListener('keydown', onKey);
    root.classList.add('hide');
    if (mode === 'lan') { Tetris.features.lan.leaveMatch(); Tetris.features.lan.backToLobby(); return; }
    Tetris.menu.show(); Tetris.menu.showModes();
  }

  return { start, stop, onNet, isActive: () => active, debug: () => ({ P, B }) };
})();
