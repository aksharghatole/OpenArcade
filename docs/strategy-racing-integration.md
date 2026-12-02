# Approved WebAssembly candidates: Wesnoth and Speed Dreams

Neither game is playable on OpenArcade yet. Only these two ports and Bullet Heaven 2 are approved for the current collection.

## The Battle for Wesnoth
Pinned candidate: [Rosebud web fork](https://github.com/rosebudai/wesnoth/tree/9b4c32e3b0421d968375a01497e3d66659260fa7). GPL-2.0 repository metadata; audit assets and all dependencies. Original upstream: https://github.com/wesnoth/wesnoth.

Review source and dependency scripts before execution; use an isolated build environment. Follow the pinned fork's utils/dockerbuilds/emscripten/README.md. Acquire the exact revision and initialize required submodules only after reviewing URLs and pins. Docker build commands from utils/dockerbuilds:
```sh
./make_emscripten_image
WESNOTH_EXPERIMENT_ID=openarcade-local WESNOTH_USE_PTHREADS=0 WESNOTH_PROXY_TO_PTHREAD=0 WESNOTH_PTHREAD_POOL_SIZE=0 WESNOTH_EXTRA_CMAKE_ARGS='-DCMAKE_MODULE_PATH=/wesnoth/utils/dockerbuilds/emscripten/cmake-modules' WESNOTH_EXTRA_EM_FLAGS='-sLZ4=1 -sJSPI' WESNOTH_EXTRA_EM_LINK_FLAGS='-lidbfs.js' ./make_emscripten_build
```
The previous master revision lacked build-web.sh; the dedicated emscripten-port branch contains it and pins Emscripten 5.0.7. The new isolated CI workflow uploads only build logs and checksums, not game assets. The documented JSPI single-threaded variant targets Chromium; Firefox and Safari are not expected to work. Single-threaded build is an experiment to avoid cross-origin isolation requirements. Test tutorial/campaign, move, attack, end turn, save/reload, hotseat and mobile input.

## Speed Dreams
Pinned candidate: [wasmga.me fork](https://github.com/wasmga-me/speed-dreams-wasm/tree/87fd141f92450405d795b15d91c276a6faf0882d). GPL-2.0 repository metadata. Official engine GPLv2+ and data under Free Art License or other audited free terms; verify each included asset. Original upstream: https://forge.a-lec.org/speed-dreams/speed-dreams-code. Port details: https://wasmga.me/credits.

Inspect wasmgame/build.sh, ports.sh, pack.py, patches and seed before execution. Pin submodule/assets and toolchain, inventory external endpoints, and adapt on-demand car/track downloads to self-hosted packages. Verify actual races against AI, steering/braking, finish/restart, settings, desktop and Android input, and persistent saves. Online racing is not expected in the existing port.

## Shared release gates
Record exact source and dependencies, retain license notices and corresponding source, verify all asset rights, reproducible build hashes, file sizes and hosting constraints. Test actual gameplay, reload, offline and touch independently. Do not expose launch buttons or publish unverified binaries. No third-party hosted launchers.

### Browser verification gate

The isolated compile in run 46652542742 succeeded. The next test uses Chromium 1.65.1 via Playwright, the exact compiled game and original upstream shell on a localhost static server without cross-origin isolation headers. It checks JSPI support, actual local WASM/JS/data responses, runtime initialization, diverse rendered pixels, and absence of unexpected external requests and unhandled runtime errors. Only diagnostics and screenshots are uploaded, never game files. This tests a Pages-like serving configuration, not actual hosting, gameplay, saves or hotseat. Audit the upstream save ZIP importer for path traversal and unsafe member handling before exposing it to the public. Browser validation pending.
