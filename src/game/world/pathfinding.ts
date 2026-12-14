import { isBlocked, isInsideMap, tileKey, type GridPoint } from './isometric';

const DIRECTIONS: GridPoint[] = [
  { x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 },
];

export function findPath(start: GridPoint, goal: GridPoint, blocked: ReadonlySet<string>): GridPoint[] {
  const from = { x: Math.round(start.x), y: Math.round(start.y) };
  const to = { x: Math.round(goal.x), y: Math.round(goal.y) };
  if (!isInsideMap(from) || isBlocked(to, blocked)) return [];
  if (from.x === to.x && from.y === to.y) return [];

  const queue: GridPoint[] = [from];
  const parents = new Map<string, string | null>([[tileKey(from), null]]);
  let found = false;

  for (let cursor = 0; cursor < queue.length && !found; cursor++) {
    const current = queue[cursor];
    for (const direction of DIRECTIONS) {
      const next = { x: current.x + direction.x, y: current.y + direction.y };
      const key = tileKey(next);
      if (parents.has(key) || isBlocked(next, blocked)) continue;
      parents.set(key, tileKey(current));
      if (next.x === to.x && next.y === to.y) { found = true; break; }
      queue.push(next);
    }
  }

  const goalKey = tileKey(to);
  if (!parents.has(goalKey)) return [];
  const reversed: GridPoint[] = [];
  let key: string | null = goalKey;
  while (key && key !== tileKey(from)) {
    const [x, y] = key.split(',').map(Number);
    reversed.push({ x, y });
    key = parents.get(key) ?? null;
  }
  return reversed.reverse();
}
