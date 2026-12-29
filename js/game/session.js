/* Layar permainan untuk Solo, Bot, dan Bermain Bersama (2-6 pemain): membuat tampilan, membaca tombol, menjalankan loop. */
Tetris.session = (function () {
  const $ = Tetris.$;
  let root, pctx, bctx, holdCtx, nextCtx, msg, meter, raf = 0, last = 0, statT = 0, padTimer;
  let P, B, bot, mode, cfg, state = 'play', active = false, fxList = [], earned = 0, rise = { p: 0, b: 0 };
  let peers = [], players = [], selfId = null, lanMenu = false, sendT = 0, profile = Tetris.PROFILES.default, diff = 'mudah', rampT = 0;        // khusus mode LAN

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
            <div class="vs-only"><h4>ACAK</h4><div class="stat" id="s-gen">-</div></div>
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
          <div class="box keys" id="g-keys"></div>
        </div>
        <div class="g-bot">
          <h4 id="g-botname">BOT</h4>
          <canvas id="g-b" width="300" height="600"></canvas>
          <div class="stat" id="b-lines">BARIS 0</div>
        </div>
        <div class="g-opps" id="g-opps"></div>
      </div>
      <div id="g-result">
        <div class="res-box">
          <h3>HASIL PERTANDINGAN</h3>
          <div id="res-list"></div>
          <div id="res-note"></div>
          <div class="res-btns">
            <button class="btn" data-m="rematch">Main Lagi</button>
            <button class="btn back" data-m="exit">Kembali</button>
          </div>
        </div>
      </div>
      <div class="pad">
        <button data-act="left">◀</button><button data-act="rotateL">⟲</button><button data-act="rotate">⟳</button><button data-act="right">▶</button>
        <button data-act="down">▼</button><button data-act="drop">⤓</button><button data-act="hold">H</button>
      </div>`;
    document.body.appendChild(root);

    pctx = $('g-p').getContext('2d'); bctx = $('g-b').getContext('2d');
    holdCtx = $('g-hold').getContext('2d'); nextCtx = $('g-next').getContext('2d');
    msg = $('g-msg'); meter = $('g-meter').firstChild;
    root.querySelectorAll('#g-result [data-m]').forEach(b => { b.onclick = () => MSG[b.dataset.m](); });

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
    rampT = 0;
    P = new Tetris.Game(10, 20, profile, Tetris.GENS[genName()]); P.own = true; state = 'play'; msg.classList.remove('on'); $('g-result').classList.remove('on');
    P.onOver = () => { if (mode === 'lan') { Tetris.net.send({ t: 'over', s: P.score }); eliminated(); } else end(false); };
    fxList = []; earned = 0; rise = { p: 0, b: 0 };
    P.onGarbage = k => { rise.p = k * Tetris.render.CELL; versusSpeedUp(true); };
    P.onBonus = info => {                                      // T-spin, Back-to-Back, Perfect Clear, Tetris
      const r = $('g-p').getBoundingClientRect(), cx = r.left + r.width / 2; let y = r.top + 130;
      const say = t => { floatText(cx, y, t, false); y += 22; }, names = ['', 'SINGLE', 'DOUBLE', 'TRIPLE'];
      if (info.tspin) say((info.tspin === 'mini' ? 'T-SPIN MINI' : 'T-SPIN') + (info.n ? ' ' + names[info.n] : ''));
      else if (info.n === 4) say('TETRIS');
      if (info.b2b) say('BACK-TO-BACK');
      if (info.pc) say('PERFECT CLEAR!');
      Tetris.sfx.play(info.pc ? 'pc' : 'special');
    };
    P.onLines = (n, rows, data, combo) => {                           // 10 koin per baris + efek hancur
      earned += n * 10; Tetris.save.addCoins(n * 10);
      Tetris.fx.add(fxList, rows, data, Tetris.save.data.equip.fx, Tetris.render.CELL);
      Tetris.sfx.play('clear', n);
      if (combo >= 2) { const r = $('g-p').getBoundingClientRect(); floatText(r.left + r.width / 2, r.top + 60, 'KOMBO x' + combo, false); }
      stats();
    };
    P.best = 0; try { P.best = +localStorage.getItem(bestKey()) || 0; } catch (e) {}
    if (mode === 'bot') {
      B = new Tetris.Game(10, 20, undefined, Tetris.GENS[cfg.gen]); bot = new Tetris.AI.Bot(B, cfg);
      P.onAttack = n => { B.pending += n; Tetris.sfx.play('attack', n); attackFx($('g-p'), $('g-b'), n, false); };
      B.onAttack = n => { P.pending += n; Tetris.sfx.play('hit', n);    attackFx($('g-b'), $('g-p'), n, true); };
      B.onOver = () => end(true);
      B.onGarbage = k => { rise.b = k * Tetris.render.CELL; versusSpeedUp(false); };
      $('g-botname').textContent = 'BOT ' + cfg.name.toUpperCase();
    } else if (mode === 'lan') {
      B = bot = null; lanMenu = false; buildPeers();           // papan lawan = wadah data dari jaringan
      P.onAttack = n => {                                      // serangan dikirim ke satu lawan yang masih hidup
        const t = pickTarget(); if (!t) return;
        Tetris.net.send({ t: 'atk', n, to: t.id }); Tetris.sfx.play('attack', n); attackFx($('g-p'), t.canvas, n, false);
      };
    } else { B = bot = null; }
    stats();
  }

  // Tingkat sulitnya menebak balok: Bot mengikuti kesulitan, Bermain Bersama naik seiring waktu, Solo acak murni
  const genName = () => (mode === 'bot' ? cfg.gen : mode === 'lan' ? 'ramp' : 'random');
  function genLabel() {
    const g = P.gen;
    if (g.bag === 1) return 'MUDAH';
    if (g.bag === 2) return g.chaos < .5 ? 'SEDANG' : 'SULIT';
    return g.maxRun >= 3 ? 'EKSTRIM' : 'SULIT';
  }

  const bestKey = () => 'tetris-solo-best' + (mode === 'solo' ? '-' + diff : '');   // rekor terpisah tiap tingkat

  function stats() {
    $('s-score').textContent = P.score; $('s-lines').textContent = P.lines; $('s-level').textContent = P.level;
    $('s-speed').textContent = 'x' + (P.profile.start / P.interval).toFixed(2);
    $('s-gen').textContent = genLabel();
    $('s-coins').textContent = Tetris.save.data.coins;
    Tetris.music.setLevel(P.profile.factor < 1 ? P.level : 1);      // Santai: tempo musik tetap
    $('s-best').textContent = Math.max(P.best, P.score);
    if (B) $('b-lines').textContent = 'BARIS ' + B.lines;
    peers.forEach(p => { p.stat.textContent = 'POIN ' + p.score; });
    meter.style.height = Math.min(100, P.pending * 8) + '%';
  }

  function showMsg(title, line, buttons) {
    msg.innerHTML = `<h2>${title}</h2>${line ? `<p>${line}</p>` : ''}` +
      buttons.map(([t, id]) => `<button class="btn" data-m="${id}">${t}</button>`).join('');
    msg.classList.add('on');
    msg.querySelectorAll('[data-m]').forEach(b => b.onclick = () => MSG[b.dataset.m]());
  }
  function pause()  {
    releaseAll();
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

  // ---------- Bermain Bersama (2-6 pemain) ----------
  function sendState() {
    Tetris.net.send({ t: 'st', g: P.grid, c: { id: P.cur.id, m: P.cur.m, x: P.cur.x, y: P.cur.y }, l: P.lines, s: P.score });
  }

  // Papanku besar; papan lawan kecil (makin banyak lawan makin kecil), lengkap dengan nama & poin
  function buildPeers() {
    const box = $('g-opps'); box.innerHTML = ''; peers = [];
    const rivals = players.filter(p => p.id !== selfId), n = rivals.length;
    box.style.setProperty('--cols', n >= 3 ? 2 : 1);
    box.style.setProperty('--oh', n <= 1 ? 'min(44vh,440px)' : n === 2 ? 'min(28vh,280px)' : 'min(21vh,210px)');
    rivals.forEach(p => {
      const card = document.createElement('div'); card.className = 'opp';
      card.innerHTML = '<h4></h4><canvas width="300" height="600"></canvas><div class="stat">POIN 0</div><div class="deadtag">KALAH</div>';
      card.querySelector('h4').textContent = p.name.toUpperCase();
      box.appendChild(card);
      const canvas = card.querySelector('canvas');
      peers.push({ id: p.id, name: p.name, game: new Tetris.Game(), canvas, ctx: canvas.getContext('2d'), card,
        stat: card.querySelector('.stat'), alive: true, score: 0, rise: 0 });
    });
  }
  function pickTarget() {
    const alive = peers.filter(p => p.alive);
    return alive.length ? alive[Math.floor(Math.random() * alive.length)] : null;
  }

  function eliminated() {                                      // aku kalah, pertandingan lanjut untuk yang lain
    state = 'spectate'; lanMenu = false; Tetris.sfx.play('over');
    showMsg('KAMU KALAH', 'Poin: ' + P.score + '<br>Menunggu pemain lain…', [['Keluar', 'exit']]);
  }

  // Layar hasil: pemenang maju ke depan dan membesar, disusul nama lain beserta poinnya
  function showResults(list) {
    state = 'over'; lanMenu = false; msg.classList.remove('on');
    Tetris.sfx.play(list[0].id === selfId ? 'win' : 'over');
    const box = $('res-list'); box.innerHTML = '';
    const mk = (tag, cls, text) => { const e = document.createElement(tag); e.className = cls; e.textContent = text; return e; };
    list.forEach((r, i) => {
      const row = document.createElement('div');
      row.className = 'res-row' + (i === 0 ? ' win' : '') + (r.id === selfId ? ' me' : '');
      row.style.animationDelay = i === 0 ? '0s' : (0.9 + i * 0.15) + 's';
      const name = r.name + (r.id === selfId ? ' (kamu)' : ''), pts = r.score + ' poin';
      if (i === 0) row.append(mk('div', 'tag', '★ PEMENANG ★'), mk('div', 'nm', name), mk('div', 'pt', pts));
      else row.append(mk('span', 'rk', '#' + r.rank), mk('span', 'nm', name), mk('span', 'pt', pts));
      box.appendChild(row);
    });
    const rb = root.querySelector('#g-result .res-btns [data-m]');
    rb.dataset.m = 'rematch'; rb.disabled = false; rb.textContent = 'Main Lagi';
    $('res-note').textContent = 'Koin didapat: +' + earned;
    $('g-result').classList.add('on'); stats();
  }

  function onNet(m) {
    if (mode !== 'lan') return;
    const peer = peers.find(p => p.id === (m.id !== undefined ? m.id : m.from));
    switch (m.t) {
      case 'st':   if (peer) { peer.game.grid = m.g; peer.game.cur = m.c; peer.game.lines = m.l; peer.score = m.s; } break;
      case 'atk':  P.pending += m.n; Tetris.sfx.play('hit', m.n); attackFx(peer ? peer.canvas : $('g-p'), $('g-p'), m.n, true); break;
      case 'gb':   if (state === 'play' && P.speedUp()) speedFx(); break;           // ada pemain terkena batu
      case 'over': if (peer) { peer.alive = false; peer.score = m.s; peer.card.classList.add('dead'); } break;
      case 'end':  showResults(m.results); break;
      case 'ready': if (state === 'over') $('res-note').textContent = 'Siap main lagi: ' + m.ids.length + '/' + m.total; break;
      case 'room':                                             // pemain lain keluar saat layar hasil
        if (state === 'over' && m.players.length < 2) {
          const rb = root.querySelector('#g-result .res-btns [data-m]');
          rb.dataset.m = 'toroom'; rb.disabled = false; rb.textContent = 'Ke Ruangan';
          $('res-note').textContent = 'Pemain lain sudah keluar.';
        }
        break;
      case 'lost': state = 'over'; $('g-result').classList.remove('on'); showMsg('KONEKSI TERPUTUS', 'Periksa koneksi jaringan', [['Keluar', 'exit']]); break;
      case 'start': if (state !== 'play') { players = m.players; selfId = m.you; reset(); } break;      // main lagi
    }
  }

  const MSG = {
    resume, restart: () => reset(), exit: () => stop(),
    lanresume: () => { lanMenu = false; msg.classList.remove('on'); },
    rematch: () => {
      Tetris.net.send({ t: 'rematch' });
      const rb = root.querySelector('#g-result .res-btns [data-m]'); rb.disabled = true; rb.textContent = 'Menunggu pemain lain…';
    },
    toroom: () => { teardown(); Tetris.features.lan.showRoom(); }
  };
  const ACT = {
    left: () => P.move(-1, 0), right: () => P.move(1, 0), down: () => P.softDrop(),
    rotate: () => P.turn(1), rotateL: () => P.turn(-1), drop: () => dropIt(), hold: () => P.holdPiece()
  };

  /* ---------- Loop & keyboard ---------- */
  function loop(t) {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(100, t - last); last = t;
    if (state === 'play') {
      P.tick(dt);
      if (mode === 'lan') { rampT += dt; P.gen.chaos = Math.min(1, rampT / Tetris.LAN_RAMP_MS); }   // makin lama makin sulit ditebak
      if (bot) { bot.update(dt); B.tick(dt); }
      if (mode === 'lan' && (sendT += dt) > 60) { sendT = 0; sendState(); }
    }
    rise.p = Math.max(0, rise.p - dt * .25); rise.b = Math.max(0, rise.b - dt * .25);
    Tetris.render.board(pctx, P, rise.p);
    Tetris.fx.step(fxList, dt); Tetris.fx.draw(pctx, fxList);
    if (B) Tetris.render.board(bctx, B, rise.b);
    peers.forEach(p => { p.rise = Math.max(0, p.rise - dt * .25); Tetris.render.board(p.ctx, p.game, p.rise); });
    Tetris.render.preview(holdCtx, P.hold);
    Tetris.render.previewQueue(nextCtx, P.queue.slice(0, Tetris.settings.data.next));
    if ((statT += dt) > 100) { statT = 0; stats(); }
  }

  // ---------- Tombol: auto-repeat buatan sendiri (kecepatannya diatur di Pengaturan) ----------
  const held = [];                                             // aksi geser yang sedang ditahan
  let repTimer = null, repAct = null;
  function stepAct(a) {
    if (state !== 'play' || lanMenu) return;
    if (a === 'left') P.move(-1, 0); else if (a === 'right') P.move(1, 0); else P.softDrop();
  }
  function stopRep() { clearTimeout(repTimer); clearInterval(repTimer); repTimer = null; repAct = null; }
  function startRep(a) {
    stopRep(); repAct = a;
    const S = Tetris.settings.data;
    repTimer = setTimeout(() => { repTimer = setInterval(() => stepAct(a), a === 'down' ? S.sdr : S.arr); }, S.das);
  }
  function releaseAll() { held.length = 0; stopRep(); }

  function keysHelp() {
    const L = a => Tetris.settings.labels(a);
    return L('left') + ' ' + L('right') + ' geser<br>' + L('rotate') + ' putar<br>' + L('rotateL') + ' putar balik<br>' +
      L('down') + ' turun<br>' + L('drop') + ' jatuh<br>' + L('hold') + ' tahan<br>' + L('pause') + '/ESC jeda';
  }

  function onKey(e) {
    const St = Tetris.settings, k = St.norm(e), act = St.action(k);
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(k) || act) e.preventDefault();
    if (k === 'Escape' || act === 'pause') {
      if (e.repeat) return;
      if (mode === 'lan') { if (lanMenu) MSG.lanresume(); else pause(); return; }
      state === 'play' ? pause() : resume(); return;
    }
    if (state !== 'play' || lanMenu || !act) return;
    if (act === 'left' || act === 'right' || act === 'down') {
      if (e.repeat) return;                                    // pengulangan dibuat sendiri
      const i = held.indexOf(act); if (i >= 0) held.splice(i, 1);
      held.push(act); stepAct(act); startRep(act); return;
    }
    if (e.repeat) return;
    if (act === 'rotate') P.turn(1); else if (act === 'rotateL') P.turn(-1);
    else if (act === 'drop') dropIt(); else if (act === 'hold') P.holdPiece();
  }
  function onKeyUp(e) {
    const act = Tetris.settings.action(Tetris.settings.norm(e)), i = held.indexOf(act);
    if (!act || i < 0) return;
    held.splice(i, 1);
    if (repAct === act) { stopRep(); if (held.length) startRep(held[held.length - 1]); }
  }

  /* ---------- Masuk / keluar ---------- */
  function start(opts) {
    if (!root) build();
    mode = opts.mode; cfg = Tetris.AI.levels[opts.level];
    players = opts.players || []; selfId = opts.you; peers = [];
    diff = opts.diff || 'mudah';
    profile = (mode === 'solo' && Tetris.PROFILES[diff]) || Tetris.PROFILES.default;
    root.classList.toggle('vs', mode === 'bot');
    root.classList.toggle('multi', mode === 'lan');
    root.querySelector('.g-board').className = 'g-board fr-' + Tetris.save.data.equip.frame;   // bingkai dari Toko
    $('menu').classList.add('hide');
    root.classList.remove('hide');
    Tetris.music.play('game');
    reset();
    $('g-next').height = 80 + 56 * (Tetris.settings.data.next - 1);       // jumlah balok berikutnya (Pengaturan)
    $('g-keys').innerHTML = keysHelp();
    releaseAll();
    $('best-title').textContent = mode === 'solo' ? 'REKOR ' + profile.name.toUpperCase() : 'REKOR';
    active = true; last = performance.now();
    document.addEventListener('keydown', onKey); document.addEventListener('keyup', onKeyUp); window.addEventListener('blur', releaseAll);
    cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
  }
  function teardown() {
    active = false; cancelAnimationFrame(raf); clearInterval(padTimer);
    document.removeEventListener('keydown', onKey); document.removeEventListener('keyup', onKeyUp); window.removeEventListener('blur', releaseAll);
    releaseAll();
    root.classList.add('hide');
  }
  function stop() {
    teardown();
    if (mode === 'lan') { Tetris.features.lan.leaveRoom(); return; }
    Tetris.menu.show(); Tetris.menu.showModes();
  }

  return { start, stop, onNet, isActive: () => active, debug: () => ({ P, B }) };
})();
