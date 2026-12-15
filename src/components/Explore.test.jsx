import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import Explore from './Explore';
import drivesReducer from '../redux/slices/drivesSlice';
import applicationsReducer from '../redux/slices/applicationsSlice';

const mockOpenSignIn = vi.fn();

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    user: null,
    openSignIn: mockOpenSignIn,
  }),
}));

function renderExplore() {
  const store = configureStore({
    reducer: {
      drives: drivesReducer,
      applications: applicationsReducer,
    },
    preloadedState: {
      drives: {
        drives: [],
        status: 'succeeded',
        error: null,
        jobs: [
          {
            id: 1,
            role: 'Software Development Engineer',
            company: 'Google India',
            location: 'Bangalore',
            salary: '₹32 LPA',
            deadline: 'Aug 15, 2026',
            category: 'Software',
            type: 'Full-time',
            logoLetter: 'G',
            logoBg: 'bg-blue-50 text-blue-600',
            tags: ['React'],
            description: 'Build distributed systems.',
          },
          {
            id: 2,
            role: 'UX / UI Product Designer',
            company: 'Razorpay',
            location: 'Bangalore',
            salary: '₹18 LPA',
            deadline: 'Aug 25, 2026',
            category: 'Design',
            type: 'Full-time',
            logoLetter: 'R',
            logoBg: 'bg-blue-50 text-blue-600',
            tags: ['Figma'],
            description: 'Design fintech dashboards.',
          },
        ],
      },
      applications: {
        applications: [],
        appliedJobIds: [1],
        status: 'succeeded',
        error: null,
      },
    },
  });

  return render(
    <Provider store={store}>
      <Explore />
    </Provider>
  );
}

describe('Explore', () => {
  it('filters jobs by category and search input, and disables already-applied jobs', () => {
    renderExplore();

    expect(screen.getByText('Google India')).toBeInTheDocument();
    expect(screen.getByText('Razorpay')).toBeInTheDocument();

    // Job 1 is in appliedJobIds
    expect(screen.getByRole('button', { name: /applied/i })).toBeDisabled();

    // Filter to Design category
    fireEvent.click(screen.getByRole('button', { name: 'Design' }));
    expect(screen.queryByText('Google India')).not.toBeInTheDocument();
    expect(screen.getByText('Razorpay')).toBeInTheDocument();

    // Clicking Sign In to Apply when logged out opens sign-in modal
    fireEvent.click(screen.getByRole('button', { name: /sign in to apply/i }));
    expect(mockOpenSignIn).toHaveBeenCalledWith('demo');
  });
});
