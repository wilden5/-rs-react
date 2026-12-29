import type { Product } from '../types/product.ts';
import { screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event/dist/cjs/setup/index.js';
import { renderWithProviders } from '../test-utils.tsx';
import ProductCard from './ProductCard.tsx';

const product: Product = {
  id: 1,
  title: 'Test Product',
  price: 10,
  description: '',
  category: '',
  image: 'test.png',
  rating: { rate: 0, count: 0 },
};

describe('ProductCard', () => {
  it('adds product to cart store on "Add to cart" button click', async () => {
    const user = userEvent.setup();
    const { store } = renderWithProviders(<ProductCard product={product} />);

    await user.click(screen.getByRole('button', { name: /add to cart/i }));

    expect(store.getState().cart.items).toHaveLength(1);
    expect(store.getState().cart.items[0].product.id).toBe(1);
  });
});
