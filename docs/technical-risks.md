# Technical risks

## Current risks
- The world and interiors use procedural vector geometry rather than the intended hand-painted production asset set.
- The main JavaScript bundle is large because Phaser is included in the initial application bundle; dynamic loading/code splitting is needed.
- The current project has no committed npm lockfile, so dependency resolution is less reproducible than it should be.
- Furniture placement is local guest functionality only; no cloud persistence, accounts, authorization, or cross-device sync exists.
- Gifts are local objects, not actual delivery between users.
- The train moves on a route but cannot be boarded; the frozen lake has no skating gameplay.
- Character animation, sound, touch controls, accessibility settings, and complete responsive UX remain incomplete.
- Playwright end-to-end testing, manual browser visual review, performance measurement, and deployment have not yet been performed.

## Mitigations
- Keep the npm audit step in CI and resolve reported advisories before release.
- Add a lockfile and use deterministic CI installs.
- Split Phaser into a lazy-loaded game chunk and measure the resulting load performance.
- Keep guest data non-sensitive and local until a secure backend and privacy model are designed.
- Add browser E2E tests for globe entry, movement, interiors, weather, home editing, and reload persistence.
- Replace temporary vectors with original or appropriately licensed assets with documented metadata.
