import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import CartPanel from './CartPanel.tsx';
import type { Product } from '../types/product.ts';
import { renderWithProviders } from '../test-utils.tsx';
import { createAppStore } from '../store/store.ts';
import { addItem } from '../store/cartSlice.ts';

const product: Product = {
  id: 1,
  title: 'Test Product',
  price: 10,
  description: '',
  category: '',
  image: 'test.png',
  rating: { rate: 0, count: 0 },
};

describe('CartPanel', () => {
  it('increments quantity on "+" click and removes item on "Remove" click', async () => {
    const user = userEvent.setup();
    const store = createAppStore();
    store.dispatch(addItem(product));
    renderWithProviders(<CartPanel />, store);

    await user.click(screen.getByRole('button', { name: '+' }));
    expect(store.getState().cart.items[0].quantity).toBe(2);

    await user.click(screen.getByRole('button', { name: /remove/i }));
    expect(store.getState().cart.items).toHaveLength(0);
  });
});
