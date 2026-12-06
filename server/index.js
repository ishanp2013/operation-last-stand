'use strict';
/* Operation Last Stand - game server.
     node server/index.js            -> http://localhost:8080   (serves the game AND the WebSocket endpoint /ws)
   Env: PORT, MIN_PLAYERS (BR players needed to start, default 2), START_DELAY (BR countdown seconds, default 20),
        MAX_ROOMS (default 6), ALLOWED_ORIGINS (comma list; default allows any)                                */
const http = require('http'), fs = require('fs'), path = require('path');
const { WebSocketServer } = require('ws');
const { Room, MODES } = require('./room');
const { prewarm } = require('./world');

const ROOT = path.join(__dirname, '..');
const PORT = +process.env.PORT || 8080, MAX_ROOMS = +process.env.MAX_ROOMS || 6;
const BR_MIN = process.env.MIN_PLAYERS ? +process.env.MIN_PLAYERS : 2, BR_DELAY = process.env.START_DELAY ? +process.env.START_DELAY : 20;
const ORIGINS = (process.env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.ico': 'image/x-icon' };
const PUBLIC = new Set(['index.html', 'css', 'js', 'shared', 'dist']);

const rooms = new Map(); let roomSeq = 1;
const server = http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);
  if (url === '/health') { res.writeHead(200, { 'Content-Type': 'application/json' }); return res.end(JSON.stringify({ ok: true, rooms: rooms.size, tickMs: +Math.max(0, ...[...rooms.values()].map(r => r.tickMs || 0)).toFixed(2), players: [...rooms.values()].reduce((n, r) => n + r.players.size, 0) })); }
  const rel = url === '/' ? 'index.html' : url.replace(/^\/+/, '');
  if (!PUBLIC.has(rel.split('/')[0]) || rel.includes('..')) { res.writeHead(404); return res.end('Not found'); }
  fs.readFile(path.join(ROOT, rel), (e, d) => { if (e) { res.writeHead(404); return res.end('Not found'); } res.writeHead(200, { 'Content-Type': TYPES[path.extname(rel)] || 'application/octet-stream', 'Cache-Control': 'no-cache' }); res.end(d); });
});
const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 8192 });

const cleanName = s => { s = String(s || '').replace(/[^\w \-.!]/g, '').trim().slice(0, 16); return s || 'Player' + (Math.random() * 900 + 100 | 0); };
const newCode = () => { let c; do { c = Math.random().toString(36).slice(2, 6).toUpperCase(); } while ([...rooms.values()].some(r => r.code === c)); return c; };

function makeRoom(mode, opts) {
  const room = new Room(roomSeq++, mode, Object.assign({}, opts, mode === 'br' ? { min: BR_MIN } : {}));
  if (mode === 'br') room.cfg.startDelay = BR_DELAY;
  room.onClose = r => { rooms.delete(r.id); console.log('room', r.id, 'closed'); };
  rooms.set(room.id, room); console.log('room', room.id, mode, room.priv ? 'private ' + room.code : 'public'); return room;
}
function findRoom(mode, code, create) {
  if (code) { const r = [...rooms.values()].find(r => r.code === code); if (r) return r.open ? r : 'full'; return null; }
  let best = null; for (const r of rooms.values()) if (!r.priv && r.mode === mode && r.open && (!best || r.players.size > best.players.size)) best = r;
  if (best) return best;
  return rooms.size >= MAX_ROOMS ? 'busy' : makeRoom(mode, {});
}

wss.on('connection', (ws, req) => {
  if (ORIGINS.length && req.headers.origin && !ORIGINS.includes(req.headers.origin)) return ws.close(1008, 'origin');
  let player = null, room = null, count = 0; const t0 = Date.now();
  const rate = setInterval(() => { if (count > 150) { try { ws.close(1008, 'rate'); } catch (e) { } } count = 0; }, 1000);
  ws.on('message', data => {
    count++; let m; try { m = JSON.parse(data); } catch (e) { return; } if (!m || typeof m.t !== 'string') return;
    if (!player) {
      if (m.t !== 'join') return;
      const mode = MODES[m.mode] ? m.mode : 'br', outfit = { skin: String(m.skin || 'rookie').slice(0, 12), pack: String(m.pack || 'pack').slice(0, 12), pick: String(m.pick || 'classic').slice(0, 12) };
      let r;
      if (m.create) { if (rooms.size >= MAX_ROOMS) return ws.send(JSON.stringify({ t: 'err', msg: 'Server is busy, try again soon' })); r = makeRoom(mode, { priv: true, code: newCode() }); }
      else r = findRoom(mode, m.code ? String(m.code).toUpperCase().slice(0, 4) : null);
      if (!r) return ws.send(JSON.stringify({ t: 'err', msg: 'No room with that code' }));
      if (r === 'full') return ws.send(JSON.stringify({ t: 'err', msg: 'That room is full or already started' }));
      if (r === 'busy') return ws.send(JSON.stringify({ t: 'err', msg: 'Server is busy, try again soon' }));
      room = r; player = room.add(ws, cleanName(m.name), outfit); return;
    }
    room.onMsg(player, m);
  });
  ws.on('close', () => { clearInterval(rate); if (room && player) room.remove(player); });
  ws.on('error', () => { });
});

// idle rooms are cleaned up
setInterval(() => { for (const r of [...rooms.values()]) if (!r.players.size && r.emptySince && Date.now() - r.emptySince > (r.cfg.arena ? 60000 : 5000)) { r.destroy(); rooms.delete(r.id); console.log('room', r.id, 'idle, removed'); } }, 5000);

server.listen(PORT, () => { console.log('Operation Last Stand server on http://localhost:' + PORT + '  (BR starts at ' + BR_MIN + ' players after ' + BR_DELAY + 's)'); setImmediate(prewarm); });
