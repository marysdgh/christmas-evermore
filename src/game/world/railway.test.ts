import { describe, expect, it } from 'vitest';
import { advanceRoute } from './railway';

describe('train route movement', () => {
  const route = [{ x: 0, y: 0 }, { x: 3, y: 0 }, { x: 3, y: 4 }];
  it('advances smoothly along a segment', () => {
    const next = advanceRoute(route, 0, 0, 1.5);
    expect(next.point.x).toBeCloseTo(1.5);
    expect(next.point.y).toBeCloseTo(0);
    expect(next.segment).toBe(0);
  });
  it('continues across segment boundaries', () => {
    const next = advanceRoute(route, 0, 0, 4);
    expect(next.segment).toBe(1);
    expect(next.point.x).toBeCloseTo(3);
    expect(next.point.y).toBeCloseTo(1);
  });
});
