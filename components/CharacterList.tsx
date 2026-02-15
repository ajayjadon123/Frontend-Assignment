'use client';

import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Checkbox,
  Chip,
  IconButton,
  Collapse,
  Box,
  Typography,
  Skeleton,
  CircularProgress,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '@/store/store';
import { toggleCharacterSelection, fetchCharacterDetailsAsync } from '@/store/slices/charactersSlice';
import { toggleCardExpansion } from '@/store/slices/uiSlice';
import { Character } from '@/types';
import { CharacterWithDetails } from '@/lib/api-server';
import { useEffect, useState, useMemo, useCallback, memo } from 'react';
import { formatTimeAgo } from '@/utils/timeUtils';

interface CharacterListProps {
  characters: (Character | CharacterWithDetails)[];
}

const CharacterList = memo(function CharacterList({ characters }: CharacterListProps) {
  const dispatch = useDispatch<AppDispatch>();
  const { selectedCharacters } = useSelector((state: RootState) => state.characters);
  const { expandedCards } = useSelector((state: RootState) => state.ui);

  // Calculate selection state for header checkbox
  const visibleCharacterUrls = useMemo(
    () => characters.map(char => char.url),
    [characters]
  );

  const selectedVisibleCount = useMemo(
    () => visibleCharacterUrls.filter(url => selectedCharacters.includes(url)).length,
    [visibleCharacterUrls, selectedCharacters]
  );

  const allVisibleSelected = useMemo(
    () => visibleCharacterUrls.length > 0 && selectedVisibleCount === visibleCharacterUrls.length,
    [visibleCharacterUrls.length, selectedVisibleCount]
  );

  const someVisibleSelected = useMemo(
    () => selectedVisibleCount > 0 && selectedVisibleCount < visibleCharacterUrls.length,
    [selectedVisibleCount, visibleCharacterUrls.length]
  );

  // Handle header checkbox click - select/deselect all visible characters
  const handleSelectAll = useCallback(() => {
    if (allVisibleSelected) {
      // Deselect all visible characters
      visibleCharacterUrls.forEach(url => {
        if (selectedCharacters.includes(url)) {
          dispatch(toggleCharacterSelection(url));
        }
      });
    } else {
      // Select all visible characters
      visibleCharacterUrls.forEach(url => {
        if (!selectedCharacters.includes(url)) {
          dispatch(toggleCharacterSelection(url));
        }
      });
    }
  }, [allVisibleSelected, visibleCharacterUrls, selectedCharacters, dispatch]);

  return (
    <TableContainer 
      component={Paper}
      sx={{
        maxWidth: '100%',
        overflowX: 'auto',
        '& .MuiTable-root': {
          minWidth: 650,
        }
      }}
    >
      <Table stickyHeader>
        <TableHead>
          <TableRow>
            <TableCell padding="checkbox" sx={{ minWidth: 48 }}>
              <Checkbox
                checked={allVisibleSelected}
                indeterminate={someVisibleSelected}
                onChange={handleSelectAll}
                inputProps={{
                  'aria-label': 'select all characters',
                }}
              />
            </TableCell>
            <TableCell sx={{ minWidth: 120 }}>Name</TableCell>
            <TableCell sx={{ minWidth: 100, display: { xs: 'none', md: 'table-cell' } }}>Species</TableCell>
            <TableCell sx={{ minWidth: 120, display: { xs: 'none', lg: 'table-cell' } }}>Homeworld</TableCell>
            <TableCell sx={{ minWidth: 80 }}>Height</TableCell>
            <TableCell sx={{ minWidth: 80 }}>Mass</TableCell>
            <TableCell sx={{ minWidth: 100, display: { xs: 'none', sm: 'table-cell' } }}>Birth Year</TableCell>
            <TableCell sx={{ minWidth: 60 }}>Films</TableCell>
            <TableCell sx={{ minWidth: 80, display: { xs: 'none', md: 'table-cell' } }}>Vehicles</TableCell>
            <TableCell sx={{ minWidth: 90, display: { xs: 'none', md: 'table-cell' } }}>Starships</TableCell>
            <TableCell sx={{ minWidth: 100, display: { xs: 'none', lg: 'table-cell' } }}>Updated</TableCell>
            <TableCell sx={{ minWidth: 80 }}>Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {characters.map((character) => (
            <CharacterListRow key={character.url} character={character} />
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
});

export default CharacterList;

const CharacterListRow = memo(function CharacterListRow({ character }: { character: Character | CharacterWithDetails }) {
  const dispatch = useDispatch<AppDispatch>();
  const { selectedCharacters } = useSelector((state: RootState) => state.characters);
  const { expandedCards } = useSelector((state: RootState) => state.ui);
  
  // Memoize selectors
  const isSelected = useMemo(
    () => selectedCharacters.includes(character.url),
    [selectedCharacters, character.url]
  );
  const isExpanded = useMemo(
    () => expandedCards.includes(character.url),
    [expandedCards, character.url]
  );
  
  const [details, setDetails] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [loadingHomeworld, setLoadingHomeworld] = useState(false);

  // Get pre-fetched data from server-side rendering
  const ssrHomeworldName = (character as CharacterWithDetails).homeworldName;
  const ssrSpeciesName = (character as CharacterWithDetails).speciesName;

  // Fetch homeworld if not available from SSR (but don't wait for expand)
  useEffect(() => {
    // Only fetch if:
    // 1. We don't have SSR homeworld data
    // 2. We have a homeworld URL
    // 3. We don't already have homeworld in details
    // 4. Row is not expanded (to avoid double fetch)
    const needsHomeworld = !ssrHomeworldName && 
                           character.homeworld && 
                           !details?.homeworld?.name &&
                           !isExpanded;
    
    if (needsHomeworld) {
      // Fetch character details (includes homeworld)
      setLoadingHomeworld(true);
      dispatch(fetchCharacterDetailsAsync(character))
        .unwrap()
        .then((result) => {
          setDetails((prev: any) => ({
            ...prev,
            homeworld: result.details.homeworld,
          }));
          setLoadingHomeworld(false);
        })
        .catch(() => {
          setLoadingHomeworld(false);
          // Silently fail - will show "Unknown"
        });
    }
  }, [ssrHomeworldName, character.homeworld, character, details, isExpanded, dispatch]);

  // Fetch full details when expanded
  useEffect(() => {
    if (isExpanded && !details) {
      setLoading(true);
      dispatch(fetchCharacterDetailsAsync(character))
        .unwrap()
        .then((result) => {
          setDetails(result.details);
          setLoading(false);
        })
        .catch(() => setLoading(false));
    }
  }, [isExpanded, character, details, dispatch]);

  // Memoize computed values
  const displaySpeciesName = useMemo(
    () => {
      if (ssrSpeciesName && ssrSpeciesName.trim() !== '' && ssrSpeciesName !== 'Unknown') {
        return ssrSpeciesName;
      }
      return details?.species?.names?.[0] || 'Unknown';
    },
    [ssrSpeciesName, details]
  );
  
  const displayHomeworldName = useMemo(
    () => {
      // Prioritize SSR data, then expanded details
      if (ssrHomeworldName && ssrHomeworldName.trim() !== '' && ssrHomeworldName !== 'Unknown') {
        return ssrHomeworldName;
      }
      if (details?.homeworld?.name) {
        return details.homeworld.name;
      }
      // Return null if loading, "Unknown" if no URL
      return null;
    },
    [ssrHomeworldName, details]
  );
  
  const showHomeworldLoading = useMemo(
    () => loadingHomeworld && !displayHomeworldName && !!character.homeworld,
    [loadingHomeworld, displayHomeworldName, character.homeworld]
  );

  // Memoize callbacks
  const handleCheckboxChange = useCallback(() => {
    dispatch(toggleCharacterSelection(character.url));
  }, [dispatch, character.url]);

  const handleToggleExpand = useCallback(() => {
    dispatch(toggleCardExpansion(character.url));
  }, [dispatch, character.url]);

  return (
    <>
      <TableRow>
        <TableCell padding="checkbox">
          <Checkbox
            checked={isSelected}
            onChange={handleCheckboxChange}
            sx={{ 
              padding: { xs: '4px', sm: '9px' }
            }}
          />
        </TableCell>
        <TableCell sx={{ 
          fontSize: { xs: '0.875rem', sm: '1rem' },
          fontWeight: 600
        }}>
          {character.name}
        </TableCell>
        <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>
          <Chip 
            label={displaySpeciesName} 
            size="small"
            sx={{ fontSize: '0.75rem' }}
          />
        </TableCell>
        <TableCell sx={{ display: { xs: 'none', lg: 'table-cell' }, fontSize: { xs: '0.875rem', sm: '1rem' } }}>
          {showHomeworldLoading ? (
            <Box display="flex" alignItems="center" gap={1}>
              <Skeleton variant="text" width={100} height={20} />
              <CircularProgress size={16} />
            </Box>
          ) : displayHomeworldName ? (
            displayHomeworldName
          ) : (
            'Unknown'
          )}
        </TableCell>
        <TableCell sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>{character.height}</TableCell>
        <TableCell sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>{character.mass}</TableCell>
        <TableCell sx={{ display: { xs: 'none', sm: 'table-cell' }, fontSize: { xs: '0.875rem', sm: '1rem' } }}>
          {character.birth_year}
        </TableCell>
        <TableCell sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>{character.films?.length || 0}</TableCell>
        <TableCell sx={{ display: { xs: 'none', md: 'table-cell' }, fontSize: { xs: '0.875rem', sm: '1rem' } }}>
          {character.vehicles?.length || 0}
        </TableCell>
        <TableCell sx={{ display: { xs: 'none', md: 'table-cell' }, fontSize: { xs: '0.875rem', sm: '1rem' } }}>
          {character.starships?.length || 0}
        </TableCell>
        <TableCell sx={{ display: { xs: 'none', lg: 'table-cell' }, fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
          {formatTimeAgo(character.edited)}
        </TableCell>
        <TableCell>
          <IconButton
            size="small"
            onClick={handleToggleExpand}
            sx={{ 
              padding: { xs: '4px', sm: '8px' }
            }}
          >
            {isExpanded ? <ExpandLessIcon fontSize="small" /> : <ExpandMoreIcon fontSize="small" />}
          </IconButton>
        </TableCell>
      </TableRow>
      <TableRow>
        <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={12}>
          <Collapse in={isExpanded} timeout="auto" unmountOnExit>
            <Box sx={{ margin: 2 }}>
              {loading ? (
                <Box>
                  <Box display="flex" alignItems="center" gap={2} mb={2}>
                    <CircularProgress size={24} />
                    <Typography variant="body2" color="text.secondary">
                      Loading character details...
                    </Typography>
                  </Box>
                  <Skeleton variant="text" width="100%" height={24} sx={{ mb: 1 }} />
                  <Skeleton variant="text" width="80%" height={24} sx={{ mb: 1 }} />
                  <Skeleton variant="text" width="90%" height={24} />
                </Box>
              ) : details ? (
                <Box>
                  <Typography variant="subtitle2" gutterBottom>
                    Films: {details.films?.names?.join(', ') || 'None'}
                  </Typography>
                  <Typography variant="subtitle2" gutterBottom>
                    Vehicles: {details.vehicles?.names?.join(', ') || 'None'}
                  </Typography>
                  <Typography variant="subtitle2" gutterBottom>
                    Starships: {details.starships?.names?.join(', ') || 'None'}
                  </Typography>
                </Box>
              ) : null}
            </Box>
          </Collapse>
        </TableCell>
      </TableRow>
    </>
  );
});
