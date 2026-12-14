# Project status

**Milestone:** 4 — Personal Christmas (guest mode)  
**Status:** Automated tests and production build passed in GitHub Actions on 2026-12-14.

## Milestone 1 — Foundation
- React + TypeScript + Vite shell and Phaser integration.
- Snow globe entrance and animated transition.
- Initial village scene and first interior.

## Milestone 2 — Playable Village
- Isometric projection, depth sorting, blocked tiles, isometric keyboard controls.
- BFS obstacle-aware click-to-move.
- Landmark interactions and independent interior layer.

## Milestone 3 — Living World
- Expanded 22 × 18 map with residential/commercial districts, station, lake, forest, Santa's residence, and Santa NPC.
- Six distinct interiors.
- Moving train with a station pause.
- Three live weather modes and day/night lighting foundation.

## Milestone 4 — Personal Christmas (guest mode)
- Versioned local guest storage with malformed-data recovery.
- Personal home interior and editable furniture: armchair, table, tree, gift, bookshelf.
- Drag, snap, bounds, and overlap validation.
- Save/reload home arrangement on the current device.
- Footprints timeline for visited places and saved home arrangements.
- Local gift shelf with create/open actions.
- Persisted weather preference.

## Verification
- Vitest: 19 tests passed in GitHub Actions.
- TypeScript and Vite production build: passed.
- Dependency audit: zero reported vulnerabilities.
- Playwright Chromium: both guest journeys passed, including furniture drag, save, reload, and restored layout.
- CI screenshots were reviewed; the scene remains procedural vector art.
- Manual cross-device/mobile testing, accessibility review, performance measurement, and deployment: not yet performed.

## Still outstanding
- Secure accounts, profiles, backend persistence, cross-device synchronization, and authorization.
- Real gift delivery between users, inventory economy, and privacy controls.
- Hand-painted production art and directional character animations.
- Ice skating, train boarding, sleigh/reindeer, mobile touch controls, audio, accessibility.
- Multiplayer, moderation, seasonal events, manual mobile/touch review, performance measurement, and deployment.

Guest data is stored locally in the browser only. It is not an account system or a secure cross-device backup.
