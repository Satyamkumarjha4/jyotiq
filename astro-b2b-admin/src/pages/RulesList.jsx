// RulesList.js - Updated for new astrology schema structure
import React, { useState, useEffect, useCallback } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Box,
  Typography,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  Button,
  Stack,
  Paper,
  TextField,
  Grid,
  Divider,
  Card,
  CardContent,
  CardHeader,
  Chip,
  IconButton,
  Tooltip,
  CircularProgress,
  Alert,
  Snackbar,
  FormControl,
  InputLabel,
  Select,
  TableContainer,
  MenuItem,
  InputAdornment,
  Badge,
  Accordion,
  AccordionSummary,
  AccordionDetails
} from '@mui/material';
import {
  NavigateBefore as ChevronLeftIcon,
  NavigateNext as ChevronRightIcon,
  Search as SearchIcon,
  Visibility as ViewIcon,
  Add as AddIcon,
  Close as CloseIcon,
  FilterList as FilterIcon,
  ExpandMore as ExpandMoreIcon,
  Psychology as PsychologyIcon,
  Schedule as ScheduleIcon,
  TrendingUp as TrendingUpIcon
} from '@mui/icons-material';
import { styled } from '@mui/material/styles';
import axios from 'axios';
import { API_BASE_URL } from '../config';

// Custom styled components
const FilterFormControl = styled(FormControl)(({ theme }) => ({
  minWidth: 180,
  flex: 1
}));

const StyledTableRow = styled(TableRow)(({ theme }) => ({
  '&:hover': {
    backgroundColor: theme.palette.action.hover,
  },
}));

const CategoryChip = styled(Chip)(({ theme }) => ({
  marginBottom: theme.spacing(0.5)
}));

const RulesList = () => {
  const [rules, setRules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState(null);
  
  // Pagination state
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  
  // Filter state - Updated for new schema
  const [filters, setFilters] = useState({
    category: '',
    subCategory: '',
    chartsConsidered: '',
    housesInvolved: '',
    planetsInvolved: '',
    karakasInvolved: '',
    yogasInvolved: '',
    probabilityOrStrength: '',
    tags: '',
    search: ''
  });
  
  // Filter panel state
  const [filtersExpanded, setFiltersExpanded] = useState(false);
  
  // Metadata for filter options
  const [metadata, setMetadata] = useState({
    categories: [],
    subCategories: [],
    chartsConsidered: [],
    housesInvolved: [],
    planetsInvolved: [],
    karakasInvolved: [],
    yogasInvolved: [],
    probabilityOrStrength: ['Low', 'Medium', 'High', 'Certain', 'Contributory'],
    tags: []
  });
  
  // Snackbar state
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'info'
  });
  
  // Fetch rules with current filters and pagination
  const fetchRules = async () => {
    try {
      setLoading(true);
      setSearching(filters.search && filters.search.trim() ? true : false);
      
      // Build query params
      const params = new URLSearchParams();
      params.append('page', page);
      params.append('limit', limit);
      
      // Add filters if they exist
      for (const [key, value] of Object.entries(filters)) {
        if (value && key !== 'search') { // Don't add search as a regular filter
          params.append(key, value);
        }
      }
      
      // Add search parameter separately if it exists
      if (filters.search && filters.search.trim()) {
        params.append('search', filters.search.trim());
      }
      
      const response = await axios.get(`${API_BASE_URL}/api/rules?${params.toString()}`);
      
      setRules(response.data.rules || []);
      setTotal(response.data.total || 0);
      setTotalPages(response.data.totalPages || 1);
      
    } catch (err) {
      console.error('Error fetching rules:', err);
      setError('Failed to load astrological rules. Please try again later.');
      
      setSnackbar({
        open: true,
        message: "Failed to fetch astrological rules.",
        severity: "error"
      });
      
    } finally {
      setLoading(false);
      setSearching(false);
    }
  };
  
  // Fetch metadata for filter options
  const fetchMetadata = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/search/metadata`);
      const data = response.data.rules || {};
      
      setMetadata({
        categories: data.categories || [],
        subCategories: data.subcategories || [],
        chartsConsidered: data.chartsConsidered || ['D-1', 'D-2', 'D-3', 'D-9', 'D-10', 'D-12'],
        housesInvolved: data.housesInvolved || [],
        planetsInvolved: data.planetsInvolved || [],
        karakasInvolved: data.karakasInvolved || [],
        yogasInvolved: data.yogasInvolved || [],
        probabilityOrStrength: data.probabilityOrStrength || ['low', 'medium', 'high', 'certain', 'contributory'],
        tags: data.tags || []
      });
      
    } catch (err) {
      console.error('Error fetching metadata:', err);
      
      setSnackbar({
        open: true,
        message: "Failed to load filter options.",
        severity: "warning"
      });
    }
  };
  
  // Load rules on initial component mount
  useEffect(() => {
    fetchRules();
    fetchMetadata();
  }, []);
  
  // Reload rules when filters or pagination changes
  useEffect(() => {
    fetchRules();
  }, [page, limit, filters]);
  
  // Debounced search function
  const debouncedSearch = useCallback(
    (() => {
      let timeoutId;
      return (searchTerm) => {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => {
          setPage(1);
        }, 500); // 500ms delay
      };
    })(),
    []
  );

  // Handle filter changes
  const handleFilterChange = (filterName, value) => {
    setFilters(prev => ({
      ...prev,
      [filterName]: value
    }));
    
    // Reset to first page when filters change
    setPage(1);
  };

  // Handle search input changes with debouncing
  const handleSearchChange = (value) => {
    // Update the search field immediately for UI responsiveness
    setFilters(prev => ({
      ...prev,
      search: value
    }));
    
    // If search is cleared, trigger search immediately
    if (!value || value.trim() === '') {
      setPage(1);
    } else {
      // Debounce the page reset to avoid too many API calls
      debouncedSearch(value);
    }
  };
  
  // Clear all filters
  const clearFilters = () => {
    setFilters({
      category: '',
      subCategory: '',
      chartsConsidered: '',
      housesInvolved: '',
      planetsInvolved: '',
      karakasInvolved: '',
      yogasInvolved: '',
      probabilityOrStrength: '',
      tags: '',
      search: ''
    });
    setPage(1);
  };
  
  // Handle pagination
  const handleNextPage = () => {
    if (page < totalPages) {
      setPage(page + 1);
    }
  };
  
  const handlePrevPage = () => {
    if (page > 1) {
      setPage(page - 1);
    }
  };
  
  // Function to truncate text
  const truncateText = (text, maxLength = 100) => {
    if (!text) return '';
    return text.length > maxLength ? `${text.substring(0, maxLength)}...` : text;
  };
  
  // Function to format array values for display
  const formatArrayValues = (arr, maxItems = 3) => {
    if (!arr || !Array.isArray(arr) || arr.length === 0) return '-';
    
    if (arr.length <= maxItems) {
      return arr.join(', ');
    }
    
    return `${arr.slice(0, maxItems).join(', ')} (+${arr.length - maxItems} more)`;
  };
  
  // Get strength color
  const getStrengthColor = (strength) => {
    switch (strength?.toLowerCase()) {
      case 'high':
      case 'certain':
        return 'success';
      case 'medium':
        return 'primary';
      case 'low':
      case 'contributory':
        return 'warning';
      default:
        return 'default';
    }
  };

  // Handle closing snackbar
  const handleCloseSnackbar = (event, reason) => {
    if (reason === 'clickaway') {
      return;
    }
    setSnackbar({ ...snackbar, open: false });
  };

  // Count active filters
  const activeFiltersCount = Object.values(filters).filter(f => f && f.trim() !== '').length;

  return (
    <Box sx={{ width: '100%', p: { xs: 2, sm: 3, md: 4 } }}>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">
          Astrological Rules
        </Typography>
        <Box sx={{ flexGrow: 1 }} />
        <Button
          startIcon={<AddIcon />}
          variant="contained"
          color="primary"
          component={RouterLink}
          to="/input"
        >
          Add New Data
        </Button>
      </Box>
      
      {/* Advanced Filters */}
      <Card sx={{ mb: 4 }}>
        <Accordion expanded={filtersExpanded} onChange={() => setFiltersExpanded(!filtersExpanded)}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
              <FilterIcon />
              <Typography variant="h6">Advanced Filters</Typography>
              {activeFiltersCount > 0 && (
                <Badge badgeContent={activeFiltersCount} color="primary">
                  <Typography variant="body2" color="text.secondary">
                    Active
                  </Typography>
                </Badge>
              )}
              <Box sx={{ flexGrow: 1 }} />
              {activeFiltersCount > 0 && (
                <Button 
                  size="small" 
                  startIcon={<CloseIcon />} 
                  onClick={(e) => {
                    e.stopPropagation();
                    clearFilters();
                  }}
                  variant="outlined"
                >
                  Clear All
                </Button>
              )}
            </Box>
          </AccordionSummary>
          <AccordionDetails>
            <Grid container spacing={2}>
              {/* Basic Filters */}
              <Grid item xs={12}>
                <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 600 }}>
                  Basic Filters
                </Typography>
              </Grid>
              
              <Grid item xs={12} sm={6} md={3}>
                <FilterFormControl fullWidth size="small">
                  <InputLabel>Category</InputLabel>
                  <Select
                    value={filters.category}
                    onChange={(e) => handleFilterChange('category', e.target.value)}
                    label="Category"
                  >
                    <MenuItem value="">All Categories</MenuItem>
                    {metadata.categories.map(category => (
                      <MenuItem key={category} value={category}>{category}</MenuItem>
                    ))}
                  </Select>
                </FilterFormControl>
              </Grid>
              
              <Grid item xs={12} sm={6} md={3}>
                <FilterFormControl fullWidth size="small">
                  <InputLabel>Subcategory</InputLabel>
                  <Select
                    value={filters.subCategory}
                    onChange={(e) => handleFilterChange('subCategory', e.target.value)}
                    label="Subcategory"
                  >
                    <MenuItem value="">All Subcategories</MenuItem>
                    {metadata.subCategories.map(subCategory => (
                      <MenuItem key={subCategory} value={subCategory}>{subCategory}</MenuItem>
                    ))}
                  </Select>
                </FilterFormControl>
              </Grid>
              
              <Grid item xs={12} sm={6} md={3}>
                <FilterFormControl fullWidth size="small">
                  <InputLabel>Strength</InputLabel>
                  <Select
                    value={filters.probabilityOrStrength}
                    onChange={(e) => handleFilterChange('probabilityOrStrength', e.target.value)}
                    label="Strength"
                  >
                    <MenuItem value="">All Strengths</MenuItem>
                    {metadata.probabilityOrStrength.map(strength => (
                      <MenuItem key={strength} value={strength}>{strength}</MenuItem>
                    ))}
                  </Select>
                </FilterFormControl>
              </Grid>
              
              <Grid item xs={12} sm={6} md={3}>
                <FilterFormControl fullWidth size="small">
                  <InputLabel>Chart</InputLabel>
                  <Select
                    value={filters.chartsConsidered}
                    onChange={(e) => handleFilterChange('chartsConsidered', e.target.value)}
                    label="Chart"
                  >
                    <MenuItem value="">All Charts</MenuItem>
                    {metadata.chartsConsidered.map(chart => (
                      <MenuItem key={chart} value={chart}>{chart}</MenuItem>
                    ))}
                  </Select>
                </FilterFormControl>
              </Grid>
              
              <Divider sx={{ width: '100%', my: 2 }} />
              
              {/* Astrological Factors */}
              <Grid item xs={12}>
                <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 600 }}>
                  Astrological Factors
                </Typography>
              </Grid>
              
              <Grid item xs={12} sm={6} md={3}>
                <FilterFormControl fullWidth size="small">
                  <InputLabel>House</InputLabel>
                  <Select
                    value={filters.housesInvolved}
                    onChange={(e) => handleFilterChange('housesInvolved', e.target.value)}
                    label="House"
                  >
                    <MenuItem value="">All Houses</MenuItem>
                    {metadata.housesInvolved.map(house => (
                      <MenuItem key={house} value={house}>{house}</MenuItem>
                    ))}
                  </Select>
                </FilterFormControl>
              </Grid>
              
              <Grid item xs={12} sm={6} md={3}>
                <FilterFormControl fullWidth size="small">
                  <InputLabel>Planet</InputLabel>
                  <Select
                    value={filters.planetsInvolved}
                    onChange={(e) => handleFilterChange('planetsInvolved', e.target.value)}
                    label="Planet"
                  >
                    <MenuItem value="">All Planets</MenuItem>
                    {metadata.planetsInvolved.map(planet => (
                      <MenuItem key={planet} value={planet}>{planet}</MenuItem>
                    ))}
                  </Select>
                </FilterFormControl>
              </Grid>
              
              <Grid item xs={12} sm={6} md={3}>
                <FilterFormControl fullWidth size="small">
                  <InputLabel>Karaka</InputLabel>
                  <Select
                    value={filters.karakasInvolved}
                    onChange={(e) => handleFilterChange('karakasInvolved', e.target.value)}
                    label="Karaka"
                  >
                    <MenuItem value="">All Karakas</MenuItem>
                    {metadata.karakasInvolved.map(karaka => (
                      <MenuItem key={karaka} value={karaka}>{karaka}</MenuItem>
                    ))}
                  </Select>
                </FilterFormControl>
              </Grid>
              
              <Grid item xs={12} sm={6} md={3}>
                <FilterFormControl fullWidth size="small">
                  <InputLabel>Yoga</InputLabel>
                  <Select
                    value={filters.yogasInvolved}
                    onChange={(e) => handleFilterChange('yogasInvolved', e.target.value)}
                    label="Yoga"
                  >
                    <MenuItem value="">All Yogas</MenuItem>
                    {metadata.yogasInvolved.map(yoga => (
                      <MenuItem key={yoga} value={yoga}>{yoga}</MenuItem>
                    ))}
                  </Select>
                </FilterFormControl>
              </Grid>
              
              <Divider sx={{ width: '100%', my: 2 }} />
              
              {/* Search and Tags */}
              <Grid item xs={12}>
                <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 600 }}>
                  Search & Tags
                </Typography>
              </Grid>
              
              <Grid item xs={12} sm={6} md={4}>
                <FilterFormControl fullWidth size="small">
                  <InputLabel>Tag</InputLabel>
                  <Select
                    value={filters.tags}
                    onChange={(e) => handleFilterChange('tags', e.target.value)}
                    label="Tag"
                  >
                    <MenuItem value="">All Tags</MenuItem>
                    {metadata.tags.map(tag => (
                      <MenuItem key={tag} value={tag}>{tag}</MenuItem>
                    ))}
                  </Select>
                </FilterFormControl>
              </Grid>
              
              <Grid item xs={12} sm={6} md={8}>
                <TextField
                  fullWidth
                  size="small"
                  label="Search"
                  placeholder="Search by keywords, conditions, effects..."
                  value={filters.search}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      setPage(1);
                      fetchRules();
                    }
                  }}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        {searching ? (
                          <CircularProgress size={20} />
                        ) : filters.search && filters.search.trim() ? (
                          <IconButton
                            onClick={() => {
                              handleSearchChange('');
                              setPage(1);
                            }}
                            edge="end"
                            size="small"
                          >
                            <CloseIcon />
                          </IconButton>
                        ) : (
                          <IconButton
                            onClick={() => {
                              setPage(1);
                              fetchRules();
                            }}
                            edge="end"
                            size="small"
                          >
                            <SearchIcon />
                          </IconButton>
                        )}
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>
            </Grid>
          </AccordionDetails>
        </Accordion>
      </Card>
      
      {/* Results */}
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '300px' }}>
          <CircularProgress size={60} />
        </Box>
      ) : error ? (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      ) : (
        <>
          {/* Results Summary */}
          <Box sx={{ mb: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Box>
              <Typography variant="h6">
                {total} Rules Found
              </Typography>
              {filters.search && filters.search.trim() && (
                <Typography variant="body2" color="text.secondary">
                  Search results for "{filters.search}"
                </Typography>
              )}
            </Box>
            <FormControl size="small" sx={{ width: 120 }}>
              <InputLabel>Per Page</InputLabel>
              <Select
                value={limit}
                label="Per Page"
                onChange={(e) => setLimit(Number(e.target.value))}
              >
                <MenuItem value={5}>5</MenuItem>
                <MenuItem value={10}>10</MenuItem>
                <MenuItem value={20}>20</MenuItem>
                <MenuItem value={50}>50</MenuItem>
              </Select>
            </FormControl>
          </Box>

          <Card>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow sx={{ backgroundColor: 'action.hover' }}>
                    <TableCell>Rule Info</TableCell>
                    <TableCell>Astrological Factors</TableCell>
                    <TableCell>Condition & Effect</TableCell>
                    <TableCell>Timing Context</TableCell>
                    <TableCell>Tags</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {rules.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                        <Typography variant="h6" gutterBottom>
                          No rules found
                        </Typography>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          {activeFiltersCount > 0 
                            ? "Try adjusting your filters or search terms"
                            : "No astrological rules are currently available"
                          }
                        </Typography>
                        {activeFiltersCount > 0 && (
                          <Button size="small" sx={{ mt: 1 }} onClick={clearFilters} variant="outlined">
                            Clear All Filters
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ) : (
                    rules.map((rule) => (
                      <StyledTableRow key={rule._id}>
                        {/* Rule Info */}
                        <TableCell sx={{ minWidth: 200 }}>
                          <Typography variant="body1" fontWeight="medium" gutterBottom>
                            {rule.ruleId || 'Unnamed Rule'}
                          </Typography>
                          <CategoryChip 
                            label={rule.category} 
                            color="primary" 
                            size="small"
                          />
                          {rule.subCategory && (
                            <CategoryChip 
                              label={rule.subCategory} 
                              color="secondary" 
                              size="small"
                              variant="outlined"
                            />
                          )}
                          <Box sx={{ mt: 1 }}>
                            <Chip
                              label={`${rule.probabilityOrStrength || 'Medium'}`}
                              color={getStrengthColor(rule.probabilityOrStrength)}
                              size="small"
                            />
                          </Box>
                        </TableCell>
                        
                        {/* Astrological Factors */}
                        <TableCell sx={{ minWidth: 220 }}>
                          {rule.chartsConsidered && rule.chartsConsidered.length > 0 && (
                            <Typography variant="body2" sx={{ mb: 0.5 }}>
                              <Typography variant="body2" component="span" fontWeight="medium">
                                Charts:
                              </Typography>{' '}
                              {formatArrayValues(rule.chartsConsidered, 2)}
                            </Typography>
                          )}
                          {rule.housesInvolved && rule.housesInvolved.length > 0 && (
                            <Typography variant="body2" sx={{ mb: 0.5 }}>
                              <Typography variant="body2" component="span" fontWeight="medium">
                                Houses:
                              </Typography>{' '}
                              {formatArrayValues(rule.housesInvolved, 3)}
                            </Typography>
                          )}
                          {rule.planetsInvolved && rule.planetsInvolved.length > 0 && (
                            <Typography variant="body2" sx={{ mb: 0.5 }}>
                              <Typography variant="body2" component="span" fontWeight="medium">
                                Planets:
                              </Typography>{' '}
                              {formatArrayValues(rule.planetsInvolved, 3)}
                            </Typography>
                          )}
                          {rule.karakasInvolved && rule.karakasInvolved.length > 0 && (
                            <Typography variant="body2" sx={{ mb: 0.5 }}>
                              <Typography variant="body2" component="span" fontWeight="medium">
                                Karakas:
                              </Typography>{' '}
                              {formatArrayValues(rule.karakasInvolved, 2)}
                            </Typography>
                          )}
                          {rule.yogasInvolved && rule.yogasInvolved.length > 0 && (
                            <Typography variant="body2">
                              <Typography variant="body2" component="span" fontWeight="medium">
                                Yogas:
                              </Typography>{' '}
                              {formatArrayValues(rule.yogasInvolved, 2)}
                            </Typography>
                          )}
                        </TableCell>
                        
                        {/* Condition & Effect */}
                        <TableCell sx={{ minWidth: 300 }}>
                          <Typography variant="body2" sx={{ mb: 1 }}>
                            <Typography variant="body2" component="span" fontWeight="medium">
                              Condition:
                            </Typography>{' '}
                            {truncateText(rule.conditionDescription, 80)}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            <Typography variant="body2" component="span" fontWeight="medium">
                              Effect:
                            </Typography>{' '}
                            {truncateText(rule.effectDescription, 80)}
                          </Typography>
                        </TableCell>
                        
                        {/* Timing Context */}
                        <TableCell sx={{ minWidth: 180 }}>
                          {rule.dashaContext && rule.dashaContext.length > 0 && (
                            <Box sx={{ mb: 1 }}>
                              <Typography variant="caption" fontWeight="medium" display="block">
                                <ScheduleIcon sx={{ fontSize: 14, verticalAlign: 'middle', mr: 0.5 }} />
                                Dasha:
                              </Typography>
                              <Typography variant="body2">
                                {truncateText(rule.dashaContext[0], 50)}
                                {rule.dashaContext.length > 1 && ` (+${rule.dashaContext.length - 1} more)`}
                              </Typography>
                            </Box>
                          )}
                          {rule.transitContext && rule.transitContext.length > 0 && (
                            <Box>
                              <Typography variant="caption" fontWeight="medium" display="block">
                                <TrendingUpIcon sx={{ fontSize: 14, verticalAlign: 'middle', mr: 0.5 }} />
                                Transit:
                              </Typography>
                              <Typography variant="body2">
                                {truncateText(rule.transitContext[0], 50)}
                                {rule.transitContext.length > 1 && ` (+${rule.transitContext.length - 1} more)`}
                              </Typography>
                            </Box>
                          )}
                          {(!rule.dashaContext || rule.dashaContext.length === 0) && 
                           (!rule.transitContext || rule.transitContext.length === 0) && (
                            <Typography variant="body2" color="text.secondary">
                              No timing context
                            </Typography>
                          )}
                        </TableCell>
                        
                        {/* Tags */}
                        <TableCell sx={{ minWidth: 150 }}>
                          <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap sx={{ gap: 0.5 }}>
                            {rule.tags && rule.tags.slice(0, 3).map((tag, index) => (
                              <Chip
                                key={index}
                                label={tag}
                                size="small"
                                color="primary"
                                variant="outlined"
                              />
                            ))}
                            {rule.tags && rule.tags.length > 3 && (
                              <Chip
                                label={`+${rule.tags.length - 3}`}
                                size="small"
                                variant="outlined"
                                color="default"
                              />
                            )}
                          </Stack>
                        </TableCell>
                        
                        {/* Actions */}
                        <TableCell>
                          <Tooltip title="View Details">
                            <IconButton
                              aria-label="View details"
                              size="small"
                              component={RouterLink}
                              to={`/rules/${rule._id}`}
                              color="primary"
                            >
                              <ViewIcon />
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                      </StyledTableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Card>
          
          {/* Pagination */}
          <Box sx={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'space-between', 
            mt: 3, 
            flexWrap: 'wrap',
            gap: 2
          }}>
            <Typography variant="body2" color="text.secondary">
              Showing {rules.length > 0 ? (page - 1) * limit + 1 : 0} to {Math.min(page * limit, total)} of {total} rules
            </Typography>
            
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Button
                startIcon={<ChevronLeftIcon />}
                onClick={handlePrevPage}
                disabled={page === 1}
                size="small"
                variant="outlined"
              >
                Previous
              </Button>
              
              <Typography variant="body2">
                Page {page} of {totalPages || 1}
              </Typography>
              
              <Button
                endIcon={<ChevronRightIcon />}
                onClick={handleNextPage}
                disabled={page >= totalPages}
                size="small"
                variant="outlined"
              >
                Next
              </Button>
            </Box>
          </Box>
        </>
      )}

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={5000}
        onClose={handleCloseSnackbar}
      >
        <Alert 
          onClose={handleCloseSnackbar} 
          severity={snackbar.severity} 
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default RulesList;