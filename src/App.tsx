import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { SearchBar } from './components/SearchBar';
import { SavedLocations } from './components/SavedLocations';
import { locationsReducer, initialLocations, makeSavedLocation } from './locationsReducer';
import { useLocalStorage } from './useLocalStorage';
import { useWeather } from './useWeather';
import { WeatherCard } from './components/WeatherCard';
import type { SavedLocation, Units } from './types';

function ErrorFallback({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div style={fallbackStyle} role="alert">
      <h2 style={fallbackTitleStyle}>Ошибка приложения</h2>
      <p style={fallbackMessageStyle}>{error.message}</p>
      <button onClick={reset} style={fallbackButtonStyle}>
        Перезагрузить
      </button>
    </div>
  );
}

const fallbackStyle: React.CSSProperties = {
  padding: 24,
  border: '2px solid #dc2626',
  background: '#fef2f2',
  color: '#991b1b',
  borderRadius: 8,
  textAlign: 'center',
  marginTop: 24,
  marginBottom: 0,
  marginLeft: 0,
  marginRight: 0,
};

const fallbackTitleStyle: React.CSSProperties = {
  margin: 0,
  marginBottom: 8,
  fontSize: 20,
};

const fallbackMessageStyle: React.CSSProperties = {
  margin: 0,
  marginBottom: 16,
  fontSize: 14,
};

const fallbackButtonStyle: React.CSSProperties = {
  padding: '8px 16px',
  background: '#dc2626',
  color: '#fff',
  border: 'none',
  borderRadius: 6,
  cursor: 'pointer',
};

export function App() {
  const [locations, dispatch] = useReducer(locationsReducer, initialLocations);
  const [persistedLocations, setPersistedLocations] = useLocalStorage<SavedLocation[]>(
    'saved-locations',
    [],
  );
  const hydratedRef = useRef(false);
  const [searchResult, setSearchResult] = useState<{
    name: string;
    latitude: number;
    longitude: number;
    units: Units;
  } | null>(null);
  const [searchStatus, setSearchStatus] = useState<'idle' | 'loading' | 'success' | 'error'>(
    'idle',
  );
  const [searchError, setSearchError] = useState<string | undefined>(undefined);

  useEffect(() => {
    setPersistedLocations(locations);
  }, [locations, setPersistedLocations]);

  useEffect(() => {
    hydratedRef.current = true;
    if (persistedLocations.length > 0 && locations.length === 0) {
      for (const loc of persistedLocations) {
        dispatch({ type: 'ADD_LOCATION' as const, payload: loc });
      }
    }
  }, []);

  const handleSearch = useCallback(async (city: string, units: Units) => {
    setSearchStatus('loading');
    setSearchError(undefined);
    try {
      const res = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`,
      );
      if (!res.ok) throw new Error('Не удалось найти город');
      const data = await res.json();
      const results = data.results ?? [];
      if (results.length === 0) throw new Error('Город не найден');
      const [first] = results;
      setSearchResult({
        name: first.name,
        latitude: first.latitude,
        longitude: first.longitude,
        units,
      });
      setSearchStatus('success');
    } catch (err) {
      setSearchError(err instanceof Error ? err.message : 'Произошла ошибка при поиске');
      setSearchStatus('error');
    }
  }, []);

  const handleAddLocation = useCallback(
    (name: string, latitude: number, longitude: number, units: Units) => {
      const location = makeSavedLocation(name, latitude, longitude, units);
      dispatch({ type: 'ADD_LOCATION' as const, payload: location });
    },
    [dispatch],
  );

  const {
    weather: searchWeather,
    status: searchWeatherStatus,
    error: searchWeatherError,
  } = useWeather(searchResult?.latitude, searchResult?.longitude, searchResult?.units ?? 'metric');

  const handleLocationRefetch = useCallback(
    (id: string) => {
      dispatch({ type: 'FETCH_START' as const, payload: { id } });
    },
    [dispatch],
  );

  const handleLocationRemove = useCallback(
    (id: string) => {
      dispatch({ type: 'REMOVE_LOCATION' as const, payload: { id } });
    },
    [dispatch],
  );

  const handleLocationResult = useCallback(
    (id: string, weather: { tempC: number; code: number; fetchedAt: number }) => {
      dispatch({ type: 'FETCH_SUCCESS' as const, payload: { id, weather } });
    },
    [dispatch],
  );

  const handleLocationError = useCallback(
    (id: string, error: string) => {
      dispatch({ type: 'FETCH_FAILURE' as const, payload: { id, error } });
    },
    [dispatch],
  );

  return (
    <main style={appStyle}>
      <h1 style={titleStyle}>Погода</h1>
      <ErrorBoundary fallback={ErrorFallback}>
        <SearchBar onSearch={handleSearch} disabled={searchStatus === 'loading'} />
        {searchResult && (
          <section style={resultSectionStyle}>
            <h2 style={resultTitleStyle}>
              {searchResult.name} ({searchResult.units === 'imperial' ? '°F' : '°C'})
            </h2>
            <div style={cardWrapperStyle}>
              {searchWeatherStatus === 'loading' && <div style={loaderStyle}>Загрузка погоды…</div>}
              {searchWeatherStatus === 'error' && <p style={errorStyle}>{searchWeatherError}</p>}
              {searchWeatherStatus === 'success' && searchWeather && (
                <WeatherCard
                  weather={searchWeather}
                  status={searchWeatherStatus}
                  error={undefined}
                  units={searchResult.units}
                />
              )}
              <button
                onClick={() =>
                  handleAddLocation(
                    searchResult.name,
                    searchResult.latitude,
                    searchResult.longitude,
                    searchResult.units,
                  )
                }
                style={addButtonStyle}
              >
                Сохранить локацию
              </button>
            </div>
          </section>
        )}
        {searchStatus === 'error' && searchError && <p style={errorStyle}>{searchError}</p>}
        <SavedLocations
          locations={locations}
          onRefetch={handleLocationRefetch}
          onRemove={handleLocationRemove}
          onResult={handleLocationResult}
          onError={handleLocationError}
        />
      </ErrorBoundary>
    </main>
  );
}

const appStyle: React.CSSProperties = {
  maxWidth: 800,
  marginTop: 24,
  marginBottom: 0,
  marginLeft: 'auto',
  marginRight: 'auto',
  paddingTop: 24,
  paddingBottom: 16,
  paddingLeft: 16,
  paddingRight: 16,
  fontFamily: 'system-ui, -apple-system, sans-serif',
  color: '#111827',
};

const titleStyle: React.CSSProperties = {
  fontSize: 28,
  fontWeight: 700,
  marginTop: 0,
  marginBottom: 24,
  marginLeft: 0,
  marginRight: 0,
  textAlign: 'center',
};

const resultSectionStyle: React.CSSProperties = {
  maxWidth: 700,
  marginTop: 0,
  marginBottom: 24,
  marginLeft: 'auto',
  marginRight: 'auto',
};

const resultTitleStyle: React.CSSProperties = {
  fontSize: 20,
  fontWeight: 700,
  marginTop: 0,
  marginBottom: 12,
  marginLeft: 0,
  marginRight: 0,
  textAlign: 'center',
};

const cardWrapperStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 12,
};

const loaderStyle: React.CSSProperties = {
  padding: 16,
  color: '#6b7280',
  fontSize: 14,
};

const errorStyle: React.CSSProperties = {
  color: '#dc2626',
  fontSize: 14,
  margin: 0,
};

const addButtonStyle: React.CSSProperties = {
  padding: '8px 16px',
  background: '#2563eb',
  color: '#fff',
  border: 'none',
  borderRadius: 6,
  fontSize: 14,
  fontWeight: 600,
  cursor: 'pointer',
};
