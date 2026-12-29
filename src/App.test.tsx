import { render, screen } from '@testing-library/react';
import { App } from './App';
import { Provider } from 'react-redux';
import { store } from './store/store.ts';

vi.mock('./api/fakeStore.ts', () => ({
  fetchProducts: vi.fn().mockResolvedValue([]),
}));

describe('App', () => {
  it('renders the starting heading', () => {
    render(
      <Provider store={store}>
        <App />
      </Provider>,
    );
    expect(screen.getByRole('heading', { name: /mini-shop/iu })).toBeInTheDocument();
  });
});
