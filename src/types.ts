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

export function weatherCodeToDescription(code: number): string {
  const map: Record<number, string> = {
    0: 'Ясно',
    1: 'Преимущественно ясно',
    2: 'Переменная облачность',
    3: 'Пасмурно',
    45: 'Туман',
    48: 'Туман с инеем',
    51: 'Легкий моросящий дождь',
    53: 'Умеренный моросящий дождь',
    55: 'Сильный моросящий дождь',
    56: 'Легкий ледяной дождь',
    57: 'Сильный ледяной дождь',
    61: 'Легкий дождь',
    63: 'Умеренный дождь',
    65: 'Сильный дождь',
    66: 'Легкий ледяной дождь',
    67: 'Сильный ледяной дождь',
    71: 'Легкий снег',
    73: 'Умеренный снег',
    75: 'Сильный снег',
    77: 'Снежная крупа',
    80: 'Легкие ливни',
    81: 'Умеренные ливни',
    82: 'Сильные ливни',
    85: 'Легкие снежные ливни',
    86: 'Сильные снежные ливни',
    95: 'Гроза',
    96: 'Гроза с небольшим градом',
    99: 'Гроза с сильным градом',
  };
  return map[code] ?? 'Неизвестно';
}
