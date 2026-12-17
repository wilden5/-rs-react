import { Link, Outlet, useSearchParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { type Character, fetchCharacters } from '../api/rickAndMorty.ts';
import * as React from 'react';

export default function CharacterListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = Math.max(1, Number(searchParams.get('page') ?? '1') || 1);
  const search = searchParams.get('search') ?? '';
  const [items, setItems] = useState<Character[]>([]);
  const [totalPages, setTotalPages] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchInput, setSearchInput] = useState(search);

  useEffect(() => {
    if (!searchParams.get('page')) {
      setSearchParams({ page: '1' }, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  useEffect(() => {
    const controller = new AbortController();

    Promise.resolve()
      .then(() => {
        setIsLoading(true);
        setError('');
        return fetchCharacters(page, search, controller.signal);
      })
      .then((data) => {
        setItems(data.results);
        setTotalPages(data.info.pages);
        setIsLoading(false);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        setError(err instanceof Error ? err.message : 'Something went wrong');
        setIsLoading(false);
      });

    return () => {
      controller.abort();
    };
  }, [page, search]);

  function handlePageChange(nextPage: number) {
    setSearchParams({
      ...Object.fromEntries(searchParams),
      page: String(nextPage),
    });
  }

  function handleFormSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = searchInput.trim();
    if (trimmed) {
      setSearchParams({ search: trimmed, page: '1' });
    } else {
      setSearchParams({ page: '1' });
    }
  }

  return (
    <div className="catalog-layout">
      <section>
        <h1>Character catalog</h1>
        <form onSubmit={handleFormSubmit}>
          <input
            type="search"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
          />
          <button type="submit">Search</button>
        </form>

        {isLoading && <p>Loading...</p>}
        {error && <p role="alert">{error}</p>}
        {!isLoading && !error && items.length === 0 && <p>No characters found.</p>}

        {!isLoading && !error && items.length > 0 && (
          <ul>
            {items.map((character) => (
              <li key={character.id}>
                <Link
                  to={{
                    pathname: `/character/${character.id}`,
                    search: searchParams.toString(),
                  }}
                >
                  <img src={character.image} alt={character.name} width={50} height={50} />
                  <span>{character.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        <div>
          <button
            type="button"
            disabled={page <= 1 || isLoading}
            onClick={() => handlePageChange(page - 1)}
          >
            Prev
          </button>
          <span>
            Page {page} of {totalPages || 1}
          </span>
          <button
            type="button"
            disabled={page >= totalPages || isLoading}
            onClick={() => handlePageChange(page + 1)}
          >
            Next
          </button>
        </div>
      </section>
      <aside>
        <Outlet />
      </aside>
    </div>
  );
}
