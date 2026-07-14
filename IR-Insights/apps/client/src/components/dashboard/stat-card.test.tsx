import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { StatCard } from './stat-card';

/**
 * Example component test proving the client test stack (Vitest + jsdom +
 * Testing Library) renders a component. Replace with real UI tests as features
 * land.
 */
describe('StatCard', () => {
  it('renders label, value and delta', () => {
    render(<StatCard label="Total Holders" value="158" delta="+2.1% MoM" trend="up" />);

    expect(screen.getByText('Total Holders')).toBeInTheDocument();
    expect(screen.getByText('158')).toBeInTheDocument();
    expect(screen.getByText('+2.1% MoM')).toBeInTheDocument();
  });
});
