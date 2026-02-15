'use client';

import { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Box, Grid, CircularProgress, Alert, Pagination, Typography } from '@mui/material';
import { AppDispatch, RootState } from '@/store/store';
import { fetchCharactersAsync, setCurrentPage } from '@/store/slices/charactersSlice';
import CharacterCard from './CharacterCard';
import CharacterList from './CharacterList';
import { Character } from '@/types';

const API_BASE_URL = 'https://swapi.py4e.com/api/people/';

export default function CharacterDirectory() {
  const dispatch = useDispatch<AppDispatch>();
  const { characters, loading, error, next, previous, totalCount, currentPage } = useSelector(
    (state: RootState) => state.characters
  );
  const { viewMode } = useSelector((state: RootState) => state.ui);
  const { searchQuery, sortField, sortOrder } = useSelector((state: RootState) => state.filters);

  useEffect(() => {
    dispatch(fetchCharactersAsync(API_BASE_URL));
  }, [dispatch]);

  const filteredAndSortedCharacters = useMemo(() => {
    let filtered = [...characters];

    // Apply search filter
    if (searchQuery) {
      filtered = filtered.filter((char) =>
        char.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Apply sorting
    filtered.sort((a, b) => {
      let aValue: string | number = a[sortField];
      let bValue: string | number = b[sortField];

      // Handle numeric fields
      if (sortField === 'height' || sortField === 'mass') {
        const aStr = String(aValue);
        const bStr = String(bValue);
        aValue = aStr === 'unknown' ? 0 : parseInt(aStr, 10);
        bValue = bStr === 'unknown' ? 0 : parseInt(bStr, 10);
      }

      // Handle birth_year (remove BBY/ABY and convert)
      if (sortField === 'birth_year') {
        const aStr = String(aValue);
        const bStr = String(bValue);
        const aNum = parseFloat(aStr.replace('BBY', '').replace('ABY', ''));
        const bNum = parseFloat(bStr.replace('BBY', '').replace('ABY', ''));
        aValue = isNaN(aNum) ? 0 : aNum;
        bValue = isNaN(bNum) ? 0 : bNum;
      }

      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : aValue < bValue ? -1 : 0;
      } else {
        return aValue < bValue ? 1 : aValue > bValue ? -1 : 0;
      }
    });

    return filtered;
  }, [characters, searchQuery, sortField, sortOrder]);

  const handlePageChange = (event: React.ChangeEvent<unknown>, page: number) => {
    dispatch(setCurrentPage(page));
    let url = API_BASE_URL;
    if (page > 1) {
      url = `${API_BASE_URL}?page=${page}`;
    }
    dispatch(fetchCharactersAsync(url));
  };

  const calculatePageCount = () => {
    return Math.ceil(totalCount / 10);
  };

  const getDisplayRange = () => {
    if (filteredAndSortedCharacters.length === 0) {
      return { start: 0, end: 0 };
    }
    const start = (currentPage - 1) * 10 + 1;
    const end = Math.min(currentPage * 10, totalCount);
    return { start, end };
  };

  if (loading && characters.length === 0) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ mt: 2 }}>
        {error}
      </Alert>
    );
  }

  const { start, end } = getDisplayRange();

  return (
    <Box sx={{ px: { xs: 1, sm: 0 } }}>
      <Box 
        display="flex" 
        justifyContent="space-between" 
        alignItems="center" 
        mb={{ xs: 2, sm: 3 }}
        flexWrap="wrap"
        gap={1}
      >
        <Typography 
          variant="body1" 
          color="text.secondary"
          sx={{ 
            fontSize: { xs: '0.875rem', sm: '1rem' },
            width: { xs: '100%', sm: 'auto' },
            textAlign: { xs: 'center', sm: 'left' }
          }}
        >
          Showing {start}–{end} of {totalCount} characters
        </Typography>
      </Box>

      {viewMode === 'card' ? (
        <Grid container spacing={{ xs: 2, sm: 3 }}>
          {filteredAndSortedCharacters.map((character) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={character.url}>
              <CharacterCard character={character} />
            </Grid>
          ))}
        </Grid>
      ) : (
        <CharacterList characters={filteredAndSortedCharacters} />
      )}

      {filteredAndSortedCharacters.length === 0 && !loading && (
        <Alert severity="info" sx={{ mt: 2 }}>
          No characters found matching your search criteria.
        </Alert>
      )}

      <Box 
        display="flex" 
        justifyContent="center" 
        mt={{ xs: 3, sm: 4 }}
        sx={{ 
          '& .MuiPagination-root': {
            '& .MuiPaginationItem-root': {
              fontSize: { xs: '0.875rem', sm: '1rem' },
              minWidth: { xs: 32, sm: 40 },
              height: { xs: 32, sm: 40 }
            }
          }
        }}
      >
        <Pagination
          count={calculatePageCount()}
          page={currentPage}
          onChange={handlePageChange}
          color="primary"
          size="large"
          siblingCount={0}
          boundaryCount={1}
        />
      </Box>
    </Box>
  );
}
