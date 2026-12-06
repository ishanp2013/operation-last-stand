'use strict';
// node server/test-world.js
// Builds the world twice headlessly and checks it is identical, then prints the fingerprint so it can be
// compared with the one the browser reports (open the game, run:  worldDigest([...lootSpots,...chestSpots]) ).
const { loadWorld } = require('./world');
const t0 = Date.now();
const a = loadWorld(), da = a.digest();
const b = loadWorld(), db = b.digest();
console.log('build time', Date.now() - t0, 'ms for 2 worlds');
console.log('world A', JSON.stringify(da));
console.log('world B', JSON.stringify(db));
let ok = JSON.stringify(da) === JSON.stringify(db);
console.log(ok ? 'PASS: two headless builds are identical' : 'FAIL: headless builds differ');
// sanity: terrain + collision behave
const h = a.hAt(0, 0), g = a.groundAt(0, 0, 100);
console.log('height at spire', h.toFixed(2), 'ground', g.toFixed(2), 'POIs', a.POIS.length, 'loot spots', a.lootSpots.length, 'chests', a.chestSpots.length);
const p = { x: 0, y: g, z: 0 };
console.log('ray down hits at', a.rayWorld(0, g + 50, 0, 0, -1, 0, 100).toFixed(2), a.RH.kind);
process.exit(ok ? 0 : 1);
