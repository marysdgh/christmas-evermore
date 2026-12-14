# Project status

**Milestone:** 3 — Living World  
**Status:** Implemented on feature branch; CI verification pending.

## Milestone 1 — Foundation
- React + TypeScript + Vite shell and Phaser integration.
- Snow globe entrance and animated transition.
- Initial village scene and first interior.

## Milestone 2 — Playable Village
- Diamond-grid isometric projection and inverse mapping.
- Depth ordering derived from grid positions.
- Walkable bounds, blocked tiles, isometric keyboard controls.
- BFS obstacle-aware click-to-move.
- Landmark interactions and independent interior layer.
- GitHub Actions verification.

## Milestone 3 — Living World
- Expanded 22 × 18 isometric map.
- Residential cottages, commercial buildings, railway station, frozen lake, enchanted forest, Santa's residence, and Santa NPC.
- Moving train following a reusable route with a station pause.
- Distinct interiors for The Hearth, bakery, gift shop, workshop, station, and Santa's residence.
- Gentle, normal, and storm snowfall presets with live UI control.
- Automatic day/night lighting foundation.
- Train route and weather unit tests.

## Still outstanding
- Hand-painted production sprite/texture pack and directional character animations.
- Ice skating, train boarding, sleigh and reindeer, and additional forest exploration.
- Touch controls, audio manager, accessibility settings, persistent homes, inventory, gifts, and Footprints.
- Secure accounts, backend, multiplayer, moderation, and seasonal events.
- Playwright end-to-end coverage, browser visual review, performance measurement, and deployment.

## Verification
- Milestones 1 and 2: TypeScript build and unit tests passed in GitHub Actions.
- Dependency audit after upgrading Vitest: zero reported vulnerabilities.
- Milestone 3: awaiting its own CI run.
- Manual browser gameplay and responsive layout checks: not yet performed.
- Deployment: not yet performed.

Do not mark features TESTED until the current milestone's tests and browser checks have actually run.
