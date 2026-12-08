import SearchBar from './components/SearchBar.tsx';
import { useState } from 'react';
import type { Units } from './types/weather.ts';

interface SubmittedSearch {
  city: string;
  units: Units;
}

export function App() {
  const [query, setQuery] = useState('');
  const [units, setUnits] = useState<Units>('metric');
  const [submittedSearch, setSubmittedSearch] = useState<SubmittedSearch | null>(null);

  function handleSearch() {
    if (!query.trim()) {
      return;
    }
    setSubmittedSearch({ city: query.trim(), units });
  }

  return (
    <main>
      <h1>Weather Dashboard</h1>
      <SearchBar
        query={query}
        units={units}
        onQueryChange={setQuery}
        onUnitChange={setUnits}
        onSubmit={handleSearch}
      />
      <section>
        {submittedSearch ? (
          <p>
            Searching for <strong>{submittedSearch.city}</strong> in{' '}
            <strong>{submittedSearch.units}</strong>
          </p>
        ) : (
          <p>Enter a city to check the weather.</p>
        )}
      </section>
    </main>
  );
}
