import { BuggyTrigger } from './components/BuggyTrigger';
import { ErrorBoundary } from './components/ErrorBoundary';
import { SavedLocationsList } from './components/SavedLocationsList';
import { SearchBar } from './components/SearchBar';
import { WeatherCard } from './components/WeatherCard';
import { useSavedLocations } from './hooks/useSavedLocations';
import { useWeatherSearch } from './hooks/useWeatherSearch';

export function App() {
  const { query, search, startSearch } = useWeatherSearch();
  const { locations, addLocation, removeLocation, refetchLocation, handleSuccess, handleError } =
    useSavedLocations();

  const currentId = search.location
    ? `${search.location.latitude},${search.location.longitude}`
    : '';
  const isSaved = locations.some((item) => item.id === currentId);

  const handleSave = () => {
    if (!search.location || !search.weather || !query) return;
    addLocation({
      id: currentId,
      name: search.location.name,
      latitude: search.location.latitude,
      longitude: search.location.longitude,
      units: query.units,
      weather: search.weather,
    });
  };

  return (
    <main>
      <h1>Weather Dashboard</h1>
      <ErrorBoundary>
        <SearchBar onSearch={startSearch} disabled={search.status === 'loading'} />
        <WeatherCard
          status={search.status}
          location={search.location}
          weather={search.weather}
          units={query?.units ?? 'metric'}
          error={search.error}
          isSaved={isSaved}
          onSave={handleSave}
        />
        <SavedLocationsList
          locations={locations}
          onRefetch={refetchLocation}
          onRemove={removeLocation}
          onSuccess={handleSuccess}
          onError={handleError}
        />
        <BuggyTrigger />
      </ErrorBoundary>
    </main>
  );
}
