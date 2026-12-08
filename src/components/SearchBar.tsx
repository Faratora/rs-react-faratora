import { useState } from 'react';
import type { Units } from '../types';

interface Props {
  onSearch: (city: string, units: Units) => void;
  disabled?: boolean;
}

export function SearchBar({ onSearch, disabled }: Props) {
  const [city, setCity] = useState('');
  const [units, setUnits] = useState<Units>('metric');

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!city.trim()) return;
    onSearch(city.trim(), units);
  };

  return (
    <form onSubmit={handleSubmit} style={searchBarStyle}>
      <label htmlFor="city-input" style={labelStyle}>
        Город
      </label>
      <input
        id="city-input"
        type="text"
        value={city}
        onChange={(e) => setCity(e.target.value)}
        placeholder="Введите город"
        disabled={disabled}
        style={inputStyle}
      />
      <label htmlFor="units-select" style={labelStyle}>
        Единицы
      </label>
      <select
        id="units-select"
        value={units}
        onChange={(e) => setUnits(e.target.value as Units)}
        disabled={disabled}
        style={selectStyle}
      >
        <option value="metric">Метрические (°C)</option>
        <option value="imperial">Имперские (°F)</option>
      </select>
      <button type="submit" disabled={disabled || !city.trim()} style={buttonStyle}>
        Поиск
      </button>
    </form>
  );
}

const searchBarStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 8,
  paddingTop: 12,
  paddingBottom: 12,
  paddingLeft: 12,
  paddingRight: 12,
  border: '1px solid #e5e7eb',
  borderRadius: 8,
  background: '#f9fafb',
  maxWidth: 700,
  marginTop: 0,
  marginBottom: 24,
  marginLeft: 'auto',
  marginRight: 'auto',
};

const labelStyle: React.CSSProperties = {
  fontSize: 14,
  fontWeight: 600,
  color: '#374151',
  marginTop: 0,
  marginBottom: 0,
  marginLeft: 0,
  marginRight: 0,
};

const inputStyle: React.CSSProperties = {
  flex: 1,
  paddingTop: 8,
  paddingBottom: 10,
  paddingLeft: 10,
  paddingRight: 10,
  border: '1px solid #d1d5db',
  borderRadius: 6,
  fontSize: 14,
  marginTop: 0,
  marginBottom: 0,
  marginLeft: 0,
  marginRight: 0,
};

const selectStyle: React.CSSProperties = {
  paddingTop: 8,
  paddingBottom: 10,
  paddingLeft: 10,
  paddingRight: 10,
  border: '1px solid #d1d5db',
  borderRadius: 6,
  fontSize: 14,
  marginTop: 0,
  marginBottom: 0,
  marginLeft: 0,
  marginRight: 0,
};

const buttonStyle: React.CSSProperties = {
  paddingTop: 8,
  paddingBottom: 16,
  paddingLeft: 8,
  paddingRight: 16,
  background: '#2563eb',
  color: '#fff',
  border: 'none',
  borderRadius: 6,
  fontSize: 14,
  fontWeight: 600,
  cursor: 'pointer',
  marginTop: 0,
  marginBottom: 0,
  marginLeft: 0,
  marginRight: 0,
};
