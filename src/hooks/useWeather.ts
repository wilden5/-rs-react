import { useEffect, useState } from 'react';
import type { Status, Units, WeatherResult } from '../types/weather.ts';
import { fetchCurrentWeather, searchCity } from '../api/openMeteo.ts';

export interface SubmittedSearch {
  city: string;
  units: Units;
}

export interface WeatherData {
  cityName: string;
  weather: WeatherResult;
}

export function useWeather(submittedSearch: SubmittedSearch | null) {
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

  return { status, data, error };
}
