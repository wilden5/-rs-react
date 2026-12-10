import type { SavedLocation } from '../types/weather.ts';
import { type Dispatch, useEffect } from 'react';
import type { LocationsAction } from '../state/locationsReducer.ts';
import { fetchCurrentWeather } from '../api/openMeteo.ts';

export function useLocationsRefetch(
  locations: SavedLocation[],
  dispatch: Dispatch<LocationsAction>,
) {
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
}
