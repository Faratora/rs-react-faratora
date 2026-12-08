import type { WeatherData } from '../types';
import { weatherCodeToDescription } from '../types';

interface Props {
  weather: WeatherData | undefined;
  status: 'idle' | 'loading' | 'success' | 'error';
  error: string | undefined;
  units: 'metric' | 'imperial';
}

export function WeatherCard({ weather, status, error, units }: Props) {
  if (status === 'loading') {
    return <div style={cardStyle}>Загрузка погоды…</div>;
  }

  if (status === 'error') {
    return (
      <div style={cardStyle}>
        <p style={errorStyle}>{error}</p>
      </div>
    );
  }

  if (status === 'success' && weather) {
    const displayTemp = units === 'imperial' ? (weather.tempC * 9) / 5 + 32 : weather.tempC;
    const unitSymbol = units === 'imperial' ? '°F' : '°C';
    return (
      <div style={cardStyle}>
        <p style={tempStyle}>
          {displayTemp.toFixed(1)}
          {unitSymbol}
        </p>
        <p style={codeStyle}>
          {weatherCodeToDescription(weather.code)} (код {weather.code})
        </p>
        <p style={updatedStyle}>Обновлено: {new Date(weather.fetchedAt).toLocaleString()}</p>
      </div>
    );
  }

  return <div style={cardStyle}>Нет данных о погоде</div>;
}

const cardStyle: React.CSSProperties = {
  padding: 16,
  border: '1px solid #e5e7eb',
  borderRadius: 8,
  background: '#fff',
  marginTop: 16,
  marginBottom: 0,
  marginLeft: 0,
  marginRight: 0,
};

const errorStyle: React.CSSProperties = {
  color: '#dc2626',
  fontSize: 14,
  margin: 0,
};

const tempStyle: React.CSSProperties = {
  fontSize: 32,
  fontWeight: 700,
  color: '#111827',
  margin: 0,
};

const codeStyle: React.CSSProperties = {
  fontSize: 14,
  color: '#6b7280',
  marginTop: 4,
  marginBottom: 0,
  marginLeft: 0,
  marginRight: 0,
};

const updatedStyle: React.CSSProperties = {
  fontSize: 12,
  color: '#9ca3af',
  marginTop: 4,
  marginBottom: 0,
  marginLeft: 0,
  marginRight: 0,
};
