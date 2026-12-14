import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { apiRequest } from '../../services/api';

function mapDriveToJob(drive) {
  return {
    sourceDriveId: drive.id,
    role: drive.role,
    company: drive.company,
    location: drive.location || 'On-Campus',
    salary: drive.ctc || drive.salary || 'Competitive',
    deadline: drive.date || drive.deadline || 'Rolling Basis',
    category: drive.category || 'Software',
    tags: drive.tags || ['Campus Drive', 'Approved'],
    type: drive.type || 'Full-time',
    logoLetter: drive.logoLetter || (drive.company ? drive.company[0].toUpperCase() : 'C'),
    logoBg: drive.logoBg || 'bg-emerald-50 text-emerald-600',
    eligibility: drive.eligibility || 'All Eligible Students',
    description:
      drive.description ||
      `Campus placement drive scheduled by ${drive.company} for the ${drive.role} position. Package: ${drive.ctc || drive.salary || 'Competitive'}.`,
  };
}

export const fetchDrivesAndJobs = createAsyncThunk('drives/fetchAll', async () => {
  const [drives, jobs] = await Promise.all([
    apiRequest('/drives'),
    apiRequest('/jobs'),
  ]);
  return { drives, jobs };
});

export const createRecruiterDrive = createAsyncThunk(
  'drives/createRecruiterDrive',
  async (drivePayload) => {
    const { id: _ignored, ...rest } = drivePayload;
    const payload = {
      ...rest,
      status: 'Pending',
      registered: 0,
    };
    return apiRequest('/drives', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }
);

export const adminAddDrive = createAsyncThunk(
  'drives/adminAddDrive',
  async (drivePayload) => {
    const { id: _ignored, ...rest } = drivePayload;
    const payload = {
      ...rest,
      status: rest.status || 'Approved',
      registered: rest.registered || 0,
    };
    const createdDrive = await apiRequest('/drives', {
      method: 'POST',
      body: JSON.stringify(payload),
    });

    let createdJob = null;
    if (createdDrive.status === 'Approved') {
      const jobPayload = mapDriveToJob({
        ...createdDrive,
        tags: createdDrive.tags || ['On-Campus', 'Direct Drive'],
        logoBg: createdDrive.logoBg || 'bg-purple-50 text-purple-600',
      });
      createdJob = await apiRequest('/jobs', {
        method: 'POST',
        body: JSON.stringify(jobPayload),
      });
    }

    return { drive: createdDrive, job: createdJob };
  }
);

export const updateDriveStatus = createAsyncThunk(
  'drives/updateDriveStatus',
  async ({ id, status }, { getState }) => {
    const updatedDrive = await apiRequest(`/drives/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });

    const existingJobs = getState().drives.jobs;
    let createdJob = null;
    let removedJobId = null;

    if (status === 'Approved') {
      const alreadyInJobs = existingJobs.some(
        (j) => j.sourceDriveId === id || (j.company === updatedDrive.company && j.role === updatedDrive.role)
      );
      if (!alreadyInJobs) {
        const jobPayload = mapDriveToJob(updatedDrive);
        createdJob = await apiRequest('/jobs', {
          method: 'POST',
          body: JSON.stringify(jobPayload),
        });
      }
    } else if (status === 'Pending' || status === 'Rejected') {
      const matchingJob = existingJobs.find(
        (j) => j.sourceDriveId === id || (j.company === updatedDrive.company && j.role === updatedDrive.role)
      );
      if (matchingJob) {
        await apiRequest(`/jobs/${matchingJob.id}`, { method: 'DELETE' }).catch(() => null);
        removedJobId = matchingJob.id;
      }
    }

    return { drive: updatedDrive, job: createdJob, removedJobId };
  }
);

const initialState = {
  drives: [],
  jobs: [],
  status: 'idle',
  error: null,
};

export const drivesSlice = createSlice({
  name: 'drives',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchDrivesAndJobs.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchDrivesAndJobs.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.drives = action.payload.drives;
        state.jobs = action.payload.jobs;
      })
      .addCase(fetchDrivesAndJobs.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message;
      })
      .addCase(createRecruiterDrive.fulfilled, (state, action) => {
        state.drives.unshift(action.payload);
      })
      .addCase(adminAddDrive.fulfilled, (state, action) => {
        state.drives.unshift(action.payload.drive);
        if (action.payload.job) {
          state.jobs.unshift(action.payload.job);
        }
      })
      .addCase(updateDriveStatus.fulfilled, (state, action) => {
        const { drive, job, removedJobId } = action.payload;
        const idx = state.drives.findIndex((d) => d.id === drive.id);
        if (idx !== -1) {
          state.drives[idx] = drive;
        }
        if (job) {
          state.jobs.unshift(job);
        }
        if (removedJobId !== null) {
          state.jobs = state.jobs.filter((j) => j.id !== removedJobId);
        }
      });
  },
});

export const selectDrives = (state) => state.drives.drives;
export const selectJobs = (state) => state.drives.jobs;
export const selectDrivesStatus = (state) => state.drives.status;

export default drivesSlice.reducer;
