import type { WeatherMode } from '../world/weather';

export type FurnitureKind = 'armchair' | 'table' | 'tree' | 'gift' | 'bookshelf';
export type FurnitureItem = { id: string; kind: FurnitureKind; x: number; y: number };
export type HomeLayout = { version: 1; items: FurnitureItem[] };
export type Footprint = { id: string; title: string; detail: string; createdAt: string };
export type GuestSettings = { weather: WeatherMode; reducedMotion: boolean; soundEnabled: boolean };
export type GuestGift = { id: string; title: string; opened: boolean; createdAt: string };
export interface KeyValueStorage { getItem(key: string): string | null; setItem(key: string, value: string): void }

const KEYS = {
  home: 'christmas-evermore:guest:home:v1',
  footprints: 'christmas-evermore:guest:footprints:v1',
  settings: 'christmas-evermore:guest:settings:v1',
  gifts: 'christmas-evermore:guest:gifts:v1',
} as const;

export const DEFAULT_HOME: HomeLayout = { version: 1, items: [] };
export const DEFAULT_SETTINGS: GuestSettings = { weather: 'normal', reducedMotion: false, soundEnabled: false };

function parseArray<T>(storage: KeyValueStorage, key: string, validate: (value: unknown) => value is T): T[] {
  try {
    const raw = storage.getItem(key);
    if (!raw) return [];
    const value: unknown = JSON.parse(raw);
    return Array.isArray(value) ? value.filter(validate).slice(-100) : [];
  } catch { return []; }
}

function isFurniture(value: unknown): value is FurnitureItem {
  if (!value || typeof value !== 'object') return false;
  const item = value as Record<string, unknown>;
  return typeof item.id === 'string' && item.id.length <= 80
    && ['armchair','table','tree','gift','bookshelf'].includes(String(item.kind))
    && typeof item.x === 'number' && Number.isFinite(item.x)
    && typeof item.y === 'number' && Number.isFinite(item.y)
    && item.x >= 0 && item.x <= 9
    && item.y >= 0 && item.y <= 7;
}

function isFootprint(value: unknown): value is Footprint {
  if (!value || typeof value !== 'object') return false;
  const item = value as Record<string, unknown>;
  return typeof item.id === 'string' && typeof item.title === 'string'
    && typeof item.detail === 'string' && typeof item.createdAt === 'string'
    && item.title.length <= 100 && item.detail.length <= 240;
}

function isGift(value: unknown): value is GuestGift {
  if (!value || typeof value !== 'object') return false;
  const item = value as Record<string, unknown>;
  return typeof item.id === 'string' && typeof item.title === 'string'
    && typeof item.opened === 'boolean' && typeof item.createdAt === 'string'
    && item.title.length <= 80;
}

export function loadHomeLayout(storage: KeyValueStorage): HomeLayout {
  try {
    const raw = storage.getItem(KEYS.home);
    if (!raw) return { ...DEFAULT_HOME, items: [] };
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== 'object' || (value as { version?: unknown }).version !== 1) return { ...DEFAULT_HOME, items: [] };
    const items = (value as { items?: unknown }).items;
    return { version: 1, items: Array.isArray(items) ? items.filter(isFurniture).slice(0, 40) : [] };
  } catch { return { ...DEFAULT_HOME, items: [] }; }
}

export function canPlaceFurniture(layout: HomeLayout, item: FurnitureItem): boolean {
  if (!isFurniture(item) || layout.items.length >= 40) return false;
  return layout.items.every((placed) => Math.hypot(placed.x - item.x, placed.y - item.y) >= 1.15);
}

export function addFurniture(layout: HomeLayout, item: FurnitureItem): HomeLayout | null {
  if (layout.items.some((placed) => placed.id === item.id) || !canPlaceFurniture(layout, item)) return null;
  return { version: 1, items: [...layout.items, { ...item }] };
}

export function saveHomeLayout(storage: KeyValueStorage, layout: HomeLayout): void {
  const safeItems = layout.items.filter(isFurniture).slice(0, 40);
  storage.setItem(KEYS.home, JSON.stringify({ version: 1, items: safeItems }));
}

export function loadFootprints(storage: KeyValueStorage): Footprint[] {
  return parseArray(storage, KEYS.footprints, isFootprint);
}

export function recordFootprint(storage: KeyValueStorage, footprint: Footprint): Footprint[] {
  const existing = loadFootprints(storage);
  if (existing.some((item) => item.id === footprint.id)) return existing;
  const next = [...existing, { ...footprint }].slice(-100);
  storage.setItem(KEYS.footprints, JSON.stringify(next));
  return next;
}

export function loadGuestSettings(storage: KeyValueStorage): GuestSettings {
  try {
    const raw = storage.getItem(KEYS.settings);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== 'object') return { ...DEFAULT_SETTINGS };
    const item = value as Record<string, unknown>;
    const weather: WeatherMode = item.weather === 'gentle' || item.weather === 'storm' ? item.weather : 'normal';
    return { weather, reducedMotion: item.reducedMotion === true, soundEnabled: item.soundEnabled === true };
  } catch { return { ...DEFAULT_SETTINGS }; }
}

export function saveGuestSettings(storage: KeyValueStorage, settings: GuestSettings): void {
  storage.setItem(KEYS.settings, JSON.stringify({
    weather: settings.weather,
    reducedMotion: settings.reducedMotion === true,
    soundEnabled: settings.soundEnabled === true,
  }));
}

export function loadGifts(storage: KeyValueStorage): GuestGift[] {
  return parseArray(storage, KEYS.gifts, isGift);
}

export function addGift(storage: KeyValueStorage, gift: GuestGift): GuestGift[] {
  const existing = loadGifts(storage);
  if (existing.some((item) => item.id === gift.id)) return existing;
  const next = [...existing, { ...gift }].slice(-50);
  storage.setItem(KEYS.gifts, JSON.stringify(next));
  return next;
}

export function openGift(storage: KeyValueStorage, giftId: string): GuestGift[] {
  const next = loadGifts(storage).map((gift) => gift.id === giftId ? { ...gift, opened: true } : gift);
  storage.setItem(KEYS.gifts, JSON.stringify(next));
  return next;
}

export function getBrowserStorage(): KeyValueStorage | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const probe = '__evermore_storage_probe__';
    window.localStorage.setItem(probe, '1');
    window.localStorage.removeItem(probe);
    return window.localStorage;
  } catch { return null; }
}
