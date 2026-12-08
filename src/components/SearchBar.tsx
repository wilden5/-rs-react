import type { Units } from '../types/weather.ts';
import * as React from 'react';

interface SearchBarProps {
  query: string;
  units: Units;
  onQueryChange: (query: string) => void;
  onUnitChange: (unit: Units) => void;
  onSubmit: () => void;
}

export default function SearchBar({
  query,
  units,
  onQueryChange,
  onUnitChange,
  onSubmit,
}: SearchBarProps) {
  function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit();
  }

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
        placeholder="Enter city..."
      />
      <select value={units} onChange={(event) => onUnitChange(event.target.value as Units)}>
        <option value="metric">°C (Metric)</option>
        <option value="imperial">°F (Imperial)</option>
      </select>
      <button type="submit">Search</button>
    </form>
  );
}
