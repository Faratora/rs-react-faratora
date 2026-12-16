import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';

function jsonResponse(body: unknown, ok = true): Response {
  return { ok, json: () => Promise.resolve(body) } as Response;
}

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Weather Dashboard search and saved locations', () => {
  it('searches city in imperial units, saves, refetches, and removes location', async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        jsonResponse({
          results: [{ name: 'London', country: 'UK', latitude: 51.5, longitude: -0.12 }],
        }),
      )
      .mockResolvedValueOnce(jsonResponse({ current_weather: { temperature: 20, weathercode: 1 } }))
      .mockResolvedValueOnce(
        jsonResponse({ current_weather: { temperature: 25, weathercode: 0 } }),
      );

    render(<App />);
    await user.type(screen.getByRole('textbox', { name: /city name/iu }), 'London');
    await user.selectOptions(
      screen.getByRole('combobox', { name: /temperature units/iu }),
      'imperial',
    );
    await user.click(screen.getByRole('button', { name: /search/iu }));

    expect(await screen.findByText('London, UK')).toBeInTheDocument();
    expect(screen.getByText('68.0°F')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /save location/iu }));
    expect(screen.getByRole('button', { name: /saved/iu })).toBeDisabled();

    await user.click(screen.getByRole('button', { name: /refetch/iu }));
    expect(await screen.findByText('77.0°F')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /remove/iu }));
    expect(screen.getByText(/no saved locations yet/iu)).toBeInTheDocument();
  });
});

describe('Weather Dashboard error handling', () => {
  it('shows human-readable error on failed search and failed refetch', async () => {
    const user = userEvent.setup();
    window.localStorage.setItem(
      'weather:saved-locations',
      JSON.stringify([
        { id: '1,2', name: 'Paris', latitude: 1, longitude: 2, units: 'metric', status: 'idle' },
      ]),
    );
    vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(jsonResponse({ results: [] }))
      .mockResolvedValueOnce(jsonResponse({}, false));

    render(<App />);
    await user.type(screen.getByRole('textbox', { name: /city name/iu }), 'Nowhere');
    await user.click(screen.getByRole('button', { name: /search/iu }));
    expect(await screen.findByText(/city "nowhere" not found/iu)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /refetch/iu }));
    expect(
      await screen.findByText(/could not connect. please check your internet connection./iu),
    ).toBeInTheDocument();
  });

  it('catches render errors in ErrorBoundary and recovers on reset', async () => {
    const user = userEvent.setup();
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    render(<App />);
    await user.click(screen.getByRole('button', { name: /trigger test error/iu }));

    expect(screen.getByRole('heading', { name: /something went wrong/iu })).toBeInTheDocument();
    expect(consoleSpy).toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: /try again/iu }));
    expect(screen.getByRole('heading', { name: /weather dashboard/iu })).toBeInTheDocument();
  });
});
