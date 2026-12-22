# `line-mmo` — Dual-Channel MMOARPG Validation Suite for Line

## Playable Windows client · 风灯遗迹

Run `.\build-game.ps1 -Zip` and open `dist\Play.cmd` to play the [Lin desktop client](client/README.md). Press **J** to take a regional contract and hunt an elite. Travel across the seamless world with **M**, gather embers at a windlight with **F** and **T**, then forge a rune with **G**. Open `dist\Player2.cmd` for dungeon or field co-op. Both launchers enable local saves on the loopback server. Running `StonewardServer.exe` without `--save` retains the in-memory test mode.

## Server and validation suite

Standalone headless MMOARPG backend & 204-bot concurrent validation repository built on the public APIs of `line` (`line = { path = "../line" }`) using **Lin 0.19.4**.

## Architecture (M1 – M3)

- **Logical Realms (`shardId = realmId`)**: Runs 2 isolated logical realms (`realm 1`, `realm 2`) sharing the cluster `Store` & `Coordinator`, with shard-scoped receipts `(shardId, actorId, requestId)` and native cross-realm leaderboards, matchmaking, and global mail.
- **Dual-Backend Support**: Identical gameplay & cluster code runs on both:
  - **`memory` mode**: Fast offline regression & 204-bot `--race` verification.
  - **`mongo + redis` mode**: Real MongoDB 8.0 replica set multi-document snapshot transactions (`lin-community/mongo`) + Redis 7.4 atomic leases/routes/single-use tickets (`lin-community/redis`).
- **Package Layout**:
  - `src/protocol/`: Structured JSON codecs and constants for all out-of-game commands, read-only queries, server push frames, and settlement events.
  - `src/domain/`: Pure domain entities (`Account`, `Character`, `Bag`, `QuestState`, `PlayerMailBox`, `MailFeed`, `Leaderboard`, `PartyInfo`) with realm-scoped `EntityKey`s and deep-cloning `core.EntityCodec[T]`s.
  - `src/logic/`: Out-of-game `core.LogicRegistry` handlers (realm select, character create/select, GM commands, bag, solo quests, 3-tier anti-write-amplification lazy-cursor mail, 3-tier push chat, 1–3 player party, cross-realm PVE/PVP `Matchmaker`, per-realm & cross-realm leaderboards, and player-local settlement `PlayerEvent`s).
  - `src/world/`: Server-authoritative stateful ARPG scenes (zero client-supplied damage):
    - `combat.lin`: 4 skills (`SKILL_BASIC`, `SKILL_HEAVY_STUN`, `SKILL_WHIRLWIND`, `SKILL_HEAL_SHIELD`), CD/range/stun/shield/Bleed DOT with `bleedSourceRealm` attribution, and `ClampMoveStep` anti-teleport.
    - `open_world.lin`: 2×2 4-zone seamless open world (`NW=1001`, `NE=1002`, `SW=1003`, `SE=1004` across 2 `SceneHost`s) with `core.AoiGrid`, 4-way corner Ghost mirroring, 20-unit hysteresis, cardinal & diagonal unbroken-TCP handoffs, AI monsters, and `onZoneEnter` auto zone-chat sync.
    - `pve_dungeon.lin`: 1–3 player cross-realm multi-phase Boss AI with dodgeable telegraphed AoE and `dungeon_cleared` / `dungeon_wiped` sealing.
    - `pvp_arena.lin`: `1v1` / `2v2` / `3v3` cross-realm positioning & 4-skill PVP arenas.
  - `src/server/`: Dual-backend `MmoCluster` assembling 2 realms, 2 `SceneHost`s, `ScenePlacement`, `SceneGateway`, `ProbeServer`, `ChatHub`, `Matchmaker`, and `Scheduler.SetOnDisconnect` lifecycle cleanup.
  - `src/bot/`: Pure-Lin dual-channel `HeadlessBotClient` and 204-bot concurrent mixed-activity stress driver (`RunBotSwarm`).

## 204-Bot Mixed-Activity & Raw Throughput Benchmarks (Lin 0.19.4)

### 1. Full Dual-Channel MMO Workload (204 Bots, Before vs After M3.5)

Workload: **204 concurrent dual-channel bots** (102/realm) executing bootstrap, 3-tier lazy mail sync/claim, quests, bag/GM ops, 96 bots in the 4-zone seamless open world (corner ghost mirroring + 96 cross-host handoffs + AI monster combat + 3-tier chat pushes), 48 bots in 16 cross-realm 3-player PVE boss dungeons, and 60 bots in 16 cross-realm PVP arenas (`6x 1v1`, `6x 2v2`, `4x 3v3`), followed by leaderboard queries and clean disconnect.

M3.5 added `line` Ephemeral Actions (`ActionSpec` / `"act"` fast path — zero `Scheduler`, zero ACID tx, zero receipts for chat/party/matchmaking), zero-key `QuerySpec` DB bypass, and event-driven client reads (zero `SleepMillis` polling).

| Metric | Memory (M3) | Memory (M3.5) | Live Mongo 8.0 + Redis 7.4 (M3) | Live Mongo 8.0 + Redis 7.4 (M3.5) | Live Mongo + Redis (`--race` M3.5) |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Bots / Errors / Races** | 204 / 0 / 0 | 204 / **0** / 0 | 204 / 0 / 0 | 204 / **0** / 0 | 204 / **0** / **0** |
| **Total Elapsed** | 12,510 ms | 14,051 ms | 20,268 ms | **15,502 ms** | 27,907 ms |
| **Logic Cmds P50 / P99** | 31ms / 117ms | **8.5ms** / 121.4ms | 218ms / 1427ms | **65.9ms / 749.0ms** | 686.4ms / 5841.5ms |
| **Actions P50 / P99** | *(via Cmd)* | **13.7ms / 17.2ms** | *(via Cmd)* | **6.5ms / 122.3ms** | 92.0ms / 669.3ms |
| **Read Queries P50 / P99** | 4ms / 14ms | **1.0ms / 7.4ms** | 119ms / 872ms | **1.9ms / 18.8ms** | 33.8ms / 73.2ms |
| **Handoffs / PVE / PVP** | 96 / 16 / 6-6-4 | 96 / 16 / 6-6-4 | 96 / 16 / 6-6-4 | 96 / 16 / 6-6-4 | 96 / 16 / 6-6-4 |

### 2. Raw Zero-Sleep Throughput Benchmark (204 Bots × 30 Mixed RPCs = 6,120 RPCs)

Mix: **50% Ephemeral Actions (`act`) + 30% In-Memory Queries (`query`) + 20% Durable ACID Commands (`cmd`)** with zero artificial sleeps.

| Backend | Total RPCs | Elapsed | **Raw QPS** | Cmd P50 / P99 (20%) | Act P50 / P99 (50%) | Qry P50 / P99 (30%) | Errors |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Memory (Standard)** | 6,120 | 602 ms | **10,166 ops/s** | 26.8ms / 109.5ms | 12.6ms / 30.1ms | 14.9ms / 69.6ms | **0** |
| **Live Mongo 8.0 + Redis 7.4 (Standard)** | 6,120 | 1,608 ms | **3,805 ops/s** | 78.7ms / 1116.6ms | 3.7ms / 28.6ms | 5.0ms / 34.2ms | **0** |
| **Memory (`--race`)** | 6,120 | 4,275 ms | **1,431 ops/s** | 224.5ms / 570.9ms | 98.8ms / 198.6ms | 124.6ms / 687.4ms | **0** |
| **Live Mongo 8.0 + Redis 7.4 (`--race`)** | 6,120 | 9,939 ms | **615 ops/s** | 521.4ms / 5694.5ms | 1.7ms / 131.8ms | 215.9ms / 1179.8ms | **0** |

> Pool sizing used for 204-bot live DB burst: `mongo.poolSize = 64`, `mongo.waitMs = 10000`, `redis.maxOpen = 64`, `redis.waitTimeoutMs = 10000`.

## Running Tests

### Offline (`memory` backend)

```powershell
cd D:\Lin\projects\line-mmo
lin fmt --check
lin check --deny-warnings
lin test --race --no-cache
```

### Live Docker (`mongo:8.0` replica set + `redis:7.4`)

```powershell
docker run -d --name mmo-mongo -p 127.0.0.1:27024:27017 mongo:8.0 --replSet rs0 --bind_ip_all
docker run -d --name mmo-redis -p 127.0.0.1:6394:6379 redis:7.4
docker exec mmo-mongo mongosh --quiet --eval "rs.initiate({_id:'rs0',members:[{_id:0,host:'127.0.0.1:27017'}]})"

cd D:\Lin\projects\line-mmo
$env:LINE_MMO_LIVE_MONGO_HOST="127.0.0.1"
$env:LINE_MMO_LIVE_MONGO_PORT="27024"
$env:LINE_MMO_LIVE_REDIS_HOST="127.0.0.1"
$env:LINE_MMO_LIVE_REDIS_PORT="6394"
lin test -v --race --no-cache ./src/server ./src/bot

docker rm -f mmo-mongo mmo-redis
```
