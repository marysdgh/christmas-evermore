import { describe, expect, it } from 'vitest';
import { depthFor, gridToScreen, isBlocked, isInsideMap, screenToGrid, tileKey } from './isometric';

describe('isometric world coordinates', () => {
  it('round-trips grid coordinates through screen projection', () => {
    const point = { x: 7.25, y: 4.5 };
    const screen = gridToScreen(point);
    const result = screenToGrid(screen);
    expect(result.x).toBeCloseTo(point.x, 8);
    expect(result.y).toBeCloseTo(point.y, 8);
  });
  it('rejects points outside the map', () => {
    expect(isInsideMap({ x: 0, y: 0 })).toBe(true);
    expect(isInsideMap({ x: 22, y: 4 })).toBe(false);
    expect(isInsideMap({ x: -1, y: 4 })).toBe(false);
  });
  it('blocks occupied and out-of-bounds tiles', () => {
    const blocked = new Set([tileKey({ x: 3, y: 4 })]);
    expect(isBlocked({ x: 3, y: 4 }, blocked)).toBe(true);
    expect(isBlocked({ x: 4, y: 4 }, blocked)).toBe(false);
    expect(isBlocked({ x: 16, y: 4 }, blocked)).toBe(true);
  });
  it('sorts lower tiles in front of upper tiles', () => {
    expect(depthFor({ x: 8, y: 8 })).toBeGreaterThan(depthFor({ x: 8, y: 7 }));
  });
});
