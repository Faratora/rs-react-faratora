import { useCallback } from 'react';
import { savedLocationsReducer } from '../reducers/savedLocations';
import type { SavedLocation, WeatherData } from '../types/weather';
import { useLocalStorage } from './useLocalStorage';

const STORAGE_KEY = 'weather:saved-locations';

export function useSavedLocations() {
  const [locations, setLocations] = useLocalStorage<SavedLocation[]>(STORAGE_KEY, []);

  const addLocation = useCallback(
    (location: Omit<SavedLocation, 'status' | 'error'>) => {
      setLocations((prev) => savedLocationsReducer(prev, { type: 'add', payload: location }));
    },
    [setLocations],
  );

  const removeLocation = useCallback(
    (id: string) => {
      setLocations((prev) => savedLocationsReducer(prev, { type: 'remove', payload: { id } }));
    },
    [setLocations],
  );

  const refetchLocation = useCallback(
    (id: string) => {
      setLocations((prev) =>
        savedLocationsReducer(prev, { type: 'refetchStart', payload: { id } }),
      );
    },
    [setLocations],
  );

  const handleSuccess = useCallback(
    (id: string, weather: WeatherData) => {
      setLocations((prev) =>
        savedLocationsReducer(prev, { type: 'refetchSuccess', payload: { id, weather } }),
      );
    },
    [setLocations],
  );

  const handleError = useCallback(
    (id: string, error: string) => {
      setLocations((prev) =>
        savedLocationsReducer(prev, { type: 'refetchError', payload: { id, error } }),
      );
    },
    [setLocations],
  );

  return { locations, addLocation, removeLocation, refetchLocation, handleSuccess, handleError };
}
