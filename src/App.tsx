import SearchBar from './components/SearchBar.tsx';
import { useState } from 'react';
import type { SavedLocation, Units } from './types/weather.ts';
import { type SubmittedSearch, useWeather } from './hooks/useWeather.ts';
import WeatherCard from './components/WeatherCard.tsx';
import SavedLocations from './components/SavedLocations.tsx';

export function App() {
  const [query, setQuery] = useState('');
  const [units, setUnits] = useState<Units>('metric');
  const [submittedSearch, setSubmittedSearch] = useState<SubmittedSearch | null>(null);
  const { status, data, error } = useWeather(submittedSearch);

  const mockLocations: SavedLocation[] = [
    {
      id: '1',
      name: 'Berlin',
      latitude: 52.52,
      longitude: 13.41,
      units: 'metric',
      weather: { tempC: 8.4, code: 3, fetchedAt: 1700000000000 },
      status: 'success',
    },
    {
      id: '2',
      name: 'Miami',
      latitude: 25.76,
      longitude: -80.19,
      units: 'imperial',
      status: 'error',
      error: 'Weather request failed with status 500',
    },
  ];

  function handleSearch() {
    if (!query.trim()) {
      return;
    }
    setSubmittedSearch({ city: query.trim(), units });
  }

  function handleSave() {
    console.log('Saved!' + data?.cityName);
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
          <WeatherCard
            cityName={data.cityName}
            weather={data.weather}
            units={submittedSearch!.units}
            onSave={handleSave}
          />
        )}
      </section>
      <SavedLocations locations={mockLocations} onRemove={() => {}} onRefetch={() => {}} />
    </main>
  );
}
