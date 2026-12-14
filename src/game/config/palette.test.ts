import { describe, expect, it } from 'vitest';
import { palette, world } from './palette';

describe('world configuration', () => {
  it('keeps the player spawn inside the playable world', () => {
    expect(world.spawn.x).toBeGreaterThan(0);
    expect(world.spawn.x).toBeLessThan(world.width);
    expect(world.spawn.y).toBeGreaterThan(0);
    expect(world.spawn.y).toBeLessThan(world.height);
  });

  it('defines the shared storybook palette', () => {
    expect(palette.midnight).toBe(0x26384a);
    expect(palette.evergreen).toBe(0x405b50);
    expect(palette.warm).toBe(0xf5c77b);
  });
});