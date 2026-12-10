import { useEffect, useState } from 'react';
import type { Status, Units, WeatherResult } from '../types/weather.ts';
import { fetchCurrentWeather, searchCity } from '../api/openMeteo.ts';

export interface SubmittedSearch {
  city: string;
  units: Units;
}

export interface WeatherData {
  cityName: string;
  latitude: number;
  longitude: number;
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

    const search = submittedSearch;
    const controller = new AbortController();

    async function loadWeather() {
      setStatus('loading');
      setError(null);

      try {
        const location = await searchCity(search.city, controller.signal);

        if (!location) {
          setStatus('error');
          setError(`City "${search.city}" not found.`);
          return;
        }

        const weather = await fetchCurrentWeather(
          location.latitude,
          location.longitude,
          search.units,
          controller.signal,
        );

        setData({
          cityName: location.name,
          latitude: location.latitude,
          longitude: location.longitude,
          weather,
        });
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
