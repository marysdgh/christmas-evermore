import type { GridPoint } from './isometric';

export const TRAIN_ROUTE: GridPoint[] = [
  { x: 7, y: 2 }, { x: 11, y: 3 }, { x: 15, y: 4 }, { x: 18, y: 7 },
  { x: 18, y: 11 }, { x: 15, y: 13 }, { x: 11, y: 12 }, { x: 8, y: 10 },
  { x: 6, y: 7 }, { x: 7, y: 2 },
];

export type RoutePosition = { point: GridPoint; segment: number; progress: number };

export function advanceRoute(route: GridPoint[], segment: number, progress: number, deltaTiles: number): RoutePosition {
  if (route.length < 2) throw new Error('A train route requires at least two points.');
  let currentSegment = segment % (route.length - 1);
  let currentProgress = progress;
  let remaining = Math.max(0, deltaTiles);
  while (remaining > 0) {
    const from = route[currentSegment];
    const to = route[currentSegment + 1];
    const length = Math.hypot(to.x - from.x, to.y - from.y);
    const distanceLeft = (1 - currentProgress) * length;
    if (remaining < distanceLeft) {
      currentProgress += remaining / length;
      remaining = 0;
    } else {
      remaining -= distanceLeft;
      currentSegment = (currentSegment + 1) % (route.length - 1);
      currentProgress = 0;
    }
  }
  const a = route[currentSegment];
  const b = route[currentSegment + 1];
  return {
    point: { x: a.x + (b.x - a.x) * currentProgress, y: a.y + (b.y - a.y) * currentProgress },
    segment: currentSegment,
    progress: currentProgress,
  };
}
