import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router';
import { fetchCharacterById } from '../api/rickAndMortyApi';
import type { Character } from '../types/character';

function CharacterDetailBody({ character }: { character: Character }) {
  return (
    <div className="detail-panel__body">
      <img src={character.image} alt={character.name} width={160} height={160} />
      <h3>{character.name}</h3>
      <p>Status: {character.status}</p>
      <p>Species: {character.species}</p>
      <p>Gender: {character.gender}</p>
      <p>Origin: {character.origin.name}</p>
      <p>Location: {character.location.name}</p>
    </div>
  );
}

export function CharacterDetailPage() {
  const { id = '' } = useParams();
  const [searchParams] = useSearchParams();
  const [character, setCharacter] = useState<Character | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loadedId, setLoadedId] = useState<string>('');

  useEffect(() => {
    if (!id) return;
    const controller = new AbortController();

    fetchCharacterById(id, controller.signal)
      .then((res) => {
        setCharacter(res);
        setError(null);
        setLoadedId(id);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setError(err instanceof Error ? err.message : 'Failed to load character');
        setLoadedId(id);
      });

    return () => controller.abort();
  }, [id]);

  const isLoading = loadedId !== id;

  return (
    <aside aria-label="Character details" className="detail-panel">
      <div className="detail-panel__header">
        <h2>Character Details</h2>
        <Link to={`/characters?${searchParams.toString()}`} aria-label="Close details">
          Close
        </Link>
      </div>
      {isLoading && <output>Loading details...</output>}
      {!isLoading && error && <p role="alert">{error}</p>}
      {!isLoading && !error && character && <CharacterDetailBody character={character} />}
    </aside>
  );
}
