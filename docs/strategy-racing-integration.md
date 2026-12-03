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

## Integrated release candidate
Owner authorized adding all three games on 2026-12-03. Existing Bullet Heaven 2 preview remains live; both ports passed isolated browser startup (Wesnoth 46864588125, Speed Dreams 46846894678). Build and test all three in one runner-local Pages-shaped bundle. The two new flags are enabled only in this disposable candidate, not source or public deployment. Wesnoth uses the dedicated Emscripten pin 9b4c32e3b0421d968375a01497e3d66659260fa7. Its game data alone was 576,551,443 bytes; Speed Dreams total was 272,457,760 bytes. GitHub Pages limit: 1 GB published site, 100 GB/month soft bandwidth (https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits). Enforce a 1,000,000,000 byte ceiling. Source inventory captures checked-out revisions and license notice paths; it is not a legal audit. Before enabling public deployment, review all asset/dependency terms, preserve applicable notices, provide corresponding source for GPL builds and patches (including dependencies/build scripts), and ensure hosting size limits. No binaries uploaded from this private test. The upstream save ZIP importer is disabled in the integrated candidate until audited. The existing Flash deployment pipeline and branch protections stay intact.
