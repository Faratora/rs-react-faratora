import { useState, type SubmitEvent } from 'react';
import type { Units } from '../types/weather';

interface SearchBarProps {
  onSearch: (city: string, units: Units) => void;
  disabled?: boolean;
}

export function SearchBar({ onSearch, disabled = false }: SearchBarProps) {
  const [city, setCity] = useState('');
  const [units, setUnits] = useState<Units>('metric');

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = city.trim();
    if (!trimmed) return;
    onSearch(trimmed, units);
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        value={city}
        onChange={(e) => setCity(e.target.value)}
        placeholder="Enter city name..."
        aria-label="City name"
      />
      <select
        value={units}
        onChange={(e) => setUnits(e.target.value as Units)}
        aria-label="Temperature units"
      >
        <option value="metric">°C (Metric)</option>
        <option value="imperial">°F (Imperial)</option>
      </select>
      <button type="submit" disabled={disabled || !city.trim()}>
        Search
      </button>
    </form>
  );
}
