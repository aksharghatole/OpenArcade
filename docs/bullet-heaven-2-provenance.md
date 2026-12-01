# Bullet Heaven 2 — sponsored SWF provenance

Owner supplied `embeddable_247191.swf` on 2026-12-01. Local inspection: 23,951,016 bytes; CWS (zlib compressed SWF), version 27; declared and actual uncompressed length 26,189,622 bytes; internal strings identify Bullet Heaven and Kongregate. SHA-256: `508cf6e0a010fb80704fb81c35aeac1424a29c3cf5e6fcaf911eb1bda13b28ec`.

Official distribution listing: https://www.kongregate.com/en/games_for_your_site (Bullet Heaven 2 by kupo707; permits posting listed games unmodified under its user agreement).
Official download: https://external.kongregate-games.com/gamez/0024/7191/live/embeddable_247191.swf
GitHub Actions run 46630431150 retrieved the official download and verified the exact recorded SHA-256. The 34,534,945-byte candidate archive is available at https://github.com/aksharghatole/OpenArcade/actions/runs/46630431150/artifacts/15478458035. If retrieval fails in future, use the owner-provided file locally with the same checksum. No game bytes are currently committed to GitHub. Preserve original bytes, branding and notices. No paid edition content or lock bypass.

Runtime: official npm @ruffle-rs/ruffle@0.6.0 (https://github.com/ruffle-rs/ruffle/releases/tag/v0.6.0). Package contents and notices retained. Packaging passed. Browser startup verification has been added; startup is distinct from gameplay verification.

Local staging: from repository root run `bash scripts/stage-bh2.sh /path/to/embeddable_247191.swf`, then `python -m http.server 8000 --directory candidate-bh2`. Open http://localhost:8000/ and choose Start preview. Use desktop and verify real combat, audio, save/reload, and local multiplayer. Candidate is not a public deployment. Do not set the production release flag until release gates pass.

Browser CI: the `browser` job serves the staged artifact under a nested localhost path, blocks external requests for an isolation check (without spoofing or bypassing locks), checks actual SWF and WASM responses, Ruffle metadata, rendered canvas and unhandled exceptions, and captures screenshots and diagnostics. A pass is startup evidence only; review screenshots and manually verify gameplay before release.

CI run 46630859563: staging passed, browser test failed because the pinned Ruffle player has no `ruffle()` method. Preview, catalogue player and startup test now select the legacy element API when the versioned API is unavailable. SWF, sponsorship and licensing controls remain untouched. Revalidation pending.

Run 46631466646: SWF and runtime staging passed; the created player did not expose either expected load method. Use the documented Ruffle selfhosted plug-and-play polyfill (https://github.com/ruffle-rs/ruffle/blob/v0.6.0/web/packages/selfhosted/README.md) with a standard same-origin Flash embed mounted before runtime bootstrap. Both preview and catalogue share this wrapper. Startup checks require actual SWF/WASM HTTP responses, a replaced Ruffle element, a visible nonblank canvas, and no unhandled page exceptions. Optional metadata is recorded when exposed. Diagnostics are logged on failure. No game modifications or domain/sponsor bypass. Revalidation pending.
