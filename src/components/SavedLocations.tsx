import type { SavedLocation } from '../types';
import { LocationItem } from './LocationItem';

interface Props {
  locations: SavedLocation[];
  onRefetch: (id: string) => void;
  onRemove: (id: string) => void;
  onResult: (id: string, weather: { tempC: number; code: number; fetchedAt: number }) => void;
  onError: (id: string, error: string) => void;
}

export function SavedLocations({ locations, onRefetch, onRemove, onResult, onError }: Props) {
  return (
    <section style={sectionStyle}>
      <h2 style={headingStyle}>Сохранённые локации</h2>
      {locations.length === 0 ? (
        <p style={emptyStyle}>Нет сохранённых локаций. Найдите город и добавьте его в список.</p>
      ) : (
        locations.map((location) => (
          <LocationItem
            key={location.id}
            location={location}
            onRefetch={onRefetch}
            onRemove={onRemove}
            onResult={onResult}
            onError={onError}
          />
        ))
      )}
    </section>
  );
}

const sectionStyle: React.CSSProperties = {
  maxWidth: 700,
  marginTop: 0,
  marginBottom: 0,
  marginLeft: 'auto',
  marginRight: 'auto',
  paddingTop: 0,
  paddingBottom: 0,
  paddingLeft: 16,
  paddingRight: 16,
};

const headingStyle: React.CSSProperties = {
  fontSize: 20,
  fontWeight: 700,
  color: '#111827',
  marginTop: 0,
  marginBottom: 12,
  marginLeft: 0,
  marginRight: 0,
};

const emptyStyle: React.CSSProperties = {
  color: '#6b7280',
  fontSize: 14,
  margin: 0,
};
