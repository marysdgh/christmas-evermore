# Project status

**Milestone:** 3 — Living World  
**Status:** Automated tests and production build passed in GitHub Actions on 2026-12-14. Consolidated review is open as PR #4.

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

## Milestone 3 — Living World
- Expanded 22 × 18 isometric map.
- Residential cottages, commercial buildings, railway station, frozen lake, enchanted forest, Santa's residence, and Santa NPC.
- Moving train following a closed railway route and pausing at Evermore Station.
- Distinct interiors for The Hearth, bakery, gift shop, workshop, station, and Santa's residence.
- Gentle, normal, and storm snowfall presets with live UI control.
- Subtle automatic day/night lighting foundation.
- Automated tests for weather presets and train route movement.

## Still outstanding
- Hand-painted production sprite/texture pack and directional character animations.
- Ice skating, train boarding, sleigh and reindeer, and additional forest exploration.
- Touch controls, audio manager, accessibility settings, persistent homes, inventory, gifts, and Footprints.
- Secure accounts, backend, multiplayer, moderation, and seasonal events.
- Playwright end-to-end coverage, browser visual review, performance measurement, and deployment.

## Verification
- `npm test`: passed in GitHub Actions.
- `npm run build`: passed in GitHub Actions.
- Dependency audit after upgrading Vitest to 5.1.2: zero vulnerabilities.
- Manual browser gameplay and responsive layout checks: not yet performed.
- Deployment: not yet performed.

The milestone is build-verified, not yet visually or release verified.
