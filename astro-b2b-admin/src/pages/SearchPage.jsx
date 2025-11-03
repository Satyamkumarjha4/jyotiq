// SearchPage.js - For searching across all astrological data
import React, { useState, useEffect } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL } from '../config';

// Material UI imports
import {
  Box,
  Typography,
  TextField,
  Button,
  Stack,
  Grid,
  Card,
  CardContent,
  CardHeader,
  Snackbar,
  Alert,
  Chip,
  IconButton,
  Tooltip,
  CircularProgress,
  Divider,
  Tabs,
  Tab,
  Paper,
  Select,
  FormControl,
  InputLabel,
  MenuItem,
  InputAdornment,
  Badge,
  Link
} from '@mui/material';

// Material UI Icons
import {
  Search as SearchIcon,
  Visibility as VisibilityIcon
} from '@mui/icons-material';

// Custom TabPanel component
function TabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`search-tabpanel-${index}`}
      aria-labelledby={`search-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ pt: 3 }}>
          {children}
        </Box>
      )}
    </div>
  );
}

const SearchPage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchType, setSearchType] = useState('');
  const [searchResults, setSearchResults] = useState({ rules: null, frameworks: null });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState(0);
  
  // Toast state
  const [toast, setToast] = useState({
    open: false,
    message: '',
    severity: 'info'
  });
  
  // Handle toast close
  const handleCloseToast = () => {
    setToast({...toast, open: false});
  };
  
  // Show toast notification
  const showToast = (message, severity = 'info') => {
    setToast({
      open: true,
      message,
      severity
    });
  };
  
  // Perform search
  const handleSearch = async (e, queryOverride = null) => {
    e?.preventDefault();
    
    const queryToSearch = queryOverride || searchQuery;
    
    if (!queryToSearch.trim()) {
      showToast("Please enter a search term.", "error");
      return;
    }
    
    try {
      setLoading(true);
      setError(null);
      
      // Build query params
      const params = new URLSearchParams();
      params.append('query', queryToSearch);
      
      if (searchType) {
        params.append('type', searchType);
      }
      
      const response = await axios.get(`${API_BASE_URL}/api/search?${params.toString()}`);
      
      setSearchResults(response.data);
      
      // Set active tab based on results
      if (response.data.rules && (!response.data.frameworks || response.data.rules.total > 0)) {
        setActiveTab(0);
      } else if (response.data.frameworks && response.data.frameworks.total > 0) {
        setActiveTab(1);
      }
      
    } catch (err) {
      console.error('Error performing search:', err);
      setError('Failed to perform search. Please try again later.');
      
      showToast("Failed to perform search.", "error");
      
    } finally {
      setLoading(false);
    }
  };
  
  // Function to truncate text
  const truncateText = (text, maxLength = 100) => {
    if (!text) return '';
    return text.length > maxLength ? `${text.substring(0, maxLength)}...` : text;
  };
  
  // Get total result count
  const getTotalResultCount = () => {
    let total = 0;
    if (searchResults.rules) {
      total += searchResults.rules.total;
    }
    if (searchResults.frameworks) {
      total += searchResults.frameworks.total;
    }
    return total;
  };
  
  // Handle URL params for search
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const queryParam = urlParams.get('q');
    const typeParam = urlParams.get('type');
    
    if (queryParam) {
      setSearchQuery(queryParam);
      setSearchType(typeParam || '');
      // Trigger search with the query parameter directly
      handleSearch(null, queryParam);
    }
  }, []);
  
  // Update URL when search changes
  useEffect(() => {
    if (searchQuery) {
      const urlParams = new URLSearchParams();
      urlParams.set('q', searchQuery);
      if (searchType) {
        urlParams.set('type', searchType);
      }
      
      const newUrl = `${window.location.pathname}?${urlParams.toString()}`;
      window.history.replaceState({}, '', newUrl);
    }
  }, [searchQuery, searchType, searchResults]);

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  return (
    <Box sx={{ width: '100%', p: { xs: 2, sm: 3, md: 4 } }}>
      <Typography variant="h4" component="h1" sx={{ mb: 3 }}>
        Search Astrological Knowledge
      </Typography>
      
      <Paper sx={{ mb: 3, p: 3 }}>
        <form onSubmit={handleSearch}>
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
            <TextField
              placeholder="Search for rules, frameworks, houses, planets..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              variant="outlined"
              fullWidth
              sx={{ flex: 1, minWidth: '300px' }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
            />
            
            <FormControl sx={{ minWidth: { xs: '100%', md: '200px' } }}>
              <InputLabel id="search-type-label">Type</InputLabel>
              <Select
                labelId="search-type-label"
                id="search-type"
                value={searchType}
                onChange={(e) => setSearchType(e.target.value)}
                label="Type"
              >
                <MenuItem value="">All Types</MenuItem>
                <MenuItem value="rules">Rules Only</MenuItem>
                <MenuItem value="frameworks">Frameworks Only</MenuItem>
              </Select>
            </FormControl>
            
            <Button 
              variant="contained" 
              color="primary" 
              type="submit"
              disabled={loading}
              startIcon={loading ? <CircularProgress size={20} color="inherit" /> : null}
              sx={{ height: '56px', whiteSpace: 'nowrap' }}
            >
              {loading ? 'Searching' : 'Search'}
            </Button>
          </Box>
        </form>
      </Paper>
      
      {loading && !searchResults.rules && !searchResults.frameworks ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px' }}>
          <CircularProgress />
        </Box>
      ) : error ? (
        <Alert severity="error" sx={{ mt: 2 }}>
          {error}
        </Alert>
      ) : searchResults.rules || searchResults.frameworks ? (
        <Stack spacing={3}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Typography variant="h6">
              Found {getTotalResultCount()} results for "{searchQuery}"
            </Typography>
            <Box sx={{ flexGrow: 1 }} />
            <Button
              variant="outlined"
              onClick={() => {
                setSearchQuery('');
                setSearchType('');
                setSearchResults({ rules: null, frameworks: null });
                window.history.replaceState({}, '', window.location.pathname);
              }}
              size="small"
            >
              Clear Results
            </Button>
          </Box>
          
          <Paper sx={{ width: '100%' }}>
            <Tabs 
              value={activeTab} 
              onChange={handleTabChange} 
              variant="fullWidth"
              textColor="primary"
              indicatorColor="primary"
            >
              <Tab 
                label={
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Typography>Rules</Typography>
                    {searchResults.rules && (
                      <Badge 
                        badgeContent={searchResults.rules.total} 
                        color="primary"
                        sx={{ ml: 1 }}
                      />
                    )}
                  </Box>
                } 
                id="search-tab-0"
                aria-controls="search-tabpanel-0"
              />
              <Tab 
                label={
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Typography>Frameworks</Typography>
                    {searchResults.frameworks && (
                      <Badge 
                        badgeContent={searchResults.frameworks.total} 
                        color="secondary"
                        sx={{ ml: 1 }}
                      />
                    )}
                  </Box>
                } 
                id="search-tab-1"
                aria-controls="search-tabpanel-1"
              />
            </Tabs>
            
            {/* Rules Tab Panel */}
            <TabPanel value={activeTab} index={0}>
              {!searchResults.rules ? (
                <Alert severity="info">
                  No rule results available.
                </Alert>
              ) : searchResults.rules.items.length === 0 ? (
                <Alert severity="info">
                  No rule results found for "{searchQuery}".
                </Alert>
              ) : (
                <Stack spacing={2}>
                  {searchResults.rules.items.map(rule => (
                    <Card key={rule._id} variant="outlined">
                      <CardContent>
                        <Box sx={{ display: 'flex' }}>
                          <Box sx={{ flex: 1 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                              <Typography variant="h6" sx={{ mr: 1 }}>
                                {rule.ruleId}: {rule.category}
                              </Typography>
                              {rule.subCategory && (
                                <Chip 
                                  label={rule.subCategory} 
                                  color="primary" 
                                  size="small"
                                  variant="outlined"
                                />
                              )}
                            </Box>
                            
                            <Typography variant="body2" sx={{ mb: 2 }}>
                              {truncateText(rule.condition, 200)}
                            </Typography>
                            
                            <Stack 
                              direction={{ xs: 'column', sm: 'row' }} 
                              spacing={2} 
                              sx={{ mb: 1 }}
                            >
                              {rule.housesInvolved && rule.housesInvolved.length > 0 && (
                                <Typography variant="body2">
                                  <Typography component="span" fontWeight="bold" variant="body2">
                                    Houses:
                                  </Typography>{' '}
                                  {rule.housesInvolved.join(', ')}
                                </Typography>
                              )}
                              
                              {rule.planetsInvolved && rule.planetsInvolved.length > 0 && (
                                <Typography variant="body2">
                                  <Typography component="span" fontWeight="bold" variant="body2">
                                    Planets:
                                  </Typography>{' '}
                                  {rule.planetsInvolved.join(', ')}
                                </Typography>
                              )}
                            </Stack>
                            
                            {rule.tags && rule.tags.length > 0 && (
                              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 1 }}>
                                {rule.tags.map((tag, index) => (
                                  <Chip 
                                    key={index} 
                                    label={tag} 
                                    size="small" 
                                    color="primary"
                                    variant="outlined"
                                  />
                                ))}
                              </Box>
                            )}
                          </Box>
                          
                          <Tooltip title="View Details">
                            <IconButton
                              aria-label="View details"
                              component={RouterLink}
                              to={`/rules/${rule._id}`}
                              sx={{ alignSelf: 'center', ml: 2 }}
                            >
                              <VisibilityIcon />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </CardContent>
                    </Card>
                  ))}
                  
                  {searchResults.rules.total > searchResults.rules.items.length && (
                    <Button 
                      component={RouterLink}
                      to={`/rules?question=${searchQuery}`}
                      variant="outlined" 
                      color="primary" 
                      fullWidth
                      sx={{ mt: 2 }}
                    >
                      View All {searchResults.rules.total} Rules
                    </Button>
                  )}
                </Stack>
              )}
            </TabPanel>
            
            {/* Frameworks Tab Panel */}
            <TabPanel value={activeTab} index={1}>
              {!searchResults.frameworks ? (
                <Alert severity="info">
                  No framework results available.
                </Alert>
              ) : searchResults.frameworks.items.length === 0 ? (
                <Alert severity="info">
                  No framework results found for "{searchQuery}".
                </Alert>
              ) : (
                <>
                  <Grid container spacing={3}>
                    {searchResults.frameworks.items.map(framework => (
                      <Grid item xs={12} sm={6} key={framework._id}>
                        <Card sx={{ height: '100%' }}>
                          <CardHeader
                            title={framework.title}
                            subheader={
                              <Chip 
                                label={framework.category} 
                                color="secondary" 
                                size="small"
                                sx={{ mt: 1 }} 
                              />
                            }
                            action={
                              <Tooltip title="View Details">
                                <IconButton
                                  aria-label="View details"
                                  component={RouterLink}
                                  to={`/frameworks/${framework._id}`}
                                  size="small"
                                >
                                  <VisibilityIcon />
                                </IconButton>
                              </Tooltip>
                            }
                          />
                          <CardContent>
                            <Stack spacing={2}>
                              <Box>
                                <Typography variant="caption" color="text.secondary">
                                  Main Question:
                                </Typography>
                                <Typography variant="body2">
                                  {framework.mainQuestion}
                                </Typography>
                              </Box>
                              
                              {framework.clientProfile && (
                                <Box>
                                  <Typography variant="caption" color="text.secondary">
                                    Client Profile:
                                  </Typography>
                                  <Typography variant="body2">
                                    {truncateText(framework.clientProfile, 100)}
                                  </Typography>
                                </Box>
                              )}
                              
                              <Divider />
                              
                              <Box>
                                <Typography variant="caption" color="text.secondary">
                                  Analysis Structure:
                                </Typography>
                                <Typography variant="body2">
                                  {framework.analysisSteps && framework.analysisSteps.length > 0
                                    ? `${framework.analysisSteps.length} analysis steps defined`
                                    : 'No steps defined'}
                                </Typography>
                              </Box>
                              
                              {framework.tags && framework.tags.length > 0 && (
                                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 1 }}>
                                  {framework.tags.map((tag, index) => (
                                    <Chip 
                                      key={index} 
                                      label={tag} 
                                      size="small" 
                                      color="primary"
                                      variant="outlined"
                                    />
                                  ))}
                                </Box>
                              )}
                            </Stack>
                          </CardContent>
                        </Card>
                      </Grid>
                    ))}
                  </Grid>
                  
                  {searchResults.frameworks.total > searchResults.frameworks.items.length && (
                    <Button 
                      component={RouterLink}
                      to={`/frameworks?question=${searchQuery}`}
                      variant="outlined" 
                      color="primary" 
                      fullWidth
                      sx={{ mt: 3 }}
                    >
                      View All {searchResults.frameworks.total} Frameworks
                    </Button>
                  )}
                </>
              )}
            </TabPanel>
          </Paper>
        </Stack>
      ) : (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Stack spacing={2} alignItems="center" sx={{ py: 6 }}>
            <SearchIcon sx={{ fontSize: 60, color: 'text.disabled' }} />
            <Typography variant="h5">
              Enter a search term to find astrological knowledge
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Search for specific houses, planets, aspects, conditions, or questions
            </Typography>
          </Stack>
        </Paper>
      )}
      
      {/* Toast notification */}
      <Snackbar 
        open={toast.open} 
        autoHideDuration={5000} 
        onClose={handleCloseToast}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert onClose={handleCloseToast} severity={toast.severity}>
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default SearchPage;