import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchWeather, searchCity } from './weatherApi';

function mockFetchResponse(ok: boolean, body: unknown) {
  return vi.spyOn(globalThis, 'fetch').mockResolvedValue({
    ok,
    json: () => Promise.resolve(body),
  } as Response);
}

describe('weatherApi', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('searchCity resolves city coordinates and handles empty or failed responses', async () => {
    mockFetchResponse(true, {
      results: [{ name: 'Minsk', country: 'Belarus', latitude: 53.9, longitude: 27.56 }],
    });
    await expect(searchCity('Minsk')).resolves.toEqual({
      name: 'Minsk, Belarus',
      latitude: 53.9,
      longitude: 27.56,
    });

    mockFetchResponse(true, { results: [] });
    await expect(searchCity('Atlantis')).rejects.toThrow('City "Atlantis" not found');

    mockFetchResponse(false, {});
    await expect(searchCity('Minsk')).rejects.toThrow('Failed to search city');
  });

  it('fetchWeather returns temperature data and throws on bad responses', async () => {
    mockFetchResponse(true, { current_weather: { temperature: 12.4, weathercode: 2 } });
    const weather = await fetchWeather(53.9, 27.56);
    expect(weather).toMatchObject({ tempC: 12.4, code: 2 });

    mockFetchResponse(true, {});
    await expect(fetchWeather(53.9, 27.56)).rejects.toThrow('Weather data is unavailable');

    mockFetchResponse(false, {});
    await expect(fetchWeather(53.9, 27.56)).rejects.toThrow('Failed to fetch weather');
  });
});
