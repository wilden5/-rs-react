import type { GeoCode, Units, WeatherResult } from '../types/weather.ts';

interface GeoCodeResponse {
  results?: GeoCode[];
}

interface OpenMeteoForecastResponse {
  current: {
    temperature_2m: number;
    weather_code: number;
  };
}

export const searchCity = async (city: string, signal: AbortSignal): Promise<GeoCode | null> => {
  let response: Response;

  try {
    response = await fetch(
      'https://geocoding-api.open-meteo.com/v1/search?name=' +
        encodeURIComponent(city) +
        '&count=1',
      { signal },
    );
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw error;
    }
    throw new Error('Network error while searching for the city', { cause: error });
  }

  if (!response.ok) {
    throw new Error(`Geocoding failed with status ${response.status}`);
  }

  const data: GeoCodeResponse = await response.json();

  if (!data.results || data.results.length === 0) {
    return null;
  }

  return {
    name: data.results[0].name,
    latitude: data.results[0].latitude,
    longitude: data.results[0].longitude,
  };
};

export const fetchCurrentWeather = async (
  latitude: number,
  longitude: number,
  units: Units,
  signal: AbortSignal,
): Promise<WeatherResult> => {
  let response: Response;
  const tempUnit = units === 'metric' ? 'celsius' : 'fahrenheit';

  try {
    response = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code&temperature_unit=` +
        tempUnit,
      { signal },
    );
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw error;
    }
    throw new Error('Network error while fetching current weather', { cause: error });
  }

  if (!response.ok) {
    throw new Error(`Weather request failed with status ${response.status}`);
  }

  const data: OpenMeteoForecastResponse = await response.json();

  return {
    tempC: data.current.temperature_2m,
    code: data.current.weather_code,
    fetchedAt: Date.now(),
  };
};
