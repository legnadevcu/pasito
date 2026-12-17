import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ProgressBar } from './ProgressBar';

describe('ProgressBar', () => {
  it('expone el valor de progreso con rol accesible', () => {
    render(<ProgressBar value={50} label="Progreso de la meta" />);
    const bar = screen.getByRole('progressbar', { name: 'Progreso de la meta' });
    expect(bar).toHaveAttribute('aria-valuenow', '50');
  });

  it('limita el valor entre 0 y 100', () => {
    render(<ProgressBar value={150} label="Progreso" />);
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100');
  });
});
