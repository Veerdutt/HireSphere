import { describe, it, expect, vi, beforeEach } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import drivesReducer, {
  fetchDrivesAndJobs,
  createRecruiterDrive,
  adminAddDrive,
  updateDriveStatus,
  selectDrives,
  selectJobs,
} from './drivesSlice';
import * as api from '../../services/api';

function createTestStore() {
  return configureStore({
    reducer: { drives: drivesReducer },
  });
}

describe('drivesSlice', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('loads drives and jobs on fetchDrivesAndJobs', async () => {
    const mockDrives = [{ id: 1, company: 'Amazon', role: 'SDE-1', status: 'Approved' }];
    const mockJobs = [{ id: 1, company: 'Google India', role: 'SDE I' }];

    vi.spyOn(api, 'apiRequest')
      .mockResolvedValueOnce(mockDrives)
      .mockResolvedValueOnce(mockJobs);

    const store = createTestStore();
    await store.dispatch(fetchDrivesAndJobs());

    expect(selectDrives(store.getState())).toEqual(mockDrives);
    expect(selectJobs(store.getState())).toEqual(mockJobs);
  });

  it('creates a recruiter drive with Pending status and strips client id', async () => {
    const created = { id: 10, company: 'AWS', role: 'Cloud Dev', status: 'Pending', registered: 0 };
    const spy = vi.spyOn(api, 'apiRequest').mockResolvedValueOnce(created);

    const store = createTestStore();
    await store.dispatch(createRecruiterDrive({ id: 999999, company: 'AWS', role: 'Cloud Dev' }));

    expect(spy).toHaveBeenCalledWith('/drives', {
      method: 'POST',
      body: JSON.stringify({ company: 'AWS', role: 'Cloud Dev', status: 'Pending', registered: 0 }),
    });
    expect(selectDrives(store.getState())).toEqual([created]);
    expect(selectJobs(store.getState())).toEqual([]);
  });

  it('syncs an approved admin drive into jobs and removes it when revoked', async () => {
    const createdDrive = { id: 4, company: 'Stripe', role: 'Backend Engineer', status: 'Approved', registered: 0 };
    const createdJob = { id: 7, sourceDriveId: 4, company: 'Stripe', role: 'Backend Engineer' };
    const revokedDrive = { ...createdDrive, status: 'Rejected' };

    const spy = vi.spyOn(api, 'apiRequest')
      .mockResolvedValueOnce(createdDrive)
      .mockResolvedValueOnce(createdJob)
      .mockResolvedValueOnce(revokedDrive)
      .mockResolvedValueOnce(null);

    const store = createTestStore();
    await store.dispatch(adminAddDrive({ company: 'Stripe', role: 'Backend Engineer' }));

    expect(selectDrives(store.getState())).toEqual([createdDrive]);
    expect(selectJobs(store.getState())).toEqual([createdJob]);

    await store.dispatch(updateDriveStatus({ id: 4, status: 'Rejected' }));

    expect(spy).toHaveBeenLastCalledWith('/jobs/7', { method: 'DELETE' });
    expect(selectDrives(store.getState())[0].status).toBe('Rejected');
    expect(selectJobs(store.getState())).toEqual([]);
  });
});
