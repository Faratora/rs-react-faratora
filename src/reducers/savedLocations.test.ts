import { describe, expect, it } from 'vitest';
import { savedLocationsReducer } from './savedLocations';
import type { SavedLocation } from '../types/weather';

const baseLocation: Omit<SavedLocation, 'status' | 'error'> = {
  id: '52.52,13.41',
  name: 'Berlin, Germany',
  latitude: 52.52,
  longitude: 13.41,
  units: 'metric',
  weather: { tempC: 18.5, code: 1, fetchedAt: 1000 },
};

describe('savedLocationsReducer', () => {
  it('adds new location with success status when weather is provided and ignores duplicates', () => {
    const afterAdd = savedLocationsReducer([], { type: 'add', payload: baseLocation });
    expect(afterAdd).toHaveLength(1);
    expect(afterAdd[0]?.status).toBe('success');

    const afterDuplicate = savedLocationsReducer(afterAdd, { type: 'add', payload: baseLocation });
    expect(afterDuplicate).toHaveLength(1);
  });

  it('adds location with idle status when weather is missing and removes by id', () => {
    const { weather: _unused, ...withoutWeather } = baseLocation;
    const state = savedLocationsReducer([], { type: 'add', payload: withoutWeather });
    expect(state[0]?.status).toBe('idle');

    const afterRemove = savedLocationsReducer(state, {
      type: 'remove',
      payload: { id: baseLocation.id },
    });
    expect(afterRemove).toEqual([]);
  });

  it('handles refetchStart -> refetchSuccess -> refetchError lifecycle', () => {
    const initial: SavedLocation[] = [{ ...baseLocation, status: 'idle', error: 'Old error' }];

    const loading = savedLocationsReducer(initial, {
      type: 'refetchStart',
      payload: { id: baseLocation.id },
    });
    expect(loading[0]).toMatchObject({ status: 'loading', error: undefined });

    const newWeather = { tempC: 21, code: 0, fetchedAt: 2000 };
    const success = savedLocationsReducer(loading, {
      type: 'refetchSuccess',
      payload: { id: baseLocation.id, weather: newWeather },
    });
    expect(success[0]).toMatchObject({ status: 'success', weather: newWeather });

    const failed = savedLocationsReducer(success, {
      type: 'refetchError',
      payload: { id: baseLocation.id, error: 'Network down' },
    });
    expect(failed[0]).toMatchObject({ status: 'error', error: 'Network down' });
  });
});
