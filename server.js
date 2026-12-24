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

/* ---------- Lobi & pertandingan ---------- */
let nextId = 1;
const clients = new Map();

function addClient(socket) {
  const c = { id: nextId++, socket, name: 'Pemain', ip: (socket.remoteAddress || '').replace('::ffff:', ''),
    opp: null, invite: null, rematch: false, buf: Buffer.alloc(0) };
  clients.set(c.id, c);
  socket.setNoDelay(true);
  socket.on('data', d => { c.buf = Buffer.concat([c.buf, d]); if (c.buf.length > 2e6) return socket.destroy(); parse(c); });
  socket.on('close', () => drop(c));
  socket.on('error', () => socket.destroy());
  broadcastList();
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

function broadcastList() {
  const players = [...clients.values()].map(x => ({ id: x.id, name: x.name, ip: x.ip, busy: !!x.opp }));
  clients.forEach(x => send(x, { t: 'list', you: x.id, players }));
}

function startMatch(a, b) {
  a.opp = b; b.opp = a; a.rematch = b.rematch = false; a.invite = b.invite = null;
  send(a, { t: 'start', opp: { id: b.id, name: b.name } });
  send(b, { t: 'start', opp: { id: a.id, name: a.name } });
  broadcastList();
}
function endMatch(c) {
  const o = c.opp; if (!o) return;
  c.opp = o.opp = null; c.rematch = o.rematch = false;
  send(o, { t: 'left' });
  broadcastList();
}
function drop(c) {
  clients.delete(c.id); endMatch(c);
  clients.forEach(x => { if (x.invite === c.id) x.invite = null; });
  broadcastList();
}

function handle(c, m) {
  switch (m.t) {
    case 'hello':
      c.name = String(m.name || 'Pemain').replace(/[<>&"']/g, '').slice(0, 14) || 'Pemain';
      broadcastList(); break;
    case 'invite': {
      const o = clients.get(m.to);
      if (!o || o === c || o.opp || c.opp) break;
      c.invite = o.id; send(o, { t: 'invited', from: c.id, name: c.name }); send(c, { t: 'wait', name: o.name }); break;
    }
    case 'accept': {
      const o = clients.get(m.from);
      if (o && o.invite === c.id && !o.opp && !c.opp) startMatch(o, c); break;
    }
    case 'decline': {
      const o = clients.get(m.from);
      if (o && o.invite === c.id) { o.invite = null; send(o, { t: 'declined', name: c.name }); } break;
    }
    case 'st': case 'atk': case 'over': case 'gb': if (c.opp) send(c.opp, m); break;      // diteruskan ke lawan
    case 'rematch':
      if (!c.opp) break;
      c.rematch = true;
      if (c.opp.rematch) startMatch(c, c.opp); else send(c.opp, { t: 'rematchreq' });
      break;
    case 'leave': endMatch(c); break;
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
