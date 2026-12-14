export type WeatherMode = 'gentle' | 'normal' | 'storm';
export type WeatherPreset = { count: number; speed: number; wind: number; minRadius: number; maxRadius: number; alpha: number };

export const weatherPresets: Record<WeatherMode, WeatherPreset> = {
  gentle: { count: 36, speed: 14, wind: 2, minRadius: 1, maxRadius: 2, alpha: 0.42 },
  normal: { count: 75, speed: 24, wind: 5, minRadius: 1, maxRadius: 2, alpha: 0.68 },
  storm: { count: 150, speed: 58, wind: 18, minRadius: 2, maxRadius: 4, alpha: 0.82 },
};

export function isWeatherMode(value: string): value is WeatherMode {
  return value === 'gentle' || value === 'normal' || value === 'storm';
}
