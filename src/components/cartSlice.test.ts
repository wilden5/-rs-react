import type { Product } from '../types/product.ts';
import {
  addItem,
  cartReducer,
  removeItem,
  selectCartCount,
  selectCartTotal,
  setQuantity,
} from '../store/cartSlice.ts';

const product: Product = {
  id: 1,
  title: 'Test',
  price: 10,
  description: '',
  category: '',
  image: '',
  rating: { rate: 0, count: 0 },
};
const product2: Product = { ...product, id: 2, price: 5 };

describe('cartSlice', () => {
  it('adds a new product to empty cart', () => {
    const state = cartReducer(undefined, addItem(product));

    expect(state.items).toEqual([{ product, quantity: 1 }]);
  });

  it('increments quantity when adding the same product twice', () => {
    const firstState = cartReducer(undefined, addItem(product));
    const secondState = cartReducer(firstState, addItem(product));

    expect(secondState.items).toHaveLength(1);
    expect(secondState.items[0].quantity).toBe(2);
  });

  it('updates quantity and removes item when quantity is set to 0', () => {
    const initialState = { items: [{ product, quantity: 1 }] };

    const updatedState = cartReducer(initialState, setQuantity({ id: 1, quantity: 5 }));
    expect(updatedState.items[0].quantity).toBe(5);

    const emptyState = cartReducer(updatedState, setQuantity({ id: 1, quantity: 0 }));
    expect(emptyState.items).toEqual([]);
  });

  it('removes item by id', () => {
    const initialState = { items: [{ product, quantity: 2 }] };

    const state = cartReducer(initialState, removeItem(1));

    expect(state.items).toEqual([]);
  });

  it('calculates total count and total price via selectors', () => {
    const rootState = {
      cart: {
        items: [
          { product, quantity: 2 },
          { product: product2, quantity: 1 },
        ],
      },
    } as Parameters<typeof selectCartCount>[0];

    expect(selectCartCount(rootState)).toBe(3);
    expect(selectCartTotal(rootState)).toBe(25);
  });
});
