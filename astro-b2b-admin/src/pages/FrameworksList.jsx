// FrameworksList.js - For displaying and filtering astrological analysis frameworks
import React, { useState, useEffect } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL } from '../config';

// Material UI imports
import {
  Box,
  Typography,
  Button,
  Stack,
  TextField,
  MenuItem,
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
  Paper,
  Select,
  FormControl,
  InputLabel,
  Pagination,
  InputAdornment,
  FormHelperText
} from '@mui/material';

// Material UI Icons
import {
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
  Search as SearchIcon,
  Visibility as VisibilityIcon,
  Add as AddIcon,
  Close as CloseIcon
} from '@mui/icons-material';

const FrameworksList = () => {
  const [frameworks, setFrameworks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Pagination state
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(6); // Fewer items per page for card layout
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  // Filter state
  const [filters, setFilters] = useState({
    category: '',
    tags: '',
    search: '',
    agentFilter: '', // New agent filter
    assignmentStatus: '' // 'assigned', 'unassigned', 'all'
  });

  // Metadata for filter options
  const [metadata, setMetadata] = useState({
    categories: [],
    tags: [],
    agents: [] // New agents metadata
  });

  // Toast state
  const [toast, setToast] = useState({
    open: false,
    message: '',
    severity: 'info'
  });

  // Handle toast close
  const handleCloseToast = () => {
    setToast({ ...toast, open: false });
  };

  // Show toast notification
  const showToast = (message, severity = 'info') => {
    setToast({
      open: true,
      message,
      severity
    });
  };

  // Fetch frameworks with current filters and pagination
  const fetchFrameworks = async () => {
    try {
      setLoading(true);

      // Build query params
      const params = new URLSearchParams();
      params.append('page', page);
      params.append('limit', limit);
      params.append('includeAgents', 'true'); // Always include agent information

      // Add filters if they exist
      for (const [key, value] of Object.entries(filters)) {
        if (value) {
          params.append(key, value);
        }
      }

      const response = await axios.get(`${API_BASE_URL}/api/frameworks?${params.toString()}`);

      setFrameworks(response.data.frameworks);
      setTotal(response.data.total);
      setTotalPages(response.data.totalPages);

    } catch (err) {
      console.error('Error fetching frameworks:', err);
      setError('Failed to load analysis frameworks. Please try again later.');

      showToast("Failed to fetch analysis frameworks.", "error");

    } finally {
      setLoading(false);
    }
  };

  // Fetch metadata for filter options
  const fetchMetadata = async () => {
    try {
      const [metadataResponse, agentsResponse] = await Promise.all([
        axios.get(`${API_BASE_URL}/api/search/metadata`),
        axios.get(`${API_BASE_URL}/api/agents/available`)
      ]);

      setMetadata({
        categories: metadataResponse.data.frameworks.categories || [],
        tags: metadataResponse.data.frameworks.tags || [],
        agents: agentsResponse.data.agents || []
      });

    } catch (err) {
      console.error('Error fetching metadata:', err);

      showToast("Failed to load filter options.", "warning");
    }
  };

  // Load frameworks on initial component mount
  useEffect(() => {
    fetchFrameworks();
    fetchMetadata();
  }, []);

  // Reload frameworks when filters or pagination changes
  useEffect(() => {
    fetchFrameworks();
  }, [page, limit, filters]);

  // Handle filter changes
  const handleFilterChange = (filterName, value) => {
    setFilters(prev => ({
      ...prev,
      [filterName]: value
    }));

    // Reset to first page when filters change
    setPage(1);
  };

  // Clear all filters
  const clearFilters = () => {
    setFilters({
      category: '',
      tags: '',
      search: '',
      agentFilter: '',
      assignmentStatus: ''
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

  const handlePageChange = (event, newPage) => {
    setPage(newPage);
  };

  // Function to truncate text
  const truncateText = (text, maxLength = 150) => {
    if (!text) return '';
    return text.length > maxLength ? `${text.substring(0, maxLength)}...` : text;
  };

  // Function to format array of steps for preview
  const formatStepsPreview = (steps) => {
    if (!steps || !Array.isArray(steps) || steps.length === 0) return 'No steps defined';
    return `${steps.length} analysis steps defined`;
  };

  return (
    <Box sx={{ width: '100%', p: { xs: 2, sm: 3, md: 4 } }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">Analysis Frameworks</Typography>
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

      <Paper sx={{ mb: 3, p: 3 }} elevation={1}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">Filters</Typography>
          <Box sx={{ flexGrow: 1 }} />
          <Button
            size="small"
            startIcon={<CloseIcon />}
            onClick={clearFilters}
            variant="outlined"
          >
            Clear Filters
          </Button>
        </Box>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6} md={2.4}>
            <FormControl
              fullWidth
              variant="outlined"
              size="small"
              sx={{ minWidth: 200 }}
            >
              <InputLabel id="category-select-label">Category</InputLabel>
              <Select
                labelId="category-select-label"
                id="category-select"
                value={filters.category}
                onChange={(e) => handleFilterChange('category', e.target.value)}
                label="Category"
                MenuProps={{
                  PaperProps: {
                    style: {
                      minWidth: 250,
                      zIndex: 9999
                    }
                  },
                  anchorOrigin: {
                    vertical: 'bottom',
                    horizontal: 'left',
                  },
                  transformOrigin: {
                    vertical: 'top',
                    horizontal: 'left',
                  }
                }}
                sx={{
                  '& .MuiSelect-select': {
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis'
                  }
                }}
              >
                <MenuItem value="">All Categories</MenuItem>
                {metadata.categories.map(category => (
                  <MenuItem
                    key={category}
                    value={category}
                    sx={{
                      whiteSpace: 'normal',
                      wordBreak: 'break-word',
                      minHeight: 'auto',
                      padding: '8px 16px'
                    }}
                  >
                    {category}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} sm={6} md={2.4}>
            <FormControl
              fullWidth
              variant="outlined"
              size="small"
              sx={{ minWidth: 200 }}
            >
              <InputLabel id="tag-select-label">Tag</InputLabel>
              <Select
                labelId="tag-select-label"
                id="tag-select"
                value={filters.tags}
                onChange={(e) => handleFilterChange('tags', e.target.value)}
                label="Tag"
                MenuProps={{
                  PaperProps: {
                    style: {
                      minWidth: 250,
                      zIndex: 9999
                    }
                  },
                  anchorOrigin: {
                    vertical: 'bottom',
                    horizontal: 'left',
                  },
                  transformOrigin: {
                    vertical: 'top',
                    horizontal: 'left',
                  }
                }}
                sx={{
                  '& .MuiSelect-select': {
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis'
                  }
                }}
              >
                <MenuItem value="">All Tags</MenuItem>
                {metadata.tags.map(tag => (
                  <MenuItem
                    key={tag}
                    value={tag}
                    sx={{
                      whiteSpace: 'normal',
                      wordBreak: 'break-word',
                      minHeight: 'auto',
                      padding: '8px 16px'
                    }}
                  >
                    {tag}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} sm={6} md={2.4}>
            <FormControl
              fullWidth
              variant="outlined"
              size="small"
              sx={{ minWidth: 200 }}
            >
              <InputLabel id="agent-select-label">Filter by Agent</InputLabel>
              <Select
                labelId="agent-select-label"
                id="agent-select"
                value={filters.agentFilter}
                onChange={(e) => handleFilterChange('agentFilter', e.target.value)}
                label="Filter by Agent"
                MenuProps={{
                  PaperProps: {
                    style: {
                      minWidth: 250,
                      zIndex: 9999
                    }
                  }
                }}
              >
                <MenuItem value="">All Agents</MenuItem>
                {metadata.agents.map(agent => (
                  <MenuItem key={agent._id} value={agent._id}>
                    {agent.displayName} ({agent.category})
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} sm={6} md={2.4}>
            <FormControl
              fullWidth
              variant="outlined"
              size="small"
              sx={{ minWidth: 200 }}
            >
              <InputLabel id="assignment-select-label">Assignment Status</InputLabel>
              <Select
                labelId="assignment-select-label"
                id="assignment-select"
                value={filters.assignmentStatus}
                onChange={(e) => handleFilterChange('assignmentStatus', e.target.value)}
                label="Assignment Status"
              >
                <MenuItem value="">All Frameworks</MenuItem>
                <MenuItem value="assigned">Assigned to Agents</MenuItem>
                <MenuItem value="unassigned">Unassigned</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} sm={12} md={2.4}>
            <TextField
              fullWidth
              variant="outlined"
              size="small"
              placeholder="Search by title, question, or description..."
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      edge="end"
                      onClick={fetchFrameworks}
                      aria-label="search"
                      size="small"
                    >
                      <SearchIcon />
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
          </Grid>
        </Grid>
      </Paper>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px' }}>
          <CircularProgress />
        </Box>
      ) : error ? (
        <Alert severity="error" sx={{ mt: 2 }}>
          {error}
        </Alert>
      ) : (
        <>
          {frameworks.length === 0 ? (
            <Paper sx={{ p: 3, textAlign: 'center' }}>
              <Box sx={{ py: 5 }}>
                <Typography variant="body1" sx={{ mb: 2 }}>
                  No analysis frameworks found matching your criteria.
                </Typography>
                {Object.values(filters).some(f => f) && (
                  <Button size="small" onClick={clearFilters} variant="outlined">
                    Clear Filters
                  </Button>
                )}
              </Box>
            </Paper>
          ) : (
            <Grid container spacing={3} alignItems="center">
              {frameworks.map((framework) => (
                <Grid
                  key={framework._id}
                  sx={{ display: 'flex', justifyContent: 'center', alignItems: 'stretch' }}
                >
                  <Card
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      width: { xs: '100%', sm: '100%', md: 340, lg: 360 }, // fixed but responsive width
                      height: { xs: 360, sm: 380, md: 400 },
                      borderRadius: 3,
                      boxShadow: 2,
                      overflow: 'hidden',
                      transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                      '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow: 5
                      },
                    }}
                  >

                    <CardHeader
                      title={
                        <Typography
                          variant="h6"
                          sx={{
                            // whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            maxWidth: '90%',
                          }}
                        >
                          {framework.title}
                        </Typography>
                      }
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
                      sx={{ pb: 1 }}
                    />
                    <CardContent
                      sx={{
                        flex: 1,
                        overflowY: 'auto',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'flex-start',
                        minHeight: 0,
                        maxHeight: { xs: 220, sm: 240, md: 260 },
                        pb: 1,
                      }}
                    >
                      <Stack spacing={2}>
                        <Box>
                          <Typography variant="caption" color="text.secondary">
                            Main Question:
                          </Typography>
                          <Typography
                            variant="body2"
                            sx={{
                              // whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              maxWidth: '100%',
                            }}
                          >
                            {framework.mainQuestionAddressed}
                          </Typography>
                        </Box>

                        {framework.clientProfile && (
                          <Box>
                            <Typography variant="caption" color="text.secondary">
                              Client Profile:
                            </Typography>
                            <Typography
                              variant="body2"
                              sx={{
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                maxWidth: '100%',
                              }}
                            >
                              {truncateText(framework.clientProfile, 100)}
                            </Typography>
                          </Box>
                        )}

                        <Divider />
                        {/* Agent Assignments */}
                        <Box>
                          <Typography variant="caption" color="text.secondary">
                            Assigned Agents:
                          </Typography>
                          {framework.assignedAgents && framework.assignedAgents.length > 0 ? (
                            <Stack direction="row" flexWrap="wrap" gap={1} sx={{ mt: 0.5 }}>
                              {framework.assignedAgents.slice(0, 3).map((agent) => (
                                <Chip
                                  key={agent._id}
                                  label={agent.displayName}
                                  size="small"
                                  color={agent.isActive ? "success" : "default"}
                                  variant="filled"
                                  sx={{
                                    fontSize: '0.75rem',
                                    backgroundColor: agent.isActive ? '#e8f5e8' : '#f5f5f5',
                                    color: agent.isActive ? '#2e7d2e' : '#666',
                                    // maxWidth: 90,
                                    whiteSpace: 'nowrap',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                  }}
                                />
                              ))}
                              {framework.assignedAgents.length > 3 && (
                                <Chip
                                  label={`+${framework.assignedAgents.length - 3} more`}
                                  // size="small"
                                  variant="outlined"
                                  color="info"
                                />
                              )}
                            </Stack>
                          ) : (
                            <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                              Not assigned to any agent
                            </Typography>
                          )}
                        </Box>
                        <Box>
                          <Typography variant="caption" color="text.secondary">
                            Analysis Structure:
                            <span style={{ fontWeight: 'normal', marginLeft: 4, color: '#555' }}>
                              {formatStepsPreview(framework.analysisSteps)}
                            </span>
                          </Typography>
                        </Box>

                        {framework.tags && framework.tags.length > 0 && (
                          <Box sx={{ mt: 1 }}>
                            <Stack direction="row" spacing={1} flexWrap="wrap" gap={1}>
                              {framework.tags.slice(0, 4).map((tag, index) => (
                                <Chip
                                  key={index}
                                  label={tag}
                                  size="small"
                                  color="primary"
                                  variant="outlined"
                                  sx={{
                                    maxWidth: 90,
                                    whiteSpace: 'nowrap',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                  }}
                                />
                              ))}
                              {framework.tags.length > 4 && (
                                <Chip
                                  label={`+${framework.tags.length - 4} more`}
                                  size="small"
                                  variant="outlined"
                                />
                              )}
                            </Stack>
                          </Box>
                        )}


                      </Stack>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}

          {/* Pagination */}
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mt: 3 }}>
            <Typography variant="body2" color="text.secondary">
              Showing {frameworks.length > 0 ? (page - 1) * limit + 1 : 0} to {Math.min(page * limit, total)} of {total} frameworks
            </Typography>

            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <Button
                startIcon={<ChevronLeftIcon />}
                onClick={handlePrevPage}
                disabled={page === 1}
                size="small"
                sx={{ mr: 1 }}
              >
                Previous
              </Button>

              <Pagination
                count={totalPages || 1}
                page={page}
                onChange={handlePageChange}
                size="small"
                siblingCount={0}
                hideNextButton
                hidePrevButton
              />

              <Button
                endIcon={<ChevronRightIcon />}
                onClick={handleNextPage}
                disabled={page >= totalPages}
                size="small"
                sx={{ ml: 1 }}
              >
                Next
              </Button>

              <FormControl variant="outlined" size="small" sx={{ ml: 2, minWidth: 80 }}>
                <Select
                  value={limit}
                  onChange={(e) => setLimit(Number(e.target.value))}
                  size="small"
                >
                  <MenuItem value={3}>3</MenuItem>
                  <MenuItem value={6}>6</MenuItem>
                  <MenuItem value={9}>9</MenuItem>
                  <MenuItem value={12}>12</MenuItem>
                </Select>
                <FormHelperText>Per page</FormHelperText>
              </FormControl>
            </Box>
          </Box>
        </>
      )}

      {/* Toast notification */}
      <Snackbar
        open={toast.open}
        autoHideDuration={5000}
        onClose={handleCloseToast}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert onClose={handleCloseToast} severity={toast.severity} variant="filled">
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default FrameworksList;