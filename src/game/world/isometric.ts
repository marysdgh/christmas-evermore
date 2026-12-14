export type GridPoint = { x: number; y: number };
export type ScreenPoint = { x: number; y: number };
export const TILE_WIDTH = 88;
export const TILE_HEIGHT = 44;
export const MAP_WIDTH = 22;
export const MAP_HEIGHT = 18;
export const MAP_ORIGIN = { x: 1100, y: 120 } as const;

export function gridToScreen(point: GridPoint): ScreenPoint {
  return {
    x: MAP_ORIGIN.x + (point.x - point.y) * TILE_WIDTH / 2,
    y: MAP_ORIGIN.y + (point.x + point.y) * TILE_HEIGHT / 2,
  };
}

export function screenToGrid(point: ScreenPoint): GridPoint {
  const dx = (point.x - MAP_ORIGIN.x) / (TILE_WIDTH / 2);
  const dy = (point.y - MAP_ORIGIN.y) / (TILE_HEIGHT / 2);
  return { x: (dx + dy) / 2, y: (dy - dx) / 2 };
}

export function isInsideMap(point: GridPoint): boolean {
  return point.x >= 0 && point.y >= 0 && point.x < MAP_WIDTH && point.y < MAP_HEIGHT;
}

export function tileKey(point: GridPoint): string {
  return `${Math.round(point.x)},${Math.round(point.y)}`;
}

export function isBlocked(point: GridPoint, blocked: ReadonlySet<string>): boolean {
  return !isInsideMap(point) || blocked.has(tileKey(point));
}

export function depthFor(point: GridPoint): number {
  return Math.round((point.x + point.y) * 100 + point.x);
}
