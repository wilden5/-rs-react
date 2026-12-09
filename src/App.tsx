import SearchBar from './components/SearchBar.tsx';
import { useEffect, useState } from 'react';
import type { Status, Units, WeatherResult } from './types/weather.ts';
import { fetchCurrentWeather, searchCity } from './api/openMeteo.ts';

interface SubmittedSearch {
  city: string;
  units: Units;
}

interface WeatherData {
  cityName: string;
  weather: WeatherResult;
}

export function App() {
  const [query, setQuery] = useState('');
  const [units, setUnits] = useState<Units>('metric');
  const [submittedSearch, setSubmittedSearch] = useState<SubmittedSearch | null>(null);
  const [status, setStatus] = useState<Status>('idle');
  const [data, setData] = useState<WeatherData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!submittedSearch) {
      return;
    }

    const controller = new AbortController();

    async function loadWeather() {
      setStatus('loading');
      setError(null);

      try {
        const location = await searchCity(submittedSearch!.city, controller.signal);

        if (!location) {
          setStatus('error');
          setError(`City "${submittedSearch!.city}" not found.`);
          return;
        }

        const weather = await fetchCurrentWeather(
          location.latitude,
          location.longitude,
          submittedSearch!.units,
          controller.signal,
        );

        setData({ cityName: location.name, weather });
        setStatus('success');
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        setStatus('error');
        setError(err instanceof Error ? err.message : 'Something went wrong');
      }
    }

    loadWeather();

    return () => {
      controller.abort();
    };
  }, [submittedSearch]);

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
