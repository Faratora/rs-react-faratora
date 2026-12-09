import { useEffect, useState, type SubmitEvent } from 'react';
import { Link, Outlet, useSearchParams } from 'react-router';
import { Pagination } from '../components/Pagination';
import { useCharacters } from '../hooks/useCharacters';
import type { Character } from '../types/character';

function parsePage(raw: string | null): number {
  const num = Number(raw);
  return Number.isFinite(num) && num >= 1 ? Math.floor(num) : 1;
}

function CharacterGrid({
  characters,
  queryString,
}: {
  characters: Character[];
  queryString: string;
}) {
  return (
    <ul className="character-grid">
      {characters.map((char) => (
        <li key={char.id}>
          <Link to={`/characters/${char.id}?${queryString}`}>
            <img src={char.image} alt={char.name} width={80} height={80} />
            <div>
              <strong>{char.name}</strong>
              <span>
                {char.species} · {char.status}
              </span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function CatalogSearchForm({
  initialSearch,
  onSubmit,
}: {
  initialSearch: string;
  onSubmit: (value: string) => void;
}) {
  const [value, setValue] = useState(initialSearch);
  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit(value);
  };
  return (
    <form onSubmit={handleSubmit} className="search-form">
      <input
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Search characters..."
        aria-label="Search characters"
      />
      <button type="submit">Search</button>
    </form>
  );
}

export function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = parsePage(searchParams.get('page'));
  const search = searchParams.get('search') ?? '';

  useEffect(() => {
    if (!searchParams.get('page')) {
      const next = new URLSearchParams(searchParams);
      next.set('page', '1');
      setSearchParams(next, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const { data, error, isLoading } = useCharacters(page, search);

  const handleSearch = (nextSearch: string) => {
    const next = new URLSearchParams();
    next.set('page', '1');
    if (nextSearch.trim()) next.set('search', nextSearch.trim());
    setSearchParams(next);
  };

  const handlePageChange = (nextPage: number) => {
    const next = new URLSearchParams(searchParams);
    next.set('page', String(nextPage));
    setSearchParams(next);
  };

  return (
    <div className="catalog-layout">
      <section aria-label="Characters list" className="catalog-list">
        <CatalogSearchForm initialSearch={search} onSubmit={handleSearch} />
        {isLoading && <output>Loading characters...</output>}
        {!isLoading && error && <p role="alert">{error}</p>}
        {!isLoading && !error && data && data.results.length === 0 && <p>No characters found.</p>}
        {!isLoading && !error && data && data.results.length > 0 && (
          <>
            <CharacterGrid characters={data.results} queryString={searchParams.toString()} />
            <Pagination
              currentPage={page}
              totalPages={data.info.pages}
              onPageChange={handlePageChange}
            />
          </>
        )}
      </section>
      <Outlet />
    </div>
  );
}
