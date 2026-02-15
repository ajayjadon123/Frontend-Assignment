'use client';

import { useState, useEffect } from 'react';
import {
  AppBar,
  Toolbar,
  IconButton,
  Typography,
  Button,
  Menu,
  MenuItem,
  ToggleButton,
  ToggleButtonGroup,
  Box,
  TextField,
  InputAdornment,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import FilterListIcon from '@mui/icons-material/FilterList';
import ViewModuleIcon from '@mui/icons-material/ViewModule';
import ViewListIcon from '@mui/icons-material/ViewList';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import SearchIcon from '@mui/icons-material/Search';
import SortIcon from '@mui/icons-material/Sort';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '@/store/store';
import { setViewMode, toggleSidebar } from '@/store/slices/uiSlice';
import { setSearchQuery, setSortField, toggleSortOrder } from '@/store/slices/filtersSlice';
import { useDebounce } from '@/hooks/useDebounce';
import { store } from '@/store/store';
import { exportCharactersToCSV } from '@/utils/exportUtils';

export default function Header() {
  const dispatch = useDispatch<AppDispatch>();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { viewMode, sidebarOpen } = useSelector((state: RootState) => state.ui);
  const { searchQuery, sortField, sortOrder } = useSelector((state: RootState) => state.filters);
  const [searchInput, setSearchInput] = useState(searchQuery);
  const [sortAnchorEl, setSortAnchorEl] = useState<null | HTMLElement>(null);
  const [filterAnchorEl, setFilterAnchorEl] = useState<null | HTMLElement>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const debouncedSearch = useDebounce(searchInput, 500);

  useEffect(() => {
    dispatch(setSearchQuery(debouncedSearch));
  }, [debouncedSearch, dispatch]);

  const handleSortClick = (event: React.MouseEvent<HTMLElement>) => {
    setSortAnchorEl(event.currentTarget);
  };

  const handleSortClose = (field?: 'name' | 'height' | 'mass' | 'birth_year') => {
    if (field) {
      dispatch(setSortField(field));
    }
    setSortAnchorEl(null);
  };

  const handleFilterClick = (event: React.MouseEvent<HTMLElement>) => {
    setFilterAnchorEl(event.currentTarget);
  };

  const handleFilterClose = () => {
    setFilterAnchorEl(null);
  };

  const handleExport = () => {
    const state = store.getState();
    const { selectedCharacters, characters } = state.characters;
    
    if (selectedCharacters.length === 0) {
      alert('Please select at least one character to export');
      return;
    }

    exportCharactersToCSV(characters, selectedCharacters);
  };

  const handleViewModeChange = (event: React.MouseEvent<HTMLElement>, newMode: 'card' | 'list' | null) => {
    if (newMode !== null && newMode !== viewMode) {
      dispatch(setViewMode(newMode));
    }
  };

  const sortOptions = [
    { value: 'name', label: 'Name' },
    { value: 'height', label: 'Height' },
    { value: 'mass', label: 'Mass' },
    { value: 'birth_year', label: 'Birth Year' },
  ];

  const mobileMenuContent = (
    <Box sx={{ width: 280, pt: 2 }}>
      <List>
        <ListItem>
          <TextField
            fullWidth
            size="small"
            placeholder="Search characters..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
            sx={{ backgroundColor: 'white', borderRadius: 1 }}
          />
        </ListItem>
        <Divider />
        <ListItem>
          <ListItemButton onClick={handleFilterClick}>
            <ListItemIcon>
              <FilterListIcon />
            </ListItemIcon>
            <ListItemText primary="Filter" />
          </ListItemButton>
        </ListItem>
        <ListItem>
          <ListItemButton onClick={handleSortClick}>
            <ListItemIcon>
              <SortIcon />
            </ListItemIcon>
            <ListItemText 
              primary={`Sort: ${sortOptions.find((opt) => opt.value === sortField)?.label}`}
              secondary={sortOrder === 'asc' ? 'Ascending ↑' : 'Descending ↓'}
            />
          </ListItemButton>
        </ListItem>
        <ListItem>
          <ListItemButton onClick={handleExport}>
            <ListItemIcon>
              <FileDownloadIcon />
            </ListItemIcon>
            <ListItemText primary="Export" />
          </ListItemButton>
        </ListItem>
        <Divider />
        <ListItem>
          <Box sx={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="body2">View Mode</Typography>
            <ToggleButtonGroup
              value={viewMode || 'card'}
              exclusive
              onChange={handleViewModeChange}
              aria-label="view mode"
              size="small"
            >
              <ToggleButton value="card" aria-label="card view">
                <ViewModuleIcon />
              </ToggleButton>
              <ToggleButton value="list" aria-label="list view">
                <ViewListIcon />
              </ToggleButton>
            </ToggleButtonGroup>
          </Box>
        </ListItem>
      </List>
    </Box>
  );

  return (
    <>
      <AppBar position="static">
        <Toolbar sx={{ flexWrap: { xs: 'wrap', md: 'nowrap' }, py: { xs: 1, md: 0 } }}>
          <IconButton
            edge="start"
            color="inherit"
            aria-label="menu"
            onClick={() => {
              if (isMobile) {
                setMobileMenuOpen(true);
              } else {
                dispatch(toggleSidebar());
              }
            }}
            sx={{ mr: 2 }}
          >
            <MenuIcon />
          </IconButton>
          <Typography 
            variant="h6" 
            component="div" 
            sx={{ 
              flexGrow: { xs: 1, md: 0 }, 
              mr: { xs: 0, md: 4 },
              mb: { xs: 1, md: 0 },
              width: { xs: '100%', md: 'auto' },
              textAlign: { xs: 'center', md: 'left' }
            }}
          >
            Characters
          </Typography>
          
          {/* Desktop View */}
          {!isMobile && (
            <Box sx={{ flexGrow: 1, display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
              <TextField
                size="small"
                placeholder="Search characters..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon />
                    </InputAdornment>
                  ),
                }}
                sx={{ backgroundColor: 'white', borderRadius: 1, minWidth: 250, flexGrow: { md: 0 } }}
              />
              <Button
                color="inherit"
                startIcon={<FilterListIcon />}
                onClick={handleFilterClick}
                sx={{ display: { xs: 'none', sm: 'flex' } }}
              >
                Filter
              </Button>
              <Menu
                anchorEl={filterAnchorEl}
                open={Boolean(filterAnchorEl)}
                onClose={handleFilterClose}
              >
                <MenuItem onClick={handleFilterClose}>All Characters</MenuItem>
                <MenuItem onClick={handleFilterClose}>With Films</MenuItem>
                <MenuItem onClick={handleFilterClose}>With Vehicles</MenuItem>
                <MenuItem onClick={handleFilterClose}>With Starships</MenuItem>
              </Menu>
              <Button
                color="inherit"
                onClick={handleSortClick}
                sx={{ display: { xs: 'none', sm: 'flex' } }}
              >
                Sort: {sortOptions.find((opt) => opt.value === sortField)?.label} ({sortOrder === 'asc' ? '↑' : '↓'})
              </Button>
              <Button
                color="inherit"
                onClick={() => dispatch(toggleSortOrder())}
                sx={{ minWidth: 'auto', px: 1, display: { xs: 'none', sm: 'flex' } }}
              >
                {sortOrder === 'asc' ? '↑' : '↓'}
              </Button>
              <Menu
                anchorEl={sortAnchorEl}
                open={Boolean(sortAnchorEl)}
                onClose={() => handleSortClose()}
              >
                {sortOptions.map((option) => (
                  <MenuItem
                    key={option.value}
                    onClick={() => handleSortClose(option.value as any)}
                    selected={sortField === option.value}
                  >
                    {option.label}
                  </MenuItem>
                ))}
              </Menu>
              <Button
                color="inherit"
                startIcon={<FileDownloadIcon />}
                onClick={handleExport}
                sx={{ display: { xs: 'none', md: 'flex' } }}
              >
                Export
              </Button>
              <ToggleButtonGroup
                value={viewMode || 'card'}
                exclusive
                onChange={handleViewModeChange}
                aria-label="view mode"
                size="small"
                sx={{ ml: { xs: 0, md: 2 } }}
              >
                <ToggleButton value="card" aria-label="card view">
                  <ViewModuleIcon />
                </ToggleButton>
                <ToggleButton value="list" aria-label="list view">
                  <ViewListIcon />
                </ToggleButton>
              </ToggleButtonGroup>
            </Box>
          )}

          {/* Mobile View - Compact Actions */}
          {isMobile && (
            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', width: '100%', mt: 1 }}>
              <TextField
                size="small"
                placeholder="Search..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon fontSize="small" />
                    </InputAdornment>
                  ),
                }}
                sx={{ 
                  backgroundColor: 'white', 
                  borderRadius: 1, 
                  flexGrow: 1,
                  '& .MuiInputBase-root': {
                    fontSize: '0.875rem'
                  }
                }}
              />
              <ToggleButtonGroup
                value={viewMode || 'card'}
                exclusive
                onChange={handleViewModeChange}
                aria-label="view mode"
                size="small"
              >
                <ToggleButton value="card" aria-label="card view">
                  <ViewModuleIcon fontSize="small" />
                </ToggleButton>
                <ToggleButton value="list" aria-label="list view">
                  <ViewListIcon fontSize="small" />
                </ToggleButton>
              </ToggleButtonGroup>
            </Box>
          )}
        </Toolbar>
      </AppBar>

      {/* Mobile Drawer */}
      <Drawer
        anchor="left"
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        ModalProps={{
          keepMounted: true,
        }}
      >
        {mobileMenuContent}
        <Menu
          anchorEl={filterAnchorEl}
          open={Boolean(filterAnchorEl)}
          onClose={handleFilterClose}
        >
          <MenuItem onClick={handleFilterClose}>All Characters</MenuItem>
          <MenuItem onClick={handleFilterClose}>With Films</MenuItem>
          <MenuItem onClick={handleFilterClose}>With Vehicles</MenuItem>
          <MenuItem onClick={handleFilterClose}>With Starships</MenuItem>
        </Menu>
        <Menu
          anchorEl={sortAnchorEl}
          open={Boolean(sortAnchorEl)}
          onClose={() => handleSortClose()}
        >
          {sortOptions.map((option) => (
            <MenuItem
              key={option.value}
              onClick={() => handleSortClose(option.value as any)}
              selected={sortField === option.value}
            >
              {option.label}
            </MenuItem>
          ))}
        </Menu>
      </Drawer>
    </>
  );
}
