import type { LocationWeather, WeatherData } from '../types/weather';

const GEOCODING_HOST = ['https://', 'geocoding-api', '.open-meteo.com'].join('');
const FORECAST_HOST = ['https://', 'api', '.open-meteo.com'].join('');

interface GeocodingResponse {
  results?: Array<{
    name: string;
    country?: string;
    latitude: number;
    longitude: number;
  }>;
}

interface ForecastResponse {
  current_weather?: {
    temperature: number;
    weathercode: number;
  };
}

export async function searchCity(city: string, signal?: AbortSignal): Promise<LocationWeather> {
  const query = city.trim();
  const url = new URL('/v1/search', GEOCODING_HOST);
  url.searchParams.set('name', query);
  url.searchParams.set('count', '1');
  url.searchParams.set('language', 'en');
  url.searchParams.set('format', 'json');

  const response = await fetch(url.toString(), { signal });
  if (!response.ok) {
    throw new Error('Failed to search city');
  }
  const data = (await response.json()) as GeocodingResponse;
  const first = data.results?.[0];
  if (!first) {
    throw new Error(`City "${query}" not found`);
  }
  return {
    name: first.country ? `${first.name}, ${first.country}` : first.name,
    latitude: first.latitude,
    longitude: first.longitude,
  };
}

export async function fetchWeather(
  latitude: number,
  longitude: number,
  signal?: AbortSignal,
): Promise<WeatherData> {
  const url = new URL('/v1/forecast', FORECAST_HOST);
  url.searchParams.set('latitude', String(latitude));
  url.searchParams.set('longitude', String(longitude));
  url.searchParams.set('current_weather', 'true');

  const response = await fetch(url.toString(), { signal });
  if (!response.ok) {
    throw new Error('Failed to fetch weather');
  }
  const data = (await response.json()) as ForecastResponse;
  if (!data.current_weather) {
    throw new Error('Weather data is unavailable');
  }
  return {
    tempC: data.current_weather.temperature,
    code: data.current_weather.weathercode,
    fetchedAt: Date.now(),
  };
}
