import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  Card,
  CardContent,
  CardActions,
  Button,
  Grid,
  IconButton,
  Avatar,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Switch,
  FormControlLabel,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Tooltip,
  Badge,
  Alert,
  Snackbar,
  Fab,
  CircularProgress,
  Pagination,
  InputAdornment,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Checkbox,
  Divider,
  LinearProgress
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Settings as SettingsIcon,
  Psychology as PsychologyIcon,
  Favorite as LoveIcon,
  Work as CareerIcon,
  HealthAndSafety as HealthIcon,
  Schedule as ScheduleIcon,
  AccountBalance as WealthIcon,
  School as EducationIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  Info as InfoIcon,
  Star as StarIcon,
  TrendingUp as TrendingUpIcon,
  Assignment as AssignmentIcon,
  Description as DescriptionIcon,
  Visibility as VisibilityIcon,
  Close as CloseIcon,
  Save as SaveIcon,
  Analytics as AnalyticsIcon
} from '@mui/icons-material';
import { useUser } from '../contexts/UserContext';
import FrameworkSelector from '../components/FrameworkSelector';
import axios from 'axios';
import { adminApiService } from '../services/adminApiService';

const iconMap = {
  'PsychologyIcon': <PsychologyIcon />,
  'LoveIcon': <LoveIcon />,
  'CareerIcon': <CareerIcon />,
  'HealthIcon': <HealthIcon />,
  'ScheduleIcon': <ScheduleIcon />,
  'WealthIcon': <WealthIcon />,
  'EducationIcon': <EducationIcon />,
  'StarIcon': <StarIcon />,
  'TrendingUpIcon': <TrendingUpIcon />
};

const availableIcons = [
  { name: 'PsychologyIcon', icon: <PsychologyIcon />, label: 'Psychology' },
  { name: 'LoveIcon', icon: <LoveIcon />, label: 'Love' },
  { name: 'CareerIcon', icon: <CareerIcon />, label: 'Career' },
  { name: 'HealthIcon', icon: <HealthIcon />, label: 'Health' },
  { name: 'ScheduleIcon', icon: <ScheduleIcon />, label: 'Schedule' },
  { name: 'WealthIcon', icon: <WealthIcon />, label: 'Wealth' },
  { name: 'EducationIcon', icon: <EducationIcon />, label: 'Education' },
  { name: 'StarIcon', icon: <StarIcon />, label: 'Star' },
  { name: 'TrendingUpIcon', icon: <TrendingUpIcon />, label: 'Trending' }
];

const AdminAgentManagement = () => {
  const { user } = useUser();
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [frameworkDialogOpen, setFrameworkDialogOpen] = useState(false);
  const [selectedAgent, setSelectedAgent] = useState(null);
  const [frameworks, setFrameworks] = useState([]);
  const [pagination, setPagination] = useState({ current: 1, total: 1, count: 0 });
  const [filters, setFilters] = useState({
    search: '',
    category: 'all',
    isActive: true
  });
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [loadingFrameworks, setLoadingFrameworks] = useState(false);

  // Form states
  const [formData, setFormData] = useState({
    name: '',
    displayName: '',
    description: '',
    icon: 'PsychologyIcon',
    color: 'primary',
    category: 'custom',
    capabilities: {
      canAnalyzeMarriage: false,
      canAnalyzeCareer: false,
      canAnalyzeHealth: false,
      canAnalyzeTiming: false,
      canAnalyzeWealth: false,
      canGenerateReports: true
    },
    modelConfig: {
      temperature: 0.7,
      maxTokens: 3000,
      systemPrompt: 'You are an expert astrologer providing personalized insights based on Vedic astrology principles.'
    },
    tokensRequired: 1,
    isActive: true,
    assignedFrameworks: []
  });

  useEffect(() => {
    fetchAgents();
    fetchFrameworks();
  }, [filters, pagination.current]);

  const fetchAgents = async () => {
    try {
      setLoading(true);
      const response = await adminApiService.getAgents({
        page: pagination.current,
        limit: 10,
        ...filters
      });

      setAgents(response.agents || []);
      setPagination(response.pagination || { current: 1, total: 1, count: 0 });
    } catch (error) {
      console.error('Error fetching agents:', error);
      showSnackbar('Failed to fetch agents', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchFrameworks = async () => {
    try {
      setLoadingFrameworks(true);
      const response = await adminApiService.getFrameworks();
      setFrameworks(response.frameworks || []);
    } catch (error) {
      console.error('Error fetching frameworks:', error);
    } finally {
      setLoadingFrameworks(false);
    }
  };

  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const resetForm = () => {
    setFormData({
      name: '',
      displayName: '',
      description: '',
      icon: 'PsychologyIcon',
      color: 'primary',
      category: 'custom',
      capabilities: {
        canAnalyzeMarriage: false,
        canAnalyzeCareer: false,
        canAnalyzeHealth: false,
        canAnalyzeTiming: false,
        canAnalyzeWealth: false,
        canGenerateReports: true
      },
      modelConfig: {
        temperature: 0.7,
        maxTokens: 3000,
        systemPrompt: 'You are an expert astrologer providing personalized insights based on Vedic astrology principles.'
      },
      tokensRequired: 1,
      isActive: true,
      assignedFrameworks: []
    });
  };

  const handleCreateAgent = async () => {
    try {
      await adminApiService.createAgent(formData);
      showSnackbar('Agent created successfully');
      setCreateDialogOpen(false);
      resetForm();
      fetchAgents();
    } catch (error) {
      console.error('Error creating agent:', error);
      showSnackbar(error.message || 'Failed to create agent', 'error');
    }
  };

  const handleUpdateAgent = async () => {
    try {
      await adminApiService.updateAgent(selectedAgent._id, formData);
      showSnackbar('Agent updated successfully');
      setEditDialogOpen(false);
      resetForm();
      setSelectedAgent(null);
      fetchAgents();
    } catch (error) {
      console.error('Error updating agent:', error);
      showSnackbar(error.message || 'Failed to update agent', 'error');
    }
  };

  const handleDeleteAgent = async (agentId) => {
    if (!window.confirm('Are you sure you want to deactivate this agent?')) {
      return;
    }

    try {
      await adminApiService.deleteAgent(agentId);
      showSnackbar('Agent deactivated successfully');
      fetchAgents();
    } catch (error) {
      console.error('Error deleting agent:', error);
      showSnackbar(error.message || 'Failed to deactivate agent', 'error');
    }
  };

  const handleEditAgent = (agent) => {
    setSelectedAgent(agent);
    setFormData({
      name: agent.name,
      displayName: agent.displayName,
      description: agent.description,
      icon: agent.icon,
      color: agent.color,
      category: agent.category,
      capabilities: { ...agent.capabilities },
      modelConfig: { ...agent.modelConfig },
      tokensRequired: agent.tokensRequired,
      isActive: agent.isActive,
      assignedFrameworks: agent.assignedFrameworks?.map(f => f._id) || []
    });
    setEditDialogOpen(true);
  };

  const handleManageFrameworks = (agent) => {
    setSelectedAgent(agent);
    setFormData({
      ...formData,
      assignedFrameworks: agent.assignedFrameworks?.map(f => f._id) || []
    });
    setFrameworkDialogOpen(true);
  };

  const handleFrameworkToggle = (frameworkId) => {
    setFormData(prev => ({
      ...prev,
      assignedFrameworks: prev.assignedFrameworks.includes(frameworkId)
        ? prev.assignedFrameworks.filter(id => id !== frameworkId)
        : [...prev.assignedFrameworks, frameworkId]
    }));
  };

  const handleUpdateFrameworks = async () => {
    try {
      await adminApiService.updateAgent(selectedAgent._id, {
        assignedFrameworks: formData.assignedFrameworks
      });
      showSnackbar('Frameworks updated successfully');
      setFrameworkDialogOpen(false);
      setSelectedAgent(null);
      fetchAgents();
    } catch (error) {
      console.error('Error updating frameworks:', error);
      showSnackbar(error.message || 'Failed to update frameworks', 'error');
    }
  };

  const renderAgentCard = (agent) => (
    <Grid item xs={12} sm={6} md={4} key={agent._id}>
      <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <CardContent sx={{ flexGrow: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <Avatar sx={{ bgcolor: `${agent.color}.main`, mr: 2 }}>
              {iconMap[agent.icon] || <PsychologyIcon />}
            </Avatar>
            <Box sx={{ flexGrow: 1 }}>
              <Typography variant="h6" noWrap>
                {agent.displayName}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {agent.name}
              </Typography>
            </Box>
            <Chip
              label={agent.isActive ? 'Active' : 'Inactive'}
              color={agent.isActive ? 'success' : 'default'}
              size="small"
            />
          </Box>

          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {agent.description}
          </Typography>

          <Box sx={{ mb: 2 }}>
            <Chip label={agent.category} size="small" variant="outlined" sx={{ mr: 1 }} />
            <Badge badgeContent={agent.assignedFrameworks?.length || 0} color="primary">
              <Chip label="Frameworks" size="small" />
            </Badge>
          </Box>

          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 'auto' }}>
            <Typography variant="caption" color="text.secondary">
              {agent.stats?.totalQueries || 0} queries
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {agent.tokensRequired} token(s)
            </Typography>
          </Box>
        </CardContent>

        <CardActions>
          <Tooltip title="Edit Agent">
            <IconButton size="small" onClick={() => handleEditAgent(agent)}>
              <EditIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Manage Frameworks">
            <IconButton size="small" onClick={() => handleManageFrameworks(agent)}>
              <AssignmentIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Agent Statistics">
            <IconButton size="small">
              <AnalyticsIcon />
            </IconButton>
          </Tooltip>
          {!agent.isSystemAgent && (
            <Tooltip title="Deactivate Agent">
              <IconButton 
                size="small" 
                color="error" 
                onClick={() => handleDeleteAgent(agent._id)}
              >
                <DeleteIcon />
              </IconButton>
            </Tooltip>
          )}
        </CardActions>
      </Card>
    </Grid>
  );

  const renderCreateEditDialog = (isEdit = false) => (
    <Dialog
      open={isEdit ? editDialogOpen : createDialogOpen}
      onClose={() => {
        isEdit ? setEditDialogOpen(false) : setCreateDialogOpen(false);
        resetForm();
        setSelectedAgent(null);
      }}
      maxWidth="md"
      fullWidth
    >
      <DialogTitle>
        {isEdit ? 'Edit Agent' : 'Create New Agent'}
      </DialogTitle>
      <DialogContent>
        <Grid container spacing={3} sx={{ mt: 1 }}>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Agent Name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              helperText="Unique identifier (lowercase, no spaces)"
              disabled={isEdit}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Display Name"
              value={formData.displayName}
              onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Description"
              multiline
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <FormControl fullWidth>
              <InputLabel>Icon</InputLabel>
              <Select
                value={formData.icon}
                label="Icon"
                onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
              >
                {availableIcons.map((iconOption) => (
                  <MenuItem key={iconOption.name} value={iconOption.name}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      {iconOption.icon}
                      {iconOption.label}
                    </Box>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={4}>
            <FormControl fullWidth>
              <InputLabel>Color</InputLabel>
              <Select
                value={formData.color}
                label="Color"
                onChange={(e) => setFormData({ ...formData, color: e.target.value })}
              >
                {['primary', 'secondary', 'success', 'error', 'warning', 'info'].map((color) => (
                  <MenuItem key={color} value={color}>
                    <Chip label={color} color={color} size="small" />
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={4}>
            <FormControl fullWidth>
              <InputLabel>Category</InputLabel>
              <Select
                value={formData.category}
                label="Category"
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              >
                {['general', 'marriage', 'career', 'health', 'timing', 'wealth', 'education', 'custom'].map((category) => (
                  <MenuItem key={category} value={category}>
                    {category.charAt(0).toUpperCase() + category.slice(1)}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Tokens Required"
              type="number"
              value={formData.tokensRequired}
              onChange={(e) => setFormData({ ...formData, tokensRequired: parseInt(e.target.value) })}
              inputProps={{ min: 1 }}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <FormControlLabel
              control={
                <Switch
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                />
              }
              label="Active"
            />
          </Grid>
          
          {/* Capabilities */}
          <Grid item xs={12}>
            <Typography variant="subtitle2" gutterBottom>Capabilities</Typography>
            <Grid container spacing={2}>
              {Object.entries(formData.capabilities).map(([key, value]) => (
                <Grid item xs={12} sm={6} key={key}>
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
          </Grid>

          {/* Model Configuration */}
          <Grid item xs={12}>
            <Typography variant="subtitle2" gutterBottom>Model Configuration</Typography>
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Temperature"
              type="number"
              value={formData.modelConfig.temperature}
              onChange={(e) => setFormData({
                ...formData,
                modelConfig: {
                  ...formData.modelConfig,
                  temperature: parseFloat(e.target.value)
                }
              })}
              inputProps={{ min: 0, max: 2, step: 0.1 }}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Max Tokens"
              type="number"
              value={formData.modelConfig.maxTokens}
              onChange={(e) => setFormData({
                ...formData,
                modelConfig: {
                  ...formData.modelConfig,
                  maxTokens: parseInt(e.target.value)
                }
              })}
              inputProps={{ min: 100 }}
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="System Prompt"
              multiline
              rows={4}
              value={formData.modelConfig.systemPrompt}
              onChange={(e) => setFormData({
                ...formData,
                modelConfig: {
                  ...formData.modelConfig,
                  systemPrompt: e.target.value
                }
              })}
            />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={() => {
          isEdit ? setEditDialogOpen(false) : setCreateDialogOpen(false);
          resetForm();
          setSelectedAgent(null);
        }}>
          Cancel
        </Button>
        <Button
          onClick={isEdit ? handleUpdateAgent : handleCreateAgent}
          variant="contained"
          startIcon={<SaveIcon />}
        >
          {isEdit ? 'Update' : 'Create'}
        </Button>
      </DialogActions>
    </Dialog>
  );

  const renderFrameworkDialog = () => (
    <Dialog
      open={frameworkDialogOpen}
      onClose={() => {
        setFrameworkDialogOpen(false);
        setSelectedAgent(null);
      }}
      maxWidth="md"
      fullWidth
    >
      <DialogTitle>
        Manage Frameworks - {selectedAgent?.displayName}
      </DialogTitle>
      <DialogContent>
        <FrameworkSelector
          selectedFrameworks={formData.assignedFrameworks}
          onSelectionChange={(selectedIds) => setFormData({ ...formData, assignedFrameworks: selectedIds })}
          showSelected={true}
          maxHeight={500}
          authToken={localStorage.getItem('local_token')}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={() => {
          setFrameworkDialogOpen(false);
          setSelectedAgent(null);
        }}>
          Cancel
        </Button>
        <Button
          onClick={handleUpdateFrameworks}
          variant="contained"
          startIcon={<SaveIcon />}
        >
          Update Frameworks
        </Button>
      </DialogActions>
    </Dialog>
  );

  return (
    <Container maxWidth="xl">
      <Box sx={{ py: 4 }}>
        {/* Header */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
          <Box>
            <Typography variant="h4" component="h1" gutterBottom>
              Agent Management
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Create and manage AI agents with custom framework assignments
            </Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setCreateDialogOpen(true)}
            size="large"
          >
            Create Agent
          </Button>
        </Box>

        {/* Filters */}
        <Paper sx={{ p: 3, mb: 3 }}>
          <Grid container spacing={3} alignItems="center">
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                placeholder="Search agents..."
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon />
                    </InputAdornment>
                  )
                }}
              />
            </Grid>
            <Grid item xs={12} sm={3}>
              <FormControl fullWidth>
                <InputLabel>Category</InputLabel>
                <Select
                  value={filters.category}
                  label="Category"
                  onChange={(e) => setFilters({ ...filters, category: e.target.value })}
                >
                  <MenuItem value="all">All Categories</MenuItem>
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
            <Grid item xs={12} sm={3}>
              <FormControlLabel
                control={
                  <Switch
                    checked={filters.isActive}
                    onChange={(e) => setFilters({ ...filters, isActive: e.target.checked })}
                  />
                }
                label="Active Only"
              />
            </Grid>
            <Grid item xs={12} sm={2}>
              <Button
                fullWidth
                variant="outlined"
                onClick={fetchAgents}
                startIcon={<FilterIcon />}
              >
                Refresh
              </Button>
            </Grid>
          </Grid>
        </Paper>

        {/* Agent Cards */}
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress size={60} />
          </Box>
        ) : agents.length === 0 ? (
          <Paper sx={{ p: 8, textAlign: 'center' }}>
            <Typography variant="h6" color="text.secondary" gutterBottom>
              No agents found
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Create your first agent to get started
            </Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => setCreateDialogOpen(true)}
            >
              Create First Agent
            </Button>
          </Paper>
        ) : (
          <>
            <Grid container spacing={3}>
              {agents.map(renderAgentCard)}
            </Grid>

            {/* Pagination */}
            {pagination.total > 1 && (
              <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
                <Pagination
                  count={pagination.total}
                  page={pagination.current}
                  onChange={(e, page) => setPagination({ ...pagination, current: page })}
                  color="primary"
                />
              </Box>
            )}
          </>
        )}

        {/* Dialogs */}
        {renderCreateEditDialog(false)}
        {renderCreateEditDialog(true)}
        {renderFrameworkDialog()}

        {/* Snackbar */}
        <Snackbar
          open={snackbar.open}
          autoHideDuration={6000}
          onClose={() => setSnackbar({ ...snackbar, open: false })}
        >
          <Alert
            onClose={() => setSnackbar({ ...snackbar, open: false })}
            severity={snackbar.severity}
            sx={{ width: '100%' }}
          >
            {snackbar.message}
          </Alert>
        </Snackbar>
      </Box>
    </Container>
  );
};

export default AdminAgentManagement;
