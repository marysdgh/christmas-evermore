import { describe, expect, it } from 'vitest';
import {
  addFurniture, addGift, canPlaceFurniture, loadFootprints, loadGifts, loadGuestSettings,
  loadHomeLayout, openGift, recordFootprint, saveGuestSettings, saveHomeLayout,
  type KeyValueStorage,
} from './guest-data';

class MemoryStorage implements KeyValueStorage {
  private values = new Map<string, string>();
  getItem(key: string) { return this.values.get(key) ?? null; }
  setItem(key: string, value: string) { this.values.set(key, value); }
}

describe('guest home persistence', () => {
  it('saves and reloads a versioned home layout', () => {
    const storage = new MemoryStorage();
    const layout = addFurniture(loadHomeLayout(storage), { id: 'chair-1', kind: 'armchair', x: 2, y: 3 });
    expect(layout).not.toBeNull();
    saveHomeLayout(storage, layout!);
    expect(loadHomeLayout(storage).items).toHaveLength(1);
  });
  it('rejects overlapping and out-of-bounds furniture', () => {
    const layout = { version: 1 as const, items: [{ id: 'table-1', kind: 'table' as const, x: 3, y: 3 }] };
    expect(canPlaceFurniture(layout, { id: 'chair-1', kind: 'armchair', x: 3.2, y: 3 })).toBe(false);
    expect(canPlaceFurniture(layout, { id: 'bad', kind: 'tree', x: 12, y: 3 })).toBe(false);
  });
  it('recovers safely from malformed storage data', () => {
    const storage = new MemoryStorage();
    storage.setItem('christmas-evermore:guest:home:v1', '{broken');
    expect(loadHomeLayout(storage).items).toEqual([]);
  });
});

describe('guest memories, gifts and settings', () => {
  it('records unique footprints and keeps a bounded timeline', () => {
    const storage = new MemoryStorage();
    const item = { id: 'visit-hearth', title: 'The Hearth', detail: 'Found a warm place by the fire.', createdAt: '2026-12-14T10:00:00.000Z' };
    recordFootprint(storage, item);
    recordFootprint(storage, item);
    expect(loadFootprints(storage)).toHaveLength(1);
  });
  it('creates and opens a local gift', () => {
    const storage = new MemoryStorage();
    addGift(storage, { id: 'gift-1', title: 'A little star', opened: false, createdAt: '2026-12-14T10:00:00.000Z' });
    expect(openGift(storage, 'gift-1')[0].opened).toBe(true);
    expect(loadGifts(storage)[0].opened).toBe(true);
  });
  it('persists only supported guest settings', () => {
    const storage = new MemoryStorage();
    saveGuestSettings(storage, { weather: 'storm', reducedMotion: true, soundEnabled: false });
    expect(loadGuestSettings(storage)).toEqual({ weather: 'storm', reducedMotion: true, soundEnabled: false });
  });
});
