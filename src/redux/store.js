import { configureStore } from '@reduxjs/toolkit';
import applicationsReducer from './slices/applicationsSlice';
import drivesReducer from './slices/drivesSlice';
import candidatesReducer from './slices/candidatesSlice';
import studentsReducer from './slices/studentsSlice';

export const store = configureStore({
  reducer: {
    applications: applicationsReducer,
    drives: drivesReducer,
    candidates: candidatesReducer,
    students: studentsReducer,
  },
});

export default store;
