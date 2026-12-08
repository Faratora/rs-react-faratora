import type { SavedLocation, WeatherData } from '../types/weather';
import { SavedLocationItem } from './SavedLocationItem';

interface SavedLocationsListProps {
  locations: SavedLocation[];
  onRefetch: (id: string) => void;
  onRemove: (id: string) => void;
  onSuccess: (id: string, weather: WeatherData) => void;
  onError: (id: string, error: string) => void;
}

export function SavedLocationsList({
  locations,
  onRefetch,
  onRemove,
  onSuccess,
  onError,
}: SavedLocationsListProps) {
  return (
    <section aria-label="Saved locations">
      <h2>Saved Locations</h2>
      {locations.length === 0 ? (
        <p>No saved locations yet.</p>
      ) : (
        <ul>
          {locations.map((location) => (
            <SavedLocationItem
              key={location.id}
              location={location}
              onRefetch={onRefetch}
              onRemove={onRemove}
              onSuccess={onSuccess}
              onError={onError}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
