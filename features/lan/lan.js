/* Bermain Bersama lewat Wi-Fi / kabel LAN (2-6 pemain) lewat server.js.
   Alur: panduan -> Sambungkan -> lobi (buat / gabung ruangan) -> ruang tunggu -> main -> hasil. */
Tetris.features.lan = (function () {
  const $ = Tetris.$;
  let kind = 'lan', root, ws = null, me = null, rooms = [], room = null, wantRoom = false;
  let maxSel = 6, closing = false, opened = false;

  // Dipakai session.js untuk mengirim data ke pemain lain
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
          <div class="lan-qrbox"><canvas class="lan-qr"></canvas><small>Pindai dengan kamera HP untuk membuka game</small></div>
          <input id="lan-name" maxlength="14" placeholder="Namamu" autocomplete="off">
          <div class="lan-status" id="lan-net"></div>
          <div class="lan-status warn" id="lan-status"></div>
          <button class="btn main" id="lan-connect">Sambungkan</button>
          <button class="btn back" id="lan-back1">← Kembali</button>
        </div>

        <div id="lan-noserver">
          <p>Mode ini harus dibuka lewat server, bukan dengan klik dua kali <b>index.html</b>.</p>
          <p><b>1.</b> Di komputer host, jalankan <b>jalankan-server.bat</b> (atau ketik <b>node server.js</b>).</p>
          <p><b>2.</b> Buka alamat yang tampil di jendela server, contoh <b>http://192.168.1.5:3000</b>.</p>
          <p><b>3.</b> Masuk lagi ke Main → Bermain Bersama.</p>
          <button class="btn back" id="lan-back0">← Kembali</button>
        </div>

        <div id="lan-lobby">
          <p id="lan-me"></p>
          <div class="lan-addr"></div>
          <div class="lan-qrbox"><canvas class="lan-qr"></canvas><small>Pindai dengan kamera HP untuk membuka game</small></div>
          <h4>BUAT RUANGAN</h4>
          <p class="muted">Jumlah pemain maksimal (2-6):</p>
          <div class="maxrow" id="lan-max"></div>
          <button class="btn main" id="lan-create">Buat Ruangan</button>
          <h4>RUANGAN TERSEDIA</h4>
          <div id="lan-rooms"></div>
          <div class="lan-status" id="lan-note"></div>
          <button class="btn back" id="lan-back2">← Putus &amp; Kembali</button>
        </div>

        <div id="lan-room">
          <h4 id="lan-room-title"></h4>
          <div id="lan-members"></div>
          <div class="lan-status" id="lan-room-note"></div>
          <button class="btn main" id="lan-startbtn">Mulai Pertandingan</button>
          <button class="btn back" id="lan-leave">← Keluar Ruangan</button>
        </div>
      </div>`;
    document.body.appendChild(root);

    // pilihan jumlah pemain maksimal
    for (let n = 2; n <= 6; n++) {
      const b = document.createElement('button');
      b.textContent = n; b.dataset.n = n; b.className = n === maxSel ? 'on' : '';
      b.onclick = () => { maxSel = n; $('lan-max').querySelectorAll('button').forEach(x => x.classList.toggle('on', +x.dataset.n === n)); };
      $('lan-max').appendChild(b);
    }

    $('lan-connect').onclick = connect;
    ['lan-back0', 'lan-back1', 'lan-back2'].forEach(id => $(id).onclick = exit);
    $('lan-create').onclick = () => { wantRoom = true; Tetris.net.send({ t: 'create', max: maxSel }); };
    $('lan-startbtn').onclick = () => Tetris.net.send({ t: 'start' });
    $('lan-leave').onclick = leaveRoom;

    addEventListener('online', netStatus);
    addEventListener('offline', () => { netStatus(); Tetris.ui.toast('Jaringan terputus. Periksa koneksimu!'); });
    document.addEventListener('keydown', e => {
      if (e.key !== 'Escape' || root.classList.contains('hide') || Tetris.session.isActive()) return;
      if ($('lan-room').style.display === 'block') leaveRoom(); else exit();
    });
  }

  function panel(id) {
    ['lan-cable', 'lan-noserver', 'lan-lobby', 'lan-room'].forEach(p => { $(p).style.display = p === id ? 'block' : 'none'; });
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
      opened = true; wantRoom = false; room = null;
      Tetris.net.send({ t: 'hello', name: nm });
      panel('lan-lobby'); $('lan-note').textContent = 'Buat ruangan baru atau gabung ke ruangan yang ada.';
    };
    ws.onmessage = e => { try { handle(JSON.parse(e.data)); } catch (err) {} };
    ws.onclose = () => {
      ws = null; room = null; wantRoom = false;
      if (closing) return;
      if (Tetris.session.isActive()) Tetris.session.onNet({ t: 'lost' });
      else panel('lan-cable');
      $('lan-status').textContent = opened
        ? 'Koneksi terputus. Periksa koneksi jaringan dan pastikan server.js masih berjalan.'
        : 'Tidak bisa tersambung ke server. Pastikan server.js berjalan di komputer host dan ' + (kind === 'wifi' ? 'semua perangkat memakai Wi-Fi yang sama.' : 'kabel terpasang.');
    };
  }

  function handle(m) {
    const inGame = Tetris.session.isActive();
    switch (m.t) {
      case 'lobby': me = m.you; rooms = m.rooms; renderRooms(); break;
      case 'room':
        if (!wantRoom) break;                                  // pesan lama setelah keluar ruangan
        room = m;
        if (inGame) Tetris.session.onNet(m); else { panel('lan-room'); renderRoom(); }
        break;
      case 'start':
        if (inGame) Tetris.session.onNet(m);
        else { root.classList.add('hide'); Tetris.session.start({ mode: 'lan', players: m.players, you: m.you }); }
        break;
      default: if (inGame) Tetris.session.onNet(m);            // st, atk, gb, over, end, ready
    }
  }

  /* ---------- Tampilan lobi & ruangan ---------- */
  function row(infoMain, infoSub, btnText, disabled, onclick) {
    const r = document.createElement('div'); r.className = 'lan-row';
    const info = document.createElement('span');
    const a = document.createElement('b'); a.textContent = infoMain;
    const b = document.createElement('small'); b.textContent = infoSub;
    info.append(a, b); r.appendChild(info);
    if (btnText) {
      const btn = document.createElement('button'); btn.className = 'btn'; btn.textContent = btnText;
      btn.disabled = disabled; btn.onclick = onclick; r.appendChild(btn);
    }
    return r;
  }

  function renderRooms() {
    $('lan-me').textContent = 'Kamu: ' + ($('lan-name').value.trim() || 'Pemain');
    const box = $('lan-rooms'); box.innerHTML = '';
    if (!rooms.length) {
      const p = document.createElement('p'); p.className = 'muted';
      p.textContent = 'Belum ada ruangan. Buat ruangan, lalu minta temanmu bergabung.';
      box.appendChild(p); return;
    }
    rooms.forEach(r => {
      const open = r.state === 'wait' && r.count < r.max;
      box.appendChild(row('Ruangan ' + r.name, r.count + '/' + r.max + ' pemain · ' + (r.state === 'wait' ? 'Menunggu' : 'Sedang main'),
        open ? 'Gabung' : r.count >= r.max ? 'Penuh' : 'Main', !open,
        () => { wantRoom = true; Tetris.net.send({ t: 'join', room: r.id }); }));
    });
  }

  function renderRoom() {
    if (!room) return;
    const host = room.players.find(p => p.id === room.host);
    $('lan-room-title').textContent = 'RUANGAN ' + (host ? host.name.toUpperCase() : '') + '  (' + room.players.length + '/' + room.max + ')';
    const box = $('lan-members'); box.innerHTML = '';
    room.players.forEach(p => box.appendChild(row((p.id === room.host ? '★ ' : '') + p.name + (p.id === me ? ' (kamu)' : ''), p.ip)));
    const isHost = room.host === me;
    $('lan-startbtn').style.display = isHost ? 'block' : 'none';
    $('lan-startbtn').disabled = room.players.length < 2;
    $('lan-room-note').textContent = isHost
      ? (room.players.length < 2 ? 'Menunggu pemain lain bergabung…' : 'Tekan Mulai jika semua sudah siap.')
      : 'Menunggu host memulai pertandingan…';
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
  function addresses() {
    const els = document.querySelectorAll('.lan-addr');
    els.forEach(el => { el.textContent = ''; });
    const boxes = document.querySelectorAll('.lan-qrbox');
    boxes.forEach(b => b.classList.remove('on'));
    if (!/^https?:$/.test(location.protocol)) return;
    fetch('/info').then(r => r.json()).then(info => {
      let list = info.addresses.filter(a => a.kind === kind);
      if (!list.length) list = info.addresses;
      const txt = list.length ? 'Alamat untuk pemain lain: ' + list.map(a => a.url).join('  atau  ')
                              : 'Alamat belum terdeteksi — pastikan komputer host tersambung ke jaringan.';
      els.forEach(el => { el.textContent = txt; });
      if (kind === 'wifi' && list.length) {                       // Wi-Fi: tampilkan QR agar HP tinggal memindai
        try { document.querySelectorAll('.lan-qr').forEach(c => Tetris.qr.draw(c, list[0].url, 170)); boxes.forEach(b => b.classList.add('on')); } catch (e) {}
      }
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
    closing = true; if (ws) ws.close(); ws = null; room = null; wantRoom = false;
    root.classList.add('hide');
    Tetris.menu.show(); Tetris.menu.showTogether();
  }

  // Dipakai session.js
  function leaveRoom() {                                       // keluar ruangan -> kembali ke daftar ruangan
    Tetris.net.send({ t: 'leave' }); wantRoom = false; room = null;
    root.classList.remove('hide'); Tetris.music.play('lobby');
    if (ws && ws.readyState === 1) { panel('lan-lobby'); $('lan-note').textContent = 'Kamu keluar dari ruangan.'; }
    else panel('lan-cable');
  }
  function showRoom() {                                        // kembali ke ruang tunggu (tanpa keluar ruangan)
    root.classList.remove('hide'); Tetris.music.play('lobby');
    if (room && ws && ws.readyState === 1) { panel('lan-room'); renderRoom(); } else leaveRoom();
  }

  return { start, leaveRoom, showRoom };
})();
