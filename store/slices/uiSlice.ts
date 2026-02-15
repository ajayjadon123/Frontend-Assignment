import { createSlice, PayloadAction } from '@reduxjs/toolkit';

type ViewMode = 'card' | 'list';

interface UIState {
  viewMode: ViewMode;
  sidebarOpen: boolean;
  expandedCards: string[];
}

const initialState: UIState = {
  viewMode: 'card',
  sidebarOpen: false,
  expandedCards: [],
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setViewMode: (state, action: PayloadAction<ViewMode>) => {
      state.viewMode = action.payload;
    },
    toggleSidebar: (state) => {
      state.sidebarOpen = !state.sidebarOpen;
    },
    toggleCardExpansion: (state, action: PayloadAction<string>) => {
      const index = state.expandedCards.indexOf(action.payload);
      if (index > -1) {
        state.expandedCards.splice(index, 1);
      } else {
        state.expandedCards.push(action.payload);
      }
    },
  },
});

export const { setViewMode, toggleSidebar, toggleCardExpansion } = uiSlice.actions;
export default uiSlice.reducer;
