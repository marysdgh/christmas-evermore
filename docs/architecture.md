# Architecture — Milestone 1

## Runtime

- **React**: application chrome, overlays, mode-aware HUD, and accessible HTML controls.
- **Phaser 3**: canvas rendering, scene lifecycle, world drawing, pointer and keyboard input, camera follow, movement, collision checks, and snow animation.
- **TypeScript**: strict application and game source.
- **Vite**: local development and static production build.

## Boundaries

React communicates with the game through a small event bridge on the Phaser game event emitter:

- React to Phaser: `world:enter`, `world:exit`, `world:home`.
- Phaser to React: `world:mode`, `world:hint`.

React does not manipulate Phaser display objects or scene internals.

## Game scene

`VillageScene` currently owns three modes: snow-globe entrance, village exploration, and The Hearth interior. The world palette and initial dimensions are centralized in `src/game/config/palette.ts`.

The current projection is an illustrative top-down/isometric-inspired composition made from vector primitives. A formal tile projection and depth-sorted asset pipeline remain future work.
