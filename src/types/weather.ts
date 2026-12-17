export type Units = 'metric' | 'imperial';

export type Status = 'idle' | 'loading' | 'success' | 'error';

export interface WeatherData {
  tempC: number;
  code: number;
  fetchedAt: number;
}

export interface SavedLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  units: Units;
  weather?: WeatherData;
  status: Status;
  error?: string;
}

export interface LocationWeather {
  latitude: number;
  longitude: number;
  name: string;
}
