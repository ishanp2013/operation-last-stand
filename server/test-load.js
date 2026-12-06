'use strict';
// node server/test-load.js [ws://localhost:8080/ws] [clients=24] [seconds=15]
// Opens many fake players that walk around and shoot in Arena FFA rooms, then reports bandwidth and server tick cost.
const WebSocket = require('ws'), http = require('http');
const url = process.argv[2] || 'ws://localhost:8080/ws', N = +process.argv[3] || 24, SECS = +process.argv[4] || 15;
let rx = 0, rxMsgs = 0, corr = 0, joined = 0, hits = 0, kills = 0; const clients = [];
function bot(i) {
  const ws = new WebSocket(url); const me = { ws, id: 0, x: 0, y: 3, z: 575, yaw: Math.random() * 6.28, others: new Map() };
  ws.on('open', () => ws.send(JSON.stringify({ t: 'join', mode: 'ffa', name: 'Load' + i })));
  ws.on('message', d => { rx += d.length; rxMsgs++; const m = JSON.parse(d);
    if (m.t === 'welcome') me.id = m.id;
    else if (m.t === 'start' || m.t === 'respawn') { joined += m.t === 'start' ? 1 : 0; me.x = m.pos[0]; me.y = m.pos[1]; me.z = m.pos[2]; }
    else if (m.t === 'corr') { corr++; me.x = m.x; me.z = m.z; me.ak = m.id; }
    else if (m.t === 'hit') hits++; else if (m.t === 'died' && m.k === me.id) kills++;
    else if (m.t === 'snap') { me.others.clear(); for (const e of m.p) if (e[0] !== me.id) me.others.set(e[0], e); } });
  me.timer = setInterval(() => {
    if (ws.readyState !== 1 || !me.id) return; if (Math.random() < .05) me.yaw += (Math.random() - .5) * 2;
    me.x += -Math.sin(me.yaw) * .25; me.z += -Math.cos(me.yaw) * .25; me.x = Math.max(-55, Math.min(55, me.x)); me.z = Math.max(520, Math.min(630, me.z));
    ws.send(JSON.stringify({ t: 'st', x: me.x, y: me.y, z: me.z, yaw: me.yaw, pitch: 0, m: 0, c: 0, a: 0, w: 'ar', r: 3, ak: me.ak }));
    if (Math.random() < .15 && me.others.size) { const o = [...me.others.values()][0], d = [o[1] - me.x, o[2] + 1.1 - (me.y + 1.6), o[3] - me.z], L = Math.hypot(...d);
      ws.send(JSON.stringify({ t: 'shot', w: 'ar', r: 3, o: [me.x, me.y + 1.6, me.z], d: [d.map(v => v / L)], st: 0 })); }
  }, 50);
  clients.push(me);
}
for (let i = 0; i < N; i++) setTimeout(() => bot(i), i * 60);
setTimeout(() => { const t0 = Date.now(), r0 = rx; setTimeout(() => {
  const health = new Promise(r => http.get(url.replace('ws://', 'http://').replace('/ws', '/health'), res => { let b = ''; res.on('data', d => b += d); res.on('end', () => r(JSON.parse(b))); }).on('error', () => r({})));
  health.then(h => { const secs = (Date.now() - t0) / 1000;
    console.log(`clients: ${N} (joined ${joined}) | rooms: ${h.rooms} | server tick avg: ${h.tickMs} ms of 50 ms budget`);
    console.log(`download per client: ${((rx - r0) / secs / N / 1024).toFixed(1)} KB/s | total server out: ${((rx - r0) / secs / 1024).toFixed(0)} KB/s | corrections: ${corr} | hits: ${hits} | kills: ${kills}`);
    clients.forEach(c => { clearInterval(c.timer); try { c.ws.close(); } catch (e) { } }); setTimeout(() => process.exit(0), 300); }); }, SECS * 1000); }, N * 60 + 1500);
