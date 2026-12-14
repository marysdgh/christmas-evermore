# Christmas Evermore

**Where Christmas Never Ends.**

A browser-based isometric winter world built with React, TypeScript, Vite, and Phaser 3. Enter through a magical snow globe, explore the storybook village, and make a small home of your own.

## Current milestone — Personal Christmas (guest mode)

- All Living World features: isometric map, obstacle-aware movement, train, lake, forest, Santa, six interiors, three weather modes, and day/night lighting foundation.
- A personal home in the residential district.
- Add armchairs, tables, trees, gifts, and bookshelves.
- Drag and snap furniture to new positions; prevent overlapping placements.
- Save and restore the room arrangement using versioned browser storage.
- Footprints journal records visited interiors and saved home arrangements.
- Local gift shelf lets the guest wrap and open small gifts.
- Weather preference, home layout, gifts, and footprints persist on the current device.

This milestone is intentionally guest-only. It does not create accounts, sync data between devices, or send personal data to a backend. All scene art remains procedural vector placeholder geometry; final hand-painted assets, character animation, sound, touch controls, multiplayer, and deployment remain future work.

## Requirements

Node.js 20.19+ or 22.12+, and npm.

## Run locally

```bash
npm install
npm run dev
```

## Checks

Playwright runs two Chromium journeys: guest exploration/gifts/settings and home furniture drag/save/reload. CI captures review screenshots.

```bash
npm test
npm run test:e2e
npm run build
npm run preview
```

## Controls

| Input | Action |
|---|---|
| WASD / Arrow keys | Move in isometric directions |
| Mouse click | Find a walkable route to a tile |
| My Home button | Open your personal home directly |
| E | Interact with a nearby building or landmark |
| Drag furniture | Reposition an item inside My Home |
| Save room | Persist the current home arrangement |
| Weather button | Cycle Gentle Snow, Snowfall, and Winter Storm |
| Footprints / Gifts | Open the local guest journal and gift shelf |

## Structure

```
src/
  game/
    config/
    personal/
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
- [Milestone 4 report](docs/milestone-4.md)

The project is not release-ready until CI passes, browser gameplay is manually inspected, and deployment is verified.
