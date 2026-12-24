/* Server Ripta-Blok untuk mode LAN.
   - Menyajikan game (http://IP:3000) dan menghubungkan pemain lewat WebSocket (/ws).
   - Tanpa library tambahan: cukup Node.js. Jalankan:  node server.js
   Di komputer HOST saja. Pemain lain cukup membuka alamat yang tampil di layar ini. */
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto'), os = require('os');
const PORT = +process.env.PORT || 3000, ROOT = __dirname;

/* ---------- Web server (file game) ---------- */
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.m4a': 'audio/mp4',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.md': 'text/plain; charset=utf-8' };

function lanAddresses() {                                   // alamat IP komputer ini (untuk ditampilkan ke pemain lain)
  const out = [], nets = os.networkInterfaces();
  Object.keys(nets).forEach(n => nets[n].forEach(i => {
    if (i.family !== 'IPv4' || i.internal) return;
    const kind = /wi-?fi|wlan|wireless|^wl/i.test(n) ? 'wifi' : /eth|lan|^en\d/i.test(n) ? 'lan' : 'other';
    out.push({ name: n, ip: i.address, kind, url: 'http://' + i.address + ':' + PORT });
  }));
  return out;
}

const server = http.createServer((req, res) => {
  if (req.url.split('?')[0] === '/info') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ port: PORT, addresses: lanAddresses() }));
  }
  let p; try { p = decodeURIComponent(req.url.split('?')[0]); } catch (e) { res.writeHead(400); return res.end(); }
  if (p.endsWith('/')) p += 'index.html';
  const file = path.normalize(path.join(ROOT, p));
  if (!file.startsWith(ROOT) || path.basename(file) === 'server.js') { res.writeHead(403); return res.end('Forbidden'); }
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) { res.writeHead(404); return res.end('Not found'); }
    const type = MIME[path.extname(file).toLowerCase()] || 'application/octet-stream';
    const m = /bytes=(\d*)-(\d*)/.exec(req.headers.range || '');          // dukungan Range (untuk musik)
    if (m) {
      const start = m[1] ? +m[1] : 0, end = m[2] ? +m[2] : st.size - 1;
      res.writeHead(206, { 'Content-Type': type, 'Accept-Ranges': 'bytes', 'Content-Range': `bytes ${start}-${end}/${st.size}`, 'Content-Length': end - start + 1 });
      return fs.createReadStream(file, { start, end }).pipe(res);
    }
    res.writeHead(200, { 'Content-Type': type, 'Content-Length': st.size, 'Accept-Ranges': 'bytes' });
    fs.createReadStream(file).pipe(res);
  });
});

/* ---------- WebSocket minimal ---------- */
function frame(data, op = 1) {
  const p = Buffer.isBuffer(data) ? data : Buffer.from(data); let h;
  if (p.length < 126) h = Buffer.from([0x80 | op, p.length]);
  else if (p.length < 65536) { h = Buffer.alloc(4); h[0] = 0x80 | op; h[1] = 126; h.writeUInt16BE(p.length, 2); }
  else { h = Buffer.alloc(10); h[0] = 0x80 | op; h[1] = 127; h.writeBigUInt64BE(BigInt(p.length), 2); }
  return Buffer.concat([h, p]);
}

server.on('upgrade', (req, socket) => {
  const key = req.headers['sec-websocket-key'];
  if (req.url !== '/ws' || !key) { socket.destroy(); return; }
  const accept = crypto.createHash('sha1').update(key + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');
  socket.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' + accept + '\r\n\r\n');
  addClient(socket);
});

/* ---------- Lobi, ruangan (2-6 pemain) & pertandingan ---------- */
let nextId = 1, nextRoom = 1;
const clients = new Map(), rooms = new Map();

function addClient(socket) {
  const c = { id: nextId++, socket, name: 'Pemain', ip: (socket.remoteAddress || '').replace('::ffff:', ''),
    room: null, alive: false, score: 0, ready: false, buf: Buffer.alloc(0) };
  clients.set(c.id, c);
  socket.setNoDelay(true);
  socket.on('data', d => { c.buf = Buffer.concat([c.buf, d]); if (c.buf.length > 2e6) return socket.destroy(); parse(c); });
  socket.on('close', () => drop(c));
  socket.on('error', () => socket.destroy());
  broadcastLobby();
}

function parse(c) {
  for (;;) {
    const b = c.buf; if (b.length < 2) return;
    const op = b[0] & 15, masked = b[1] & 128; let len = b[1] & 127, off = 2;
    if (len === 126) { if (b.length < 4) return; len = b.readUInt16BE(2); off = 4; }
    else if (len === 127) { if (b.length < 10) return; len = Number(b.readBigUInt64BE(2)); off = 10; }
    const need = off + (masked ? 4 : 0) + len; if (b.length < need) return;
    let payload = b.subarray(off + (masked ? 4 : 0), need);
    if (masked) { const mk = b.subarray(off, off + 4); payload = Buffer.from(payload); for (let i = 0; i < payload.length; i++) payload[i] ^= mk[i & 3]; }
    c.buf = b.subarray(need);
    if (op === 8) { c.socket.end(); return; }
    if (op === 9) { c.socket.write(frame(payload, 10)); continue; }
    if (op === 1) { try { handle(c, JSON.parse(payload.toString())); } catch (e) {} }
  }
}

const send = (c, obj) => { if (c && !c.socket.destroyed) c.socket.write(frame(JSON.stringify(obj))); };
const others = (c, fn) => { if (c.room) c.room.members.forEach(m => { if (m !== c) fn(m); }); };

// Kirim daftar ruangan ke semua klien, dan info ruangan ke anggotanya
function broadcastLobby() {
  const list = [...rooms.values()].map(r => ({ id: r.id, name: (clients.get(r.host) || {}).name || '?',
    count: r.members.length, max: r.max, state: r.state }));
  clients.forEach(c => send(c, { t: 'lobby', you: c.id, rooms: list }));
  rooms.forEach(r => {
    const info = { t: 'room', id: r.id, host: r.host, max: r.max, state: r.state,
      players: r.members.map(m => ({ id: m.id, name: m.name, ip: m.ip })) };
    r.members.forEach(m => send(m, info));
  });
}

function startMatch(r) {
  r.state = 'play'; r.order = [];
  r.members.forEach(m => { m.alive = true; m.score = 0; m.ready = false; });
  r.roster = r.members.map(m => ({ id: m.id, name: m.name, score: 0, alive: true }));
  const players = r.members.map(m => ({ id: m.id, name: m.name }));
  r.members.forEach(m => send(m, { t: 'start', players, you: m.id }));
  broadcastLobby();
}

function checkEnd(r) {                                       // pertandingan selesai jika sisa <= 1 pemain
  if (r.state !== 'play') return;
  const alive = r.roster.filter(x => x.alive);
  if (alive.length > 1) return;
  const ordered = [...alive];                                // pemenang dulu, lalu yang gugur paling akhir, dst.
  r.order.slice().reverse().forEach(id => { const e = r.roster.find(x => x.id === id); if (e && !ordered.includes(e)) ordered.push(e); });
  ordered.forEach(e => { const m = clients.get(e.id); if (m && e.alive) e.score = m.score; });
  const results = ordered.map((e, i) => ({ id: e.id, name: e.name, score: e.score, rank: i + 1 }));
  r.state = 'result';
  r.members.forEach(m => { m.alive = false; m.ready = false; send(m, { t: 'end', results }); });
  broadcastLobby();
}

function eliminate(c) {
  const r = c.room; if (!r || r.state !== 'play' || !c.alive) return;
  c.alive = false;
  const e = r.roster.find(x => x.id === c.id); if (e) { e.alive = false; e.score = c.score; }
  r.order.push(c.id);
  others(c, m => send(m, { t: 'over', id: c.id, s: c.score }));
  checkEnd(r);
}

function leaveRoom(c) {
  const r = c.room; if (!r) return;
  eliminate(c);                                              // keluar saat bertanding = gugur
  r.members = r.members.filter(m => m !== c);
  c.room = null; c.alive = false; c.ready = false;
  if (!r.members.length) rooms.delete(r.id);
  else {
    if (r.host === c.id) r.host = r.members[0].id;
    if (r.state === 'result' && r.members.length < 2) r.state = 'wait';
    if (r.state === 'result' && r.members.every(m => m.ready) && r.members.length > 1) startMatch(r);
  }
  broadcastLobby();
}

function drop(c) { leaveRoom(c); clients.delete(c.id); broadcastLobby(); }

function handle(c, m) {
  const r = c.room;
  switch (m.t) {
    case 'hello':
      c.name = String(m.name || 'Pemain').replace(/[<>&"']/g, '').slice(0, 14) || 'Pemain';
      broadcastLobby(); break;
    case 'create': {
      if (r) break;
      const room = { id: nextRoom++, host: c.id, max: Math.min(6, Math.max(2, m.max | 0 || 6)), state: 'wait', members: [c], roster: [], order: [] };
      rooms.set(room.id, room); c.room = room; broadcastLobby(); break;
    }
    case 'join': {
      const room = rooms.get(m.room);
      if (r || !room || room.state !== 'wait' || room.members.length >= room.max) break;
      room.members.push(c); c.room = room; broadcastLobby(); break;
    }
    case 'start': if (r && r.host === c.id && r.state === 'wait' && r.members.length >= 2) startMatch(r); break;
    case 'leave': leaveRoom(c); break;
    case 'st':                                               // papan saya -> semua lawan
      if (r && r.state === 'play' && c.alive) { c.score = +m.s || 0; others(c, o => send(o, Object.assign({}, m, { id: c.id }))); } break;
    case 'atk': {                                            // serangan batu -> satu lawan
      const t = clients.get(m.to);
      if (r && r.state === 'play' && c.alive && t && t.room === r && t.alive) send(t, { t: 'atk', n: m.n | 0, from: c.id }); break;
    }
    case 'gb': if (r && r.state === 'play') others(c, o => send(o, { t: 'gb', id: c.id })); break;
    case 'over': if (r && r.state === 'play') { c.score = +m.s || c.score; eliminate(c); } break;
    case 'rematch':
      if (!r || r.state !== 'result') break;
      c.ready = true;
      if (r.members.length > 1 && r.members.every(x => x.ready)) startMatch(r);
      else { const ids = r.members.filter(x => x.ready).map(x => x.id); r.members.forEach(x => send(x, { t: 'ready', ids, total: r.members.length })); }
      break;
  }
}

server.listen(PORT, '0.0.0.0', () => {
  console.log('\n=== Ripta-Blok Server berjalan ===\n');
  console.log('Buka alamat ini di browser SEMUA pemain (termasuk komputer ini):\n');
  const list = lanAddresses(), label = { wifi: 'Wi-Fi', lan: 'Kabel LAN', other: 'Jaringan' }; let found = list.length > 0;
  list.forEach(a => console.log('   ' + a.url + '    (' + label[a.kind] + ': ' + a.name + ')'));
  if (!found) console.log('   (belum ada jaringan terdeteksi — sambungkan Wi-Fi atau kabel LAN dulu)');
  console.log('\nTekan Ctrl+C untuk berhenti.\n');
});
