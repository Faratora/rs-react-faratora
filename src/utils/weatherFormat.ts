import type { Units } from '../types/weather';

export const WEATHER_LABELS: Record<number, string> = {
  0: 'Clear sky',
  1: 'Mainly clear',
  2: 'Partly cloudy',
  3: 'Overcast',
  45: 'Fog',
  48: 'Depositing rime fog',
  51: 'Light drizzle',
  53: 'Moderate drizzle',
  55: 'Dense drizzle',
  61: 'Slight rain',
  63: 'Moderate rain',
  65: 'Heavy rain',
  71: 'Slight snow',
  73: 'Moderate snow',
  75: 'Heavy snow',
  80: 'Passing shower',
  81: 'Slight rain',
  82: 'Rain showers',
  85: 'Light showers',
  86: 'Snow showers',
  95: 'Thunderstorm',
  96: 'Thunderstorm with hail',
  99: 'Thunderstorm with hail',
};

export function weatherErrorMessage(err: unknown): string {
  if (err instanceof Error && /failed to fetch/iu.test(err.message)) {
    return 'Could not connect. Please check your internet connection.';
  }
  if (err instanceof Error) {
    return err.message;
  }
  return 'Could not load weather. Please try again.';
}

export function formatTemp(tempC: number, units: Units): string {
  const value = units === 'metric' ? tempC : (tempC * 9) / 5 + 32;
  return `${value.toFixed(1)}${units === 'metric' ? '°C' : '°F'}`;
}

export function getWeatherLabel(code: number): string {
  return WEATHER_LABELS[code] ?? `Code ${code}`;
}
