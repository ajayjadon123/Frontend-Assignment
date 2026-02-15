import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { fetchCharacters, fetchCharacterDetails } from '@/services/api';
import { Character, CharacterDetails, ApiResponse } from '@/types';
import { CharacterWithDetails } from '@/lib/api-server';

interface CharactersState {
  characters: (Character | CharacterWithDetails)[];
  selectedCharacters: string[];
  currentPage: number;
  totalCount: number;
  next: string | null;
  previous: string | null;
  loading: boolean;
  error: string | null;
  characterDetails: Record<string, CharacterDetails>;
  loadingDetails: Record<string, boolean>;
}

const initialState: CharactersState = {
  characters: [],
  selectedCharacters: [],
  currentPage: 1,
  totalCount: 0,
  next: null,
  previous: null,
  loading: false,
  error: null,
  characterDetails: {},
  loadingDetails: {},
};

export const fetchCharactersAsync = createAsyncThunk(
  'characters/fetchCharacters',
  async (url: string) => {
    const response = await fetchCharacters(url);
    return response;
  }
);

export const fetchCharacterDetailsAsync = createAsyncThunk(
  'characters/fetchCharacterDetails',
  async (character: Character) => {
    const details = await fetchCharacterDetails(character);
    return { characterUrl: character.url, details };
  }
);

const charactersSlice = createSlice({
  name: 'characters',
  initialState,
  reducers: {
    toggleCharacterSelection: (state, action: PayloadAction<string>) => {
      const index = state.selectedCharacters.indexOf(action.payload);
      if (index > -1) {
        state.selectedCharacters.splice(index, 1);
      } else {
        state.selectedCharacters.push(action.payload);
      }
    },
    toggleAllCharacters: (state) => {
      if (state.selectedCharacters.length === state.characters.length) {
        state.selectedCharacters = [];
      } else {
        state.selectedCharacters = state.characters.map((c) => c.url);
      }
    },
    clearSelection: (state) => {
      state.selectedCharacters = [];
    },
    setCurrentPage: (state, action: PayloadAction<number>) => {
      state.currentPage = action.payload;
    },
    setCharacters: (state, action: PayloadAction<(Character | CharacterWithDetails)[]>) => {
      state.characters = action.payload;
    },
    setPagination: (state, action: PayloadAction<{ count: number; next: string | null; previous: string | null }>) => {
      state.totalCount = action.payload.count;
      state.next = action.payload.next;
      state.previous = action.payload.previous;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCharactersAsync.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCharactersAsync.fulfilled, (state, action) => {
        state.loading = false;
        state.characters = action.payload.results;
        state.totalCount = action.payload.count;
        state.next = action.payload.next;
        state.previous = action.payload.previous;
      })
      .addCase(fetchCharactersAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch characters';
      })
      .addCase(fetchCharacterDetailsAsync.pending, (state, action) => {
        state.loadingDetails[action.meta.arg.url] = true;
      })
      .addCase(fetchCharacterDetailsAsync.fulfilled, (state, action) => {
        state.loadingDetails[action.payload.characterUrl] = false;
        state.characterDetails[action.payload.characterUrl] = action.payload.details;
      })
      .addCase(fetchCharacterDetailsAsync.rejected, (state, action) => {
        state.loadingDetails[action.meta.arg.url] = false;
      });
  },
});

export const {
  toggleCharacterSelection,
  toggleAllCharacters,
  clearSelection,
  setCurrentPage,
  setCharacters,
  setPagination,
} = charactersSlice.actions;

export default charactersSlice.reducer;
