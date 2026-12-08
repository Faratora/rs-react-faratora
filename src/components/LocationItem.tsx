import { useCallback, useEffect } from 'react';
import type { SavedLocation } from '../types';
import { WeatherCard } from './WeatherCard';
import { useWeather } from '../useWeather';

interface Props {
  location: SavedLocation;
  onRefetch: (id: string) => void;
  onRemove: (id: string) => void;
  onResult: (id: string, weather: { tempC: number; code: number; fetchedAt: number }) => void;
  onError: (id: string, error: string) => void;
}

export function LocationItem({ location, onRefetch, onRemove, onResult, onError }: Props) {
  const { weather, status, error, refetch } = useWeather(
    location.latitude,
    location.longitude,
    location.units,
  );

  useEffect(() => {
    if (status === 'success' && weather) {
      onResult(location.id, weather);
    }
  }, [status, weather, location.id, onResult]);

  useEffect(() => {
    if (status === 'error' && error) {
      onError(location.id, error);
    }
  }, [status, error, location.id, onError]);

  const handleRefetch = useCallback(() => {
    onRefetch(location.id);
    refetch();
  }, [location.id, onRefetch, refetch]);

  const handleRemove = useCallback(() => {
    onRemove(location.id);
  }, [location.id, onRemove]);

  return (
    <div style={itemStyle}>
      <div style={infoStyle}>
        <p style={nameStyle}>{location.name}</p>
        <p style={unitsStyle}>{location.units === 'imperial' ? '°F' : '°C'}</p>
      </div>
      <WeatherCard weather={weather} status={status} error={error} units={location.units} />
      <div style={actionsStyle}>
        <button onClick={handleRefetch} disabled={status === 'loading'} style={refetchButtonStyle}>
          {status === 'loading' ? 'Загрузка…' : 'Обновить'}
        </button>
        <button onClick={handleRemove} style={removeButtonStyle}>
          Удалить
        </button>
      </div>
    </div>
  );
}

const itemStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 8,
  padding: 16,
  border: '1px solid #e5e7eb',
  borderRadius: 8,
  background: '#fff',
  marginTop: 0,
  marginBottom: 12,
  marginLeft: 0,
  marginRight: 0,
};

const infoStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'baseline',
  gap: 8,
  marginTop: 0,
  marginBottom: 0,
  marginLeft: 0,
  marginRight: 0,
};

const nameStyle: React.CSSProperties = {
  fontSize: 18,
  fontWeight: 700,
  color: '#111827',
  margin: 0,
};

const unitsStyle: React.CSSProperties = {
  fontSize: 14,
  color: '#6b7280',
  margin: 0,
};

const actionsStyle: React.CSSProperties = {
  display: 'flex',
  gap: 8,
  marginTop: 8,
  marginBottom: 0,
  marginLeft: 0,
  marginRight: 0,
};

const refetchButtonStyle: React.CSSProperties = {
  flex: 1,
  paddingTop: 6,
  paddingBottom: 12,
  paddingLeft: 6,
  paddingRight: 12,
  background: '#f3f4f6',
  border: '1px solid #d1d5db',
  borderRadius: 6,
  fontSize: 13,
  color: '#374151',
  cursor: 'pointer',
  marginTop: 0,
  marginBottom: 0,
  marginLeft: 0,
  marginRight: 0,
};

const removeButtonStyle: React.CSSProperties = {
  paddingTop: 6,
  paddingBottom: 12,
  paddingLeft: 6,
  paddingRight: 12,
  background: '#fee2e2',
  border: '1px solid #fca5a5',
  borderRadius: 6,
  fontSize: 13,
  color: '#991b1b',
  cursor: 'pointer',
  marginTop: 0,
  marginBottom: 0,
  marginLeft: 0,
  marginRight: 0,
};
