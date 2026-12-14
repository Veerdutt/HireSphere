import { describe, it, expect, vi, beforeEach } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import applicationsReducer, {
  fetchApplications,
  applyToJob,
  withdrawApplication,
  updateApplicationStatus,
  selectApplications,
  selectAppliedJobIds,
} from './applicationsSlice';
import candidatesReducer, { selectCandidates } from './candidatesSlice';
import * as api from '../../services/api';

function createTestStore() {
  return configureStore({
    reducer: {
      applications: applicationsReducer,
      candidates: candidatesReducer,
    },
  });
}

describe('applicationsSlice', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('hydrates applications and derives appliedJobIds on fetchApplications', async () => {
    const mockApps = [
      { id: 1, appliedJobId: 2, company: 'Stripe India', role: 'PM Intern', status: 'Applied' },
      { id: 2, company: 'Atlassian', role: 'Frontend Developer', status: 'Interviewing' },
    ];
    vi.spyOn(api, 'apiRequest').mockResolvedValueOnce(mockApps);

    const store = createTestStore();
    await store.dispatch(fetchApplications());

    expect(selectApplications(store.getState())).toEqual(mockApps);
    expect(selectAppliedJobIds(store.getState())).toEqual([2]);
  });

  it('persists new application and syncs student candidate on applyToJob', async () => {
    localStorage.setItem(
      'hiresphere_user',
      JSON.stringify({ name: 'Arjun Mehta', role: 'Student', email: 'arjun@edu.in', branch: 'CSE', cgpa: '8.5' })
    );

    const createdApp = { id: 4, appliedJobId: 3, company: 'Microsoft', role: 'Data Scientist', status: 'Applied' };
    const createdCandidate = { id: 5, name: 'Arjun Mehta', role: 'Data Scientist', status: 'Applied' };

    vi.spyOn(api, 'apiRequest')
      .mockResolvedValueOnce(createdApp)
      .mockResolvedValueOnce(createdCandidate);

    const store = createTestStore();
    await store.dispatch(
      applyToJob({ id: 3, company: 'Microsoft', role: 'Data Scientist', salary: '₹28 - 36 LPA', tags: ['Python'] })
    );

    expect(selectApplications(store.getState())).toEqual([createdApp]);
    expect(selectAppliedJobIds(store.getState())).toEqual([3]);
    expect(selectCandidates(store.getState())).toEqual([createdCandidate]);
  });

  it('updates status and removes application + appliedJobId on withdraw', async () => {
    const initialApps = [
      { id: 10, appliedJobId: 5, company: 'AWS', role: 'Cloud Ops', status: 'Applied' },
    ];
    const updatedApp = { ...initialApps[0], status: 'Shortlisted', nextStep: 'Tech Round 1' };

    vi.spyOn(api, 'apiRequest')
      .mockResolvedValueOnce(initialApps)
      .mockResolvedValueOnce(updatedApp)
      .mockResolvedValueOnce(null);

    const store = createTestStore();
    await store.dispatch(fetchApplications());
    await store.dispatch(updateApplicationStatus({ id: 10, status: 'Shortlisted', nextStep: 'Tech Round 1' }));

    expect(selectApplications(store.getState())[0].status).toBe('Shortlisted');

    await store.dispatch(withdrawApplication(10));
    expect(selectApplications(store.getState())).toEqual([]);
    expect(selectAppliedJobIds(store.getState())).toEqual([]);
  });
});
