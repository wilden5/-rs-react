import type { Product } from '../types/product.ts';
import { createAppStore } from './store.ts';
import { addItem } from './cartSlice.ts';

const product: Product = {
  id: 1,
  title: 'Test',
  price: 10,
  description: '',
  category: '',
  image: '',
  rating: { rate: 0, count: 0 },
};

describe('store persistence', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('rehydrates cart from localStorage', () => {
    localStorage.setItem('mini-shop:cart', JSON.stringify({ items: [{ product, quantity: 2 }] }));

    const store = createAppStore();

    expect(store.getState().cart.items).toHaveLength(1);
    expect(store.getState().cart.items[0].quantity).toBe(2);
  });

  it('persists cart to localStorage on dispatch', () => {
    const store = createAppStore();

    store.dispatch(addItem(product));

    const raw = localStorage.getItem('mini-shop:cart');
    expect(raw).not.toBeNull();

    const saved = JSON.parse(raw!);
    expect(saved.items).toHaveLength(1);
    expect(saved.items[0].product.id).toBe(1);
  });
});
