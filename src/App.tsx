import SearchBar from './components/SearchBar.tsx';
import { useState } from 'react';
import type { Units } from './types/weather.ts';
import { type SubmittedSearch, useWeather } from './hooks/useWeather.ts';

export function App() {
  const [query, setQuery] = useState('');
  const [units, setUnits] = useState<Units>('metric');
  const [submittedSearch, setSubmittedSearch] = useState<SubmittedSearch | null>(null);
  const { status, data, error } = useWeather(submittedSearch);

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
        {status === 'idle' && <p>Enter a city to check the weather.</p>}
        {status === 'loading' && <p>Loading weather...</p>}
        {status === 'error' && <p role="alert">{error}</p>}
        {status === 'success' && data && (
          <div>
            <h2>{data.cityName}</h2>
            <p>
              Temperature: {data.weather.tempC}°{submittedSearch?.units === 'metric' ? 'C' : 'F'}
            </p>
            <p>Weather code: {data.weather.code}</p>
          </div>
        )}
      </section>
    </main>
  );
}
