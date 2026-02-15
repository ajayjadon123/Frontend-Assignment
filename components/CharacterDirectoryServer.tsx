'use client';

import { useEffect, useMemo, useCallback, memo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Box, Grid, Alert, Pagination, Typography, CircularProgress, Skeleton } from '@mui/material';
import { AppDispatch, RootState } from '@/store/store';
import { setCharacters, setCurrentPage, setPagination } from '@/store/slices/charactersSlice';
import { fetchCharactersAsync } from '@/store/slices/charactersSlice';
import CharacterCard from './CharacterCard';
import CharacterList from './CharacterList';
import { CharacterWithDetails } from '@/lib/api-server';

const API_BASE_URL = 'https://swapi.py4e.com/api/people/';

interface CharacterDirectoryServerProps {
  initialData: {
    characters: CharacterWithDetails[];
    count: number;
    next: string | null;
    previous: string | null;
  };
}

const CharacterDirectoryServer = memo(function CharacterDirectoryServer({ initialData }: CharacterDirectoryServerProps) {
  const dispatch = useDispatch<AppDispatch>();
  const { characters, currentPage, totalCount, loading } = useSelector(
    (state: RootState) => state.characters
  );
  const { viewMode } = useSelector((state: RootState) => state.ui);
  const { searchQuery, sortField, sortOrder } = useSelector((state: RootState) => state.filters);

  // Initialize Redux store with server-side data (only once)
  useEffect(() => {
    if (initialData.characters.length > 0) {
      dispatch(setCharacters(initialData.characters));
      dispatch(setPagination({
        count: initialData.count,
        next: initialData.next,
        previous: initialData.previous,
      }));
    }
  }, [dispatch]); // Only run once on mount

  // Use Redux state if available, otherwise fall back to initialData
  // Always prefer initialData for SSR properties (homeworldName, speciesName)
  const displayCharacters = useMemo(() => {
    if (characters.length > 0) {
      // Merge Redux characters with initialData to preserve SSR properties
      return characters.map(char => {
        const ssrChar = initialData.characters.find(c => c.url === char.url);
        return ssrChar ? { ...char, ...ssrChar } : char;
      });
    }
    return initialData.characters;
  }, [characters, initialData.characters]);
  
  const displayCount = totalCount > 0 ? totalCount : initialData.count;

  const filteredAndSortedCharacters = useMemo(() => {
    let filtered = [...displayCharacters];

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
  }, [displayCharacters, searchQuery, sortField, sortOrder]);

  // Memoize callbacks
  const handlePageChange = useCallback(async (event: React.ChangeEvent<unknown>, page: number) => {
    dispatch(setCurrentPage(page));
    const url = page > 1 ? `${API_BASE_URL}?page=${page}` : API_BASE_URL;
    await dispatch(fetchCharactersAsync(url));
  }, [dispatch]);

  // Memoize computed values
  const pageCount = useMemo(() => Math.ceil(displayCount / 10), [displayCount]);
  
  const displayRange = useMemo(() => {
    if (filteredAndSortedCharacters.length === 0) {
      return { start: 0, end: 0 };
    }
    const start = (currentPage - 1) * 10 + 1;
    const end = Math.min(currentPage * 10, displayCount);
    return { start, end };
  }, [filteredAndSortedCharacters.length, currentPage, displayCount]);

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
          Showing {displayRange.start}–{displayRange.end} of {displayCount} characters
        </Typography>
      </Box>

      {loading && filteredAndSortedCharacters.length === 0 ? (
        // Show skeleton loaders when loading initial data
        viewMode === 'card' ? (
          <Grid container spacing={{ xs: 2, sm: 3 }}>
            {[...Array(8)].map((_, index) => (
              <Grid item xs={12} sm={6} md={4} lg={3} key={`skeleton-${index}`}>
                <Box sx={{ p: 2 }}>
                  <Skeleton variant="rectangular" height={200} sx={{ mb: 2, borderRadius: 1 }} />
                  <Skeleton variant="text" width="60%" height={32} sx={{ mb: 1 }} />
                  <Skeleton variant="text" width="40%" height={24} sx={{ mb: 1 }} />
                  <Skeleton variant="text" width="80%" height={20} />
                  <Skeleton variant="text" width="70%" height={20} />
                </Box>
              </Grid>
            ))}
          </Grid>
        ) : (
          <Box sx={{ width: '100%' }}>
            <Skeleton variant="rectangular" height={400} sx={{ borderRadius: 1 }} />
          </Box>
        )
      ) : (
        <>
          {viewMode === 'card' ? (
            <Grid container spacing={{ xs: 2, sm: 3 }} alignItems="flex-start">
              {filteredAndSortedCharacters.map((character) => (
                <Grid item xs={12} sm={6} md={4} lg={3} key={character.url}>
                  <CharacterCard character={character} />
                </Grid>
              ))}
            </Grid>
          ) : (
            <CharacterList characters={filteredAndSortedCharacters} />
          )}
          {loading && filteredAndSortedCharacters.length > 0 && (
            <Box 
              display="flex" 
              justifyContent="center" 
              alignItems="center" 
              py={4}
              sx={{ position: 'relative' }}
            >
              <CircularProgress size={40} />
              <Typography 
                variant="body2" 
                color="text.secondary" 
                sx={{ ml: 2 }}
              >
                Loading more characters...
              </Typography>
            </Box>
          )}
        </>
      )}

      {filteredAndSortedCharacters.length === 0 && !loading && (
        <Alert severity="info" sx={{ mt: 2 }}>
          {searchQuery 
            ? `No characters found matching "${searchQuery}"`
            : 'No characters found matching your search criteria.'}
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
          count={pageCount}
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
});

export default CharacterDirectoryServer;
