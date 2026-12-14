# Architecture — Milestones 1–4

## Runtime

- **React** owns application chrome, overlays, mode-aware HUD, guest journal, gift shelf, and accessible HTML controls.
- **Phaser 3** owns the globe, world rendering, scene lifecycle, movement, collision checks, railway entity, weather particles, interiors, and furniture interaction.
- **TypeScript** defines shared data contracts and game systems.
- **Vite** provides local development and static production builds.

## Boundaries

React and Phaser communicate through typed-by-convention events on the Phaser game event emitter.

React to Phaser:
- `world:enter`
- `world:exit`
- `world:home`
- `world:weather`
- `world:home:add-furniture`
- `world:home:save`

Phaser to React:
- `world:mode`
- `world:hint`
- `world:interior-title`
- `world:weather:changed`
- `world:footprint`

React does not manipulate Phaser display objects or scene internals.

## Game systems

- `src/game/world/isometric.ts`: projection, map bounds, tile keys, depth ordering.
- `src/game/world/pathfinding.ts`: four-neighbour BFS for click-to-move.
- `src/game/world/railway.ts`: reusable route interpolation for the train.
- `src/game/world/weather.ts`: bounded weather presets.
- `src/game/world/landmarks.ts`: world locations and blocked tiles.
- `src/game/scenes/VillageScene.ts`: globe, world, interactions, interiors, train, weather, day/night, and home furniture rendering.

## Guest data boundary

`src/game/personal/guest-data.ts` defines versioned data contracts and pure validation/persistence functions. It stores only non-sensitive guest data in namespaced browser localStorage keys: home layouts, footprints, gift objects, and settings. There is no authentication, backend, cloud synchronization, or cross-device identity.

Storage parsing is defensive and invalid entries are discarded. The game remains playable if browser storage is unavailable, but persistent save actions report that limitation.

## Current limitations

The scene is still procedural vector artwork. A production sprite/texture atlas, directional animation system, dedicated Phaser scenes for each interior, backend architecture, and multiplayer authority model remain future work.
