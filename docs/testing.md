# Testing

## Automated checks

- `npm test` runs Vitest.
- Isometric tests cover projection round-trips, map bounds, blocking, and depth ordering.
- Pathfinding tests cover obstacle avoidance, blocked destinations, and unreachable goals.
- Weather tests verify supported modes and increasing particle density/speed.
- Railway tests verify movement along and across route segments.
- Guest data tests cover home save/reload, furniture overlap and bounds, malformed storage recovery, unique footprints, gifts, and settings.
- `npm run build` runs TypeScript project checks and the Vite production build.
- Playwright runs two Chromium journeys: globe entry, weather, Footprints/Gifts, gift opening and persistence; plus My Home furniture add/drag/snap/save/reload.
- CI stores screenshots for village, gift shelf, restored guest state, and personal home as the `evermore-browser-review` artifact.
- GitHub Actions reports npm dependency vulnerabilities.

## Manual gameplay checklist

1. Enter the village and inspect the expanded isometric map.
2. Visit all six building interiors and return to the exterior.
3. Observe the train route and weather modes.
4. Visit **My Home** in the residential district.
5. Add each furniture type and drag items to new positions.
6. Attempt to overlap items and move them outside the room; confirm invalid placements are rejected.
7. Save the room, leave, re-enter, and confirm the layout is restored.
8. Open Footprints and confirm visits and saved layouts appear.
9. Create a gift, open it, and confirm its state remains after reload.
10. Change weather, reload, and confirm the preference is restored.
11. Resize to desktop, tablet, and mobile viewports.

## Verification status

Vitest, TypeScript/Vite build, and both Chromium journeys pass in CI. Screenshot artifacts were reviewed. Manual mobile/touch testing, accessibility review, performance measurement, and deployment checks remain outstanding.
