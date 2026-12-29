import { useDispatch } from 'react-redux';
import type { AppDispatch } from './store/store.ts';
import { fetchFailure, fetchStart, fetchSuccess } from './store/productsSlice.ts';
import { useEffect } from 'react';
import { fetchProducts } from './api/fakeStore.ts';
import ProductList from './components/ProductList.tsx';
import CartPanel from './components/CartPanel.tsx';
import CartSummary from './components/CartSummary.tsx';
import ThemeToggle from './context/ThemeToggle.tsx';

export function App() {
  const dispatch = useDispatch<AppDispatch>();

  useEffect(() => {
    const controller = new AbortController();
    dispatch(fetchStart());
    fetchProducts(controller.signal)
      .then((products) => dispatch(fetchSuccess(products)))
      .catch((err) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        dispatch(fetchFailure(err instanceof Error ? err.message : 'Failed to load'));
      });
    return () => controller.abort();
  }, [dispatch]);

  return (
    <>
      <header style={{ position: 'sticky', top: 0 }}>
        <ThemeToggle />
        <CartSummary />
      </header>
      <main>
        <h1>Mini-shop</h1>
        <ProductList />
        <CartPanel />
      </main>
    </>
  );
}
