import { createSlice, PayloadAction } from '@reduxjs/toolkit';

type SortField = 'name' | 'height' | 'mass' | 'birth_year';
type SortOrder = 'asc' | 'desc';

interface FiltersState {
  searchQuery: string;
  sortField: SortField;
  sortOrder: SortOrder;
}

const initialState: FiltersState = {
  searchQuery: '',
  sortField: 'name',
  sortOrder: 'asc',
};

const filtersSlice = createSlice({
  name: 'filters',
  initialState,
  reducers: {
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },
    setSortField: (state, action: PayloadAction<SortField>) => {
      state.sortField = action.payload;
    },
    setSortOrder: (state, action: PayloadAction<SortOrder>) => {
      state.sortOrder = action.payload;
    },
    toggleSortOrder: (state) => {
      state.sortOrder = state.sortOrder === 'asc' ? 'desc' : 'asc';
    },
  },
});

export const { setSearchQuery, setSortField, setSortOrder, toggleSortOrder } = filtersSlice.actions;
export default filtersSlice.reducer;
