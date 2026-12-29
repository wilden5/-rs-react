import type { ReactElement } from 'react';
import { createAppStore } from './store/store.ts';
import { ThemeProvider } from './context/ThemeContext.tsx';
import { Provider } from 'react-redux';
import { render } from '@testing-library/react';

export function renderWithProviders(ui: ReactElement, store = createAppStore()) {
  return {
    store,
    ...render(
      <Provider store={store}>
        <ThemeProvider>{ui}</ThemeProvider>
      </Provider>,
    ),
  };
}
