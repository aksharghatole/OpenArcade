# OpenArcade

[Open the library](https://aksharghatole.github.io/OpenArcade/)

A curated browser library of substantial single-player and couch co-op games. No unlicensed games or original minigames.

## Approved candidates
- All seven Fireboy & Watergirl HTML5 editions — GameDistribution-hosted embeds, pending publisher agreement/domain setup and gameplay verification.
- Bullet Heaven 2 — authorized free Flash edition, pending original SWF retrieval, pinned self-hosted Ruffle runtime and gameplay verification.
- SCP: Containment Breach — pending asset audit and local browser integration.

See [distribution and release gates](docs/flash-integration.md) and [SCP integration gate](docs/scp-integration.md). All eight new entries are status-only until their release gates pass. No previous titles are restored.

## Local development
Run `python -m http.server 8000`; open localhost:8000. Run `node --test tests/catalogue.test.cjs`. The shell can cache offline, but provider-hosted games require internet. Do not merge or deploy without explicit owner approval.
