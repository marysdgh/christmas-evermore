import { describe, expect, it } from 'vitest';
import { isWeatherMode, weatherPresets } from './weather';

describe('weather presets', () => {
  it('increases particle density and speed with intensity', () => {
    expect(weatherPresets.gentle.count).toBeLessThan(weatherPresets.normal.count);
    expect(weatherPresets.normal.count).toBeLessThan(weatherPresets.storm.count);
    expect(weatherPresets.gentle.speed).toBeLessThan(weatherPresets.storm.speed);
  });
  it('recognizes only supported weather modes', () => {
    expect(isWeatherMode('storm')).toBe(true);
    expect(isWeatherMode('sunny')).toBe(false);
  });
});
