import { describe, expect, it } from 'vitest';
import { findPath } from './pathfinding';

describe('grid pathfinding', () => {
  it('finds a route around blocked tiles', () => {
    const blocked = new Set(['2,1']);
    const path = findPath({ x: 1, y: 1 }, { x: 3, y: 1 }, blocked);
    expect(path.length).toBeGreaterThan(2);
    expect(path.some((point) => point.x === 2 && point.y === 1)).toBe(false);
    expect(path.at(-1)).toEqual({ x: 3, y: 1 });
  });
  it('returns an empty route when the destination is blocked', () => {
    expect(findPath({ x: 1, y: 1 }, { x: 2, y: 1 }, new Set(['2,1']))).toEqual([]);
  });
  it('returns an empty route for an unreachable destination', () => {
    const blocked = new Set(['2,1', '1,2', '0,1', '1,0']);
    expect(findPath({ x: 1, y: 1 }, { x: 0, y: 0 }, blocked)).toEqual([]);
  });
});
