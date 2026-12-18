import { render, screen, waitFor } from '@testing-library/react';
import { App } from './App';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { fetchCharacter, fetchCharacters } from './api/rickAndMorty.ts';
import { userEvent } from '@testing-library/user-event/dist/cjs/setup/index.js';

vi.mock('./api/rickAndMorty.ts', () => ({
  fetchCharacters: vi.fn(),
  fetchCharacter: vi.fn(),
}));

const mockFetchCharacters = vi.mocked(fetchCharacters);
const mockFetchCharacter = vi.mocked(fetchCharacter);

describe('App', () => {
  const rick = {
    id: 1,
    name: 'Rick Sanchez',
    image: 'rick.png',
    status: 'Alive',
    species: 'Human',
  };
  const morty = {
    id: 2,
    name: 'Morty Smith',
    image: 'morty.png',
    status: 'Alive',
    species: 'Human',
  };
  const listResponse = {
    info: { count: 40, pages: 2, next: '...', prev: null },
    results: [rick, morty],
  };

  function UrlProbe() {
    const location = useLocation();
    return <output data-testid="url">{location.pathname + location.search}</output>;
  }

  function renderApp(initialUrl = '/') {
    return render(
      <MemoryRouter initialEntries={[initialUrl]}>
        <App />
        <UrlProbe />
      </MemoryRouter>,
    );
  }

  beforeEach(() => {
    vi.clearAllMocks();
    mockFetchCharacters.mockResolvedValue(listResponse);
    mockFetchCharacter.mockResolvedValue({
      ...rick,
      gender: 'Male',
      origin: { name: 'Earth' },
      location: { name: 'Earth' },
      episode: [],
    });
  });

  it('should render list', async () => {
    renderApp('/');

    expect(await screen.findByText('Rick Sanchez')).toBeInTheDocument();
    expect(screen.getByText('Morty Smith')).toBeInTheDocument();
    expect(mockFetchCharacters).toHaveBeenCalledWith(1, '', expect.any(AbortSignal));
  });

  it('should update URL and refetches when clicking Next', async () => {
    const user = userEvent.setup();
    renderApp('/');

    expect(await screen.findByText(/Page 1 of 2/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /next/i }));

    expect(await screen.findByText(/Page 2 of 2/i)).toBeInTheDocument();
    expect(mockFetchCharacters).toHaveBeenLastCalledWith(2, '', expect.any(AbortSignal));
    expect(screen.getByTestId('url')).toHaveTextContent('/?page=2');
  });

  it('should start on page from initial URL', async () => {
    renderApp('/?page=2');

    expect(await screen.findByText(/Page 2 of 2/i)).toBeInTheDocument();
    expect(mockFetchCharacters).toHaveBeenCalledWith(2, '', expect.any(AbortSignal));
  });

  it('should write search to URL and resets page to 1 on submit', async () => {
    const user = userEvent.setup();
    renderApp('/?page=2');

    expect(await screen.findByText(/Page 2 of 2/i)).toBeInTheDocument();

    await user.type(screen.getByRole('searchbox'), 'rick');
    await user.click(screen.getByRole('button', { name: /search/i }));

    await waitFor(() => {
      expect(screen.getByTestId('url')).toHaveTextContent('search=rick');
      expect(screen.getByTestId('url')).toHaveTextContent('page=1');
    });

    expect(mockFetchCharacters).toHaveBeenLastCalledWith(1, 'rick', expect.any(AbortSignal));
  });

  it('should render About page on /about', async () => {
    renderApp('/about');

    expect(screen.getByRole('heading', { name: /about/i })).toBeInTheDocument();
  });

  it('should render 404 page with link back to catalog on unknown route', async () => {
    renderApp('/abracadabra');

    expect(screen.getByText(/404/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /home page/i })).toHaveAttribute('href', '/');
  });

  it('should open card by click', async () => {
    const user = userEvent.setup();
    renderApp('/');

    const rickLink = await screen.findByRole('link', { name: /rick sanchez/i });

    await user.click(rickLink);

    expect(await screen.findByRole('heading', { name: 'Rick Sanchez' })).toBeInTheDocument();
    expect(screen.getByText('Morty Smith')).toBeInTheDocument();
    expect(screen.getByTestId('url')).toHaveTextContent('/character/1?page=1');
  });

  it('should close character details on Close button click while preserving query', async () => {
    const user = userEvent.setup();
    renderApp('/');

    const rickLink = await screen.findByRole('link', { name: /rick sanchez/i });

    await user.click(rickLink);

    expect(await screen.findByRole('heading', { name: 'Rick Sanchez' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /close/i }));

    await waitFor(() => {
      expect(screen.queryByRole('heading', { name: 'Rick Sanchez' })).not.toBeInTheDocument();
    });
    expect(screen.getByTestId('url')).toHaveTextContent('/?page=1');
  });

  it('should display an alert when fetching characters fails', async () => {
    mockFetchCharacters.mockRejectedValue(new Error('Network error'));

    renderApp('/');

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Network error');
  });
});
