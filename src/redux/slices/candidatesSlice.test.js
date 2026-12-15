import { describe, it, expect, vi, beforeEach } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import candidatesReducer, {
  fetchCandidates,
  addCandidate,
  updateCandidateStatus,
  selectCandidates,
} from './candidatesSlice';
import * as api from '../../services/api';

function createTestStore() {
  return configureStore({
    reducer: { candidates: candidatesReducer },
  });
}

describe('candidatesSlice', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('fetches, adds, and updates candidate status via JSON Server API', async () => {
    const initial = [{ id: 1, name: 'Arjun Mehta', status: 'Applied' }];
    const added = { id: 2, name: 'Priya Sharma', status: 'Shortlisted' };
    const updated = { id: 2, name: 'Priya Sharma', status: 'Interviewing' };

    const spy = vi.spyOn(api, 'apiRequest')
      .mockResolvedValueOnce(initial)
      .mockResolvedValueOnce(added)
      .mockResolvedValueOnce(updated);

    const store = createTestStore();
    await store.dispatch(fetchCandidates());
    expect(selectCandidates(store.getState())).toEqual(initial);

    await store.dispatch(addCandidate({ id: 999, name: 'Priya Sharma', status: 'Shortlisted' }));
    expect(spy).toHaveBeenNthCalledWith(2, '/candidates', {
      method: 'POST',
      body: JSON.stringify({ name: 'Priya Sharma', status: 'Shortlisted' }),
    });
    expect(selectCandidates(store.getState())).toHaveLength(2);

    await store.dispatch(updateCandidateStatus({ id: 2, status: 'Interviewing' }));
    expect(selectCandidates(store.getState())[0].status).toBe('Interviewing');
  });
});
