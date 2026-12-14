# Testing

## Automated checks

- `npm test` runs Vitest.
- The current configuration test checks that the player spawn remains inside the world bounds and that shared palette values remain stable.
- `npm run build` runs TypeScript project checks and the Vite production build.

## Manual gameplay checklist

1. Open the app and confirm the snow globe entrance is visible.
2. Select **Enter the village** and confirm the transition reveals the village scene.
3. Move using WASD or arrow keys.
4. Click a location in the world and confirm click-to-move.
5. Confirm the player does not walk through the initial building collision rectangles.
6. Approach The Hearth and press E.
7. Confirm a separate interior composition appears.
8. Select **Return to village** and confirm the player returns outside.
9. Resize the browser and verify the canvas remains visible.

## Verification status

These checks are documented but have not yet been executed in a browser or local Node environment from this GitHub-only session. Do not treat them as passing until run.
