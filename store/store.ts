import { configureStore } from '@reduxjs/toolkit';
import charactersReducer from './slices/charactersSlice';
import uiReducer from './slices/uiSlice';
import filtersReducer from './slices/filtersSlice';

export const store = configureStore({
  reducer: {
    characters: charactersReducer,
    ui: uiReducer,
    filters: filtersReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
