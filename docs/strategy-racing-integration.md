# Approved WebAssembly candidates: Wesnoth and Speed Dreams

Neither game is playable on OpenArcade yet. Only these two ports and Bullet Heaven 2 are approved for the current collection.

## The Battle for Wesnoth
Pinned candidate: [Rosebud web fork](https://github.com/rosebudai/wesnoth/tree/89f781f9e956b742469d40b7b333b8a8966462f5). GPL-2.0 repository metadata; audit assets and all dependencies. Original upstream: https://github.com/wesnoth/wesnoth.

Review source and dependency scripts before execution; use an isolated build environment. Follow the pinned fork's utils/dockerbuilds/emscripten/README.md. Acquire the exact revision and initialize required submodules only after reviewing URLs and pins. Docker build commands from utils/dockerbuilds:
```sh
./make_emscripten_image
WESNOTH_USE_PTHREADS=0 WESNOTH_PROXY_TO_PTHREAD=0 WESNOTH_PTHREAD_POOL_SIZE=0 ./make_emscripten_build
```
Single-threaded build is an experiment to avoid cross-origin isolation requirements. Test tutorial/campaign, move, attack, end turn, save/reload, hotseat and mobile input.

## Speed Dreams
Pinned candidate: [wasmga.me fork](https://github.com/wasmga-me/speed-dreams-wasm/tree/87fd141f92450405d795b15d91c276a6faf0882d). GPL-2.0 repository metadata. Official engine GPLv2+ and data under Free Art License or other audited free terms; verify each included asset. Original upstream: https://forge.a-lec.org/speed-dreams/speed-dreams-code. Port details: https://wasmga.me/credits.

Inspect wasmgame/build.sh, ports.sh, pack.py, patches and seed before execution. Pin submodule/assets and toolchain, inventory external endpoints, and adapt on-demand car/track downloads to self-hosted packages. Verify actual races against AI, steering/braking, finish/restart, settings, desktop and Android input, and persistent saves. Online racing is not expected in the existing port.

## Shared release gates
Record exact source and dependencies, retain license notices and corresponding source, verify all asset rights, reproducible build hashes, file sizes and hosting constraints. Test actual gameplay, reload, offline and touch independently. Do not expose launch buttons or publish unverified binaries. No third-party hosted launchers.

### Isolated Speed Dreams build verification

The candidate CI compiles the exact port with Emscripten 4.0.7, checks WASM magic bytes, manifests, ZIP member paths, CRCs, and content-addressed filenames. Only diagnostics and hashes are uploaded; no game binaries or assets are published. The port's upstream project rejects AI-generated upstream contributions (NOAI.md); do not submit changes upstream. This independent integration uses its existing build script without modifications. Even a successful compile is not a playable release: the local pack-loading shell, asset audit and actual races remain outstanding.

Run 46653757094 compiled Speed Dreams and verified archive structure (272,457,760 bytes). Next gate: an independent localhost-only harness loads every hash-verified pack into Emscripten FS, maps seed settings to the user directory, starts the native entry point with explicit data/library/user paths and verifies nonblank rendering with Chromium. It blocks external requests. This deliberately loads all packs for the smoke test; efficient on-demand loading, licensing audit, actual races and persistence remain pending. No game binaries or packs are uploaded or deployed; only test diagnostics and screenshots. New browser check not yet verified.

Run 46846894678 passed the private startup test: 16 packs, 3,178 extracted files and 153 rendered color buckets. Add a second browser session using upstream `--startrace quickrace` (seeded Brno race with four AI drivers and the player). Require native `RACE` state and Brno session log, nonblank frames before/after keyboard input, evolving center-view pixels and no uncaught errors or external requests. Input is delivered but pixel changes alone do not prove vehicle control because AI cars also move; race finish, telemetry and save persistence remain unverified. New test pending. No publication.
