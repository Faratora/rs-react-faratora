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

function formatTemp(tempC: number, units: Units): string {
  const value = units === 'metric' ? tempC : (tempC * 9) / 5 + 32;
  const suffix = units === 'metric' ? '°C' : '°F';
  return `${value.toFixed(1)}${suffix}`;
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

  return (
    <section aria-label="Current weather">
      <h2>{location.name}</h2>
      <p>{formatTemp(weather.tempC, units)}</p>
      <p>Weather code: {weather.code}</p>
      <button type="button" onClick={onSave} disabled={isSaved}>
        {isSaved ? 'Saved' : 'Save location'}
      </button>
    </section>
  );
}
