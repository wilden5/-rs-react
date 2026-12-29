import { render, screen } from '@testing-library/react';
import { App } from './App';
import { Provider } from 'react-redux';
import { store } from './store/store.ts';
import { ThemeProvider } from './context/ThemeContext.tsx';

vi.mock('./api/fakeStore.ts', () => ({
  fetchProducts: vi.fn().mockResolvedValue([]),
}));

describe('App', () => {
  it('renders the starting heading', () => {
    render(
      <Provider store={store}>
        <ThemeProvider>
          <App />
        </ThemeProvider>
      </Provider>,
    );
    expect(screen.getByRole('heading', { name: /mini-shop/iu })).toBeInTheDocument();
  });
});
