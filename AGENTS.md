# OpenArcade contributor instructions

Owner selection dated 2026-12-01: the only approved catalogue titles are Bullet Heaven 2 (authorized free sponsored Flash edition), The Battle for Wesnoth and Speed Dreams. Remove all other candidates from the site, including Fireboy & Watergirl, SCP and Cataclysm: DDA. Do not restore retired titles or merge previous held candidate PRs. Focus development only on these three.

Audit licenses, pin runtime versions, preserve notices, verify actual gameplay and local controls. No copying provider packages, modifying SWFs, bypassing ads or domain controls, or bundling paid content. No playable release flags until verification and applicable owner approvals. No unauthorized automation.

Bullet Heaven 2: deploy the experimental preview only after real site-bundle browser startup passes; only an explicit [publish-bh2-preview] main-branch commit may trigger Pages. Do not weaken Pages environment protection. Existing held PRs remain held. Wesnoth and Speed Dreams remain development candidates until licensing, self-hosted builds and gameplay gates pass.

Owner approved splitting the three games into separate owned repositories. Preserve the hub's existing preview and enable external game launch URLs only after verifying the corresponding standalone deployment; no other games. Do not merge oversized integrated release PR #23.

## Project-specific development

Preserve the three-title approved catalogue and standalone migration model. Existing held PRs remain held even when checks pass. Work on hub-level reliability or permitted integration gates; do not modify or publish unauthorized games. Test with `node --test tests/catalogue.test.cjs`; use actual browser-bundle checks for launch claims.

## Issue-first execution

- Work only in this assigned repository. Read relevant current code, existing guidance, open issues, PRs and required CI before editing. Do not scan other repositories or change the rotation.
- Prefer a failing check or existing eligible implementation, then the highest-priority unblocked issue (P0, then P1, P2, P3). Check each issue against current code; split a large issue into a playable, testable slice and avoid overlapping PRs. Historical issues or held work do not override owner-approved scope.
- Implement substantive code, gameplay, stability, performance or regression-test changes. Do not substitute reports, plans or documentation for implementation during scheduled development. If a PR is eligible to merge, verify required checks, conflicts and reviews first; then implement the next independent slice in this same repo. If CI is pending, do not wait idly or bypass protections: advance independent work when feasible.
- Preserve original game identity and use only original or appropriately licensed assets. No paid dependencies, leaked secrets, destructive changes, or unapproved releases. Run existing relevant tests; verify actual commits and PRs. Clearly distinguish local tests, CI and real-device verification.
- Put the issue link and acceptance criteria in the PR. Report exact verified commit/PR links, check and merge state, and a precise blocker only when execution genuinely cannot proceed. Never claim future work as completed.

## Starting backlog

- [P1: Add verified per-game offline installation and storage management](https://github.com/aksharghatole/OpenArcade/issues/17)
- [P2: Verify launch and failure states for approved standalone games](https://github.com/aksharghatole/OpenArcade/issues/25)

These are starting points, not a fixed list; select the current unblocked work and add focused follow-up issues only when useful.
