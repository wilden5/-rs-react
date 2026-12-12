import { describe, expect, it } from 'vitest';
import { userEvent } from '@testing-library/user-event/dist/cjs/setup/index.js';
import SearchBar from './SearchBar.tsx';
import { useState } from 'react';
import { render, screen } from '@testing-library/react';

describe('SearchBar', () => {
  it('should render component correctly', () => {
    render(
      <SearchBar
        query="Minsk"
        units="metric"
        onQueryChange={vi.fn()}
        onUnitChange={vi.fn()}
        onSubmit={vi.fn()}
      />,
    );

    expect(screen.getByRole('textbox')).toHaveValue('Minsk');
  });

  it('should call onQueryChange with typed text', async () => {
    const user = userEvent.setup();
    const onQueryChange = vi.fn();

    function Wrapper() {
      const [value, setValue] = useState('');
      return (
        <SearchBar
          query={value}
          units="metric"
          onQueryChange={(next) => {
            setValue(next);
            onQueryChange(next);
          }}
          onUnitChange={vi.fn()}
          onSubmit={vi.fn()}
        />
      );
    }

    render(<Wrapper />);

    await user.type(screen.getByRole('textbox'), 'Berlin');

    expect(onQueryChange).toHaveBeenLastCalledWith('Berlin');
  });

  it('should update units for specific city', async () => {
    const user = userEvent.setup();
    const onUnitChange = vi.fn();

    render(
      <SearchBar
        query="Minsk"
        units="metric"
        onQueryChange={vi.fn()}
        onUnitChange={onUnitChange}
        onSubmit={vi.fn()}
      />,
    );

    await user.selectOptions(screen.getByRole('combobox'), 'imperial');

    expect(onUnitChange).toHaveBeenCalledWith('imperial');
  });

  it('should submit the form', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    render(
      <SearchBar
        query="Minsk"
        units="metric"
        onQueryChange={vi.fn()}
        onUnitChange={vi.fn()}
        onSubmit={onSubmit}
      />,
    );

    await user.click(screen.getByRole('button', { name: /search/i }));

    expect(onSubmit).toHaveBeenCalledTimes(1);
  });
});
