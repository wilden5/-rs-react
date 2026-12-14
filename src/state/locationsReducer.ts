import type { SavedLocation, WeatherResult } from '../types/weather.ts';

export type LocationsAction =
  | { type: 'add'; location: SavedLocation }
  | { type: 'remove'; id: string }
  | { type: 'fetchStart'; id: string }
  | { type: 'fetchSuccess'; id: string; weather: WeatherResult }
  | { type: 'fetchError'; id: string; error: string };

export const locationsReducer = (
  state: SavedLocation[],
  action: LocationsAction,
): SavedLocation[] => {
  const type = action.type;

  switch (type) {
    case 'add': {
      const isDuplicate = state.some(
        (item) => item.name.toLowerCase() === action.location.name.toLowerCase(),
      );

      if (isDuplicate) {
        return state;
      }

      return [...state, action.location];
    }
    case 'remove': {
      return state.filter((item) => item.id !== action.id);
    }
    case 'fetchStart': {
      return state.map((item) =>
        item.id === action.id ? { ...item, status: 'loading', error: undefined } : item,
      );
    }
    case 'fetchSuccess': {
      return state.map((item) =>
        item.id === action.id
          ? { ...item, weather: action.weather, status: 'success', error: undefined }
          : item,
      );
    }
    case 'fetchError': {
      return state.map((item) =>
        item.id === action.id ? { ...item, status: 'error', error: action.error } : item,
      );
    }
    default:
      return state;
  }
};
