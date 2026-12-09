import { useEffect, useState } from 'react';
import { fetchCharacters } from '../api/rickAndMortyApi';
import type { CharactersResponse } from '../types/character';

export function useCharacters(page: number, search: string) {
  const currentKey = `${page}:${search}`;
  const [data, setData] = useState<CharactersResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loadedKey, setLoadedKey] = useState<string>('');

  useEffect(() => {
    const controller = new AbortController();

    fetchCharacters(page, search, controller.signal)
      .then((res) => {
        setData(res);
        setError(null);
        setLoadedKey(currentKey);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setError(err instanceof Error ? err.message : 'Failed to load characters');
        setLoadedKey(currentKey);
      });

    return () => controller.abort();
  }, [page, search, currentKey]);

  const isLoading = loadedKey !== currentKey;
  return { data, error, isLoading };
}
