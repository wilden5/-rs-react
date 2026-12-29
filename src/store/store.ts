import { configureStore } from '@reduxjs/toolkit';
import { cartReducer, type CartState } from './cartSlice.ts';
import { productsReducer } from './productsSlice.ts';

const CART_STORAGE_KEY = 'mini-shop:cart';

function loadCartState(): CartState | undefined {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return undefined;
    const parsed = JSON.parse(raw) as CartState;
    return Array.isArray(parsed.items) ? parsed : undefined;
  } catch {
    return undefined;
  }
}

export function createAppStore() {
  const preloadedCart = loadCartState();
  const store = configureStore({
    reducer: { cart: cartReducer, products: productsReducer },
    ...(preloadedCart ? { preloadedState: { cart: preloadedCart } } : {}),
  });

  store.subscribe(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(store.getState().cart));
    } catch {}
  });

  return store;
}

export const store = createAppStore();

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
