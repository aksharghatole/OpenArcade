# OpenArcade

**[Play OpenArcade](https://aksharghatole.github.io/OpenArcade/)**

OpenArcade is a browser arcade for playing games on your computer or phone. It brings existing, legally redistributable open-source games into a self-hosted browser library, with supported saves kept on your device. Local game imports are a roadmap item.

[Integrated games](#integrated-games) · [Run locally](#run-locally) · [Integration policy](#integration-policy) · [Roadmap](#roadmap)

## Run locally

Open `index.html`, or run `python -m http.server 8000` from this directory. Built-in games and the catalogue need no third-party runtime dependencies. Service worker offline caching requires localhost or HTTPS.

## Deployment

In Settings → Pages, select Deploy from a branch, `main`, `/ (root)`. The offline worker caches the catalogue and built-in game shells after the first online visit.

## Integrated games

### 2048

The original MIT-licensed 2048 by Gabriele Cirulli, integrated from a pinned upstream revision rather than linked externally. Includes the complete game engine, touchscreen swipes/buttons, keyboard, standard gamepad directions and locally saved board/best score. See [upstream and license details](games/2048/UPSTREAM.md).

### Falling Blocks

Self-hosted adaptation of [Jake Gordon’s upstream game](https://github.com/jakesgordon/javascript-tetris/tree/e5c0c42f7dac0f3514a55eff656c6e22e95d68ed) (MIT). The full upstream game loop is retained, with an independent name, palette, 12×22 playfield, responsive controls, pause, hard drop and validated local checkpoints. No original texture, stats library or commercial game assets are bundled. License is retained in `games/falling-blocks/LICENSE`. Keyboard, touch and standard gamepad input are implemented; browser/device verification remains a separate release gate.

### Hextris

The complete upstream GPL browser game, with local checkpoints and controller support. See [integration notes](docs/hextris.md).

### A Dark Room

The complete upstream survival adventure, in a silent English edition. See [integration notes](docs/a-dark-room.md).

### Crimson Tide

The existing open-source isometric RTS, featuring eight campaign missions, five factions and AI skirmishes. See [game files and upstream notices](games/crimson-tide/).

## Porting candidates (not in the playable library)

SuperTuxKart, Neverball, SuperTux, OpenTTD, Freedoom, Mindustry and Warzone 2100 are candidates for future local integrations. Existing build workflows and candidate metadata remain available; external launchers are not counted as integrated games. No commercial ROMs or copyrighted game data are included.

## Integration policy

For every bundled third-party game, pin the upstream version and check engine, asset, music and dependency licenses separately. Retain required notices and provide corresponding source/build instructions. Never bundle commercial ROMs or copyrighted game data without authorization. Imported user game files should stay on-device. Verify hosting limits, cross-origin headers, controls and saves before claiming support.

## Project direction

Build a polished browser gaming platform featuring full, legally redistributable open-source games, integrated WebAssembly ports, retro emulation, local game imports, controller support, save states, Android touchscreen controls and offline functionality. Only existing upstream games belong in the playable library; original minigames and external launchers are out of scope; use free infrastructure and dependencies. Each integration must include licensing provenance and automated gameplay verification before production deployment.

## Roadmap

- Integrate a verified full open-source game or WebAssembly port. The open issue tracks Neverball licensing/build verification and an alternative if needed.
- Add local import adapters for compatible games and emulators using legally redistributable test data.
- Expand save export, accessibility and offline library management.
