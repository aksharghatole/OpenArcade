# Split OpenArcade into three independent sites

The combined candidate run 47072557105 exceeded the 1 GB limit: 1,255,170,986 bytes. Wesnoth 927,353,822; Speed Dreams 272,554,071; remaining hub/Bullet Heaven 2 55,263,093. The separate game sites avoid a single oversized deployment, but bandwidth quotas and actual individual size tests still apply.

## Prepared migration snapshots

| New repository | Source branch in OpenArcade | Commit |
|---|---|---|
| OpenArcade-BulletHeaven2 | migration/bullet-heaven-2 | 68267f38fdd5bf83840f7677e5cff52d8b0ddc00 |
| OpenArcade-Wesnoth | migration/wesnoth | 9b9ed29a362746582b4193d3749f3f1e4e99a485 |
| OpenArcade-SpeedDreams | migration/speed-dreams | aaac04e3ec48b95efa87e5df3a081726583cd650 |

Each snapshot contains only its own game build/test workflow, helper sources and documentation. The two open-source ports build privately and collect diagnostics until corresponding-source and asset licensing review is complete. Do not upload unreviewed game assets. Bullet Heaven 2 may deploy the authorized experimental version from its named repository main branch only after browser tests pass.

## Owner setup

The current GitHub integration has no repository creation or Pages administration permission. Create the three empty public repositories under aksharghatole (do not initialize README or license), and grant the existing GitHub App access to them, or use the provided PowerShell bootstrap script with the GitHub CLI logged into the owner account. The script creates public repositories, imports the verified migration snapshot without old repository history, enables Pages using GitHub Actions, and dispatches each workflow. It refuses to overwrite existing repositories. It does not store credentials or modify OpenArcade. The bootstrap script is supplied for the owner to run explicitly; it has not been executed against GitHub.

For manual setup, copy each branch tree into the matching repository main, set Settings > Pages > Source to GitHub Actions, then run its build workflow. Keep the hub's working Flash preview until the standalone site is confirmed. Only after an exact endpoint loads and checks pass, set its verified flag in standalone-targets.mjs and publish the hub through the existing approved workflow. Never use a guessed URL or point a play button at a missing or unreviewed game.

Speed Dreams' race run 47071468977 entered RACE state but remained in the pre-race pause. Migration test presses Return as mapped by the original race UI. It still needs retesting. Wesnoth save ZIP import disabled until security review. Neither new port is ready for public redistribution yet.
