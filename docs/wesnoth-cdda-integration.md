# Wesnoth and Cataclysm: DDA — self-hosted candidate gates

Owner selected both games on 2026-12-01. Status: source revisions verified through GitHub; no compiled bundle or gameplay test yet. Do not publish, enable catalogue entries, or treat an external launcher as integration.

| Game | Candidate source | Revision | Reported licensing |
| --- | --- | --- | --- |
| The Battle for Wesnoth | [Rosebud web fork](https://github.com/rosebudai/wesnoth/tree/89f781f9e956b742469d40b7b333b8a8966462f5) | 89f781f9e956b742469d40b7b333b8a8966462f5 | GPL-2.0 repository metadata; audit data, fonts, dependencies, modifications |
| Cataclysm: Dark Days Ahead | [wasmga.me fork](https://github.com/wasmga-me/Cataclysm-DDA-wasm/tree/5c437121b105f88fcd495977a9a503a4fabfe4b4) | 5c437121b105f88fcd495977a9a503a4fabfe4b4 | CC BY-SA 3.0 project license; separately licensed fonts, dependencies and assets |

References: [Wesnoth upstream](https://github.com/wesnoth/wesnoth), [CDDA upstream](https://github.com/CleverRaven/Cataclysm-DDA), [port credits](https://wasmga.me/credits). The credits list a separate Wesnoth fork, but its repository returned 404 during research; use the accessible Rosebud fork as the initial build candidate, not the unavailable source. The ports are not interchangeable.

## Reproduce source acquisition

From this repository, with Git and Bash:
```sh
bash scripts/fetch-rpg-candidates.sh wesnoth /tmp/openarcade-wesnoth-src
bash scripts/fetch-rpg-candidates.sh cdda /tmp/openarcade-cdda-src
```

Review the pinned source, dependency scripts and any submodule URLs before execution. Use an isolated build machine without credentials.

## Wesnoth build experiment

Follow the pinned fork's utils/dockerbuilds/emscripten/README.md. After reviewing submodules and dependencies, initialize required submodules at their recorded revisions. Docker is required.
```sh
cd /tmp/openarcade-wesnoth-src/utils/dockerbuilds
./make_emscripten_image
WESNOTH_USE_PTHREADS=0 WESNOTH_PROXY_TO_PTHREAD=0 WESNOTH_PTHREAD_POOL_SIZE=0 ./make_emscripten_build
```
The documented output is utils/dockerbuilds/emscriptenbuild/. Single-threaded build is an experiment to avoid SharedArrayBuffer requirements on GitHub Pages; verify that it actually works. If only the threaded build works, evaluate a host with COOP/COEP rather than weakening site policy. Check for modified/non-upstream campaigns, network services, telemetry and branding before distribution.

## CDDA build experiment

Review build-scripts/build-emscripten.sh and prepare-web.sh at the pinned commit. On Linux install the Emscripten SDK, build tools and jq; the script selects Emscripten 3.1.51. With the SDK environment sourced:
```sh
cd /tmp/openarcade-cdda-src
bash build-scripts/build-emscripten.sh
source "$EMSDK/emsdk_env.sh"
bash build-scripts/prepare-web.sh
```
Expected build/ bundle: index.html, cataclysm-tiles.js, cataclysm-tiles.wasm, cataclysm-tiles.data, cataclysm-tiles.data.js and accompanying assets. Check capitalization and every file referenced by the shell. The fork may rely on its original host for asset and save hooks; adapt those to local relative paths and IndexedDB before testing. Never substitute third-party hosted files in production.

## Release gates for both

1. Record exact engine, port, asset, font, audio, mod and dependency licenses; exclude anything not permitted. Supply corresponding source, modifications, build scripts, notices and attribution/share-alike requirements.
2. Reproducibly build and stage self-contained bundles outside the public catalogue. Record SHA-256 hashes, actual download sizes and per-file hosting limits. Assess splitting large data into deterministic chunks rather than relying on external launchers.
3. Exercise real gameplay in Chromium: Wesnoth tutorial or campaign, move/attack/end turn, save/reload and hotseat if supported; CDDA world creation, movement, inventory, interaction, save/reload and restart.
4. Test Android viewport, touch input, performance, persistence and offline behavior separately. Claim controller/hotseat support only if verified.
5. Only then propose catalogue/player integration and obtain applicable owner release approval. Do not enable flags or modify current provider approvals in this candidate branch.
