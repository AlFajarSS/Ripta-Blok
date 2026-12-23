/* Mode LAN (v0.6): lobi perangkat + pertandingan antar-pemain lewat server.js.
   Alur: layar panduan kabel -> sambungkan -> daftar perangkat -> tantang/terima -> main. */
Tetris.features.lan = (function () {
  const $ = Tetris.$;
  let kind = 'lan', root, ws = null, me = null, players = [], inviteFrom = null, closing = false, opened = false;

  // Dipakai session.js untuk mengirim data ke lawan
  Tetris.net = { send(o) { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); } };

  function build() {
    root = document.createElement('section');
    root.id = 'lan'; root.className = 'screen hide';
    root.innerHTML = `
      <div class="lan-box">
        <h2 id="lan-title">MAIN BERSAMA</h2>

        <div id="lan-cable">
          <div id="lan-guide"></div>
          <div class="lan-addr"></div>
          <input id="lan-name" maxlength="14" placeholder="Namamu" autocomplete="off">
          <div class="lan-status" id="lan-net"></div>
          <div class="lan-status warn" id="lan-status"></div>
          <button class="btn main" id="lan-connect">Sambungkan</button>
          <button class="btn back" id="lan-back1">← Kembali</button>
        </div>

        <div id="lan-noserver">
          <p>Mode LAN harus dibuka lewat server, bukan dengan klik dua kali <b>index.html</b>.</p>
          <p><b>1.</b> Di komputer host, jalankan <b>jalankan-server.bat</b> (atau ketik <b>node server.js</b>).</p>
          <p><b>2.</b> Buka alamat yang tampil di jendela server, contoh <b>http://192.168.1.5:3000</b>.</p>
          <p><b>3.</b> Masuk lagi ke Main → Bermain Bersama (LAN).</p>
          <button class="btn back" id="lan-back0">← Kembali</button>
        </div>

        <div id="lan-lobby">
          <p id="lan-me"></p>
          <div class="lan-addr"></div>
          <h4>PERANGKAT TERSAMBUNG</h4>
          <div id="lan-list"></div>
          <div class="lan-status" id="lan-note"></div>
          <div id="lan-invite">
            <p id="lan-inv-text"></p>
            <div class="row"><button class="btn" id="lan-yes">Terima</button><button class="btn back" id="lan-no">Tolak</button></div>
          </div>
          <button class="btn back" id="lan-back2">← Putus &amp; Kembali</button>
        </div>
      </div>`;
    document.body.appendChild(root);

    $('lan-connect').onclick = connect;
    ['lan-back0', 'lan-back1', 'lan-back2'].forEach(id => $(id).onclick = exit);
    $('lan-yes').onclick = () => { Tetris.net.send({ t: 'accept', from: inviteFrom }); $('lan-invite').style.display = 'none'; };
    $('lan-no').onclick = () => { Tetris.net.send({ t: 'decline', from: inviteFrom }); $('lan-invite').style.display = 'none'; inviteFrom = null; };

    addEventListener('online', netStatus);
    addEventListener('offline', () => { netStatus(); Tetris.ui.toast('Jaringan terputus. Periksa koneksimu!'); });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && !root.classList.contains('hide') && !Tetris.session.isActive()) exit();
    });
  }

  function panel(id) {
    ['lan-cable', 'lan-noserver', 'lan-lobby'].forEach(p => { $(p).style.display = p === id ? 'block' : 'none'; });
  }
  function netStatus() {
    const type = navigator.connection && navigator.connection.type ? ' (' + navigator.connection.type + ')' : '';
    $('lan-net').textContent = navigator.onLine ? '✓ Jaringan aktif' + type : '✗ Tidak ada jaringan — periksa ' + (kind === 'wifi' ? 'Wi-Fi' : 'kabel LAN');
    $('lan-net').classList.toggle('bad', !navigator.onLine);
  }

  /* ---------- Koneksi ---------- */
  function connect() {
    const nm = ($('lan-name').value.trim() || 'Pemain').slice(0, 14);
    try { localStorage.setItem('ripta-name', nm); } catch (e) {}
    $('lan-status').textContent = 'Menyambung ke server…';
    closing = false; opened = false;
    try { ws = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws'); }
    catch (e) { $('lan-status').textContent = 'Gagal tersambung.'; return; }
    ws.onopen = () => {
      opened = true;
      Tetris.net.send({ t: 'hello', name: nm });
      panel('lan-lobby'); $('lan-invite').style.display = 'none';
      $('lan-note').textContent = 'Pilih perangkat lalu tekan Tantang.';
    };
    ws.onmessage = e => { try { handle(JSON.parse(e.data)); } catch (err) {} };
    ws.onclose = () => {
      ws = null;
      if (closing) return;
      if (Tetris.session.isActive()) Tetris.session.onNet({ t: 'lost' });
      else { panel('lan-cable'); }
      $('lan-status').textContent = opened
        ? 'Koneksi terputus. Periksa koneksi jaringan dan pastikan server.js masih berjalan.'
        : 'Tidak bisa tersambung ke server. Pastikan server.js berjalan di komputer host dan ' + (kind === 'wifi' ? 'semua perangkat memakai Wi-Fi yang sama.' : 'kabel terpasang.');
    };
  }

  function handle(m) {
    const inGame = Tetris.session.isActive();
    switch (m.t) {
      case 'list': me = m.you; players = m.players; renderList(); break;
      case 'invited':
        if (inGame) break;
        inviteFrom = m.from; $('lan-inv-text').textContent = m.name + ' menantangmu bermain!';
        $('lan-invite').style.display = 'block'; Tetris.sfx.play('hit', 1); break;
      case 'wait':     $('lan-note').textContent = 'Menunggu ' + m.name + ' menjawab…'; break;
      case 'declined': $('lan-note').textContent = m.name + ' menolak tantanganmu.'; break;
      case 'start':
        if (inGame) Tetris.session.onNet(m);
        else { root.classList.add('hide'); $('lan-invite').style.display = 'none'; Tetris.session.start({ mode: 'lan', opp: m.opp }); }
        break;
      default: if (inGame) Tetris.session.onNet(m);                // st, atk, over, left, rematchreq
    }
  }

  function renderList() {
    const self = players.find(p => p.id === me);
    $('lan-me').textContent = 'Kamu: ' + (self ? self.name + ' (' + self.ip + ')' : '');
    const box = $('lan-list'); box.innerHTML = '';
    const others = players.filter(p => p.id !== me);
    if (!others.length) {
      const p = document.createElement('p'); p.className = 'muted';
      p.textContent = 'Belum ada perangkat lain. Buka game di perangkat lain, lalu masuk ke menu LAN.';
      box.appendChild(p); return;
    }
    others.forEach(pl => {
      const row = document.createElement('div'); row.className = 'lan-row';
      const info = document.createElement('span');
      const nm = document.createElement('b'); nm.textContent = pl.name;
      const ip = document.createElement('small'); ip.textContent = pl.ip;
      info.append(nm, ip);
      const btn = document.createElement('button'); btn.className = 'btn';
      btn.textContent = pl.busy ? 'Sedang main' : 'Tantang'; btn.disabled = pl.busy;
      btn.onclick = () => Tetris.net.send({ t: 'invite', to: pl.id });
      row.append(info, btn); box.appendChild(row);
    });
  }

  /* ---------- Panduan & alamat ---------- */
  function guide() {
    const wifi = kind === 'wifi';
    $('lan-title').textContent = wifi ? 'MAIN LEWAT WI-FI' : 'MAIN LEWAT KABEL LAN';
    $('lan-guide').innerHTML = wifi ? `
      <p><b>1.</b> Sambungkan semua perangkat ke <b>Wi-Fi yang sama</b> (boleh juga hotspot dari HP).</p>
      <p><b>2.</b> Di komputer HOST jalankan <b>server.js</b>. Pemain lain (HP, tablet, atau laptop) membuka alamat host di browser.</p>
      <p><b>3.</b> Isi namamu, lalu tekan Sambungkan.</p>
      <p class="muted">Wi-Fi umum/tamu sering memblokir antar-perangkat. Jika alamat tidak terbuka, pakai Wi-Fi rumah atau hotspot HP.</p>` : `
      <p><b>1.</b> Colok kabel LAN ke kedua perangkat (langsung, atau lewat router/switch yang sama).</p>
      <p><b>2.</b> Di perangkat HOST jalankan <b>server.js</b>. Perangkat lain membuka alamat yang tampil di layar host.</p>
      <p><b>3.</b> Isi namamu, lalu tekan Sambungkan.</p>`;
    addresses();
  }
  // Alamat server dibaca dari server.js (/info) supaya pemain lain tahu alamat yang harus dibuka
  function addresses() {
    const els = document.querySelectorAll('.lan-addr');
    els.forEach(el => { el.textContent = ''; });
    if (!/^https?:$/.test(location.protocol)) return;
    fetch('/info').then(r => r.json()).then(info => {
      let list = info.addresses.filter(a => a.kind === kind);
      if (!list.length) list = info.addresses;
      const txt = list.length ? 'Alamat untuk pemain lain: ' + list.map(a => a.url).join('  atau  ')
                              : 'Alamat belum terdeteksi — pastikan komputer host tersambung ke jaringan.';
      els.forEach(el => { el.textContent = txt; });
    }).catch(() => {});
  }

  /* ---------- Navigasi ---------- */
  function start(k) {
    kind = k === 'wifi' ? 'wifi' : 'lan';
    if (!root) build();
    guide();
    $('menu').classList.add('hide');
    root.classList.remove('hide');
    Tetris.music.play('lobby');
    let nm = ''; try { nm = localStorage.getItem('ripta-name') || ''; } catch (e) {}
    $('lan-name').value = nm || 'Pemain' + Math.floor(100 + Math.random() * 900);
    $('lan-status').textContent = ''; netStatus();
    if (!/^https?:$/.test(location.protocol)) panel('lan-noserver');
    else if (ws && ws.readyState === 1) panel('lan-lobby');
    else panel('lan-cable');
  }
  function exit() {
    closing = true; if (ws) ws.close(); ws = null;
    root.classList.add('hide');
    Tetris.menu.show(); Tetris.menu.showTogether();
  }

  // Dipanggil session.js saat keluar dari pertandingan
  function leaveMatch() { Tetris.net.send({ t: 'leave' }); }
  function backToLobby() {
    root.classList.remove('hide');
    Tetris.music.play('lobby');
    $('lan-invite').style.display = 'none';
    if (ws && ws.readyState === 1) { panel('lan-lobby'); $('lan-note').textContent = 'Pertandingan selesai. Tantang lagi?'; }
    else panel('lan-cable');
  }

  return { start, leaveMatch, backToLobby };
})();
