# Milestone 2 — Isometric village

## Delivered
- Diamond-grid isometric ground and reversible grid/screen projection helpers.
- Coordinate transform tests, map-bound checks, blocked tile checks, and deterministic depth ordering.
- Grid-based movement controls aligned to the isometric axes.
- BFS route planning for click-to-move around occupied tiles.
- Four landmark buildings with proximity-based interaction hints.
- Dedicated Hearth interior layer and reliable return-to-village lifecycle.
- GitHub Actions workflow for test and production build checks.

## Verification
- GitHub Actions run for PR #2 completed successfully on 2026-12-14.
- `npm test`: passed.
- `npm run build`: passed.
- Manual browser testing and deployment have not yet been performed.

## Known limitations
- Art is still procedural vector placeholder geometry, not final hand-painted production art.
- Other landmark interiors are not yet explorable.
- Character animation, sound, touch joystick, persistence, and expanded regions are not included.
