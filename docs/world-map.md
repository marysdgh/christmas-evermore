# World map — Living World milestone

The world uses a diamond-grid isometric projection.

## Projection

- Tile size: 88 × 44 screen pixels.
- Grid dimensions: 22 columns × 18 rows.
- Map origin: (1100, 120).
- Player spawn: grid (11, 15).

```
screenX = 1100 + (gridX - gridY) × 44
screenY = 120 + (gridX + gridY) × 22
```

The inverse transform is implemented in `src/game/world/isometric.ts`. Display depth is derived from the sum of grid coordinates, with a small x tie-breaker.

## Locations

| Landmark | Grid tile | Function |
|---|---:|---|
| Village Square / Wishing Tree | (11, 8) | Central navigation landmark |
| The Hearth | (14, 7) | Community interior |
| Christmas Bakery | (7, 8) | Bakery interior |
| Gift Emporium | (16, 10) | Gift shop interior |
| Santa's Workshop | (7, 13) | Workshop interior |
| Evermore Station | (11, 3) | Ticket hall and railway stop |
| Frozen Lake | (18, 14) | Frozen water environment |
| Enchanted Forest | (19, 5) | Snowy trees and magical lights |
| Santa's Residence | (19, 10) | Independent residence interior |
| Santa Claus | (20, 8) | NPC greeting interaction |

Residential cottages occupy the western and southern edges of the village.

## Transportation

The train follows the closed route defined in `src/game/world/railway.ts`. It moves continuously, pauses at the station, then continues around the village. Railway geometry is drawn from the same route data.

## Walkability and collisions

Building footprints and solid lake/forest tiles are represented in `blockedTiles` in `src/game/world/landmarks.ts`. Click-to-move uses breadth-first search over four-neighbour grid cells. Keyboard movement uses isometric grid axes.

## Current limitations

The current map is a compact playable region, not the final world scale. The lake is a scenic landmark, not yet an ice-skating activity. The train is an animated environmental entity; boarding and passenger travel are not yet implemented. Some forest edges remain visual boundaries rather than a fully navigable forest biome.
