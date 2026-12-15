import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { apiRequest } from '../../services/api';
import { applyToJob } from './applicationsSlice';

export const fetchCandidates = createAsyncThunk('candidates/fetchAll', async () => {
  return apiRequest('/candidates');
});

export const addCandidate = createAsyncThunk('candidates/addCandidate', async (candidatePayload) => {
  const { id: _ignored, ...rest } = candidatePayload;
  return apiRequest('/candidates', {
    method: 'POST',
    body: JSON.stringify(rest),
  });
});

export const updateCandidateStatus = createAsyncThunk(
  'candidates/updateCandidateStatus',
  async ({ id, status }) => {
    return apiRequest(`/candidates/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  }
);

const initialState = {
  candidates: [],
  status: 'idle',
  error: null,
};

export const candidatesSlice = createSlice({
  name: 'candidates',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCandidates.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchCandidates.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.candidates = action.payload;
      })
      .addCase(fetchCandidates.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message;
      })
      .addCase(addCandidate.fulfilled, (state, action) => {
        state.candidates.unshift(action.payload);
      })
      .addCase(updateCandidateStatus.fulfilled, (state, action) => {
        const idx = state.candidates.findIndex((c) => c.id === action.payload.id);
        if (idx !== -1) {
          state.candidates[idx] = action.payload;
        }
      })
      .addCase(applyToJob.fulfilled, (state, action) => {
        if (action.payload.candidate) {
          state.candidates.unshift(action.payload.candidate);
        }
      });
  },
});

export const selectCandidates = (state) => state.candidates.candidates;

export default candidatesSlice.reducer;
