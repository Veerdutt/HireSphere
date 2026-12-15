import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { apiRequest } from '../../services/api';

function formatAppliedDate() {
  return new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
}

export const fetchApplications = createAsyncThunk('applications/fetchAll', async () => {
  return apiRequest('/applications');
});

export const applyToJob = createAsyncThunk('applications/applyToJob', async (job) => {
  const appliedDate = formatAppliedDate();
  const appPayload = {
    appliedJobId: job.id,
    company: job.company,
    role: job.role,
    appliedDate,
    status: 'Applied',
    nextStep: 'Application Screening',
    salary: job.salary || job.ctc || 'Competitive',
    logoLetter: job.logoLetter || (job.company ? job.company[0] : 'C'),
    logoBg: job.logoBg || 'bg-blue-50 text-blue-600',
  };

  const createdApp = await apiRequest('/applications', {
    method: 'POST',
    body: JSON.stringify(appPayload),
  });

  // Also add the applicant to /candidates so Recruiters see new applications immediately
  let createdCandidate = null;
  try {
    const savedUser = JSON.parse(localStorage.getItem('hiresphere_user') || 'null');
    if (!savedUser || savedUser.role === 'Student') {
      const candidatePayload = {
        name: savedUser?.name || 'Arjun Mehta',
        email: savedUser?.email || 'arjun.student@hiresphere.edu',
        college: savedUser?.organization || 'Chitkara University',
        branch: savedUser?.branch || 'CSE',
        cgpa: Number(savedUser?.cgpa) || 8.5,
        role: job.role,
        status: 'Applied',
        appliedDate,
        matchScore: 90,
        skills: job.tags || ['React', 'JavaScript', 'Problem Solving'],
      };
      createdCandidate = await apiRequest('/candidates', {
        method: 'POST',
        body: JSON.stringify(candidatePayload),
      });
    }
  } catch {
    // Candidate sync is best-effort; application was already saved
  }

  return { application: createdApp, jobId: job.id, candidate: createdCandidate };
});

export const withdrawApplication = createAsyncThunk(
  'applications/withdrawApplication',
  async (applicationId) => {
    await apiRequest(`/applications/${applicationId}`, { method: 'DELETE' });
    return applicationId;
  }
);

export const updateApplicationStatus = createAsyncThunk(
  'applications/updateApplicationStatus',
  async ({ id, status, nextStep }) => {
    const patch = {};
    if (status) patch.status = status;
    if (nextStep) patch.nextStep = nextStep;
    return apiRequest(`/applications/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    });
  }
);

const initialState = {
  applications: [],
  appliedJobIds: [],
  status: 'idle',
  error: null,
};

export const applicationsSlice = createSlice({
  name: 'applications',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchApplications.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchApplications.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.applications = action.payload;
        state.appliedJobIds = action.payload
          .map((app) => app.appliedJobId)
          .filter((id) => id !== null && id !== undefined);
      })
      .addCase(fetchApplications.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message;
      })
      .addCase(applyToJob.fulfilled, (state, action) => {
        const { application, jobId } = action.payload;
        state.applications.unshift(application);
        if (jobId !== undefined && !state.appliedJobIds.includes(jobId)) {
          state.appliedJobIds.push(jobId);
        }
      })
      .addCase(withdrawApplication.fulfilled, (state, action) => {
        const removed = state.applications.find((app) => app.id === action.payload);
        state.applications = state.applications.filter((app) => app.id !== action.payload);
        if (removed?.appliedJobId != null) {
          state.appliedJobIds = state.appliedJobIds.filter((id) => id !== removed.appliedJobId);
        }
      })
      .addCase(updateApplicationStatus.fulfilled, (state, action) => {
        const idx = state.applications.findIndex((a) => a.id === action.payload.id);
        if (idx !== -1) {
          state.applications[idx] = action.payload;
        }
      });
  },
});

export const selectApplications = (state) => state.applications.applications;
export const selectAppliedJobIds = (state) => state.applications.appliedJobIds;

export default applicationsSlice.reducer;
