import { useEffect } from 'react';
import { fetchWeather } from '../api/weatherApi';
import type { SavedLocation, Units, WeatherData } from '../types/weather';

interface SavedLocationItemProps {
  location: SavedLocation;
  onRefetch: (id: string) => void;
  onRemove: (id: string) => void;
  onSuccess: (id: string, weather: WeatherData) => void;
  onError: (id: string, error: string) => void;
}

function formatTemp(tempC: number, units: Units): string {
  const value = units === 'metric' ? tempC : (tempC * 9) / 5 + 32;
  return `${value.toFixed(1)}${units === 'metric' ? '°C' : '°F'}`;
}

export function SavedLocationItem({
  location,
  onRefetch,
  onRemove,
  onSuccess,
  onError,
}: SavedLocationItemProps) {
  useEffect(() => {
    if (location.status !== 'loading') return;
    const controller = new AbortController();

    fetchWeather(location.latitude, location.longitude, controller.signal)
      .then((weather) => onSuccess(location.id, weather))
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        onError(location.id, err instanceof Error ? err.message : 'Failed to fetch weather');
      });

    return () => controller.abort();
  }, [location.id, location.status, location.latitude, location.longitude, onSuccess, onError]);

  return (
    <li>
      <strong>{location.name}</strong> ({location.units}) —{' '}
      {location.status === 'loading' && <output>Loading...</output>}
      {location.status === 'error' && <span role="alert">{location.error}</span>}
      {location.status !== 'loading' && location.weather && (
        <span>{formatTemp(location.weather.tempC, location.units)}</span>
      )}
      {location.status === 'idle' && !location.weather && <span>Not fetched</span>}{' '}
      <button
        type="button"
        onClick={() => onRefetch(location.id)}
        disabled={location.status === 'loading'}
      >
        Refetch
      </button>{' '}
      <button type="button" onClick={() => onRemove(location.id)}>
        Remove
      </button>
    </li>
  );
}
