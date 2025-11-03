import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Stack,
  Grid,
  Card,
  CardContent,
  CardHeader,
  TextField,
  CircularProgress,
  Alert,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  IconButton,
  Tooltip,
  Paper,
  InputAdornment,
  Snackbar,
  Switch,
  FormControlLabel,
  Tab,
  Tabs,
  useTheme,
  Autocomplete,
  Slider,
} from '@mui/material';
import {
  DataGrid,
  GridToolbarContainer,
  GridToolbarExport,
  GridToolbarFilterButton,
  GridToolbarColumnsButton,
} from '@mui/x-data-grid';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  Refresh as RefreshIcon,
  FilterList as FilterIcon,
  SmartToy as AgentIcon,
  Psychology as BrainIcon,
  Settings as SettingsIcon,
  PlayArrow as TestIcon,
  Stop as StopIcon,
  CheckCircle as ActiveIcon,
  Error as ErrorIcon,
  Warning as WarningIcon,
  Code as CodeIcon,
  Description as DescriptionIcon,
  Analytics as StatsIcon,
} from '@mui/icons-material';
import { adminAuthService } from '../services/adminAuthService';
import { API_BASE_URL, API_ENDPOINTS, ADMIN_CONFIG } from '../config';

const AgentManagement = () => {
  const [agents, setAgents] = useState([]);
  const [frameworks, setFrameworks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterActive, setFilterActive] = useState('');
  const [selectedAgent, setSelectedAgent] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [agentToDelete, setAgentToDelete] = useState(null);
  const [activeTab, setActiveTab] = useState(0);
  const [pagination, setPagination] = useState({ current: 1, total: 1, count: 0 });
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [formData, setFormData] = useState({
    name: '',
    displayName: '',
    description: '',
    icon: 'PsychologyIcon',
    color: 'primary',
    category: 'custom',
    assignedFrameworks: [],
    capabilities: {
      canAnalyzeMarriage: false,
      canAnalyzeCareer: false,
      canAnalyzeHealth: false,
      canAnalyzeTiming: false,
      canAnalyzeWealth: false,
      canGenerateReports: true
    },
    modelConfig: {
      modelId: 'gemini-2.0-flash',
      temperature: 0.7,
      maxTokens: 3000,
      systemPrompt: 'You are an expert astrologer providing personalized insights based on Vedic astrology principles.'
    },
    specializations: [],
    tokensRequired: 1,
    isActive: true
  });
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'info'
  });

  const theme = useTheme();

  useEffect(() => {
    fetchData();
  }, [currentPage, pageSize, filterCategory, searchQuery, filterActive]);

  // Single API call that fetches both agents and frameworks
  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: pageSize.toString(),
        ...(filterCategory && { category: filterCategory }),
        ...(searchQuery && { search: searchQuery }),
        ...(filterActive !== '' && { isActive: filterActive })
      });

      // Fetch agents and frameworks in parallel
      const [agentsResponse, frameworksResponse] = await Promise.all([
        adminAuthService.makeAuthenticatedRequest(
          `${API_BASE_URL}/api/agents/all?${params}`
        ),
        // Only fetch frameworks if we don't have them yet
        frameworks.length === 0 
          ? adminAuthService.makeAuthenticatedRequest(
              `${API_BASE_URL}/api/agents/frameworks/all`
            )
          : Promise.resolve({ ok: true, json: () => ({ frameworks }) })
      ]);

      if (agentsResponse.ok) {
        const agentsData = await agentsResponse.json();
        setAgents(agentsData.agents || []);
        setPagination(agentsData.pagination || { current: 1, total: 1, count: 0 });
      } else {
        throw new Error('Failed to fetch agents');
      }

      if (frameworksResponse.ok && frameworks.length === 0) {
        const frameworksData = await frameworksResponse.json();
        setFrameworks(frameworksData.frameworks || []);
      }
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('Failed to load data. Please try again later.');
      showNotification('Failed to load data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (event) => {
    setSearchQuery(event.target.value);
    setCurrentPage(1); // Reset to first page when searching
  };

  const handleCategoryFilter = (event) => {
    setFilterCategory(event.target.value);
    setCurrentPage(1);
  };

  const handleActiveFilter = (event) => {
    setFilterActive(event.target.value);
    setCurrentPage(1);
  };

  const handleAddAgent = () => {
    setSelectedAgent(null);
    setFormData({
      name: '',
      displayName: '',
      description: '',
      icon: 'PsychologyIcon',
      color: 'primary',
      category: 'custom',
      assignedFrameworks: [],
      capabilities: {
        canAnalyzeMarriage: false,
        canAnalyzeCareer: false,
        canAnalyzeHealth: false,
        canAnalyzeTiming: false,
        canAnalyzeWealth: false,
        canGenerateReports: true
      },
      modelConfig: {
        modelId: 'gemini-2.0-flash',
        temperature: 0.7,
        maxTokens: 3000,
        systemPrompt: 'You are an expert astrologer providing personalized insights based on Vedic astrology principles.'
      },
      specializations: [],
      tokensRequired: 1,
      isActive: true
    });
    setActiveTab(0);
    setDialogOpen(true);
  };

  const handleEditAgent = (agent) => {
    setSelectedAgent(agent);
    setFormData({
      name: agent.name || '',
      displayName: agent.displayName || '',
      description: agent.description || '',
      icon: agent.icon || 'PsychologyIcon',
      color: agent.color || 'primary',
      category: agent.category || 'custom',
      assignedFrameworks: agent.assignedFrameworks?.map(f => f._id || f) || [],
      capabilities: agent.capabilities || {
        canAnalyzeMarriage: false,
        canAnalyzeCareer: false,
        canAnalyzeHealth: false,
        canAnalyzeTiming: false,
        canAnalyzeWealth: false,
        canGenerateReports: true
      },
      modelConfig: agent.modelConfig || {
        modelId: 'gemini-2.0-flash',
        temperature: 0.7,
        maxTokens: 3000,
        systemPrompt: 'You are an expert astrologer providing personalized insights based on Vedic astrology principles.'
      },
      specializations: agent.specializations || [],
      tokensRequired: agent.tokensRequired || 1,
      isActive: agent.isActive !== undefined ? agent.isActive : true
    });
    setActiveTab(0);
    setDialogOpen(true);
  };

  const handleDeleteAgent = (agent) => {
    setAgentToDelete(agent);
    setDeleteDialogOpen(true);
  };

  const handleSaveAgent = async () => {
    try {
      const endpoint = selectedAgent
        ? `${API_BASE_URL}/api/agents/${selectedAgent._id}`
        : `${API_BASE_URL}/api/agents/create`;

      const method = selectedAgent ? 'PUT' : 'POST';

      const response = await adminAuthService.makeAuthenticatedRequest(endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        await fetchData(); // Refresh the data
        showNotification(
          selectedAgent ? 'Agent updated successfully' : 'Agent created successfully',
          'success'
        );
        setDialogOpen(false);
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to save agent');
      }
    } catch (err) {
      console.error('Error saving agent:', err);
      showNotification(err.message || 'Failed to save agent', 'error');
    }
  };

  const handleConfirmDelete = async () => {
    try {
      const response = await adminAuthService.makeAuthenticatedRequest(
        `${API_BASE_URL}/api/agents/${agentToDelete._id}`,
        { method: 'DELETE' }
      );

      if (response.ok) {
        await fetchData(); // Refresh the data
        showNotification('Agent deactivated successfully', 'success');
        setDeleteDialogOpen(false);
        setAgentToDelete(null);
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to delete agent');
      }
    } catch (err) {
      console.error('Error deleting agent:', err);
      showNotification(err.message || 'Failed to delete agent', 'error');
    }
  };

  const showNotification = (message, severity = 'info') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleNotificationClose = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const handlePaginationChange = (params) => {
    setCurrentPage(params.page + 1); // DataGrid uses 0-based indexing
    setPageSize(params.pageSize);
  };

  // DataGrid columns - Fixed the modelConfig access issue
  const columns = [
    {
      field: 'displayName',
      headerName: 'Agent Name',
      width: 200,
      renderCell: (params) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <AgentIcon color="primary" />
          <Box>
            <Typography variant="body2" fontWeight={500}>
              {params.value}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {params.row.name}
            </Typography>
          </Box>
        </Box>
      ),
    },
    {
      field: 'category',
      headerName: 'Category',
      width: 120,
      renderCell: (params) => (
        <Chip
          label={params.value}
          color="primary"
          size="small"
          variant="outlined"
        />
      ),
    },
    {
      field: 'isActive',
      headerName: 'Status',
      width: 100,
      renderCell: (params) => (
        <Chip
          label={params.value ? 'Active' : 'Inactive'}
          color={params.value ? 'success' : 'error'}
          size="small"
          icon={params.value ? <ActiveIcon /> : <ErrorIcon />}
        />
      ),
    },
    // {
    //   field: 'modelId',
    //   headerName: 'Model',
    //   width: 150,
    //   valueGetter: (value, row) => row.modelConfig?.modelId || 'N/A',
    //   renderCell: (params) => (
    //     <Chip
    //       label={params.value}
    //       variant="outlined"
    //       size="small"
    //       color="secondary"
    //     />
    //   ),
    // },
    {
      field: 'frameworkCount',
      headerName: 'Frameworks',
      width: 110,
      valueGetter: (value, row) => row.assignedFrameworks?.length || 0,
    },
    {
      field: 'totalQueries',
      headerName: 'Usage',
      width: 100,
      valueGetter: (value, row) => row.stats?.totalQueries || 0,
      type: 'number',
    },
    {
      field: 'averageRating',
      headerName: 'Rating',
      width: 100,
      valueGetter: (value, row) => row.stats?.averageRating || 0,
      // valueFormatter: (value) => value ? `${value.toFixed(1)}⭐` : 'N/A',
    },
    {
      field: 'tokensRequired',
      headerName: 'Tokens',
      width: 80,
      type: 'number',
    },
    {
      field: 'isSystemAgent',
      headerName: 'Type',
      width: 90,
      renderCell: (params) => (
        <Chip
          label={params.value ? 'System' : 'Custom'}
          color={params.value ? 'info' : 'default'}
          size="small"
          variant="outlined"
        />
      ),
    },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 120,
      sortable: false,
      renderCell: (params) => (
        <Box>
          <Tooltip title="Edit Agent">
            <IconButton
              size="small"
              onClick={() => handleEditAgent(params.row)}
              color="primary"
            >
              <EditIcon />
            </IconButton>
          </Tooltip>
          {!params.row.isSystemAgent && (
            <Tooltip title="Delete Agent">
              <IconButton
                size="small"
                onClick={() => handleDeleteAgent(params.row)}
                color="error"
              >
                <DeleteIcon />
              </IconButton>
            </Tooltip>
          )}
        </Box>
      ),
    },
  ];

  const CustomToolbar = () => (
    <GridToolbarContainer>
      <GridToolbarColumnsButton />
      <GridToolbarFilterButton />
      <GridToolbarExport />
      <Box sx={{ flexGrow: 1 }} />
      <Button
        size="small"
        startIcon={<RefreshIcon />}
        onClick={() => fetchData()}
      >
        Refresh
      </Button>
    </GridToolbarContainer>
  );

  if (loading && agents.length === 0) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 400 }}>
        <CircularProgress size={60} />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Stack spacing={3}>
        {/* Header */}
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <BrainIcon sx={{ fontSize: 32, color: 'primary.main' }} />
            <Box>
              <Typography variant="h4" component="h1" fontWeight={600}>
                Agent Management
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Manage AI agents, frameworks, and capabilities
              </Typography>
            </Box>
          </Box>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleAddAgent}
            size="large"
          >
            Add Agent
          </Button>
        </Box>

        {/* Error Alert */}
        {error && (
          <Alert severity="error" onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        {/* Filters and Search */}
        <Paper sx={{ p: 2 }}>
          <Grid container spacing={2} alignItems="center">
            <Grid size={{ xs: 12, md: 4 }}>
              <TextField
                fullWidth
                placeholder="Search agents..."
                value={searchQuery}
                onChange={handleSearch}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 3 }}>
              <FormControl fullWidth>
                <InputLabel>Category</InputLabel>
                <Select
                  value={filterCategory}
                  label="Category"
                  onChange={handleCategoryFilter}
                >
                  <MenuItem value="">All Categories</MenuItem>
                  <MenuItem value="general">General</MenuItem>
                  <MenuItem value="marriage">Marriage</MenuItem>
                  <MenuItem value="career">Career</MenuItem>
                  <MenuItem value="health">Health</MenuItem>
                  <MenuItem value="timing">Timing</MenuItem>
                  <MenuItem value="wealth">Wealth</MenuItem>
                  <MenuItem value="education">Education</MenuItem>
                  <MenuItem value="custom">Custom</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, md: 3 }}>
              <FormControl fullWidth>
                <InputLabel>Status</InputLabel>
                <Select
                  value={filterActive}
                  label="Status"
                  onChange={handleActiveFilter}
                >
                  <MenuItem value="">All Status</MenuItem>
                  <MenuItem value="true">Active</MenuItem>
                  <MenuItem value="false">Inactive</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, md: 2 }}>
              <Button
                fullWidth
                variant="outlined"
                startIcon={<FilterIcon />}
                onClick={() => {
                  setFilterCategory('');
                  setFilterActive('');
                  setSearchQuery('');
                  setCurrentPage(1);
                }}
              >
                Clear
              </Button>
            </Grid>
          </Grid>
        </Paper>

        {/* Agents Table */}
        <Card>
          <CardHeader
            title={`AI Agents (${pagination.count})`}
            subheader="Manage AI agents and their configurations"
          />
          <CardContent sx={{ p: 0 }}>
            <DataGrid
              rows={agents}
              columns={columns}
              getRowId={(row) => row._id}
              paginationModel={{
                page: currentPage - 1, // DataGrid uses 0-based indexing
                pageSize: pageSize
              }}
              onPaginationModelChange={handlePaginationChange}
              pageSizeOptions={[5, 10, 25, 50, 100]}
              checkboxSelection
              disableRowSelectionOnClick
              slots={{
                toolbar: CustomToolbar,
              }}
              sx={{
                border: 0,
                '& .MuiDataGrid-cell': {
                  borderBottom: '1px solid #e2e8f0',
                },
                '& .MuiDataGrid-columnHeaders': {
                  backgroundColor: '#f8fafc',
                  borderBottom: '2px solid #e2e8f0',
                },
              }}
              autoHeight
              loading={loading}
            />
          </CardContent>
        </Card>
      </Stack>

      {/* Add/Edit Agent Dialog */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          {selectedAgent ? 'Edit Agent' : 'Add New Agent'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
            <Tabs value={activeTab} onChange={(e, newValue) => setActiveTab(newValue)}>
              <Tab label="Basic Info" />
              <Tab label="AI Config" />
              <Tab label="Capabilities" />
              <Tab label="Frameworks" />
            </Tabs>
          </Box>

          {/* Basic Info Tab */}
          {activeTab === 0 && (
            <Stack spacing={2} sx={{ mt: 1 }}>
              <TextField
                fullWidth
                label="Internal Name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value.toLowerCase() })}
                helperText="Unique identifier (lowercase, no spaces)"
                required
              />
              <TextField
                fullWidth
                label="Display Name"
                value={formData.displayName}
                onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                required
              />
              <TextField
                fullWidth
                label="Description"
                multiline
                rows={3}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                required
              />
              <Grid container spacing={2}>
                <Grid size={4}>
                  <FormControl fullWidth>
                    <InputLabel>Category</InputLabel>
                    <Select
                      value={formData.category}
                      label="Category"
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    >
                      <MenuItem value="general">General</MenuItem>
                      <MenuItem value="marriage">Marriage</MenuItem>
                      <MenuItem value="career">Career</MenuItem>
                      <MenuItem value="health">Health</MenuItem>
                      <MenuItem value="timing">Timing</MenuItem>
                      <MenuItem value="wealth">Wealth</MenuItem>
                      <MenuItem value="education">Education</MenuItem>
                      <MenuItem value="custom">Custom</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid size={4}>
                  <FormControl fullWidth>
                    <InputLabel>Color</InputLabel>
                    <Select
                      value={formData.color}
                      label="Color"
                      onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                    >
                      <MenuItem value="primary">Primary</MenuItem>
                      <MenuItem value="secondary">Secondary</MenuItem>
                      <MenuItem value="success">Success</MenuItem>
                      <MenuItem value="error">Error</MenuItem>
                      <MenuItem value="warning">Warning</MenuItem>
                      <MenuItem value="info">Info</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid size={4}>
                  <TextField
                    fullWidth
                    label="Tokens Required"
                    type="number"
                    value={formData.tokensRequired}
                    onChange={(e) => setFormData({ ...formData, tokensRequired: parseInt(e.target.value) || 1 })}
                    inputProps={{ min: 1, max: 10 }}
                  />
                </Grid>
              </Grid>
              <FormControlLabel
                control={
                  <Switch
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  />
                }
                label="Agent is active"
              />
            </Stack>
          )}

          {/* AI Config Tab */}
          {activeTab === 1 && (
            <Stack spacing={2} sx={{ mt: 1 }}>
              {/* <FormControl fullWidth>
                <InputLabel>AI Model</InputLabel>
                <Select
                  value={formData.modelConfig.modelId}
                  label="AI Model"
                  onChange={(e) => setFormData({
                    ...formData,
                    modelConfig: { ...formData.modelConfig, modelId: e.target.value }
                  })}
                >
                  <MenuItem value="gemini-2.0-flash">Gemini 2.0 Flash</MenuItem>
                  <MenuItem value="gpt-4">GPT-4</MenuItem>
                  <MenuItem value="gpt-3.5-turbo">GPT-3.5 Turbo</MenuItem>
                  <MenuItem value="claude-3">Claude 3</MenuItem>
                </Select>
              </FormControl> */}
              <TextField
                fullWidth
                label="System Prompt"
                multiline
                rows={6}
                value={formData.modelConfig.systemPrompt}
                onChange={(e) => setFormData({
                  ...formData,
                  modelConfig: { ...formData.modelConfig, systemPrompt: e.target.value }
                })}
                placeholder="Enter the system prompt that defines the agent's behavior and expertise..."
                required
              />
              <Grid container spacing={2}>
                <Grid size={6}>
                  <TextField
                    fullWidth
                    label="Max Tokens"
                    type="number"
                    value={formData.modelConfig.maxTokens}
                    onChange={(e) => setFormData({
                      ...formData,
                      modelConfig: { ...formData.modelConfig, maxTokens: parseInt(e.target.value) }
                    })}
                    inputProps={{ min: 100, max: 8000 }}
                  />
                </Grid>
                <Grid size={6}>
                  <Box sx={{ px: 1 }}>
                    <Typography gutterBottom>Temperature: {formData.modelConfig.temperature}</Typography>
                    <Slider
                      value={formData.modelConfig.temperature}
                      onChange={(e, value) => setFormData({
                        ...formData,
                        modelConfig: { ...formData.modelConfig, temperature: value }
                      })}
                      min={0}
                      max={2}
                      step={0.1}
                      marks={[
                        { value: 0, label: '0' },
                        { value: 1, label: '1' },
                        { value: 2, label: '2' }
                      ]}
                    />
                  </Box>
                </Grid>
              </Grid>
            </Stack>
          )}

          {/* Capabilities Tab */}
          {activeTab === 2 && (
            <Stack spacing={2} sx={{ mt: 1 }}>
              <Typography variant="h6">Analysis Capabilities</Typography>
              <Grid container spacing={1}>
                {Object.entries(formData.capabilities).map(([key, value]) => (
                  <Grid size={{ xs: 12, sm: 6 }} key={key}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={value}
                          onChange={(e) => setFormData({
                            ...formData,
                            capabilities: {
                              ...formData.capabilities,
                              [key]: e.target.checked
                            }
                          })}
                        />
                      }
                      label={key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                    />
                  </Grid>
                ))}
              </Grid>
              <TextField
                fullWidth
                label="Specializations (comma-separated)"
                value={formData.specializations.join(', ')}
                onChange={(e) => setFormData({
                  ...formData,
                  specializations: e.target.value.split(',').map(s => s.trim()).filter(s => s)
                })}
                placeholder="marriage_timing, career_guidance, health_analysis"
              />
            </Stack>
          )}

          {/* Frameworks Tab */}
          {activeTab === 3 && (
            <Stack spacing={2} sx={{ mt: 1 }}>
              <Autocomplete
                multiple
                options={frameworks}
                getOptionLabel={(option) => `${option.title} (${option.category})`}
                value={frameworks.filter(f => formData.assignedFrameworks.includes(f._id))}
                onChange={(event, newValue) => {
                  setFormData({
                    ...formData,
                    assignedFrameworks: newValue.map(f => f._id)
                  });
                }}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Assigned Frameworks"
                    placeholder="Select frameworks for this agent"
                  />
                )}
                renderTags={(value, getTagProps) =>
                  value.map((option, index) => (
                    <Chip
                      variant="outlined"
                      label={option.title}
                      {...getTagProps({ index })}
                      key={option._id}
                    />
                  ))
                }
              />
              <Typography variant="body2" color="text.secondary">
                Selected: {formData.assignedFrameworks.length} frameworks
              </Typography>
            </Stack>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button
            onClick={handleSaveAgent}
            variant="contained"
            disabled={!formData.name || !formData.displayName || !formData.description}
          >
            {selectedAgent ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to deactivate agent "{agentToDelete?.displayName}"?
            This will make the agent unavailable but preserve its data.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleConfirmDelete} variant="contained" color="error">
            Deactivate
          </Button>
        </DialogActions>
      </Dialog>

      {/* Notification Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={handleNotificationClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={handleNotificationClose}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default AgentManagement;