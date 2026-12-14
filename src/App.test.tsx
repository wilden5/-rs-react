import { render, screen } from '@testing-library/react';
import { App } from './App';
import { fetchCurrentWeather, searchCity } from './api/openMeteo.ts';
import { userEvent } from '@testing-library/user-event/dist/cjs/setup/index.js';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';

vi.mock('./api/openMeteo.ts', () => ({
  searchCity: vi.fn(),
  fetchCurrentWeather: vi.fn(),
}));

const mockSearchCity = vi.mocked(searchCity);
const mockFetchWeather = vi.mocked(fetchCurrentWeather);

describe('App', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.clearAllMocks();
  });

  it('renders the starting heading', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /weather dashboard/iu })).toBeInTheDocument();
  });

  it('should perform city search and save result in SavedLocations', async () => {
    const user = userEvent.setup();

    mockSearchCity.mockResolvedValue({ name: 'Berlin', latitude: 52.5, longitude: 13.4 });
    mockFetchWeather.mockResolvedValue({ tempC: 10, code: 2, fetchedAt: 123 });

    render(<App />);

    await user.type(screen.getByRole('textbox'), 'Berlin');
    await user.click(screen.getByRole('button', { name: /search/i }));

    expect(await screen.findByText('Berlin')).toBeInTheDocument();
    expect(screen.getByText(/10.*°C/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /save/i }));

    expect(screen.getAllByText('Berlin')).toHaveLength(2);
  });

  it('should display not found', async () => {
    const user = userEvent.setup();

    mockSearchCity.mockResolvedValue(null);

    render(<App />);

    await user.type(screen.getByRole('textbox'), 'UnknownCity');
    await user.click(screen.getByRole('button', { name: /search/i }));

    const alert = await screen.findByRole('alert');

    expect(alert).toHaveTextContent(/not found/i);
  });

  it('should display network error', async () => {
    const user = userEvent.setup();

    mockSearchCity.mockRejectedValue(new Error('Network down'));

    render(<App />);

    await user.type(screen.getByRole('textbox'), 'Berlin');
    await user.click(screen.getByRole('button', { name: /search/i }));

    const alert = await screen.findByRole('alert');

    expect(alert).toHaveTextContent('Network down');
  });

  it('should refetch saved city', async () => {
    const user = userEvent.setup();

    mockSearchCity.mockResolvedValue({ name: 'Berlin', latitude: 52.5, longitude: 13.4 });
    mockFetchWeather.mockResolvedValue({ tempC: 10, code: 2, fetchedAt: 123 });

    render(<App />);

    await user.type(screen.getByRole('textbox'), 'Berlin');
    await user.click(screen.getByRole('button', { name: /search/i }));

    expect(await screen.findByText('Berlin')).toBeInTheDocument();
    expect(screen.getByText(/10.*°C/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /save/i }));

    mockFetchWeather.mockResolvedValue({ tempC: 25, code: 1, fetchedAt: 456 });

    await user.click(screen.getByRole('button', { name: /refetch/i }));

    expect(await screen.findByText(/25.*°C/)).toBeInTheDocument();
  });

  it('should simulate error and validate ErrorBoundary', async () => {
    const user = userEvent.setup();

    vi.spyOn(console, 'error').mockImplementation(() => {});

    render(
      <ErrorBoundary>
        <App />
      </ErrorBoundary>,
    );

    await user.click(screen.getByRole('button', { name: /simulate error/i }));

    expect(screen.getByText(/something went wrong/i)).toBeInTheDocument();
  });
});
