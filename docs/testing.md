# Testing

## Automated checks

- `npm test` runs Vitest.
- Isometric tests cover projection round-trips, map bounds, blocking, and depth ordering.
- Pathfinding tests cover obstacle avoidance, blocked destinations, and unreachable goals.
- Weather tests verify supported modes and increasing particle density/speed.
- Railway tests verify movement along and across route segments.
- `npm run build` runs TypeScript project checks and the Vite production build.
- GitHub Actions reports npm dependency vulnerabilities.

## Manual gameplay checklist

1. Open the app and confirm the snow globe entrance is visible.
2. Enter the village and inspect the isometric ground and central tree.
3. Move using WASD and arrow keys; confirm movement follows isometric directions.
4. Click destinations on both sides of buildings and verify the character routes around blocked tiles.
5. Visit The Hearth, bakery, gift shop, workshop, station, and Santa's residence; confirm each opens its own interior.
6. Exit each interior and confirm the player returns to the saved exterior position.
7. Find Santa and confirm the greeting interaction.
8. Observe the train moving along the railway and pausing at the station.
9. Cycle Gentle Snow, Snowfall, and Winter Storm; confirm visible differences.
10. Inspect the lake, forest, residential district, and tree.
11. Resize to desktop, tablet, and mobile viewports.
12. Reload and verify the globe and initial world still initialize without console errors.

## Verification status

Automated checks for previous milestones have passed. Milestone 3 CI is pending. The manual browser checklist, mobile touch testing, Playwright journeys, visual screenshot review, and deployment checks have not yet been executed.
