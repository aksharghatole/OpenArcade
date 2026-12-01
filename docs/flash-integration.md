# Approved Flash / HTML5 integration candidates

Owner approved all seven Fireboy & Watergirl titles and Bullet Heaven 2. SCP remains approved separately. No other games are in scope. No release is approved by this document.

## Fireboy & Watergirl (all seven HTML5 editions)

Official provider: https://gamedistribution.com/publishers/embedded-links/
Publisher setup: https://gamedistribution.com/publishers/
Agreement: https://static.gamedistribution.com/terms/publisher.html
Catalogue evidence: https://zoomin.sitebuilder.gamedistribution.com/
The iframe IDs in catalogue.mjs are from the provider's game pages/hosted endpoints. Use the actual exact game-page URL as gd_sdk_referrer_url, not another site's domain. All games remain provider-hosted, may contain ads, require internet, and are not self-hosted/offline games. Do not download the provider game packages or bypass ads/domain controls. Before enabling release.mjs, the owner must register/accept the publisher agreement, confirm property authorization and privacy obligations, and verify every title works on the approved property. No account registration or agreement acceptance has been performed. Validate local keyboard co-op and mobile independently.

## Bullet Heaven 2 (free sponsored edition only)

Source permission: https://www.kongregate.com/en/games_for_your_site (lists Bullet Heaven 2 by kupo707, with permission to host listed unmodified files under applicable terms).
Official SWF download: https://external.kongregate-games.com/gamez/0024/7191/live/embeddable_247191.swf
Creator edition comparison: https://kupogames.com/store/
The owner has supplied a locally inspected SWF. See [provenance and staging instructions](bullet-heaven-2-provenance.md). GitHub Actions run 46630431150 successfully retrieved the official URL and matched the uploaded file's SHA-256. A development artifact is available; browser startup and gameplay remain separate checks. No SWF has been committed. Do not substitute Steam/itch paid content or strip branding, site locks or sponsorship. Fetch the official sponsored SWF, verify file header and SHA-256, retain original bytes and notices. Record exact source and checksum. Install a pinned official self-hosted Ruffle release from https://ruffle.rs/ (MIT/Apache-2.0; retain license notices and check dependencies), unpack its entire web distribution under vendor/ruffle/ with ruffle.js and WASM files. Place the unmodified SWF at assets/bullet-heaven-2.swf. Validate real combat, saves, sound, keyboard and local multiplayer availability before setting bulletHeavenVerified=true. The paid edition may have additional content or features; do not claim parity.

## Release gates

Both flags default false; the UI displays status pages and does not contact game hosts or load SWFs unless explicitly enabled. Shell caching is not offline gameplay. No game binary or external runtime committed; the separate CI development artifact contains both. No automated merge. 
