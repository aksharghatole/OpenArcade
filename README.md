# OpenArcade

[Open the library](https://aksharghatole.github.io/OpenArcade/)

A curated browser library of substantial existing games, focusing on single-player and couch co-op. Games must be freely playable without user-supplied files or paid accounts, legally redistributable in full, and self-hosted rather than external launchers.

## Library

No playable games on this reset branch. The previous library and candidate-specific tests/builds are retained in Git history, not published on this branch.

## Approved next integration

**SCP: Containment Breach** — planned only. See [integration gate](docs/scp-integration.md). Do not claim the game is playable before it is actually integrated and tested.

## Local development

Run `python -m http.server 8000` from the root and visit localhost:8000. Run `node --test tests/catalogue.test.cjs` for reset invariants. The shell service worker supports the landing page offline after a successful first visit. Previous game-specific saves are not deleted; old independently scoped workers on existing clients may need a separate migration.

## Release policy

Pin upstream source and audit engine, assets, maps, music, dependencies, and trademarks. Preserve attribution and provide corresponding source as required. No proprietary game data or unlicensed assets. Verify real browser gameplay, controls, saves, hosting constraints and offline behavior before publishing. Never promote an unverified candidate. Deploy through GitHub Pages only after explicit approval of this reset.
