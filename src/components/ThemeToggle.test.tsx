import { renderWithProviders } from '../test-utils.tsx';
import { userEvent } from '@testing-library/user-event/dist/cjs/setup/index.js';
import ThemeToggle from '../context/ThemeToggle.tsx';
import { screen } from '@testing-library/react';

describe('ThemeToggle', () => {
  beforeEach(() => {
    delete document.documentElement.dataset.theme;
  });

  it('toggles document dataset.theme when clicked', async () => {
    const user = userEvent.setup();
    renderWithProviders(<ThemeToggle />);

    expect(document.documentElement.dataset.theme).toBe('light');

    await user.click(screen.getByRole('button', { name: /theme/i }));

    expect(document.documentElement.dataset.theme).toBe('dark');
  });
});
