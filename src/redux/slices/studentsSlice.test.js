import { describe, it, expect, vi, beforeEach } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import studentsReducer, {
  fetchStudents,
  toggleStudentVerification,
  selectStudents,
} from './studentsSlice';
import * as api from '../../services/api';

function createTestStore() {
  return configureStore({
    reducer: { students: studentsReducer },
  });
}

describe('studentsSlice', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('fetches students and toggles verification status via PATCH', async () => {
    const initialStudents = [
      { id: 4, name: 'Vikram Singh', rollNo: '2024ECE088', status: 'Pending Review' },
    ];
    const verifiedStudent = { ...initialStudents[0], status: 'Verified' };

    const spy = vi.spyOn(api, 'apiRequest')
      .mockResolvedValueOnce(initialStudents)
      .mockResolvedValueOnce(verifiedStudent);

    const store = createTestStore();
    await store.dispatch(fetchStudents());
    await store.dispatch(toggleStudentVerification(4));

    expect(spy).toHaveBeenLastCalledWith('/students/4', {
      method: 'PATCH',
      body: JSON.stringify({ status: 'Verified' }),
    });
    expect(selectStudents(store.getState())[0].status).toBe('Verified');
  });
});
