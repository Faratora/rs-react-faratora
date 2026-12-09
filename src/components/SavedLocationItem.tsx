import { useEffect } from 'react';
import { fetchWeather } from '../api/weatherApi';
import type { SavedLocation, WeatherData } from '../types/weather';
import { formatTemp, getWeatherLabel } from '../utils/weatherFormat';

interface SavedLocationItemProps {
  location: SavedLocation;
  onRefetch: (id: string) => void;
  onRemove: (id: string) => void;
  onSuccess: (id: string, weather: WeatherData) => void;
  onError: (id: string, error: string) => void;
}

function SavedLocationWeather({ location }: { location: SavedLocation }) {
  if (location.status === 'loading') return <output>Loading...</output>;
  if (location.status === 'error') return <span role="alert">{location.error}</span>;
  if (!location.weather) return <span>Not fetched</span>;

  const time = new Date(location.weather.fetchedAt).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <>
      <strong>{formatTemp(location.weather.tempC, location.units)}</strong>{' '}
      <span className="saved-item__desc">
        {getWeatherLabel(location.weather.code)} · {time}
      </span>
    </>
  );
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
    <li className="saved-item">
      <div className="saved-item__info">
        <strong>{location.name}</strong>
        <span className="saved-item__coords">
          {location.latitude.toFixed(2)}, {location.longitude.toFixed(2)}
        </span>
      </div>
      <div className="saved-item__weather">
        <SavedLocationWeather location={location} />
      </div>
      <div className="saved-item__actions">
        <button
          type="button"
          className="btn-outline"
          onClick={() => onRefetch(location.id)}
          disabled={location.status === 'loading'}
        >
          Refetch
        </button>
        <button type="button" className="btn-danger-outline" onClick={() => onRemove(location.id)}>
          Remove
        </button>
      </div>
    </li>
  );
}
