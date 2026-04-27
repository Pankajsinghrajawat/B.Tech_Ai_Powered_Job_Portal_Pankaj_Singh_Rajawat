import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import jobsReducer from './slices/jobsSlice';
import resumesReducer from './slices/resumesSlice';
import applicationsReducer from './slices/applicationsSlice';
import adminReducer from './slices/adminSlice';

const store = configureStore({
  reducer: {
    auth: authReducer,
    jobs: jobsReducer,
    resumes: resumesReducer,
    applications: applicationsReducer,
    admin: adminReducer
  }
});

export default store;
