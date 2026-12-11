import SearchBar from './components/SearchBar.tsx';
import { useState } from 'react';
import type { SavedLocation, Units } from './types/weather.ts';
import { type SubmittedSearch, useWeather } from './hooks/useWeather.ts';
import WeatherCard from './components/WeatherCard.tsx';
import SavedLocations from './components/SavedLocations.tsx';
import { useLocationsRefetch } from './hooks/useLocationsRefetch.ts';
import { useLocalStorage } from './hooks/useLocalStorage.ts';
import { type LocationsAction, locationsReducer } from './state/locationsReducer.ts';

function Bomb(): never {
  throw new Error('Simulated render error');
}

export function App() {
  const [query, setQuery] = useState('');
  const [units, setUnits] = useState<Units>('metric');
  const [submittedSearch, setSubmittedSearch] = useState<SubmittedSearch | null>(null);
  const { status, data, error } = useWeather(submittedSearch);
  const [locations, setLocations] = useLocalStorage<SavedLocation[]>(
    'weather-dashboard:savedLocations',
    [],
  );
  const dispatch = (action: LocationsAction) =>
    setLocations((prev) => locationsReducer(prev, action));
  const [crash, setCrash] = useState(false);

  useLocationsRefetch(locations, dispatch);

  function handleSearch() {
    if (!query.trim()) {
      return;
    }
    setSubmittedSearch({ city: query.trim(), units });
  }

  function handleSave() {
    if (!data || !submittedSearch) {
      return;
    }

    const tempC =
      submittedSearch.units === 'imperial'
        ? ((data.weather.tempC - 32) * 5) / 9
        : data.weather.tempC;

    const location: SavedLocation = {
      id: crypto.randomUUID(),
      name: data.cityName,
      latitude: data.latitude,
      longitude: data.longitude,
      units: submittedSearch.units,
      weather: {
        ...data.weather,
        tempC,
      },
      status: 'success',
    };
    dispatch({ type: 'add', location: location });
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
      <SavedLocations
        locations={locations}
        onRemove={(id) => dispatch({ type: 'remove', id })}
        onRefetch={(id) => dispatch({ type: 'fetchStart', id })}
      />
      <button onClick={() => setCrash(true)}>Simulate error</button>
      {crash && <Bomb />}
    </main>
  );
}
