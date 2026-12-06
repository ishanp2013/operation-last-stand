# Operation Last Stand - multiplayer plan

> **Status: steps 1-9 are implemented** (see README.md for how to run, test and deploy). Differences from the plan below:
> movement is client-predicted and *validated* by the server (not a full server-side movement simulation), ammo is client-side,
> and there are no online vehicles, airdrops or bots yet. Everything else (damage, building, loot, storm, winner) is server-authoritative.

Goal: a public, free-to-host online game: Battle Royale plus the arena modes (Freebuild, BoxFight, Aim Training), all in one go.

## Architecture
- **Client** (what exists now): rendering, input, HUD, audio, client-side prediction of the local player, interpolation of everyone else.
- **Server** (new, Node.js + `ws`): the only authority. Runs the match at 20-30 ticks/s. Clients send *inputs*; the server sends *state snapshots* and events. Cheating (speed, damage, wood, infinite ammo) is rejected because the server owns all of it.
- **Shared code** (new `shared/` folder, plain JS that runs in both Node and the browser): world generation from a fixed seed, terrain height, collision (grid, boxes, circles, platforms), weapon stats, building rules (grid, support, collapse), storm schedule, item tables.
- **Static client hosting**: the HTML/JS/CSS is just files - GitHub Pages or Cloudflare Pages (free). The game server is a separate free service the client connects to over `wss://`.

## What has to change in the current code
1. **Determinism.** World uses a seeded RNG for most things, but ~25 `rnd()`/`pick()` calls in `02-world.js` use `Math.random`. Any that affect collision or loot placement must use the seeded RNG so server and clients build the identical island.
2. **Split simulation from rendering.** Today `P` (player), bots, projectiles, builds, loot and storm are updated inside the same functions that touch THREE meshes, the DOM and audio. Each system needs a pure "sim" half (positions, hp, hits) and a "view" half (meshes, particles, sounds).
3. **Headless world.** The server needs terrain + collision without THREE or a canvas. Extract `terrainH`, the collider grid and POI collision shapes into `shared/`.
4. **Player entities.** Replace the single `P` with a list of players (local + remote). Bots become server-side players with the same data shape.
5. **Netcode.** Input commands with sequence numbers, server reconciliation for the local player, snapshot interpolation (~100 ms) for others, lag-compensated hit detection on the server, event messages (shots, builds, edits, pickups, deaths, storm phase).
6. **Rooms and lobby.** Join / create room, matchmaking queue, fill empty slots with bots after a timeout, player names, ready-up, end-of-match and rematch.
7. **Mode support.** BR (25 players), Freebuild (shared sandbox), BoxFight (1v1 rooms), Aim Training (single-player, stays client-side).

## Free public hosting (verify limits before relying on them)
- **Client files**: GitHub Pages / Cloudflare Pages - free, no sleep.
- **Game server** options:
  - Oracle Cloud "Always Free" VM - always on, best fit for a persistent WebSocket server; needs card verification and manual setup.
  - Render free web service - supports WebSockets, no card, but sleeps after ~15 min idle (about a minute to wake), so the first player waits.
  - Fly.io has no free tier for new accounts; Cloud Run is a poor fit for long WebSocket connections.
- Free tiers have small CPU/RAM and bandwidth caps, so concurrent players per server will be limited (likely one or two matches at a time). Snapshot size and tick rate are tuned for that.
- Public-facing basics: `wss://` only, per-connection rate limits, input validation, name filter, max message size, room caps.

## Build order
1. Determinism + `shared/` extraction (world, collision, weapon/build rules) with a Node test that proves server and client produce the same terrain and colliders.
2. Server skeleton: WebSocket, rooms, tick loop, player join/leave, movement with collision.
3. Client networking layer: connect, send inputs, prediction + reconciliation, remote player interpolation, remote character rendering.
4. Combat: server-side shooting and damage, health/shield, death, elimination feed.
5. Building and editing over the network, with support/collapse run on the server.
6. Loot, chests, inventory and pickups on the server. Vehicles last.
7. Storm, blimp drop, win condition, spectating.
8. Lobby / matchmaking UI, bots filling slots server-side.
9. Deploy: client to static hosting, server to the chosen free host, `wss` URL configured, load test.

## Known limits to be honest about
- Free hosting means few simultaneous players and possible cold starts.
- Vehicles and the full 25-player BR are the hardest parts to get smooth over a network.
- Real public play needs moderation basics (names, abuse), which are minimal at first.
