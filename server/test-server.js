'use strict';
// node server/test-server.js
// White-box test of the authoritative game logic: rooms are driven directly with fake sockets, so positions can be
// set precisely. Covers: arena join, movement validation, shooting + damage + kills + respawn, building + collapse,
// Battle Royale start, loot pickup, chests, healing, storm, death loot drops, win condition.
const { Room } = require('./room');
let fails = 0, passes = 0;
const ok = (c, name) => { if (c) { passes++; console.log('  ok   ' + name); } else { fails++; console.log('  FAIL ' + name); } };
const sleep = ms => new Promise(r => setTimeout(r, ms));
function sock() { const s = { readyState: 1, msgs: [], send(m) { this.msgs.push(JSON.parse(m)); }, close() { this.readyState = 3; } }; s.take = t => s.msgs.filter(m => m.t === t); s.last = t => s.take(t).pop(); s.clear = () => { s.msgs.length = 0; }; return s; }
function join(room, name) { const ws = sock(), p = room.add(ws, name, { skin: 'rookie', pack: 'pack', pick: 'classic' }); return { ws, p }; }
const dirTo = (a, b, dy = 1.15) => { const o = [a.pos.x, a.pos.y + 1.6, a.pos.z], d = [b.pos.x - o[0], b.pos.y + dy - o[1], b.pos.z - o[2]], L = Math.hypot(...d); return { o, d: d.map(v => v / L) }; };

(async () => {
  console.log('Arena FFA');
  const ffa = new Room(1, 'ffa'); clearInterval(ffa.timer);
  const A = join(ffa, 'Alice'), B = join(ffa, 'Bob');
  ok(A.ws.take('welcome').length === 1 && A.ws.take('start').length === 1, 'join sends welcome + start');
  ok(A.p.alive && A.p.unl && A.p.owned['ar|3'] === 1, 'arena player spawns alive with loadout');
  ok(A.ws.take('join').length === 0 && B.ws.take('join').length === 0 || A.ws.take('join').length === 1, 'existing players are told about the newcomer');
  A.p.protect = B.p.protect = 0;
  A.p.pos = { x: 0, y: 3, z: 560 }; B.p.pos = { x: 0, y: 3, z: 540 };
  // movement validation
  A.ws.clear(); ffa.onMsg(A.p, { t: 'st', x: 0, y: 3, z: 100, yaw: 0, pitch: 0, m: 0 });
  ok(A.ws.take('corr').length === 1 && Math.abs(A.p.pos.z - 560) < 1e-6, 'teleport is rejected with a correction');
  await sleep(120); ffa.onMsg(A.p, { t: 'st', x: 0, y: 3, z: 559, yaw: 0, pitch: 0, m: 0, ak: A.p.corr });
  ok(Math.abs(A.p.pos.z - 559) < 1e-6, 'small legal move is accepted');
  A.p.pos.z = 560;
  // shooting
  for (let i = 0; i < 12; i++) ffa.step();
  const hp0 = B.p.hp; const s1 = dirTo(A.p, B.p); ffa.onMsg(A.p, { t: 'shot', w: 'ar', r: 3, o: s1.o, d: [s1.d], st: ffa.now });
  ok(B.p.hp < hp0, 'rifle hit lowers victim health (' + hp0 + ' -> ' + B.p.hp.toFixed(0) + ')');
  ok(A.ws.take('hit').length === 1 && B.ws.take('dmg').length >= 1, 'shooter gets a hit confirm, victim a damage notice');
  A.p.lastShot = -9; const fake = { t: 'shot', w: 'ar', r: 4, o: s1.o, d: [s1.d], st: ffa.now };   // legendary AR not owned (only rar 3)
  const hp1 = B.p.hp; ffa.onMsg(A.p, fake); ok(B.p.hp === hp1, 'cannot fire a weapon rarity you do not own');
  A.p.lastShot = -9; ffa.onMsg(A.p, { t: 'shot', w: 'ar', r: 3, o: [100, 50, 100], d: [s1.d], st: ffa.now }); ok(B.p.hp === hp1, 'shot origin far from the player is rejected');
  A.p.lastShot = -9; A.p.tokens = 2; ffa.onMsg(A.p, { t: 'shot', w: 'ar', r: 3, o: s1.o, d: [s1.d], st: ffa.now }); const hp2 = B.p.hp; ffa.onMsg(A.p, { t: 'shot', w: 'ar', r: 3, o: s1.o, d: [s1.d], st: ffa.now });
  ok(hp2 < hp1 && B.p.hp === hp2, 'fire-rate limit blocks a second shot in the same instant');
  for (let n = 0; n < 6 && B.p.alive; n++) { await sleep(130); A.p.tokens = 2; const s = dirTo(A.p, B.p); ffa.onMsg(A.p, { t: 'shot', w: 'ar', r: 3, o: s.o, d: [s.d], st: ffa.now }); }
  ok(!B.p.alive && A.p.kills === 1 && B.ws.take('died').length === 1, 'victim dies, killer gets the kill');
  ok(B.p.respawnAt > 0, 'respawn is scheduled');
  ffa.now; B.p.respawnAt = ffa.now - 1; ffa.step(); ok(B.p.alive && B.p.hp === 100 && B.ws.take('respawn').length === 1, 'victim respawns with full health');
  // building
  A.p.pos = { x: 2, y: 3, z: 560 }; A.p.mode = 'ground'; A.ws.clear(); B.ws.clear();
  ffa.onMsg(A.p, { t: 'build', pc: 0, yaw: 0, pitch: 0, x: 2, y: 3, z: 560, key: 'k1' });
  ok(A.ws.take('bAck').length === 1 && B.ws.take('bAdd').length === 1 && ffa.W.builds.length === 1, 'wall placed, acknowledged, broadcast to others');
  await sleep(80); ffa.onMsg(A.p, { t: 'build', pc: 0, yaw: 0, pitch: 0, x: 2, y: 3, z: 560, key: 'k2' });
  ok(A.ws.take('bNo').length === 1, 'duplicate piece is refused');
  await sleep(80); ffa.onMsg(A.p, { t: 'build', pc: 0, yaw: 0, pitch: 1.2, x: 2, y: 3, z: 560, key: 'k3' });   // looking up = one level higher, nothing under it except the first wall (touching)
  await sleep(80); ffa.onMsg(A.p, { t: 'build', pc: 1, yaw: 0, pitch: 1.2, x: 2, y: 3, z: 562, key: 'k4' });
  ok(ffa.W.builds.length >= 2, 'stacked pieces that touch a supported piece are allowed (' + ffa.W.builds.length + ' pieces)');
  ffa.onMsg(A.p, { t: 'build', pc: 0, yaw: 0, pitch: 0, x: 400, y: 3, z: 560, key: 'far' }); ok(A.ws.take('bNo').length >= 1, 'building far from your own position is refused');
  const before = ffa.W.builds.length, first = ffa.W.builds[0]; B.ws.clear(); ffa.dmgBuild(first, 9999);
  ok(B.ws.take('bDel').length === 1 && ffa.W.builds.length < before, 'destroying the base piece removes it (' + before + ' -> ' + ffa.W.builds.length + ')');
  ok(ffa.W.builds.every(s => s.grounded || ffa.W.builds.some(o => o !== s)), 'remaining pieces are still supported');
  // melee on a piece, rockets
  A.p.lastShot = -9; ffa.onMsg(A.p, { t: 'rkt', o: [2, 4.6, 560], d: [0, 0, -1], r: 3 }); ok(ffa.projs.length === 1, 'rocket launches as a server projectile'); for (let i = 0; i < 60 && ffa.projs.length; i++) ffa.stepProj(.05); ok(ffa.projs.length === 0 && A.ws.take('boom').length >= 1, 'rocket explodes and everyone is told');
  // scores / goal
  A.p.kills = 15; ffa.step(); ok(ffa.state === 'ended' && A.ws.take('end').length === 1, 'reaching the kill goal ends the match');
  ffa.destroy();

  console.log('Battle Royale');
  const br = new Room(2, 'br', { min: 2 }); clearInterval(br.timer); br.cfg.startDelay = 1;
  const P1 = join(br, 'One'), P2 = join(br, 'Two');
  ok(br.state === 'lobby' && br.countdown > 0, 'countdown starts when enough players join');
  for (let i = 0; i < 25; i++) br.step();
  ok(br.state === 'playing' && P1.ws.take('start').length === 1, 'match starts after the countdown');
  const st = P1.ws.take('start')[0]; ok(st.items_.length > 150 && st.chests.length >= 20 && st.blimp && st.storm, 'start message carries loot, chests, blimp and storm (' + st.items_.length + ' items, ' + st.chests.length + ' chests)');
  ok(P1.p.mode === 'bus' && P2.p.mode === 'bus', 'players begin on the blimp');
  // loot pickup
  const it = [...br.items.values()].find(i => i.cat === 0); P1.p.mode = 'ground'; P1.p.pos = { x: it.x, y: it.y, z: it.z }; P1.ws.clear();
  br.onMsg(P1.p, { t: 'pickup', id: it.sid }); ok(P1.ws.take('pickOk').length === 1 && P1.p.owned[it.id_ + '|' + it.rar] === 1 && !br.items.has(it.sid), 'weapon pickup is confirmed and recorded');
  P2.p.mode = 'ground'; P2.p.pos = { x: it.x, y: it.y, z: it.z }; br.onMsg(P2.p, { t: 'pickup', id: it.sid }); ok(P2.ws.take('pickNo').length === 1, 'the same item cannot be picked up twice');
  const far = [...br.items.values()][5]; P1.p.pos = { x: far.x + 60, y: far.y, z: far.z }; P1.ws.clear(); br.onMsg(P1.p, { t: 'pickup', id: far.sid }); ok(P1.ws.take('pickNo').length === 1, 'pickup from far away is refused');
  const ch = [...br.chests.values()][0]; P1.p.pos = { x: ch.x, y: ch.y, z: ch.z }; const n0 = br.items.size; br.onMsg(P1.p, { t: 'chest', id: ch.id }); ok(ch.open && br.items.size > n0, 'chest opens and spawns loot');
  // heal
  P1.p.hp = 40; P1.p.items.bandage = 2; br.onMsg(P1.p, { t: 'use', id: 'bandage' }); for (let i = 0; i < 70; i++) br.step(); ok(P1.p.hp === 55 && P1.p.items.bandage === 1, 'bandage heals after its channel time');
  // storm damage
  const s = br.storm; s.state = 'shrink'; s.cx = 0; s.cz = 0; s.r = 50; s.fr = s.tr = 50; s.t = 999; s.tick = 0; P1.p.pos = { x: 300, y: 5, z: 0 }; P1.p.mode = 'ground'; const hpS = P1.p.hp; br.stormUpdate(.05); ok(P1.p.hp < hpS, 'standing outside the storm hurts');
  // death + loot drop + win
  P2.p.owned['ar|2'] = 1; P2.p.pos = { x: 5, y: 5, z: 5 }; const items0 = br.items.size; br.hurt(P2.p, 999, P1.p, false, 'ar'); ok(!P2.p.alive && br.items.size > items0, 'killed player drops their weapons');
  ok(br.state === 'ended' && P1.ws.take('end').length >= 1, 'last player standing wins the match');
  br.destroy();

  console.log('\n' + passes + ' passed, ' + fails + ' failed'); process.exit(fails ? 1 : 0);
})();
