import type { Character, CharactersResponse } from '../types/character';

const API_HOST = ['https://', 'rickandmortyapi', '.com'].join('');

const EMPTY_RESPONSE: CharactersResponse = {
  info: { count: 0, pages: 0, next: null, prev: null },
  results: [],
};

export async function fetchCharacters(
  page: number,
  search: string,
  signal?: AbortSignal,
): Promise<CharactersResponse> {
  const url = new URL('/api/character', API_HOST);
  url.searchParams.set('page', String(page));
  if (search.trim()) {
    url.searchParams.set('name', search.trim());
  }

  const response = await fetch(url.toString(), { signal });
  if (response.status === 404) {
    return EMPTY_RESPONSE;
  }
  if (!response.ok) {
    throw new Error('Failed to load characters');
  }
  return (await response.json()) as CharactersResponse;
}

export async function fetchCharacterById(id: string, signal?: AbortSignal): Promise<Character> {
  const url = new URL(`/api/character/${encodeURIComponent(id)}`, API_HOST);
  const response = await fetch(url.toString(), { signal });
  if (!response.ok) {
    throw new Error(`Character #${id} not found`);
  }
  return (await response.json()) as Character;
}
