# Independent game sites

The oversized integrated candidate measured 1,255,170,986 bytes. Owner approved standalone sites and created three public repositories; each has now received its prepared source snapshot on main.

| Game | Repository | Initial imported commit | First workflow |
|---|---|---|---|
| Bullet Heaven 2 | https://github.com/aksharghatole/BulletHeaven2 | 8db41a521e4442a471e8c6d526e488542bacfec2 | https://github.com/aksharghatole/BulletHeaven2/actions/runs/47089906013 |
| Wesnoth | https://github.com/aksharghatole/Wesnoth-Web | 5392613ca9845709c5df71764a986feedcf14f8a | https://github.com/aksharghatole/Wesnoth-Web/actions/runs/47089955242 |
| Speed Dreams | https://github.com/aksharghatole/SpeedDreams-Web | 76bd4bc44a63b7f091fe1d233d7276bde89e7bb3 | https://github.com/aksharghatole/SpeedDreams-Web/actions/runs/47090006046 |

The standalone Flash workflow may deploy the original authorized preview after the browser check, once Pages is configured to GitHub Actions. The two WebAssembly workflows are diagnostic-only pending license/corresponding-source review and gameplay checks. No game binaries are committed. Individual site size gates are in place.

## Cutover

Keep the hub's existing Bullet Heaven 2 preview intact until the standalone deployment is independently verified. For each game, enable only its verified flag in standalone-targets.mjs after confirming actual published assets, successful browser initialization and the applicable redistribution requirements. The URLs are intended destinations, not claims of availability. Pages settings must be enabled by the owner if not already configured. The old bootstrap is no longer needed because repository creation/import is complete. Do not merge oversized PR #23 or revive retired games.

Speed Dreams race check now presses Return before movement testing (pre-race pause). Wesnoth ZIP save import is disabled pending review. Neither port is yet cleared for public binary distribution.

Bullet Heaven 2: deployment attempt 2 passed, and a live fetch returned HTTP 200 with the expected preview launch page. Enable the standalone preview link only; full gameplay and save compatibility remain unverified.
