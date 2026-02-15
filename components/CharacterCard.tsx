'use client';

import { useEffect, useState, useMemo, useCallback, memo } from 'react';
import {
  Card,
  CardContent,
  CardActions,
  Checkbox,
  Typography,
  Chip,
  Button,
  Box,
  Skeleton,
  Collapse,
  TextField,
  CircularProgress,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import AddIcon from '@mui/icons-material/Add';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '@/store/store';
import { toggleCharacterSelection, fetchCharacterDetailsAsync } from '@/store/slices/charactersSlice';
import { toggleCardExpansion } from '@/store/slices/uiSlice';
import { Character } from '@/types';
import { CharacterWithDetails } from '@/lib/api-server';
import { formatTimeAgo } from '@/utils/timeUtils';

interface CharacterCardProps {
  character: Character | CharacterWithDetails;
}

const CharacterCard = memo(function CharacterCard({ character }: CharacterCardProps) {
  const dispatch = useDispatch<AppDispatch>();
  const { selectedCharacters } = useSelector(
    (state: RootState) => state.characters
  );
  const { expandedCards } = useSelector((state: RootState) => state.ui);
  
  // Memoize selectors for better performance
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
  const [tags, setTags] = useState<string[]>([]);
  const [notes, setNotes] = useState('');

  // Memoize computed values
  // Check for SSR pre-fetched data first, then fall back to expanded details
  const ssrHomeworldName = (character as CharacterWithDetails).homeworldName;
  const ssrSpeciesName = (character as CharacterWithDetails).speciesName;
  
  const homeworldName = useMemo(
    () => {
      // Prioritize SSR data (if it exists and is not empty/Unknown), then expanded details
      if (ssrHomeworldName && ssrHomeworldName.trim() !== '' && ssrHomeworldName !== 'Unknown') {
        return ssrHomeworldName;
      }
      if (details?.homeworld?.name) {
        return details.homeworld.name;
      }
      return '';
    },
    [ssrHomeworldName, details]
  );
  
  const speciesName = useMemo(
    () => {
      if (ssrSpeciesName && ssrSpeciesName.trim() !== '' && ssrSpeciesName !== 'Unknown') {
        return ssrSpeciesName;
      }
      if (details?.species?.names?.[0]) {
        return details.species.names[0];
      }
      return 'Unknown';
    },
    [ssrSpeciesName, details]
  );
  
  // Show loading skeleton only if we're actively fetching and don't have data yet
  const showHomeworldLoading = useMemo(
    () => {
      // If we have valid SSR data or expanded details, never show loading
      if (ssrHomeworldName && ssrHomeworldName.trim() !== '' && ssrHomeworldName !== 'Unknown') {
        return false;
      }
      if (details?.homeworld?.name) {
        return false;
      }
      
      // Only show loading if we're actively fetching homeworld
      return loadingHomeworld && !!character.homeworld;
    },
    [character.homeworld, ssrHomeworldName, details, loadingHomeworld]
  );

  // Fetch homeworld if not available from SSR (but don't wait for expand)
  useEffect(() => {
    // Only fetch if:
    // 1. We don't have SSR homeworld data
    // 2. We have a homeworld URL
    // 3. We don't already have homeworld in details
    // 4. Card is not expanded (to avoid double fetch)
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

  // Memoize callbacks to prevent unnecessary re-renders
  const handleToggleExpand = useCallback(() => {
    dispatch(toggleCardExpansion(character.url));
  }, [dispatch, character.url]);

  const handleAddToList = useCallback(() => {
    dispatch(toggleCharacterSelection(character.url));
  }, [dispatch, character.url]);

  const handleCheckboxChange = useCallback(() => {
    dispatch(toggleCharacterSelection(character.url));
  }, [dispatch, character.url]);

  const handleTagDelete = useCallback((idx: number) => {
    setTags((prev) => prev.filter((_, i) => i !== idx));
  }, []);

  const handleNotesChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setNotes(e.target.value);
  }, []);

  return (
    <Card sx={{ 
      display: 'flex', 
      flexDirection: 'column',
      transition: 'transform 0.2s, box-shadow 0.2s',
      height: 'auto', // Allow each card to have its own height
      '&:hover': {
        transform: 'translateY(-4px)',
        boxShadow: 4,
      }
    }}>
      <CardContent sx={{ flexGrow: 1, p: { xs: 1.5, sm: 2 } }}>
        <Box display="flex" alignItems="flex-start" mb={2}>
          <Checkbox
            checked={isSelected}
            onChange={handleCheckboxChange}
            size="small"
            sx={{ 
              padding: { xs: '4px', sm: '9px' },
              '& .MuiSvgIcon-root': {
                fontSize: { xs: '1.25rem', sm: '1.5rem' }
              }
            }}
          />
          <Box flexGrow={1} sx={{ ml: { xs: 0.5, sm: 1 } }}>
            <Typography 
              variant="h6" 
              component="div"
              sx={{ 
                fontSize: { xs: '1rem', sm: '1.25rem' },
                fontWeight: 600,
                mb: 0.5
              }}
            >
              {character.name}
            </Typography>
            <Chip
              label={speciesName}
              size="small"
              color="primary"
              sx={{ 
                mt: 0.5,
                fontSize: { xs: '0.7rem', sm: '0.75rem' },
                height: { xs: 20, sm: 24 }
              }}
            />
          </Box>
        </Box>

        <Box mb={2}>
          <Typography 
            variant="body2" 
            color="text.secondary"
            sx={{ 
              fontSize: { xs: '0.75rem', sm: '0.875rem' },
              mb: { xs: 0.5, sm: 0.75 }
            }}
          >
            <strong>Homeworld:</strong>{' '}
            {homeworldName ? (
              homeworldName
            ) : showHomeworldLoading ? (
              <Skeleton variant="text" width={100} sx={{ display: 'inline-block' }} />
            ) : (
              'Unknown'
            )}
          </Typography>
          <Typography 
            variant="body2" 
            color="text.secondary"
            sx={{ 
              fontSize: { xs: '0.75rem', sm: '0.875rem' },
              mb: { xs: 0.5, sm: 0.75 }
            }}
          >
            <strong>Height:</strong> {character.height} cm
          </Typography>
          <Typography 
            variant="body2" 
            color="text.secondary"
            sx={{ 
              fontSize: { xs: '0.75rem', sm: '0.875rem' },
              mb: { xs: 0.5, sm: 0.75 }
            }}
          >
            <strong>Mass:</strong> {character.mass} kg
          </Typography>
          <Typography 
            variant="body2" 
            color="text.secondary"
            sx={{ 
              fontSize: { xs: '0.75rem', sm: '0.875rem' },
              mb: { xs: 0.5, sm: 0.75 }
            }}
          >
            <strong>Birth Year:</strong> {character.birth_year}
          </Typography>
        </Box>

        <Box 
          display="flex" 
          gap={{ xs: 1, sm: 2 }} 
          mb={2}
          flexWrap="wrap"
        >
          <Typography 
            variant="body2" 
            color="text.secondary"
            sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
          >
            <strong>Films:</strong> {character.films?.length || 0}
          </Typography>
          <Typography 
            variant="body2" 
            color="text.secondary"
            sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
          >
            <strong>Vehicles:</strong> {character.vehicles?.length || 0}
          </Typography>
          <Typography 
            variant="body2" 
            color="text.secondary"
            sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
          >
            <strong>Starships:</strong> {character.starships?.length || 0}
          </Typography>
        </Box>

        <Typography 
          variant="caption" 
          color="text.secondary"
          sx={{ fontSize: { xs: '0.65rem', sm: '0.75rem' } }}
        >
          Updated {formatTimeAgo(character.edited)}
        </Typography>

        <Collapse in={isExpanded}>
          <Box mt={{ xs: 1.5, sm: 2 }}>
            {loading ? (
              <Box>
                <Box display="flex" alignItems="center" gap={2} mb={2}>
                  <CircularProgress size={20} />
                  <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                    Loading character details...
                  </Typography>
                </Box>
                <Skeleton variant="text" width="100%" height={24} sx={{ mb: 1 }} />
                <Skeleton variant="text" width="80%" height={24} sx={{ mb: 1 }} />
                <Skeleton variant="text" width="90%" height={24} sx={{ mb: 1 }} />
                <Skeleton variant="rectangular" width="100%" height={60} sx={{ borderRadius: 1 }} />
              </Box>
            ) : details ? (
              <Box>
                <Typography 
                  variant="subtitle2" 
                  gutterBottom
                  sx={{ 
                    fontSize: { xs: '0.8rem', sm: '0.875rem' },
                    fontWeight: 600,
                    mt: { xs: 1, sm: 0 }
                  }}
                >
                  Films:
                </Typography>
                <Box 
                  display="flex" 
                  flexWrap="wrap" 
                  gap={{ xs: 0.5, sm: 1 }} 
                  mb={{ xs: 1.5, sm: 2 }}
                >
                  {details.films?.names?.map((name: string, idx: number) => (
                    <Chip 
                      key={idx} 
                      label={name} 
                      size="small"
                      sx={{ 
                        fontSize: { xs: '0.7rem', sm: '0.75rem' },
                        height: { xs: 22, sm: 24 }
                      }}
                    />
                  ))}
                </Box>

                <Typography 
                  variant="subtitle2" 
                  gutterBottom
                  sx={{ 
                    fontSize: { xs: '0.8rem', sm: '0.875rem' },
                    fontWeight: 600
                  }}
                >
                  Vehicles:
                </Typography>
                <Box 
                  display="flex" 
                  flexWrap="wrap" 
                  gap={{ xs: 0.5, sm: 1 }} 
                  mb={{ xs: 1.5, sm: 2 }}
                >
                  {details.vehicles?.names?.map((name: string, idx: number) => (
                    <Chip 
                      key={idx} 
                      label={name} 
                      size="small"
                      sx={{ 
                        fontSize: { xs: '0.7rem', sm: '0.75rem' },
                        height: { xs: 22, sm: 24 }
                      }}
                    />
                  ))}
                </Box>

                <Typography 
                  variant="subtitle2" 
                  gutterBottom
                  sx={{ 
                    fontSize: { xs: '0.8rem', sm: '0.875rem' },
                    fontWeight: 600
                  }}
                >
                  Starships:
                </Typography>
                <Box 
                  display="flex" 
                  flexWrap="wrap" 
                  gap={{ xs: 0.5, sm: 1 }} 
                  mb={{ xs: 1.5, sm: 2 }}
                >
                  {details.starships?.names?.map((name: string, idx: number) => (
                    <Chip 
                      key={idx} 
                      label={name} 
                      size="small"
                      sx={{ 
                        fontSize: { xs: '0.7rem', sm: '0.75rem' },
                        height: { xs: 22, sm: 24 }
                      }}
                    />
                  ))}
                </Box>

                <Typography 
                  variant="subtitle2" 
                  gutterBottom
                  sx={{ 
                    fontSize: { xs: '0.8rem', sm: '0.875rem' },
                    fontWeight: 600
                  }}
                >
                  Tags:
                </Typography>
                <Box 
                  display="flex" 
                  flexWrap="wrap" 
                  gap={{ xs: 0.5, sm: 1 }} 
                  mb={{ xs: 1.5, sm: 2 }}
                >
                  {tags.map((tag, idx) => (
                    <Chip
                      key={idx}
                      label={tag}
                      size="small"
                      onDelete={() => handleTagDelete(idx)}
                      sx={{ 
                        fontSize: { xs: '0.7rem', sm: '0.75rem' },
                        height: { xs: 22, sm: 24 }
                      }}
                    />
                  ))}
                </Box>

                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  placeholder="Add notes..."
                  value={notes}
                  onChange={handleNotesChange}
                  size="small"
                  sx={{ 
                    mb: { xs: 1, sm: 2 },
                    '& .MuiInputBase-root': {
                      fontSize: { xs: '0.875rem', sm: '1rem' }
                    }
                  }}
                />
              </Box>
            ) : null}
          </Box>
        </Collapse>
      </CardContent>

      <CardActions sx={{ 
        px: { xs: 1.5, sm: 2 },
        py: { xs: 1, sm: 1.5 },
        flexDirection: { xs: 'column', sm: 'row' },
        gap: { xs: 1, sm: 0 }
      }}>
        <Button
          size="small"
          startIcon={<AddIcon />}
          onClick={handleAddToList}
          fullWidth={false}
          sx={{ 
            minWidth: { xs: '100%', sm: 'auto' },
            fontSize: { xs: '0.75rem', sm: '0.875rem' }
          }}
        >
          Add to List
        </Button>
        <Button
          size="small"
          endIcon={isExpanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
          onClick={handleToggleExpand}
          fullWidth={false}
          sx={{ 
            minWidth: { xs: '100%', sm: 'auto' },
            fontSize: { xs: '0.75rem', sm: '0.875rem' }
          }}
        >
          {isExpanded ? 'Show Less' : 'Show More'}
        </Button>
      </CardActions>
    </Card>
  );
});

export default CharacterCard;
