import { screen, within } from '@testing-library/react';
import { App } from './App';
import { fetchProducts } from './api/fakeStore.ts';
import type { Product } from './types/product.ts';
import { userEvent } from '@testing-library/user-event/dist/cjs/setup/index.js';
import { renderWithProviders } from './test-utils.tsx';

vi.mock('./api/fakeStore.ts', () => ({
  fetchProducts: vi.fn().mockResolvedValue([]),
}));

const mockFetchProducts = vi.mocked(fetchProducts);

const product: Product = {
  id: 1,
  title: 'Test',
  price: 10,
  description: '',
  category: '',
  image: 'test1.png',
  rating: { rate: 0, count: 0 },
};

const product2: Product = {
  ...product,
  id: 2,
  title: 'Second Item',
  price: 20,
};

describe('App', () => {
  beforeEach(() => {
    localStorage.clear();
    delete document.documentElement.dataset.theme;
    vi.clearAllMocks();
    mockFetchProducts.mockResolvedValue([product, product2]);
  });

  it('loads products, adds item to cart, and updates header summary', async () => {
    const user = userEvent.setup();
    renderWithProviders(<App />);

    expect(await screen.findByText('Test')).toBeInTheDocument();
    expect(screen.getByText('Second Item')).toBeInTheDocument();

    const addButtons = screen.getAllByRole('button', { name: /add to cart/i });
    await user.click(addButtons[0]);

    const header = screen.getByRole('banner');
    expect(within(header).getByText(/1/)).toBeInTheDocument();
  });

  it('toggles theme attribute on html element when clicking ThemeToggle', async () => {
    const user = userEvent.setup();
    renderWithProviders(<App />);

    await screen.findByText('Test');
    expect(document.documentElement.dataset.theme).toBe('light');

    await user.click(screen.getByRole('button', { name: /theme/i }));

    expect(document.documentElement.dataset.theme).toBe('dark');
  });
});
