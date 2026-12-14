# Christmas Evermore

**Where Christmas Never Ends.**

A browser-based winter world built with React, TypeScript, and Phaser. The first milestone introduces an interactive snow-globe entrance and a small playable village.

## Milestone 1

- React + TypeScript + Vite application shell.
- Phaser game scene and React/game event bridge.
- Interactive snow-globe entrance and animated transition.
- Snowy village with a central Christmas tree and landmark buildings.
- WASD/arrow movement and click-to-move.
- Camera follow and animated snowfall.
- The Hearth interior as the first separate scene composition.

This is a playable foundation, not the complete product vision. Hand-painted art, robust isometric depth sorting, collision/pathfinding, additional regions and interiors, touch controls, persistence, social features, and multiplayer remain future work.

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

## Controls

| Input | Action |
|---|---|
| WASD / Arrow keys | Move |
| Mouse click | Walk to a destination |
| E | Enter The Hearth when nearby |
| Return to village | Exit the interior |

## Structure

```
src/
  game/
    config/
    scenes/
  ui/
docs/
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

Milestone 2 adds a diamond-grid isometric projection, depth sorting, blocked tiles, and obstacle-aware click-to-move. The scene still uses procedural vector placeholder art. Runtime/build verification must pass in GitHub Actions before release.
