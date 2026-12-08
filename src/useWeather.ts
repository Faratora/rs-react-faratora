import { useCallback, useEffect, useState } from 'react';
import type { Units, WeatherData } from './types';

const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const WEATHER_URL = 'https://api.open-meteo.com/v1/forecast';

interface UseWeatherResult {
  weather: WeatherData | undefined;
  status: 'idle' | 'loading' | 'success' | 'error';
  error: string | undefined;
  refetch: () => Promise<void>;
}

async function geocodeCity(
  name: string,
): Promise<{ latitude: number; longitude: number; name: string }> {
  const res = await fetch(`${GEOCODING_URL}?name=${encodeURIComponent(name)}&count=1`);
  if (!res.ok) {
    throw new Error('Не удалось найти город');
  }
  const data = await res.json();
  const results = data.results ?? [];
  if (results.length === 0) {
    throw new Error('Город не найден');
  }
  const [first] = results;
  return {
    latitude: first.latitude,
    longitude: first.longitude,
    name: first.name,
  };
}

async function fetchWeather(
  latitude: number,
  longitude: number,
  units: Units,
  signal: AbortSignal,
): Promise<WeatherData> {
  const temperatureUnit = units === 'imperial' ? 'fahrenheit' : 'celsius';
  const res = await fetch(
    `${WEATHER_URL}?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code&temperature_unit=${temperatureUnit}`,
    { signal },
  );
  if (!res.ok) {
    throw new Error('Не удалось загрузить погоду');
  }
  const data = await res.json();
  const current = data.current ?? {};
  const tempRaw = typeof current.temperature_2m === 'number' ? current.temperature_2m : 0;
  const code = typeof current.weather_code === 'number' ? current.weather_code : 0;
  const tempC = units === 'imperial' ? ((tempRaw - 32) * 5) / 9 : tempRaw;
  return { tempC, code, fetchedAt: Date.now() };
}

export function useWeather(
  latitude: number | undefined,
  longitude: number | undefined,
  units: Units,
): UseWeatherResult {
  const [weather, setWeather] = useState<WeatherData | undefined>(undefined);
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [error, setError] = useState<string | undefined>(undefined);

  const refetch = useCallback(async () => {
    if (latitude === undefined || longitude === undefined) return;
    const controller = new AbortController();
    setStatus('loading');
    setError(undefined);
    try {
      const data = await fetchWeather(latitude, longitude, units, controller.signal);
      if (controller.signal.aborted) return;
      setWeather(data);
      setStatus('success');
    } catch (err) {
      if (controller.signal.aborted) return;
      setError(err instanceof Error ? err.message : 'Произошла ошибка при загрузке погоды');
      setStatus('error');
    }
  }, [latitude, longitude, units]);

  useEffect(() => {
    const timer = setTimeout(() => refetch(), 0);
    return () => clearTimeout(timer);
  }, [refetch]);

  return { weather, status, error, refetch };
}

export { geocodeCity, fetchWeather };
