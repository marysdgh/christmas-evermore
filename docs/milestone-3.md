# Milestone 3 — Living World

## Delivered
- Expanded the map to 22 × 18 isometric tiles.
- Added the residential district, bakery, gift shop, workshop, railway station, frozen lake, enchanted forest, Santa's residence, and Santa NPC.
- Added independent interior compositions for six buildings.
- Added a train entity that follows a reusable closed railway route and pauses at the station.
- Added three weather presets with a live React control: Gentle Snow, Snowfall, and Winter Storm.
- Added a subtle automatic day/night lighting foundation.
- Added tests for route interpolation and weather configuration.

## Verification
- GitHub Actions passed for this milestone on 2026-12-14.
- Vitest: all current unit tests passed.
- TypeScript and Vite production build: passed.
- Dependency audit on the upgraded test toolchain: zero reported vulnerabilities.
- Manual browser inspection, touch testing, Playwright journeys, performance measurement, and deployment remain outstanding.

## Known limitations
- All scene art remains procedural vector geometry, not the final hand-painted asset pack.
- The frozen lake is currently an environmental landmark; skating is not implemented.
- The train moves on its route and pauses at the station; boarding and passenger travel are not implemented.
- Santa has a greeting interaction, not a full dialogue system.
- Day/night is a subtle automatic overlay foundation, not a full lighting simulation.
