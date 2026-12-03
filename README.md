# OpenArcade

[Open the library](https://aksharghatole.github.io/OpenArcade/)

A curated browser library with exactly three owner-selected games.

- **Bullet Heaven 2** — authorized free Flash edition; official SWF retrieved and hash-verified. Browser startup and canvas previously verified; actual combat, save and co-op checks remain pending. Experimental preview requires the real site-bundle check.
- **The Battle for Wesnoth** — fantasy turn-based strategy; pinned WebAssembly source candidate, build and gameplay verification pending.
- **Speed Dreams** — motorsport simulator; pinned WebAssembly source candidate, build and gameplay verification pending.

See [Flash release gates](docs/flash-integration.md) and [Wesnoth and Speed Dreams integration gates](docs/strategy-racing-integration.md). No other titles are approved; historical integration documents are not approvals.

## Local development

Run `python -m http.server 8000` and open localhost:8000. Run `node --test tests/catalogue.test.cjs`. The shell can cache offline. Do not claim offline or multiplayer support before verifying it. Deploy only through the authorized release process.

## Standalone game architecture
See [migration plan](docs/standalone-migration.md). The hub uses only explicitly verified standalone URLs. Until then, the existing Bullet Heaven 2 preview remains local.
