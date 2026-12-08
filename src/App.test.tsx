import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from './App';

const mockGeocode = vi.fn();
const mockWeather = vi.fn();

globalThis.fetch = vi.fn((url: unknown) => {
  const u = String(url);
  if (u.includes('geocoding-api')) {
    return mockGeocode(u) as unknown as Promise<Response>;
  }
  return mockWeather(u) as unknown as Promise<Response>;
}) as (input: URL | RequestInfo, init?: RequestInit) => Promise<Response>;

beforeEach(() => {
  vi.restoreAllMocks();
  window.localStorage.clear();
  mockGeocode.mockReset();
  mockWeather.mockReset();
  // Default mocks return valid empty responses
  mockGeocode.mockResolvedValue(new Response(JSON.stringify({ results: [] })));
  mockWeather.mockResolvedValue(
    new Response(JSON.stringify({ current: { temperature_2m: 0, weather_code: 0 } })),
  );
});

afterEach(() => {
  window.localStorage.clear();
});

const geocodeOk = () => {
  mockGeocode.mockResolvedValueOnce(
    new Response(
      JSON.stringify({
        results: [{ name: 'Moscow', latitude: 55.7558, longitude: 37.6176 }],
      }),
    ),
  );
};

const weatherOk = (tempC = 20, code = 0) => {
  mockWeather.mockResolvedValueOnce(
    new Response(
      JSON.stringify({
        current: { temperature_2m: tempC, weather_code: code },
      }),
    ),
  );
};

describe('App', () => {
  it('renders the heading', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /Погода/i })).toBeInTheDocument();
  });

  it('searches for a city and shows the result', async () => {
    geocodeOk();
    render(<App />);

    const input = screen.getByLabelText(/город/i);
    const button = screen.getByRole('button', { name: /Поиск/i });

    fireEvent.change(input, { target: { value: 'Moscow' } });
    fireEvent.click(button);

    await waitFor(() => {
      expect(screen.getByText(/Moscow/i)).toBeInTheDocument();
    });
  });

  it('shows error when city is not found', async () => {
    mockGeocode.mockResolvedValueOnce(
      new Response(JSON.stringify({ results: [] }), { status: 200 }),
    );
    render(<App />);

    const input = screen.getByLabelText(/город/i);
    const button = screen.getByRole('button', { name: /Поиск/i });

    fireEvent.change(input, { target: { value: 'Nowhere' } });
    fireEvent.click(button);

    await waitFor(() => {
      expect(screen.getByText(/город не найден/i)).toBeInTheDocument();
    });
  });

  it('adds a location to the saved list', async () => {
    geocodeOk();
    weatherOk();
    render(<App />);

    const input = screen.getByLabelText(/город/i);
    const searchButton = screen.getByRole('button', { name: /Поиск/i });

    fireEvent.change(input, { target: { value: 'Moscow' } });
    fireEvent.click(searchButton);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Сохранить локацию/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Сохранить локацию/i }));

    await waitFor(() => {
      // Look for Moscow in the saved locations list (not the search result header)
      const savedItems = screen.getAllByText(/Moscow/i);
      expect(savedItems.length).toBeGreaterThanOrEqual(2);
    });
  });

  it('removes a saved location', async () => {
    geocodeOk();
    weatherOk();
    render(<App />);

    const input = screen.getByLabelText(/город/i);
    const searchButton = screen.getByRole('button', { name: /Поиск/i });
    fireEvent.change(input, { target: { value: 'Moscow' } });
    fireEvent.click(searchButton);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Сохранить локацию/i })).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: /Сохранить локацию/i }));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Удалить/i })).toBeInTheDocument();
    });

    const user = await userEvent.setup();
    await user.click(screen.getByRole('button', { name: /Удалить/i }));

    await waitFor(() => {
      expect(screen.getByText(/Нет сохранённых локаций/i)).toBeInTheDocument();
    });
  });
});
