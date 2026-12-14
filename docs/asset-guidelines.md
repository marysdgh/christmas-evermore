# Asset guidelines

## Art direction
Isometric 2.5D hand-painted storybook fantasy. Use soft painted textures, charming silhouettes, snow-covered roofs, warm window light, gentle highlights, and restrained festive detail.

## Palette
- Midnight Blue: `#26384A`
- Evergreen: `#405B50`
- Snow Cream: `#F1E5CF`
- Antique Gold: `#B98B52`
- Cranberry: `#A9574C`
- Warm Light: `#F5C77B`
- Winter Shadow: `#8A9BA8`

## Coordinate and asset conventions
- Isometric tile: 88 × 44 screen pixels.
- Grid projection and object depth are centralized in `src/game/world/isometric.ts`.
- Keep object anchors at the ground contact point.
- Buildings, characters, and props must share scale and light direction.
- Use texture atlases for related objects and directional character animations.
- Document source, license, dimensions, projection, scale, anchor, transparency, and animation metadata for every production asset.

## Current implementation
The current environment, train, buildings, character, and furniture use procedural Phaser vector geometry. These are explicit temporary placeholders, not final production artwork. No third-party copyrighted art or audio is included. The final hand-painted asset pipeline has not yet been produced.
