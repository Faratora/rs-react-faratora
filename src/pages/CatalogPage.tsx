import { useEffect, useState, type SubmitEvent } from 'react';
import { Link, Outlet, useSearchParams } from 'react-router';
import { Pagination } from '../components/Pagination';
import { useCharacters } from '../hooks/useCharacters';
import type { Character } from '../types/character';

function parsePage(raw: string | null): number {
  return raw !== null && /^[1-9]\d*$/u.test(raw) ? Number(raw) : 1;
}

const FALLBACK_AVATAR =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 80 80"><rect width="80" height="80" fill="%23e2e8f0"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="%2364748b" font-family="sans-serif" font-size="12">No img</text></svg>';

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
            <img
              src={char.image}
              alt={char.name}
              width={80}
              height={80}
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={(e) => {
                e.currentTarget.src = FALLBACK_AVATAR;
              }}
            />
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
    if (searchParams.get('page') !== String(page)) {
      const next = new URLSearchParams(searchParams);
      next.set('page', String(page));
      setSearchParams(next, { replace: true });
    }
  }, [page, searchParams, setSearchParams]);

  const { data, error, isLoading } = useCharacters(page, search);

  useEffect(() => {
    if (isLoading || !data || error) return;

    const pages = data.info.pages;

    if (pages > 0 && page > pages) {
      const next = new URLSearchParams(searchParams);
      next.set('page', String(pages));
      setSearchParams(next, { replace: true });
      return;
    }

    if (pages === 0 && !search.trim() && page > 1) {
      const next = new URLSearchParams(searchParams);
      next.set('page', '1');
      setSearchParams(next, { replace: true });
    }
  }, [isLoading, data, error, page, search, searchParams, setSearchParams]);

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
