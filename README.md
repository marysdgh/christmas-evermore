# Christmas Evermore

**Where Christmas Never Ends.**

A browser-based isometric winter world built with React, TypeScript, Vite, and Phaser 3. The experience begins inside a magical snow globe and opens into a small, explorable storybook village.

## Current milestone — Living World

- Snow-globe entrance and continuous zoom transition.
- Diamond-grid isometric village with grid-based depth sorting.
- WASD/arrow movement, click-to-move with obstacle-aware BFS routing, camera follow, and building collision.
- Central Wishing Tree, residential cottages, commercial buildings, Santa, and an enchanted forest.
- The Hearth, bakery, gift shop, workshop, station, and Santa's residence have distinct interior layouts.
- Frozen lake environment and a moving train following a closed railway route with a station pause.
- Three weather intensities: Gentle Snow, Snowfall, and Winter Storm.
- Subtle automatic day/night lighting foundation.
- GitHub Actions test, build, and dependency-audit workflow.

This remains an evolving game project. Art is still procedural vector placeholder geometry; final hand-painted assets, character animation, sound, touch controls, persistent user features, multiplayer, and deployment remain future work.

## Requirements

Node.js 20.19+ or 22.12+, and npm.

## Run locally

```bash
npm install
npm run dev
```

## Checks

```bash
npm test
npm run build
npm run preview
```

The CI workflow also reports dependency vulnerabilities. Keep the audit clean before release.

## Controls

| Input | Action |
|---|---|
| WASD / Arrow keys | Move in isometric directions |
| Mouse click | Find a walkable route to a tile |
| E | Interact with a nearby building or landmark |
| Return to village | Exit the current interior |
| Weather button | Cycle Gentle Snow, Snowfall, and Winter Storm |

## Structure

```
src/
  game/
    config/
    scenes/
    world/
  ui/
docs/
.github/workflows/
```

## Documentation

- [Project audit](docs/project-audit.md)
- [Architecture](docs/architecture.md)
- [World map](docs/world-map.md)
- [Implementation roadmap](docs/implementation-roadmap.md)
- [Asset guidelines](docs/asset-guidelines.md)
- [Testing](docs/testing.md)
- [Deployment](docs/deployment.md)
- [Technical risks](docs/technical-risks.md)
- [Project status](docs/project-status.md)
- [Milestone 3 report](docs/milestone-3.md)

The project is not release-ready until CI passes, browser gameplay is manually inspected, and deployment is verified.
