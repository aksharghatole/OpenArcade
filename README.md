# OpenArcade

[Open the library](https://aksharghatole.github.io/OpenArcade/)

A curated browser library of substantial single-player and couch co-op games. No unlicensed games or original minigames.

## Approved candidates
- All seven Fireboy & Watergirl HTML5 editions — GameDistribution-hosted embeds, pending publisher agreement/domain setup and gameplay verification.
- Bullet Heaven 2 — authorized free Flash edition, official SWF retrieved and hash-verified; browser startup and rendered canvas verified in run 46641166874; actual combat, save and multiplayer verification pending. An experimental Pages preview is gated on real site-bundle startup.
- SCP: Containment Breach — pending asset audit and local browser integration.

- The Battle for Wesnoth and Cataclysm: Dark Days Ahead — owner-selected self-hosted WebAssembly candidates; pinned source acquisition and build recipes, not yet playable. See [integration gates](docs/wesnoth-cdda-integration.md).

See [distribution and release gates](docs/flash-integration.md) and [SCP integration gate](docs/scp-integration.md). Source flags remain off; the separately staged Bullet Heaven 2 preview can be published only after its browser check passes and the authorized main-branch push marker is present. Fireboy & Watergirl requires publisher approval. No previous titles are restored.

## Local development
Run `python -m http.server 8000`; open localhost:8000. Run `node --test tests/catalogue.test.cjs`. The shell can cache offline, but provider-hosted games require internet. Do not merge or deploy without explicit owner approval.
