# Operation Last Stand

Browser 3D battle royale (Three.js) with building, editing, loot, storm, controller support and **online multiplayer**.

## Run it

```powershell
npm install          # once (installs the `ws` WebSocket library)
npm start            # http://localhost:8080  - serves the game AND the multiplayer server
```

Open http://localhost:8080. **PLAY** = offline vs bots. **PLAY ONLINE** = real players.
Open two browser windows to test multiplayer yourself. Battle Royale needs 2 players to start
(`MIN_PLAYERS=1 npm start` lets you start alone for testing; `START_DELAY=5` shortens the countdown).

| Online mode | Players | Rules |
|---|---|---|
| Battle Royale | up to 25 | blimp drop, loot, chests, building, shrinking storm, last one standing |
| Arena Free-for-all | up to 12 | endless respawns, unlimited materials, first to 15 eliminations |
| Duel | 2 | build-fight, first to 5 eliminations |

Private rooms: **CREATE PRIVATE ROOM** gives a 4-letter code; friends use **JOIN CODE**.

## How multiplayer works

The server (`server/`) is the authority. Clients only send inputs and requests; the server decides the result.

| Server decides (cannot be cheated from the client) | Client predicts, server validates |
|---|---|
| health, shield, armor, damage, kills, winner | your movement (speed / teleport limits, rubber-banding on violation) |
| shots (ray tests with lag compensation), rockets, grenades, explosions | which weapon you hold (must be one you picked up) |
| building: placement rules, wood cost, support / collapse, piece health, edits | |
| loot, chests, pickups (distance checked), healing timers | |
| storm, blimp, deaths, loot drops, placements | |

Known limits (be honest about these before a big public launch):
* Ammo / magazines are tracked on your client (the server limits fire rate and requires owning the weapon).
* No vehicles, airdrops or bots online yet.
* One server process runs every room; each room is a separate simulated world, about 25 MB each.

Code layout: `shared/` runs in both the browser and the server (world, collision, weapons, building rules);
`server/` is Node only; `js/` is the browser client (`js/05e-net.js` is the networking glue).

## Tests

```powershell
npm run test:world    # server world == browser world (fingerprint)
npm run test:server   # 34 checks of the authoritative game logic
node server/test-load.js ws://localhost:8080/ws 24 15   # 24 fake players against a running server
```
Measured on a laptop: 24 players in 2 rooms = 0.3 ms average tick (budget 50 ms), ~6 KB/s per player.

## Put it online for free

The whole game is **one Node service** (static files + WebSocket on the same port), so one free host is enough.
There are three honest options; none is "free forever with zero limits":

1. **Render (free web service)** - easiest. Push this folder to a GitHub repo, then on render.com choose
   *New > Blueprint* and pick the repo (it reads `render.yaml`). You get `https://<name>.onrender.com`.
   Free instances **sleep after ~15 minutes without traffic** and take about a minute to wake; the first visitor waits.
2. **Oracle Cloud "Always Free" VM** - always on, no sleeping, but needs a card for identity verification and manual setup:
   install Node 20, `git clone`, `npm install`, `PORT=8080 node server/index.js` (keep it running with `pm2` or systemd),
   open port 8080 in the VM firewall and security list, and put Caddy or Cloudflare in front for HTTPS (`wss://`).
3. **Your own PC** - `npm start`, then share it with a tunnel (for example `cloudflared tunnel --url http://localhost:8080`).
   Free, but only online while your PC is on.

Environment variables: `PORT`, `MIN_PLAYERS` (BR, default 2), `START_DELAY` (BR countdown, default 20),
`MAX_ROOMS` (default 6; keep it low on free tiers), `ALLOWED_ORIGINS` (comma list; empty = any).

Free tiers have small CPU/RAM/bandwidth, so expect one or two live matches at a time. The game page and the server
must be on the **same origin** (the page connects to `/ws` on its own host), or enter the server address in
PLAY ONLINE > Server.

## Rebuild the single-file version

`node build.js` writes `dist/OperationLastStand.html` (offline play works from the file; online needs the server running).
