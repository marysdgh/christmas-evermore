# Milestone 4 — Personal Christmas (guest mode)

## Delivered
- Added a private My Home building in the residential district.
- Added a versioned guest-data module with safe parsing and storage fallback.
- Added five furniture types: armchair, table, tree, gift, and bookshelf.
- Added furniture placement bounds and overlap validation.
- Added drag-and-snap repositioning inside the home.
- Added explicit save action for the room layout.
- Added a Footprints journal for visited interiors and saved home layouts.
- Added a local gift shelf with create and open actions.
- Persisted the selected weather mode on the current device.

## Data and privacy boundary
- Data uses namespaced browser localStorage keys with schema versioning.
- No authentication credentials or sensitive account data are stored.
- This is a guest-mode local prototype, not a backend, account system, or cross-device sync solution.
- If browser storage is unavailable, the current session can still run, but persistent save actions report that storage is unavailable.

## Verification
- Automated unit tests cover layout persistence, placement validation, malformed storage recovery, footprints, gifts, and guest settings.
- CI is pending for this milestone.
- Browser drag interactions, reload persistence, mobile behavior, and visual inspection still require manual verification.

## Known limitations
- Furniture is procedural vector artwork.
- Furniture can be added and dragged, but not yet deleted, rotated, or purchased.
- Gifts are local guest objects, not real user-to-user delivery.
- Footprints are local to the current browser profile and have no cloud backup.
