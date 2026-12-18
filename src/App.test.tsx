import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from './App';

const rick = {
  id: 1,
  name: 'Rick Sanchez',
  status: 'Alive',
  species: 'Human',
  gender: 'Male',
  image: 'https://example.com',
  origin: { name: 'Earth (C-137)' },
  location: { name: 'Citadel of Ricks' },
};

const morty = { ...rick, id: 2, name: 'Morty Smith' };

function setupFetchMock() {
  return vi.spyOn(globalThis, 'fetch').mockImplementation((input) => {
    const url = String(input);
    let body: unknown = { info: { count: 2, pages: 2, next: 'p2', prev: null }, results: [rick] };
    if (url.endsWith('/api/character/1')) body = rick;
    else if (url.endsWith('/api/character/2')) body = morty;
    else if (url.includes('name=Morty')) {
      body = { info: { count: 1, pages: 1, next: null, prev: null }, results: [morty] };
    } else if (url.includes('page=2')) {
      body = { info: { count: 2, pages: 2, next: null, prev: 'p1' }, results: [morty] };
    }
    return Promise.resolve({
      ok: true,
      status: 200,
      json: () => Promise.resolve(body),
    } as Response);
  });
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Character Catalog routing and pagination', () => {
  it('renders list, paginates, searches, and opens/closes detail view', async () => {
    const user = userEvent.setup();
    setupFetchMock();

    render(
      <MemoryRouter initialEntries={['/characters']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    expect(await screen.findByText('Rick Sanchez')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /next/iu }));
    expect(await screen.findByText('Morty Smith')).toBeInTheDocument();

    await user.type(screen.getByRole('textbox', { name: /search characters/iu }), 'Morty');
    await user.click(screen.getByRole('button', { name: /search/iu }));
    expect(await screen.findByText('Page 1 of 1')).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: /morty smith/iu }));
    expect(await screen.findByRole('heading', { name: /character details/iu })).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: /close details/iu }));
    expect(screen.queryByRole('heading', { name: /character details/iu })).not.toBeInTheDocument();
  });
});

function LocationSearch() {
  const location = useLocation();
  return <output data-testid="location-search">{location.search}</output>;
}

describe('Invalid URL handling', () => {
  it('normalizes an invalid page param to page=1 while preserving search', async () => {
    setupFetchMock();

    render(
      <MemoryRouter initialEntries={['/characters?page=abc&search=Rick']}>
        <AppRoutes />
        <LocationSearch />
      </MemoryRouter>,
    );

    expect(await screen.findByText('Rick Sanchez')).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByTestId('location-search')).toHaveTextContent('?page=1&search=Rick');
    });
  });
});

describe('About and 404 routes', () => {
  it('renders About page and 404 page for unknown routes', async () => {
    const user = userEvent.setup();
    setupFetchMock();

    render(
      <MemoryRouter initialEntries={['/does-not-exist']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { name: /404/iu })).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: /about/iu }));
    expect(screen.getByRole('heading', { name: /about character catalog/iu })).toBeInTheDocument();
  });
});

describe('Error handling', () => {
  it('shows error when characters fetch fails', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(() =>
      Promise.resolve(new Response(null, { status: 500, statusText: 'Server Error' })),
    );

    render(
      <MemoryRouter initialEntries={['/characters?page=1']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    expect(await screen.findByText(/failed to load characters/i)).toBeInTheDocument();
  });

  it('shows error when character detail fetch fails', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(() =>
      Promise.resolve(new Response(null, { status: 500, statusText: 'Server Error' })),
    );

    render(
      <MemoryRouter initialEntries={['/characters/1?page=1']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    expect(await screen.findByText(/failed to load character/i)).toBeInTheDocument();
  });

  it('shows empty state when API returns 404 for characters', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(() =>
      Promise.resolve(new Response(null, { status: 404, statusText: 'Not Found' })),
    );

    render(
      <MemoryRouter initialEntries={['/characters?page=1']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    expect(await screen.findByText(/no characters found/i)).toBeInTheDocument();
  });

  it('disables previous button on first page', async () => {
    setupFetchMock();

    render(
      <MemoryRouter initialEntries={['/characters?page=1']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    await screen.findByText('Rick Sanchez');
    expect(screen.getByRole('button', { name: /previous/iu })).toBeDisabled();
  });
});
