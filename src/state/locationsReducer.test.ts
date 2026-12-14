import { describe, expect, it } from 'vitest';
import type { SavedLocation } from '../types/weather.ts';
import { locationsReducer } from './locationsReducer.ts';

describe('locationsReducer', () => {
  const mockLocation: SavedLocation = {
    id: '1',
    name: 'Berlin',
    latitude: 52.52,
    longitude: 13.41,
    units: 'metric',
    status: 'success',
  };

  it('should add a new location to the list', () => {
    const result = locationsReducer([], { type: 'add', location: mockLocation });

    expect(result).toEqual([mockLocation]);
  });

  it('should not add a duplicate of a location to the list', () => {
    const firstResult = locationsReducer([], { type: 'add', location: mockLocation });
    const secondResult = locationsReducer(firstResult, { type: 'add', location: mockLocation });

    expect(secondResult).toEqual([mockLocation]);
    expect(secondResult).toHaveLength(1);
  });

  it('should remove a location from the list', () => {
    const initial = locationsReducer([], { type: 'add', location: mockLocation });
    const removeLocation = locationsReducer(initial, { type: 'remove', id: mockLocation.id });

    expect(removeLocation).toHaveLength(0);
    expect(removeLocation).toEqual([]);
  });

  it('should fetchStart location from the list', () => {
    const initial: SavedLocation[] = [{ ...mockLocation, status: 'error', error: 'Network error' }];
    const result = locationsReducer(initial, { type: 'fetchStart', id: '1' });

    expect(result).toEqual([{ ...mockLocation, status: 'loading', error: undefined }]);
  });

  it('should fetchSuccess location from the list', () => {
    const initial: SavedLocation[] = [{ ...mockLocation, status: 'error', error: 'Network error' }];
    const weather = { tempC: 10, fetchedAt: 170000000, code: 10 };
    const result = locationsReducer(initial, { type: 'fetchSuccess', id: '1', weather: weather });

    expect(result).toEqual([{ ...mockLocation, weather, status: 'success', error: undefined }]);
  });

  it('should fetchError location from the list', () => {
    const initial: SavedLocation[] = [{ ...mockLocation, status: 'loading', error: undefined }];
    const result = locationsReducer(initial, { type: 'fetchError', id: '1', error: 'test error' });

    expect(result).toEqual([{ ...mockLocation, status: 'error', error: 'test error' }]);
  });
});
