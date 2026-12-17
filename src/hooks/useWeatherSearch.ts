import { useEffect, useRef, useState } from 'react';
import { fetchWeather, searchCity } from '../api/weatherApi';
import type { LocationWeather, Status, Units, WeatherData } from '../types/weather';
import { weatherErrorMessage } from '../utils/weatherFormat';

interface SearchQuery {
  city: string;
  units: Units;
  id: number;
}

interface SearchState {
  status: Status;
  location: LocationWeather | null;
  weather: WeatherData | null;
  error?: string;
}

export function useWeatherSearch() {
  const [query, setQuery] = useState<SearchQuery | null>(null);
  const [search, setSearch] = useState<SearchState>({
    status: 'idle',
    location: null,
    weather: null,
  });
  const searchIdRef = useRef(0);

  useEffect(() => {
    if (!query) return;
    const controller = new AbortController();

    searchCity(query.city, controller.signal)
      .then(async (location) => {
        const weather = await fetchWeather(
          location.latitude,
          location.longitude,
          controller.signal,
        );
        setSearch({ status: 'success', location, weather, error: undefined });
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        const message = weatherErrorMessage(err);
        setSearch({ status: 'error', location: null, weather: null, error: message });
      });

    return () => controller.abort();
  }, [query]);

  const startSearch = (city: string, units: Units) => {
    setSearch({ status: 'loading', location: null, weather: null });
    searchIdRef.current += 1;
    setQuery({ city, units, id: searchIdRef.current });
  };

  return { query, search, startSearch };
}
