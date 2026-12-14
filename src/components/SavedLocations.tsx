import type { SavedLocation } from '../types/weather.ts';

interface SavedLocationProps {
  locations: SavedLocation[];
  onRemove: (id: string) => void;
  onRefetch: (id: string) => void;
}

export default function SavedLocations({ locations, onRemove, onRefetch }: SavedLocationProps) {
  return (
    <ul>
      {locations.map((item: SavedLocation) => {
        const temp =
          item.weather &&
          (item.units === 'imperial' ? (item.weather.tempC * 9) / 5 + 32 : item.weather.tempC);
        return (
          <li key={item.id}>
            <span>{item.name}</span>
            {item.status === 'loading' && <span>Refreshing...</span>}
            {item.status === 'error' && <span role="alert">{item.error}</span>}
            {item.status === 'success' && item.weather && (
              <span>
                {' '}
                {temp}°{item.units === 'imperial' ? 'F' : 'C'} (code: {item.weather.code})
              </span>
            )}
            <button type="button" onClick={() => onRemove(item.id)}>
              Remove
            </button>
            <button type="button" onClick={() => onRefetch(item.id)}>
              Refetch
            </button>
          </li>
        );
      })}
    </ul>
  );
}
