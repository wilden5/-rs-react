export type Units = 'metric' | 'imperial';

export type Status = 'idle' | 'loading' | 'success' | 'error';

export interface WeatherResult {
  tempC: number;
  code: number;
  fetchedAt: number;
}

export interface GeoCode {
  name: string;
  latitude: number;
  longitude: number;
}
