import { configureStore } from '@reduxjs/toolkit';
import { cartReducer } from './cartSlice.ts';
import { productsReducer } from './productsSlice.ts';

export const store = configureStore({
  reducer: { cart: cartReducer, products: productsReducer },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
