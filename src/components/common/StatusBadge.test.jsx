import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import StatusBadge from './StatusBadge';

describe('StatusBadge', () => {
  it('renders the provided status label with matching emerald styling for Approved', () => {
    render(<StatusBadge status="Approved" />);
    const badge = screen.getByText('Approved');
    expect(badge).toBeInTheDocument();
    expect(badge).toHaveClass('bg-emerald-100', 'text-emerald-800');
  });

  it('renders amber styling for Pending Review', () => {
    render(<StatusBadge status="Pending Review" />);
    const badge = screen.getByText('Pending Review');
    expect(badge).toHaveClass('bg-amber-100', 'text-amber-800');
  });

  it('defaults to Applied when no status is passed', () => {
    render(<StatusBadge />);
    const badge = screen.getByText('Applied');
    expect(badge).toBeInTheDocument();
    expect(badge).toHaveClass('bg-slate-100');
  });
});
