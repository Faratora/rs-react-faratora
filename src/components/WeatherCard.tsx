import type { LocationWeather, Status, Units, WeatherData } from '../types/weather';

interface WeatherCardProps {
  status: Status;
  location: LocationWeather | null;
  weather: WeatherData | null;
  units: Units;
  error?: string;
  isSaved: boolean;
  onSave: () => void;
}

const WEATHER_LABELS: Record<number, string> = {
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
  80: 'Rain showers',
  95: 'Thunderstorm',
};

function formatTemp(tempC: number, units: Units): string {
  const value = units === 'metric' ? tempC : (tempC * 9) / 5 + 32;
  return `${value.toFixed(1)}${units === 'metric' ? '°C' : '°F'}`;
}

export function WeatherCard({
  status,
  location,
  weather,
  units,
  error,
  isSaved,
  onSave,
}: WeatherCardProps) {
  if (status === 'idle') return null;
  if (status === 'loading') return <output>Loading weather...</output>;
  if (status === 'error') return <p role="alert">{error ?? 'Something went wrong'}</p>;
  if (!location || !weather) return null;

  const updated = new Date(weather.fetchedAt).toLocaleString([], {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <section aria-label="Current weather" className="weather-card">
      <div className="weather-card__header">
        <h2>{location.name}</h2>
        <span className="weather-card__badge">{units.toUpperCase()}</span>
      </div>
      <p className="weather-card__temp">{formatTemp(weather.tempC, units)}</p>
      <p className="weather-card__desc">{WEATHER_LABELS[weather.code] ?? `Code ${weather.code}`}</p>
      <div className="weather-card__meta">
        <div>
          <span className="weather-card__label">COORDINATES</span>
          <span>
            {location.latitude.toFixed(2)}, {location.longitude.toFixed(2)}
          </span>
        </div>
        <div>
          <span className="weather-card__label">UPDATED</span>
          <span>{updated}</span>
        </div>
      </div>
      <button type="button" onClick={onSave} disabled={isSaved}>
        {isSaved ? 'Saved' : 'Save location'}
      </button>
    </section>
  );
}
