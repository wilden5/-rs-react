import SearchBar from './components/SearchBar.tsx';
import { useEffect, useReducer, useState } from 'react';
import type { SavedLocation, Units } from './types/weather.ts';
import { type SubmittedSearch, useWeather } from './hooks/useWeather.ts';
import WeatherCard from './components/WeatherCard.tsx';
import SavedLocations from './components/SavedLocations.tsx';
import { locationsReducer } from './state/locationsReducer.ts';
import { fetchCurrentWeather } from './api/openMeteo.ts';

export function App() {
  const [query, setQuery] = useState('');
  const [units, setUnits] = useState<Units>('metric');
  const [submittedSearch, setSubmittedSearch] = useState<SubmittedSearch | null>(null);
  const { status, data, error } = useWeather(submittedSearch);

  const [locations, dispatch] = useReducer(locationsReducer, []);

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

  useEffect(() => {
    const loading = locations.filter((location) => location.status === 'loading');

    if (loading.length === 0) {
      return;
    }

    const controller = new AbortController();

    loading.forEach((location) => {
      fetchCurrentWeather(location.latitude, location.longitude, location.units, controller.signal)
        .then((weather) => {
          const tempC =
            location.units === 'imperial' ? ((weather.tempC - 32) * 5) / 9 : weather.tempC;

          dispatch({ type: 'fetchSuccess', id: location.id, weather: { ...weather, tempC } });
        })
        .catch((err) => {
          if (err instanceof DOMException && err.name === 'AbortError') {
            return;
          }
          dispatch({
            type: 'fetchError',
            id: location.id,
            error: err instanceof Error ? err.message : 'Something went wrong',
          });
        });
    });
    return () => {
      controller.abort();
    };
  }, [locations]);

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
    </main>
  );
}
