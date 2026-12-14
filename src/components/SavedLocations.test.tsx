import { describe, expect, it } from 'vitest';
import { userEvent } from '@testing-library/user-event/dist/cjs/setup/index.js';
import { render, screen } from '@testing-library/react';
import type { SavedLocation } from '../types/weather.ts';
import SavedLocations from './SavedLocations.tsx';

describe('SavedLocations', () => {
  const mockLocation: SavedLocation[] = [
    {
      id: '1',
      name: 'Berlin',
      latitude: 52.52,
      longitude: 13.41,
      units: 'metric',
      status: 'success',
      weather: {
        tempC: 10,
        code: 2,
        fetchedAt: 0,
      },
    },
    {
      id: '2',
      name: 'Miami',
      latitude: 57.52,
      longitude: 17.41,
      units: 'imperial',
      status: 'error',
      error: 'Boom',
    },
  ];

  it('should display names of cities', () => {
    render(<SavedLocations locations={mockLocation} onRemove={vi.fn()} onRefetch={vi.fn()} />);

    expect(screen.getByText('Berlin')).toBeInTheDocument();
    expect(screen.getByText('Miami')).toBeInTheDocument();
  });

  it('should display metric temp', () => {
    render(<SavedLocations locations={mockLocation} onRemove={vi.fn()} onRefetch={vi.fn()} />);

    expect(screen.getByText(/10.*°C/)).toBeInTheDocument();
  });

  it('should display imperial temp', () => {
    render(
      <SavedLocations
        locations={[
          {
            id: '1',
            name: 'Berlin',
            latitude: 52.52,
            longitude: 13.41,
            units: 'imperial',
            status: 'success',
            weather: {
              tempC: 0,
              code: 2,
              fetchedAt: 0,
            },
          },
        ]}
        onRemove={vi.fn()}
        onRefetch={vi.fn()}
      />,
    );

    expect(screen.getByText(/32.*°F/)).toBeInTheDocument();
  });

  it('should display error', () => {
    render(<SavedLocations locations={mockLocation} onRemove={vi.fn()} onRefetch={vi.fn()} />);

    expect(screen.getByRole('alert')).toHaveTextContent('Boom');
  });

  it('should call remove and refetch', async () => {
    const user = userEvent.setup();
    const onRemove = vi.fn();
    const onRefetch = vi.fn();

    render(<SavedLocations locations={mockLocation} onRemove={onRemove} onRefetch={onRefetch} />);

    const removeButtons = screen.getAllByRole('button', { name: /remove/i });
    const refetchButtons = screen.getAllByRole('button', { name: /refetch/i });

    await user.click(removeButtons[0]);
    expect(onRemove).toHaveBeenCalledWith('1');

    await user.click(refetchButtons[1]);
    expect(onRefetch).toHaveBeenCalledWith('2');
  });
});
