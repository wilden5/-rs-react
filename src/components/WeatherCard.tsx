import type { Units, WeatherResult } from '../types/weather.ts';

interface WeatherCardProps {
  cityName: string;
  weather: WeatherResult;
  units: Units;
  onSave: () => void;
}

export default function WeatherCard({ cityName, weather, units, onSave }: WeatherCardProps) {
  return (
    <div>
      <h2>{cityName}</h2>
      <p>
        Temperature: {weather.tempC}°{units === 'metric' ? 'C' : 'F'}
      </p>
      <p>Weather code: {weather.code}</p>
      <button onClick={onSave}>Save Location</button>
    </div>
  );
}
