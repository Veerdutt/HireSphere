import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { apiRequest } from '../../services/api';

export const fetchStudents = createAsyncThunk('students/fetchAll', async () => {
  return apiRequest('/students');
});

export const toggleStudentVerification = createAsyncThunk(
  'students/toggleVerification',
  async (studentId, { getState }) => {
    const student = getState().students.students.find((s) => s.id === studentId);
    const nextStatus = student?.status === 'Verified' ? 'Pending Review' : 'Verified';
    return apiRequest(`/students/${studentId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: nextStatus }),
    });
  }
);

const initialState = {
  students: [],
  status: 'idle',
  error: null,
};

export const studentsSlice = createSlice({
  name: 'students',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchStudents.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchStudents.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.students = action.payload;
      })
      .addCase(fetchStudents.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message;
      })
      .addCase(toggleStudentVerification.fulfilled, (state, action) => {
        const idx = state.students.findIndex((s) => s.id === action.payload.id);
        if (idx !== -1) {
          state.students[idx] = action.payload;
        }
      });
  },
});

export const selectStudents = (state) => state.students.students;

export default studentsSlice.reducer;
