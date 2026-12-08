import type { SavedLocation, Status, Units, WeatherData } from './types';

export type LocationAction =
  | { type: 'ADD_LOCATION'; payload: SavedLocation }
  | { type: 'REMOVE_LOCATION'; payload: { id: string } }
  | { type: 'FETCH_START'; payload: { id: string } }
  | { type: 'FETCH_SUCCESS'; payload: { id: string; weather: WeatherData } }
  | { type: 'FETCH_FAILURE'; payload: { id: string; error: string } };

export const initialLocations: SavedLocation[] = [];

let locationCounter = 0;

const now = () => Date.now();

const celsiusFromApi = (temp: number, units: Units): number =>
  units === 'imperial' ? ((temp - 32) * 5) / 9 : temp;

export function locationsReducer(state: SavedLocation[], action: LocationAction): SavedLocation[] {
  switch (action.type) {
    case 'ADD_LOCATION': {
      if (state.some((l) => l.id === action.payload.id)) {
        return state;
      }
      return [...state, action.payload];
    }
    case 'REMOVE_LOCATION': {
      return state.filter((l) => l.id !== action.payload.id);
    }
    case 'FETCH_START': {
      return state.map((l) =>
        l.id === action.payload.id
          ? { ...l, status: 'loading' as Status, error: undefined, weather: undefined }
          : l,
      );
    }
    case 'FETCH_SUCCESS': {
      return state.map((l) =>
        l.id === action.payload.id
          ? {
              ...l,
              status: 'success' as Status,
              error: undefined,
              weather: action.payload.weather,
            }
          : l,
      );
    }
    case 'FETCH_FAILURE': {
      return state.map((l) =>
        l.id === action.payload.id
          ? { ...l, status: 'error' as Status, error: action.payload.error }
          : l,
      );
    }
    default: {
      return state;
    }
  }
}

export function makeSavedLocation(
  name: string,
  latitude: number,
  longitude: number,
  units: Units,
): SavedLocation {
  locationCounter += 1;
  return {
    id: `${latitude}-${longitude}-${locationCounter}-${now()}`,
    name,
    latitude,
    longitude,
    units,
    status: 'idle',
  };
}

export { celsiusFromApi };
