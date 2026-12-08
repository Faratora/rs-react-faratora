import { describe, it, expect } from 'vitest';
import type { SavedLocation } from './types';
import type { LocationAction } from './locationsReducer';
import { locationsReducer, makeSavedLocation, initialLocations } from './locationsReducer';

const baseLocation: SavedLocation = {
  id: 'loc-1',
  name: 'Moscow',
  latitude: 55.7558,
  longitude: 37.6176,
  units: 'metric',
  status: 'idle',
};

describe('locationsReducer', () => {
  it('returns initial state for unknown action', () => {
    const result = locationsReducer(initialLocations, {
      type: 'UNKNOWN',
      payload: {},
    } as unknown as LocationAction);
    expect(result).toEqual(initialLocations);
  });

  it('ADD_LOCATION adds a new location', () => {
    const result = locationsReducer([baseLocation], {
      type: 'ADD_LOCATION',
      payload: { ...baseLocation, id: 'loc-2', name: 'London' },
    });
    expect(result).toHaveLength(2);
    expect(result[1].name).toBe('London');
  });

  it('ADD_LOCATION does not duplicate existing id', () => {
    const result = locationsReducer([baseLocation], {
      type: 'ADD_LOCATION',
      payload: baseLocation,
    });
    expect(result).toHaveLength(1);
  });

  it('REMOVE_LOCATION removes by id', () => {
    const result = locationsReducer(
      [baseLocation, { ...baseLocation, id: 'loc-2', name: 'London' }],
      { type: 'REMOVE_LOCATION', payload: { id: 'loc-1' } },
    );
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('loc-2');
  });

  it('FETCH_START sets status to loading', () => {
    const result = locationsReducer([baseLocation], {
      type: 'FETCH_START',
      payload: { id: 'loc-1' },
    });
    expect(result[0].status).toBe('loading');
    expect(result[0].error).toBeUndefined();
    expect(result[0].weather).toBeUndefined();
  });

  it('FETCH_SUCCESS sets weather and success status', () => {
    const start = locationsReducer([baseLocation], {
      type: 'FETCH_START',
      payload: { id: 'loc-1' },
    });
    const result = locationsReducer(start, {
      type: 'FETCH_SUCCESS',
      payload: { id: 'loc-1', weather: { tempC: 20, code: 0, fetchedAt: 1234567890 } },
    });
    expect(result[0].status).toBe('success');
    expect(result[0].weather).toEqual({ tempC: 20, code: 0, fetchedAt: 1234567890 });
    expect(result[0].error).toBeUndefined();
  });

  it('FETCH_FAILURE sets error status', () => {
    const result = locationsReducer([baseLocation], {
      type: 'FETCH_FAILURE',
      payload: { id: 'loc-1', error: 'Network error' },
    });
    expect(result[0].status).toBe('error');
    expect(result[0].error).toBe('Network error');
  });
});

describe('makeSavedLocation', () => {
  it('creates a location with idle status', () => {
    const loc = makeSavedLocation('Moscow', 55.7558, 37.6176, 'metric');
    expect(loc.name).toBe('Moscow');
    expect(loc.latitude).toBe(55.7558);
    expect(loc.longitude).toBe(37.6176);
    expect(loc.units).toBe('metric');
    expect(loc.status).toBe('idle');
    expect(typeof loc.id).toBe('string');
  });

  it('generates unique ids', () => {
    const a = makeSavedLocation('A', 1, 2, 'metric');
    const b = makeSavedLocation('B', 1, 2, 'metric');
    expect(a.id).not.toBe(b.id);
  });
});
