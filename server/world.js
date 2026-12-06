'use strict';
/* Headless world loader.
   Builds the SAME island the browser builds, without any graphics. Loaded as-is, unchanged:
     shared/core.js   terrain, seeded RNG, collision grid, ray casts
     shared/data.js   weapons, loot tables, healing, storm phases, hit spheres
     shared/build.js  building rules (planning, support, colliders)
     js/02-world.js   point-of-interest + vegetation builders
   02-world.js also creates meshes; in Node every THREE / DOM / Batch call is answered by a do-nothing stub,
   so only collision data, loot spots and chest spots remain.
   Each call returns an independent world (own collision grid + own `builds`), so every room is isolated.      */
const vm = require('vm'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const SRC = { core: read('shared/core.js'), data: read('shared/data.js'), build: read('shared/build.js'), world: read('js/02-world.js') };

const STUBS = `
var __stub = (function () {
  const f = function () {};
  const p = new Proxy(f, { get: (t, k) => k === Symbol.toPrimitive ? () => 0 : k === 'then' ? undefined : p, apply: () => p, construct: () => p });
  return p;
})();
var THREE = __stub, Batch = __stub, Color = __stub, V3 = __stub, Group = __stub, TM = __stub,
    UB = __stub, UC = __stub, UCT = __stub, UK = __stub, UK4 = __stub, UK3 = __stub, UI = __stub, UP = __stub,
    scene = __stub, camera = __stub, document = __stub, window = __stub, S = { quality: 'low' }, QUAL = { low: {} };
`;

function loadWorld() {
  const ctx = vm.createContext({ console });
  const run = (code, name) => vm.runInContext(code, ctx, { filename: name });
  run(STUBS, 'headless-stubs');
  run(SRC.core, 'shared/core.js');
  run(SRC.data, 'shared/data.js');
  run(SRC.build, 'shared/build.js');
  run(SRC.world, 'js/02-world.js');
  // Same order the browser uses: height grid, points of interest + roads, vegetation colliders.
  run('initHeightGrid(); buildWorld(); buildVeg();', 'world-init');
  return run(`({
    clamp, lerp, rnd, pick, hAt, groundAt, collide, rayWorld, los, RH, WS,
    POIS, POI, lootSpots, chestSpots, blockedXZ,
    W, RM, HEAL, ITEM_CAP, PH, SPHS, AMMO_CAP, makeItem,
    builds, CELL, H3, TH, ARENA, BCOST, planFor, newPiece, removePiece, setHoles, supportScan, setArenaCols,
    rows: worldRows,
    digest: () => worldDigest([...lootSpots, ...chestSpots])
  })`, 'world-export');
}

/* Building a world takes ~1.3 s of CPU. Keep one spare ready so creating a room is instant. */
let spare = null;
function takeWorld() { const w = spare || loadWorld(); spare = null; setImmediate(() => { try { spare = loadWorld(); } catch (e) { console.error(e); } }); return w; }
function prewarm() { if (!spare) spare = loadWorld(); }

module.exports = { loadWorld, takeWorld, prewarm };
