import type { SavedLocation, WeatherData } from '../types/weather';

export type SavedAction =
  | { type: 'add'; payload: Omit<SavedLocation, 'status' | 'error'> }
  | { type: 'remove'; payload: { id: string } }
  | { type: 'refetchStart'; payload: { id: string } }
  | { type: 'refetchSuccess'; payload: { id: string; weather: WeatherData } }
  | { type: 'refetchError'; payload: { id: string; error: string } }
  | { type: 'init'; payload: SavedLocation[] };

export type SavedState = SavedLocation[];

export function savedLocationsReducer(state: SavedState, action: SavedAction): SavedState {
  switch (action.type) {
    case 'init':
      return action.payload;

    case 'add': {
      const exists = state.some((l) => l.id === action.payload.id);
      if (exists) return state;
      const status = action.payload.weather ? 'success' : 'idle';
      return [...state, { ...action.payload, status }];
    }

    case 'remove':
      return state.filter((l) => l.id !== action.payload.id);

    case 'refetchStart':
      return state.map((l) =>
        l.id === action.payload.id ? { ...l, status: 'loading', error: undefined } : l,
      );

    case 'refetchSuccess':
      return state.map((l) =>
        l.id === action.payload.id
          ? { ...l, status: 'success', weather: action.payload.weather, error: undefined }
          : l,
      );

    case 'refetchError':
      return state.map((l) =>
        l.id === action.payload.id ? { ...l, status: 'error', error: action.payload.error } : l,
      );

    default:
      return state;
  }
}

export const initialState: SavedState = [];
