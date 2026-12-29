import type { Product } from '../types/product.ts';
import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

interface ProductsState {
  items: Product[];
  status: 'idle' | 'loading' | 'success' | 'error';
  error: string | null;
}

const initialState: ProductsState = { items: [], status: 'idle', error: null };

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    fetchStart(state) {
      state.status = 'loading';
      state.error = null;
    },
    fetchSuccess(state, action: PayloadAction<Product[]>) {
      state.items = action.payload;
      state.status = 'success';
    },
    fetchFailure(state, action: PayloadAction<string>) {
      state.status = 'error';
      state.error = action.payload;
    },
  },
});

export const { fetchStart, fetchSuccess, fetchFailure } = productsSlice.actions;
export const productsReducer = productsSlice.reducer;
export const selectProducts = (state: { products: ProductsState }) => state.products.items;
export const selectProductsStatus = (state: { products: ProductsState }) => state.products.status;
