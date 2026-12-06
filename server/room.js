'use strict';
/* One match. The server is authoritative for: health / shield / armor, damage and kills, building (planning, wood,
   support, destruction), loot and chests, healing, the storm, projectiles and the winner.
   Movement is client-predicted but validated here (speed / teleport limits, rubber-band corrections).          */
const { takeWorld } = require('./world');
const clock = () => performance.now() / 1000;

const MODES = {
  br:   { name: 'Battle Royale', cap: 25, min: 2, arena: false, goal: 0 },
  ffa:  { name: 'Arena Free-for-all', cap: 12, min: 1, arena: true, goal: 15, respawn: 3 },
  duel: { name: 'Duel', cap: 2, min: 2, arena: true, goal: 5, respawn: 2 }
};
const MODE_CODE = { ground: 0, bus: 1, fall: 2, glide: 3 };
const MODE_NAME = ['ground', 'bus', 'fall', 'glide'];
const SPEED_CAP = [11, 0, 46, 26];           // max horizontal m/s per movement mode (validation, with slack)
const TICK = 0.05;                           // 20 Hz simulation + snapshots
const r1 = v => Math.round(v * 10) / 10, r2 = v => Math.round(v * 100) / 100;

class Room {
  constructor(id, mode, opts = {}) {
    this.id = id; this.mode = mode; this.cfg = Object.assign({}, MODES[mode]);
    if (opts.min != null) this.cfg.min = opts.min;
    this.code = opts.code || null; this.priv = !!opts.priv;
    this.W = takeWorld();
    this.players = new Map(); this.nextPid = 1; this.sidc = 1;
    this.items = new Map(); this.chests = new Map(); this.projs = [];
    this.state = 'lobby'; this.countdown = 0; this.tickN = 0; this.t0 = clock(); this.startedWith = 0; this.endAt = 0;
    this.bt = 0; this.blimp = null; this.storm = null; this.emptySince = Date.now();
    if (this.cfg.arena) { this.W.setArenaCols(true); this.state = 'playing'; }
    this.timer = setInterval(() => this.step(), TICK * 1000);
  }
  get now() { return clock() - this.t0; }
  get alive() { let n = 0; for (const p of this.players.values()) if (p.alive) n++; return n; }
  get open() { return this.players.size < this.cfg.cap && (this.cfg.arena ? this.state !== 'closing' : this.state === 'lobby'); }

  /* ---------- networking helpers ---------- */
  send(p, o) { if (p.ws.readyState === 1) p.ws.send(JSON.stringify(o)); }
  all(o, except) { const s = JSON.stringify(o); for (const p of this.players.values()) if (p !== except && p.ws.readyState === 1) p.ws.send(s); }

  /* ---------- join / leave ---------- */
  add(ws, name, outfit) {
    const p = { id: this.nextPid++, ws, name, outfit, alive: false, mode: 'ground', pos: { x: 0, y: 0, z: 0 }, yaw: 0, pitch: 0, crouch: 0, ads: 0, hist: [], lastSt: this.now, speed: 0,
      hp: 100, shield: 0, armor: 0, armorT: 0, wood: 0, items: { bandage: 0, medkit: 0, mini: 0, big: 0, grenade: 0 }, owned: {}, wid: 'pk', wrar: 0, chan: null,
      tokens: 2, lastShot: 0, lastBuild: 0, lastMelee: 0, kills: 0, dmg: 0, deaths: 0, placement: 0, corr: 0, protect: 0, respawnAt: 0, lastFire: -9, unl: false, msgs: 0 };
    this.players.set(p.id, p); this.emptySince = 0;
    this.send(p, { t: 'welcome', id: p.id, room: this.id, code: this.code, mode: this.mode, modeName: this.cfg.name, tm: r2(this.now) });
    if (this.cfg.arena) { this.spawnArena(p); this.send(p, this.startMsg(p)); this.all({ t: 'join', id: p.id, name: p.name, outfit: p.outfit }, p); }
    else this.lobbyUpdate();
    return p;
  }
  remove(p) {
    if (!this.players.has(p.id)) return;
    const wasAlive = p.alive; this.players.delete(p.id);
    this.all({ t: 'leave', id: p.id });
    if (wasAlive && this.state === 'playing' && !this.cfg.arena) { p.alive = false; this.dropLoot(p); this.checkWin(); }
    if (!this.players.size) this.emptySince = Date.now(); else if (this.state === 'lobby') this.lobbyUpdate();
  }
  lobbyUpdate() {
    if (this.state !== 'lobby') return;
    const n = this.players.size;
    if (n >= this.cfg.min && !this.countdown) this.countdown = n >= this.cfg.cap ? 5 : (this.cfg.startDelay || 20);
    if (n < this.cfg.min) this.countdown = 0;
    if (n >= this.cfg.cap && this.countdown > 5) this.countdown = 5;
    this.all({ t: 'lobby', n, cap: this.cfg.cap, min: this.cfg.min, cd: Math.ceil(this.countdown), names: [...this.players.values()].map(p => p.name), mode: this.mode });
  }

  /* ---------- match start ---------- */
  startMsg(p) {
    const base = { t: 'start', mode: this.mode, modeName: this.cfg.name, you: p.id, tm: r2(this.now), goal: this.cfg.goal || 0,
      players: [...this.players.values()].map(q => ({ id: q.id, name: q.name, outfit: q.outfit })),
      pos: [r1(p.pos.x), r1(p.pos.y), r1(p.pos.z)], owned: Object.keys(p.owned).map(k => k.split('|')), items: p.items, wood: p.wood, unl: p.unl };
    if (this.cfg.arena) {
      base.builds = this.W.builds.map(s => this.pieceMsg(s));
      base.scores = this.scores();
    } else {
      base.blimp = this.blimp; base.t0 = r2(this.bt); base.storm = this.stormMsg();
      base.items_ = [...this.items.values()].map(i => this.itemArr(i)); base.chests = [...this.chests.values()].map(c => [c.id, r1(c.x), r1(c.y), r1(c.z), c.open ? 1 : 0, c.air ? 1 : 0]);
    }
    return base;
  }
  startBR() {
    const W = this.W; this.state = 'playing'; this.countdown = 0; this.startedWith = this.players.size; this.bt = 0;
    const a = Math.random() * 6.283; this.blimp = { ax: Math.round(Math.cos(a) * 620), az: Math.round(Math.sin(a) * 620), dx: -Math.cos(a), dz: -Math.sin(a), T: 42, alt: 260 };
    this.stormInit(); this.spawnLoot();
    for (const p of this.players.values()) {
      Object.assign(p, { alive: true, mode: 'bus', hp: 100, shield: 0, armor: 0, armorT: 0, wood: 120, kills: 0, dmg: 0, protect: 0 }); p.owned = { 'pk|0': 1 };
      p.pos = { x: this.blimpPos().x, y: W.ARENA.y + 0, z: this.blimpPos().z }; p.lastSt = this.now; p.hist.length = 0;
    }
    for (const p of this.players.values()) this.send(p, this.startMsg(p));
  }
  blimpPos() { const k = this.bt / this.blimp.T; return { x: this.blimp.ax * (1 - 2 * k), z: this.blimp.az * (1 - 2 * k), y: this.blimp.alt - 17 }; }
  spawnLoot() {
    const W = this.W;
    for (const s of W.lootSpots) if (Math.random() < .78) this.addItem(W.makeItem(s.tier, s.x, s.y, s.z));
    for (const c of W.chestSpots) this.addChest(c.x, c.y, c.z, c.tier, false);
    for (let n = 0; n < 200; n++) { const a = Math.random() * 6.283, rd = Math.sqrt(Math.random()) * 500, x = Math.cos(a) * rd, z = Math.sin(a) * rd, h = W.hAt(x, z); if (h < 1.5 || W.blockedXZ(x, z, 0)) continue; this.addItem(W.makeItem(0, x, h, z)); }
    for (let n = 0; n < 10; n++) { const a = Math.random() * 6.283, rd = Math.sqrt(Math.random()) * 480, x = Math.cos(a) * rd, z = Math.sin(a) * rd, h = W.hAt(x, z); if (h > 2) this.addChest(x, h, z, 1, false); }
  }
  addItem(o) { o.id_ = o.id; o.sid = this.sidc++; this.items.set(o.sid, o); return o; }
  itemArr(i) { return [i.sid, i.cat, i.id_, i.rar, i.n, i.mag || 0, r1(i.x), r1(i.y), r1(i.z)]; }
  addChest(x, y, z, tier, air) { const c = { id: this.sidc++, x, y, z, tier, open: false, air }; this.chests.set(c.id, c); return c; }

  /* ---------- arena ---------- */
  spawnArena(p) {
    const A = this.W.ARENA;
    for (let k = 0; k < 12; k++) { p.pos = { x: A.x + (Math.random() * 2 - 1) * (A.h - 8), y: A.y, z: A.z + (Math.random() * 2 - 1) * (A.h - 8) }; if (!this.W.collide({ x: p.pos.x, y: p.pos.y, z: p.pos.z }, .6, 1.8)) break; }
    Object.assign(p, { alive: true, mode: 'ground', hp: 100, shield: 0, armor: 0, armorT: 0, protect: 2.5, chan: null, unl: true, wood: 9999 });
    p.items = { bandage: 5, medkit: 2, mini: 4, big: 2, grenade: 6 }; p.owned = {};
    for (const id of ['pk', 'ar', 'sg', 'smg', 'sn', 'rl', 'pi']) p.owned[id + '|' + (id === 'pk' ? 0 : 3)] = 1;
    p.hist.length = 0; p.lastSt = this.now;
  }
  scores() { return [...this.players.values()].map(p => [p.id, p.kills, p.deaths]); }

  /* ---------- storm ---------- */
  stormInit() { const PH = this.W.PH; this.storm = { ph: 0, state: 'wait', t: PH[0][0], cx: 0, cz: 0, r: 650, fx: 0, fz: 0, fr: 650, tx: 0, tz: 0, tr: PH[0][2], tick: 0 }; this.pickNext(0); }
  pickNext(i) { const s = this.storm, W = this.W, tr = W.PH[i][2], maxOff = Math.max(0, s.r - tr) * .7; let x = s.cx, z = s.cz; for (let k = 0; k < 30; k++) { const a = Math.random() * 6.283, rd = Math.sqrt(Math.random()) * maxOff; x = s.cx + Math.cos(a) * rd; z = s.cz + Math.sin(a) * rd; if (W.hAt(x, z) > 1.5 && Math.hypot(x, z) < 470) break; } s.tx = x; s.tz = z; s.tr = tr; }
  stormMsg() { const s = this.storm; return s ? { ph: s.ph, state: s.state, t: r2(s.t), cx: r1(s.cx), cz: r1(s.cz), r: r1(s.r), fx: r1(s.fx), fz: r1(s.fz), fr: r1(s.fr), tx: r1(s.tx), tz: r1(s.tz), tr: s.tr } : null; }
  stormUpdate(dt) {
    const s = this.storm, PH = this.W.PH; if (!s) return; let changed = false;
    if (s.state !== 'final') {
      s.t -= dt;
      if (s.state === 'wait') { if (s.t <= 0) { s.state = 'shrink'; s.t = PH[s.ph][1]; s.fx = s.cx; s.fz = s.cz; s.fr = s.r; changed = true; } }
      else {
        const k = 1 - this.W.clamp(s.t / PH[s.ph][1], 0, 1); s.cx = this.W.lerp(s.fx, s.tx, k); s.cz = this.W.lerp(s.fz, s.tz, k); s.r = this.W.lerp(s.fr, s.tr, k);
        if (s.t <= 0) { s.cx = s.tx; s.cz = s.tz; s.r = s.tr; s.ph++; changed = true; if (s.ph >= PH.length) { s.ph = PH.length - 1; s.state = 'final'; } else { s.state = 'wait'; s.t = PH[s.ph][0]; this.pickNext(s.ph); } }
      }
    }
    s.tick -= dt;
    if (s.tick <= 0) { s.tick = 1; const dm = PH[Math.min(s.ph, PH.length - 1)][3]; for (const p of [...this.players.values()]) if (p.alive && p.mode !== 'bus' && Math.hypot(p.pos.x - s.cx, p.pos.z - s.cz) > s.r) this.hurt(p, dm, null, false, 'storm', true); }
    if (changed || this.tickN % 40 === 0) this.all({ t: 'storm', s: this.stormMsg() });
  }

  /* ---------- main tick ---------- */
  step() { const t = performance.now(); this.stepInner(); this.tickMs = (this.tickMs || 0) * .95 + (performance.now() - t) * .05; }
  stepInner() {
    const dt = TICK; this.tickN++; const now = this.now;
    if (this.state === 'lobby') {
      if (this.countdown > 0) { const before = Math.ceil(this.countdown); this.countdown -= dt; if (this.countdown <= 0) { if (this.players.size >= this.cfg.min) this.startBR(); else this.countdown = 0; } else if (Math.ceil(this.countdown) !== before) this.lobbyUpdate(); }
      return;
    }
    if (this.state === 'closing') return;
    if (!this.cfg.arena) {
      this.bt += dt;
      for (const p of this.players.values()) if (p.alive && p.mode === 'bus') { const b = this.blimpPos(); p.pos.x = b.x; p.pos.z = b.z; p.pos.y = b.y; if (this.bt > this.blimp.T + 1) p.mode = 'fall'; }
      this.stormUpdate(dt);
    }
    for (const p of this.players.values()) {
      if (p.alive) { p.tokens = Math.min(2.5, p.tokens + dt / .1); if (p.protect > 0) p.protect -= dt;
        if (p.chan) { p.chan.t += dt; if (p.chan.t >= p.chan.dur) this.finishHeal(p); }
        p.hist.push({ t: now, x: p.pos.x, y: p.pos.y, z: p.pos.z }); while (p.hist.length && p.hist[0].t < now - 1.2) p.hist.shift(); }
      else if (this.cfg.arena && p.respawnAt && now >= p.respawnAt) { p.respawnAt = 0; this.spawnArena(p); this.send(p, { t: 'respawn', pos: [r1(p.pos.x), r1(p.pos.y), r1(p.pos.z)], items: p.items, owned: Object.keys(p.owned).map(k => k.split('|')) }); this.vit(p); this.all({ t: 'respawned', id: p.id, x: r1(p.pos.x), y: r1(p.pos.y), z: r1(p.pos.z) }, p); }
    }
    this.stepProj(dt);
    this.snapshot(now);
    if (this.cfg.arena && this.state === 'playing') this.checkGoal();
    if (this.state === 'ended' && now > this.endAt) this.close();
  }
  snapshot(now) {
    const list = [];
    for (const p of this.players.values()) if (p.alive) list.push([p.id, r1(p.pos.x), r2(p.pos.y), r1(p.pos.z), r2(p.yaw), r2(p.pitch), MODE_CODE[p.mode] | (p.crouch ? 8 : 0) | (now - p.lastFire < .15 ? 16 : 0) | (p.ads ? 32 : 0), p.wid, p.wrar, r1(p.speed)]);
    this.all({ t: 'snap', tm: r2(now), p: list, a: this.alive });
  }
  close() { this.state = 'closing'; clearInterval(this.timer); for (const p of this.players.values()) try { p.ws.close(); } catch (e) { } this.players.clear(); this.onClose && this.onClose(this); }
  destroy() { clearInterval(this.timer); this.state = 'closing'; }

  /* ---------- client messages ---------- */
  onMsg(p, m) {
    switch (m.t) {
      case 'ping': this.send(p, { t: 'pong', c: m.c, tm: r2(this.now) }); break;
      case 'st': this.onState(p, m); break;
      case 'shot': this.onShot(p, m); break;
      case 'melee': this.onMelee(p, m); break;
      case 'rkt': this.onProj(p, m, 'rocket'); break;
      case 'gren': this.onProj(p, m, 'gren'); break;
      case 'pickup': this.onPickup(p, m); break;
      case 'chest': this.onChest(p, m); break;
      case 'dropi': this.onDrop(p, m); break;
      case 'use': this.onUse(p, m); break;
      case 'cancelUse': p.chan = null; break;
      case 'build': this.onBuild(p, m); break;
      case 'edit': this.onEdit(p, m); break;
      case 'weapon': if (m.w && this.W.W[m.w]) { p.wid = m.w; p.wrar = m.r | 0; } break;
    }
  }
  onState(p, m) {
    if (!p.alive) return;
    if (p.mode === 'bus') {                                         // jumping from the blimp: accept the client's drop point if it is near the blimp
      if (m.m !== 2) return; const b = this.blimpPos(); if (Math.hypot(m.x - b.x, m.z - b.z) > 60) return;
      p.pos.x = +m.x; p.pos.y = +m.y; p.pos.z = +m.z; p.mode = 'fall'; p.lastSt = this.now; return;
    }
    if (m.ak != null && m.ak < p.corr) return;                      // client has not applied the last correction yet
    const now = this.now, dt = Math.min(.3, Math.max(.01, now - p.lastSt)); p.lastSt = now;
    const x = +m.x, y = +m.y, z = +m.z; if (!(isFinite(x) && isFinite(y) && isFinite(z))) return;
    const mc = m.m | 0, mode = MODE_NAME[mc] || 'ground';
    if (p.mode === 'bus') p.mode = 'fall';
    const dist = Math.hypot(x - p.pos.x, z - p.pos.z), cap = (SPEED_CAP[mc] || 11) * dt + 1.5;
    if (dist > cap || Math.abs(y - p.pos.y) > 80 * dt + 2 || Math.hypot(x, z) > 700) { p.corr++; this.send(p, { t: 'corr', id: p.corr, x: r2(p.pos.x), y: r2(p.pos.y), z: r2(p.pos.z) }); return; }
    p.speed = p.speed * .6 + (dist / dt) * .4; p.pos.x = x; p.pos.y = y; p.pos.z = z; p.mode = mode;
    p.yaw = +m.yaw || 0; p.pitch = +m.pitch || 0; p.crouch = m.c ? 1 : 0; p.ads = m.a ? 1 : 0;
    if (m.w && this.W.W[m.w]) { p.wid = m.w; p.wrar = Math.max(0, Math.min(4, m.r | 0)); }
    if (this.cfg.arena && y < this.W.ARENA.y - 4) this.hurt(p, 9999, null, false, 'void');   // fell off the platform
  }
  /* position of player q at (server) time t, for lag compensation */
  posAt(q, t) {
    const h = q.hist; if (!h.length || t >= h[h.length - 1].t) return q.pos;
    for (let i = h.length - 1; i > 0; i--) if (h[i - 1].t <= t) { const a = h[i - 1], b = h[i], k = (t - a.t) / Math.max(1e-4, b.t - a.t); return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, z: a.z + (b.z - a.z) * k }; }
    return h[0];
  }
  /* nearest player hit by the ray, or null.  Returns {p,t,head} */
  rayPlayers(ox, oy, oz, dx, dy, dz, tmax, skip, rt) {
    let best = null;
    for (const q of this.players.values()) {
      if (q === skip || !q.alive || q.mode === 'bus' || q.protect > 0) continue;
      const pos = this.posAt(q, rt), ex = pos.x - ox, ez = pos.z - oz; if (ex * ex + ez * ez > (tmax + 2) * (tmax + 2)) continue; const sc = q.crouch ? .72 : 1;
      for (const s of this.W.SPHS) { const cx = ex, cy = pos.y + s[0] * sc - oy, cz = ez, b = cx * dx + cy * dy + cz * dz; if (b < 0) continue; const c = cx * cx + cy * cy + cz * cz - s[1] * s[1], disc = b * b - c; if (disc < 0) continue; const t = b - Math.sqrt(disc); if (t >= 0 && t < (best ? best.t : tmax)) best = { p: q, t, head: s[2] }; }
    }
    return best;
  }
  eyeOk(p, o) { return Array.isArray(o) && o.length === 3 && Math.hypot(o[0] - p.pos.x, o[1] - (p.pos.y + 1.6), o[2] - p.pos.z) < 4.5; }
  owns(p, id, rar) { return id === 'pk' || (p.owned[id + '|' + rar] > 0); }
  onShot(p, m) {
    if (!p.alive || p.mode === 'bus' || p.mode === 'fall') return; const W = this.W, d = W.W[m.w]; if (!d || d.melee || d.proj) return;
    const rar = Math.max(0, Math.min(4, m.r | 0)); if (!this.owns(p, m.w, rar) || !this.eyeOk(p, m.o) || !Array.isArray(m.d)) return;
    if (p.tokens < 1) return; p.tokens -= 1; const now = this.now; if (now - p.lastShot < d.rate * .8) return; p.lastShot = now; p.lastFire = now; p.wid = m.w; p.wrar = rar;
    const rt = Math.max(now - .4, Math.min(now, +m.st || now)), pel = Math.min(d.pel, m.d.length), mul = W.RM[rar], o = m.o, maxD = Math.min(d.range * 2, 500);
    const dmgTo = new Map(); let bHit = null;
    for (let i = 0; i < pel; i++) {
      let dx = +m.d[i][0], dy = +m.d[i][1], dz = +m.d[i][2], L = Math.hypot(dx, dy, dz); if (!(L > .5) || !isFinite(L)) continue; dx /= L; dy /= L; dz /= L;
      const tw = W.rayWorld(o[0], o[1], o[2], dx, dy, dz, maxD), wk = W.RH.kind, wo = W.RH.obj, hit = this.rayPlayers(o[0], o[1], o[2], dx, dy, dz, tw, p, rt);
      if (hit) { const f = 1 - W.clamp((hit.t - d.range * .6) / (d.range * 1.4), 0, .6), dmg = d.dmg * mul * f * (hit.head ? d.hs : 1), e = dmgTo.get(hit.p) || { d: 0, head: false, x: 0, y: 0, z: 0 };
        e.d += dmg; e.head = e.head || hit.head; e.x = o[0] + dx * hit.t; e.y = o[1] + dy * hit.t; e.z = o[2] + dz * hit.t; dmgTo.set(hit.p, e); }
      else if (wk === 'build' && wo && wo.ref) bHit = { s: wo.ref, d: d.dmg * mul };
    }
    for (const [q, e] of dmgTo) this.hurt(q, e.d, p, e.head, m.w, false, [e.x, e.y, e.z]);
    if (bHit) this.dmgBuild(bHit.s, bHit.d);
  }
  onMelee(p, m) {
    if (!p.alive || p.mode !== 'ground') return; const W = this.W, d = W.W.pk, now = this.now; if (now - p.lastMelee < d.rate * .8 || !this.eyeOk(p, m.o) || !Array.isArray(m.d)) return; p.lastMelee = now; p.lastFire = now;
    let dx = +m.d[0], dy = +m.d[1], dz = +m.d[2]; const L = Math.hypot(dx, dy, dz); if (!(L > .5)) return; dx /= L; dy /= L; dz /= L; const o = m.o, rt = Math.max(now - .4, Math.min(now, +m.st || now));
    const tw = W.rayWorld(o[0], o[1], o[2], dx, dy, dz, d.range + .6), wk = W.RH.kind, wo = W.RH.obj, hit = this.rayPlayers(o[0], o[1], o[2], dx, dy, dz, tw, p, rt);
    if (hit && hit.t < d.range + .6) this.hurt(hit.p, d.dmg * (hit.head ? 1.5 : 1), p, hit.head, 'pk', false, [o[0] + dx * hit.t, o[1] + dy * hit.t, o[2] + dz * hit.t]);
    else if (wk === 'tree') { this.addWood(p, 10); this.send(p, { t: 'harv', k: 'tree' }); }
    else if (wk === 'rock') { this.addWood(p, 4); this.send(p, { t: 'harv', k: 'rock' }); }
    else if (wk === 'build' && wo && wo.ref) this.dmgBuild(wo.ref, 15);
  }
  addWood(p, n) { if (p.unl) return; p.wood = Math.min(500, p.wood + n); this.vit(p); }
  onProj(p, m, kind) {
    if (!p.alive || p.mode !== 'ground' || !this.eyeOk(p, m.o) || !Array.isArray(m.d)) return; const W = this.W, now = this.now;
    if (kind === 'rocket') { const rar = Math.max(0, Math.min(4, m.r | 0)); if (!this.owns(p, 'rl', rar) || now - p.lastShot < W.W.rl.rate * .8) return; p.lastShot = now; }
    else { if (p.items.grenade <= 0 || now - p.lastShot < .4) return; p.items.grenade--; p.lastShot = now; }
    p.lastFire = now; let dx = +m.d[0], dy = +m.d[1], dz = +m.d[2]; const L = Math.hypot(dx, dy, dz); if (!(L > .5)) return; dx /= L; dy /= L; dz /= L;
    const sp = kind === 'rocket' ? 58 : 17, pr = { id: this.sidc++, kind, owner: p, x: m.o[0] + dx * .8, y: m.o[1] + dy * .8 - .1, z: m.o[2] + dz * .8, vx: dx * sp, vy: dy * sp + (kind === 'gren' ? 4 : 0), vz: dz * sp, life: kind === 'rocket' ? 6 : 2.3 };
    this.projs.push(pr); this.all({ t: 'prj', k: kind === 'rocket' ? 'r' : 'g', id: pr.id, o: [r1(pr.x), r1(pr.y), r1(pr.z)], d: [r2(dx), r2(dy), r2(dz)], own: p.id }, p);
  }
  stepProj(dt) {
    const W = this.W;
    for (let i = this.projs.length - 1; i >= 0; i--) {
      const q = this.projs[i]; q.life -= dt; const ox = q.x, oy = q.y, oz = q.z;
      if (q.kind === 'rocket') {
        q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; const dx = q.x - ox, dy = q.y - oy, dz = q.z - oz, L = Math.hypot(dx, dy, dz) || .01, t = W.rayWorld(ox, oy, oz, dx / L, dy / L, dz / L, L + .3); let hit = W.RH.kind !== null;
        const ph = this.rayPlayers(ox, oy, oz, dx / L, dy / L, dz / L, hit ? t : L + .3, q.owner, this.now); if (ph) hit = true;
        if (hit || q.life <= 0) { const tt = ph ? ph.t : t; this.explode(ox + dx / L * tt, oy + dy / L * tt, oz + dz / L * tt, 7, 110, q.owner); this.projs.splice(i, 1); }
      } else {
        q.vy -= 24 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; const h = W.hAt(q.x, q.z) + .15; if (q.y < h) { q.y = h; q.vy *= -.4; q.vx *= .7; q.vz *= .7; }
        const a = W.collide({ x: q.x, y: q.y, z: q.z }, .1, .2); if (a) { q.x = ox; q.z = oz; q.vx *= -.4; q.vz *= -.4; }
        if (q.life <= 0) { this.explode(q.x, q.y, q.z, 6, 90, q.owner); this.projs.splice(i, 1); }
      }
    }
  }
  explode(x, y, z, r, dmg, owner) {
    this.all({ t: 'boom', x: r1(x), y: r1(y), z: r1(z), r });
    for (const q of [...this.players.values()]) {
      if (!q.alive || q.mode === 'bus' || q.protect > 0) continue; const d = Math.hypot(q.pos.x - x, q.pos.y + 1 - y, q.pos.z - z); if (d >= r) continue;
      const f = 1 - d / r, dm = dmg * f * f * 1.4 + dmg * .1; this.hurt(q, q === owner ? dm * .5 : dm, owner, false, owner && owner.wid === 'rl' ? 'rl' : 'gren', false, [q.pos.x, q.pos.y + 1.2, q.pos.z]);
    }
    for (const s of this.W.builds.slice()) { const d = Math.hypot(s.x - x, s.z - z); if (d < r + 2) this.dmgBuild(s, dmg * (1 - d / (r + 3))); }
  }

  /* ---------- health ---------- */
  vit(p) { this.send(p, { t: 'vit', hp: Math.round(p.hp), sh: Math.round(p.shield), ar: Math.round(p.armor), at: p.armorT, wd: p.unl ? 9999 : p.wood, it: p.items }); }
  hurt(v, d, src, head, weapon, storm, at) {
    if (!v.alive || v.mode === 'bus' || v.protect > 0 || d <= 0) return;
    if (v.armor > 0) { d *= 1 - (.1 + v.armorT * .1); v.armor = Math.max(0, v.armor - d * .8); }
    if (v.shield > 0) { const s = Math.min(v.shield, d); v.shield -= s; d -= s; } const dealt = Math.min(d + 0, v.hp); v.hp -= d;
    if (src && src !== v) { src.dmg += dealt; this.send(src, { t: 'hit', v: v.id, d: Math.round(dealt), h: head ? 1 : 0, p: at ? at.map(r1) : null }); }
    this.send(v, { t: 'dmg', sx: src ? r1(src.pos.x) : null, sz: src ? r1(src.pos.z) : null, st: storm ? 1 : 0 });
    if (v.hp <= 0) { v.hp = 0; this.vit(v); this.die(v, src, head, weapon, storm); } else this.vit(v);
  }
  die(v, src, head, weapon, storm) {
    v.alive = false; v.chan = null; v.deaths++; const alive = this.alive;
    if (src && src !== v) src.kills++;
    if (!this.cfg.arena) { v.placement = alive + 1; this.dropLoot(v); }
    this.all({ t: 'died', v: v.id, k: src && src !== v ? src.id : -1, w: weapon || '', h: head ? 1 : 0, storm: storm ? 1 : 0, pl: v.placement });
    if (this.cfg.arena) { v.respawnAt = this.now + this.cfg.respawn; this.all({ t: 'score', s: this.scores() }); }
    else this.checkWin();
  }
  dropLoot(v) {
    const W = this.W, spawn = it => { it.x = v.pos.x + (Math.random() - .5) * 1.6; it.y = v.pos.y; it.z = v.pos.z + (Math.random() - .5) * 1.6; const o = this.addItem(it); this.all({ t: 'iAdd', i: [this.itemArr(o)] }); };
    for (const k in v.owned) { const [id, rar] = k.split('|'); if (id === 'pk') continue; for (let n = 0; n < v.owned[k]; n++) spawn({ cat: 0, id, rar: +rar, n: 1, mag: W.W[id].mag }); }
    for (const id in v.items) if (v.items[id] > 0) { const cat = id === 'bandage' || id === 'medkit' ? 2 : id === 'grenade' ? 5 : 3; spawn({ cat, id, rar: id === 'medkit' || id === 'big' ? 2 : 0, n: v.items[id] }); v.items[id] = 0; }
    if (v.wood > 20) spawn({ cat: 6, id: 'wood', rar: 0, n: Math.min(200, v.wood >> 1) });
  }
  onUse(p, m) { const h = this.W.HEAL[m.id]; if (!h || !p.alive || p.chan || p.mode !== 'ground' || (p.items[m.id] | 0) <= 0) return; if (h.hp && p.hp >= h.max) return; if (h.sh && p.shield >= h.max) return; p.chan = { id: m.id, t: 0, dur: h.t }; }
  finishHeal(p) { const c = p.chan, h = this.W.HEAL[c.id]; p.chan = null; if (!h || p.items[c.id] <= 0) return; p.items[c.id]--; if (h.hp) p.hp = Math.min(h.max, p.hp + h.hp); if (h.sh) p.shield = Math.min(h.max, p.shield + h.sh); this.vit(p); }

  /* ---------- loot ---------- */
  onPickup(p, m) {
    const it = this.items.get(m.id); if (!it || !p.alive || p.mode !== 'ground' || p.unl && it.cat === 6) return this.send(p, { t: 'pickNo', id: m.id });
    if (Math.hypot(it.x - p.pos.x, it.z - p.pos.z) > 4.6 || Math.abs(it.y - p.pos.y) > 4) return this.send(p, { t: 'pickNo', id: m.id });
    const W = this.W;
    if (it.cat === 2 || it.cat === 3 || it.cat === 5) { if ((p.items[it.id_] | 0) >= W.ITEM_CAP[it.id_]) return this.send(p, { t: 'pickNo', id: m.id }); p.items[it.id_] = Math.min(W.ITEM_CAP[it.id_], p.items[it.id_] + it.n); }
    else if (it.cat === 0) { const k = it.id_ + '|' + it.rar; p.owned[k] = (p.owned[k] | 0) + 1; }
    else if (it.cat === 4) { if (!(p.armorT < it.n || p.armor <= 0)) return this.send(p, { t: 'pickNo', id: m.id }); p.armorT = it.n; p.armor = 100; }
    else if (it.cat === 6) { if (p.wood >= 500) return this.send(p, { t: 'pickNo', id: m.id }); p.wood = Math.min(500, p.wood + it.n); }
    this.items.delete(it.sid); this.send(p, { t: 'pickOk', i: this.itemArr(it) }); this.all({ t: 'iDel', id: it.sid }, p); this.vit(p);
  }
  onChest(p, m) {
    const c = this.chests.get(m.id); if (!c || c.open || !p.alive || p.mode !== 'ground' || Math.hypot(c.x - p.pos.x, c.z - p.pos.z) > 4.6) return; c.open = true;
    const n = c.air ? 4 : 3, add = []; for (let i = 0; i < n; i++) { const o = this.addItem(this.W.makeItem(c.air ? 3 : c.tier, c.x + this.W.rnd(-1.4, 1.4), c.y, c.z + this.W.rnd(-1.4, 1.4), i === 0 ? 0 : undefined, c.air ? 3 : (i === 0 ? 2 : 0))); add.push(this.itemArr(o)); }
    this.all({ t: 'chOpen', id: c.id }); this.all({ t: 'iAdd', i: add });
  }
  onDrop(p, m) {
    if (!p.alive || p.mode !== 'ground' || Math.hypot(m.x - p.pos.x, m.z - p.pos.z) > 5) return; const cat = m.c | 0, id = String(m.d), n = Math.max(1, Math.min(200, m.n | 0)), rar = Math.max(0, Math.min(4, m.r | 0)); let it = { cat, id, rar, n, x: +m.x, y: +m.y, z: +m.z };
    if (cat === 0) { const k = id + '|' + rar; if (id === 'pk' || !(p.owned[k] > 0)) return; p.owned[k]--; it.mag = this.W.W[id] ? this.W.W[id].mag : 0; }
    else if (cat === 2 || cat === 3 || cat === 5) { if ((p.items[id] | 0) < n) return; p.items[id] -= n; }
    else if (cat !== 1) return;
    const o = this.addItem(it); this.all({ t: 'iAdd', i: [this.itemArr(o)] }); this.vit(p);
  }

  /* ---------- building ---------- */
  pieceMsg(s) { return { id: s.sid, pc: s.type, x: s.x, z: s.z, y0: s.y0, ax: s.axis || null, h: s.h, dx: s.dx || 0, dz: s.dz || 0, base: s.base, key: s.key, hp: Math.round(s.hp), holes: s.holes || 0 }; }
  onBuild(p, m) {
    const W = this.W, now = this.now, pc = m.pc | 0;
    const no = () => this.send(p, { t: 'bNo', key: m.key });
    if (!p.alive || p.mode !== 'ground' || pc < 0 || pc > 3 || now - p.lastBuild < .06 || W.builds.length >= 420) return no();
    const px = +m.x, py = +m.y, pz = +m.z; if (!(isFinite(px) && isFinite(py) && isFinite(pz)) || Math.hypot(px - p.pos.x, pz - p.pos.z) > 4 || Math.abs(py - p.pos.y) > 4) return no();
    const o = W.planFor({ pos: { x: px, y: py, z: pz } }, pc, +m.yaw || 0, +m.pitch || 0);
    if (!o.ok || (!p.unl && p.wood < o.cost)) return no();
    p.lastBuild = now; if (!p.unl) p.wood -= o.cost; const s = W.newPiece(o); s.sid = this.sidc++; s.owner = p.id;
    this.send(p, { t: 'bAck', key: s.key, id: s.sid }); this.all({ t: 'bAdd', b: this.pieceMsg(s), by: p.id }, p); this.vit(p);
  }
  onEdit(p, m) {
    const s = this.W.builds.find(b => b.sid === m.id); if (!s || !p.alive || (s.type !== 0 && s.type !== 1)) return; const h = m.holes | 0; if (h < 0 || h >= 511 || Math.hypot(s.x - p.pos.x, s.z - p.pos.z) > 30) return;
    this.W.setHoles(s, h); this.all({ t: 'bEdit', id: s.sid, holes: h }, p);
  }
  dmgBuild(s, d) {
    s.hp -= d; if (s.hp > 0) { this.all({ t: 'bHp', id: s.sid, hp: Math.round(s.hp) }); return; }
    this.W.removePiece(s); const gone = [s.sid]; for (const b of this.W.supportScan()) { this.W.removePiece(b); gone.push(b.sid); }
    this.all({ t: 'bDel', ids: gone, collapse: gone.length > 1 ? 1 : 0 });
  }

  /* ---------- win conditions ---------- */
  checkWin() {
    if (this.state !== 'playing' || this.cfg.arena) return; const alive = this.alive;
    if (alive <= 1 && (this.startedWith > 1 || alive === 0)) this.endMatch([...this.players.values()].find(p => p.alive) || null);
  }
  checkGoal() { if (!this.cfg.goal) return; for (const p of this.players.values()) if (p.kills >= this.cfg.goal) return this.endMatch(p); }
  endMatch(winner) {
    if (this.state === 'ended' || this.state === 'closing') return; this.state = 'ended'; this.endAt = this.now + 12;
    const board = [...this.players.values()].map(p => ({ id: p.id, name: p.name, kills: p.kills, dmg: Math.round(p.dmg), deaths: p.deaths, placement: p.alive ? 1 : p.placement })).sort((a, b) => b.kills - a.kills);
    this.all({ t: 'end', winner: winner ? winner.id : -1, board });
  }
}
module.exports = { Room, MODES };
