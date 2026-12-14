export const palette = {
  midnight: 0x26384a,
  evergreen: 0x405b50,
  snow: 0xf1e5cf,
  gold: 0xb98b52,
  cranberry: 0xa9574c,
  warm: 0xf5c77b,
  shadow: 0x8a9ba8,
  ink: 0x172b3b,
  cream: 0xfff8ec,
} as const;

export const world = {
  width: 1800,
  height: 1250,
  playerSpeed: 190,
  playerRadius: 13,
  spawn: { x: 900, y: 860 },
  hearth: { x: 1120, y: 470, radius: 115 },
} as const;