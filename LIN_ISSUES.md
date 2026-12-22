# Lin 0.19.4 Issues & Workarounds (`line-mmo`)

This log tracks every Lin 0.19.4 compiler, stdlib, or tooling (`lin fmt` / `lin check` / `lin test --race`) issue encountered while building `line-mmo`, along with the verified workaround.

| # | Area | Symptom / Exact Error | Workaround |
| :--- | :--- | :--- | :--- |
| 1 | `std.strings` / `I64.ToString()` | Calling `I64.ToString()` without `import std.strings` reports `SEM015: type "I64" has no method "ToString"` without an import hint (known UX rough edge from 0.19.1, still present in 0.19.4). | Add `import std.strings` to files calling `I64.ToString()`. |
| — | Compiler / `--race` / `lin fmt` | Verified 0 compiler crashes, 0 `--race` false positives, and 0 `lin fmt` / `lin check --deny-warnings` issues across `protocol`, `domain`, and `logic` on Lin 0.19.4. | — |

## Issue 2: `std.sync.WaitGroup.Wait()` hangs with multiple concurrent waiters
- **Version**: `lin 0.19.4 (x86_64-windows)`
- **Symptom**: Calling `wg.Wait()` concurrently from 16 goroutines in `src/bot/swarm_driver.lin` woke only 1 goroutine and deadlocked the remaining 15 forever.
- **Root Cause**: `std/sync/sync.lin` implements `WaitGroup` with `doneCh: Channel[I64].New(1)` and `TrySend(1)` (sending a single token instead of closing `doneCh`), so only the first waiter receives the token.
- **Workaround**: Wait on `wg.Wait()` in a single goroutine and close a broadcast `Channel[I64]` to wake all concurrent waiters (`_ = <-readyCh`).

## Issue 3 (Runtime Perf): `WorkerLoop` coroutine scheduler consumes 36.13% leaf CPU at ~820 coroutines
- **Version**: `lin 0.19.4 (x86_64-windows)`
- **Reproduction**:
  ```powershell
  cd D:\Lin\projects\line-mmo
  lin test -v -f TestM3RawThroughputMemory --no-cache --cpuprofile m3_cpu.folded --heapprofile m3_heap.folded ./src/bot
  ```
- **Observed Data** (204 concurrent dual-channel bots + in-process server ≈ 820 active coroutines, 6,120 mixed RPCs):
  - `WorkerLoop`: **36.13% leaf CPU** (`8,168` total CPU samples; `LinNatCoroEntry` inclusive `38.23%`).
  - Under `lin build --opt speed`, low-contention 2-bot loopback RTT is `< 0.1ms` (`22,222 ops/s`), while 204 in-process bots drop to `5,387–5,626 ops/s` (`Act P50 = 32.9–38.6ms`).
  - For comparison, `line`'s transport/framing (`WriteRaw` + `ReadFrame` + `ReadI64BE`) totaled only `2.52%` CPU.
- **Suspected Runtime Hotspots to Investigate**:
  1. Idle / work-stealing spin overhead in `WorkerLoop` before parking OS worker threads.
  2. Global run-queue lock contention or frequent park/unpark thrashing under `Channel` / `Mutex` / `TcpStream` I/O.
  3. Short-lived `spawn` coroutine stack/control-block allocation & teardown overhead (also motivates pooling workers in `line.runtime.Scheduler`).

## Issue 4 (Stdlib Perf): `std.json` `EscapeJsonString` & `Bytes` allocation overhead under JSON-heavy workloads
- **Version**: `lin 0.19.4 (x86_64-windows)`
- **Observed Data** (same 6,120-RPC profile):
  - `EscapeJsonString`: **16.92% leaf CPU** (`Stringify` / `WriteJsonVal` inclusive `19.36%`).
  - Heap profile (`269.7 MB` total ≈ `130 MB/s`): `Bytes` **86.25%** (`232.65 MB`), `StringBuilder` **3.47%** (`9.36 MB`), `mod_json_JsonValue` **2.73%** (`7.36 MB`).
- **Optimization Notes**:
  - **Lin stdlib**: Fast-path ASCII/no-escape slice copy in `EscapeJsonString` (avoid per-byte escaping/reallocation when no special chars exist) and pre-sizing `StringBuilder` buffers.
  - **App-side workaround**: Cache pre-serialized JSON snapshots for hot read queries (e.g., 100-entry leaderboards) instead of rebuilding `JsonValue` ASTs per query.
