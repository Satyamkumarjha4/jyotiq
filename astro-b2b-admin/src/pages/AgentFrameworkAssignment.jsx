import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  CardHeader,
  Paper,
  Button,
  Chip,
  Avatar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  IconButton,
  Tooltip,
  Alert,
  Snackbar,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  InputAdornment,
  Stack,
  Divider,
  Badge
} from '@mui/material';
import {
  DragIndicator as DragIcon,
  Person as PersonIcon,
  Psychology as PsychologyIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  SwapHoriz as TransferIcon,
  Analytics as AnalyticsIcon,
  Refresh as RefreshIcon,
  Assignment as AssignmentIcon,
  Clear as ClearIcon
} from '@mui/icons-material';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import { adminApiService } from '../services/adminApiService';

const AgentFrameworkAssignment = () => {
  const [agents, setAgents] = useState([]);
  const [frameworks, setFrameworks] = useState([]);
  const [unassignedFrameworks, setUnassignedFrameworks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState(null);
  const [mappingData, setMappingData] = useState(null);
  
  // Filter states
  const [filters, setFilters] = useState({
    agentCategory: '',
    frameworkCategory: '',
    search: ''
  });
  
  // Dialog states
  const [transferDialog, setTransferDialog] = useState({
    open: false,
    framework: null,
    fromAgent: null,
    toAgent: null
  });
  
  const [analyticsDialog, setAnalyticsDialog] = useState(false);
  
  // Toast state
  const [toast, setToast] = useState({
    open: false,
    message: '',
    severity: 'info'
  });

  // Categories for filtering
  const agentCategories = ['general', 'marriage', 'career', 'health', 'timing', 'wealth', 'education', 'custom'];
  const frameworkCategories = ['Marriage', 'Career', 'Health', 'Timing', 'General', 'Custom'];

  const showToast = (message, severity = 'info') => {
    setToast({ open: true, message, severity });
  };

  const handleCloseToast = () => {
    setToast(prev => ({ ...prev, open: false }));
  };

  // Fetch all mapping data
  const fetchMappingData = useCallback(async () => {
    try {
      setLoading(true);
      const response = await adminApiService.getComprehensiveMapping();
      
      if (response.success) {
        setFrameworks(response.frameworks || []);
        setAgents(response.agents || []);
        setMappingData(response.mappingData || {});
        
        // Separate unassigned frameworks
        const unassigned = (response.frameworks || []).filter(fw => !fw.assignedAgents || fw.assignedAgents.length === 0);
        setUnassignedFrameworks(unassigned);
        
        // Set analytics from the comprehensive response
        setAnalytics(response.stats || {});
        
        showToast('Assignment data loaded successfully', 'success');
      }
    } catch (error) {
      console.error('Error fetching mapping data:', error);
      showToast('Failed to load assignment data', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMappingData();
  }, [fetchMappingData]);

  // Handle drag and drop
  const onDragEnd = async (result) => {
    const { source, destination, draggableId } = result;

    if (!destination) return;

    // If dropped in the same location, do nothing
    if (source.droppableId === destination.droppableId && source.index === destination.index) {
      return;
    }

    const frameworkId = draggableId;
    
    try {
      if (destination.droppableId === 'unassigned') {
        // Unassign framework
        const sourceAgentId = source.droppableId.replace('agent-', '');
        await adminApiService.bulkAssignFrameworks(sourceAgentId, [frameworkId], 'unassign');
        showToast('Framework unassigned successfully', 'success');
      } else if (source.droppableId === 'unassigned') {
        // Assign framework to agent
        const targetAgentId = destination.droppableId.replace('agent-', '');
        await adminApiService.bulkAssignFrameworks(targetAgentId, [frameworkId], 'assign');
        showToast('Framework assigned successfully', 'success');
      } else {
        // Transfer between agents
        const fromAgentId = source.droppableId.replace('agent-', '');
        const toAgentId = destination.droppableId.replace('agent-', '');
        
        await adminApiService.transferFrameworks(fromAgentId, toAgentId, [frameworkId]);
        showToast('Framework transferred successfully', 'success');
      }
      
      // Refresh data
      await fetchMappingData();
    } catch (error) {
      console.error('Error in drag and drop:', error);
      showToast('Failed to update framework assignment', 'error');
    }
  };

  // Filter functions
  const filteredAgents = agents.filter(agent => {
    if (filters.agentCategory && agent.category !== filters.agentCategory) return false;
    if (filters.search && !agent.displayName.toLowerCase().includes(filters.search.toLowerCase())) return false;
    return true;
  });

  const filteredFrameworks = frameworks.filter(framework => {
    if (filters.frameworkCategory && framework.category !== filters.frameworkCategory) return false;
    if (filters.search && !framework.title.toLowerCase().includes(filters.search.toLowerCase())) return false;
    return true;
  });

  const filteredUnassigned = unassignedFrameworks.filter(framework => {
    if (filters.frameworkCategory && framework.category !== filters.frameworkCategory) return false;
    if (filters.search && !framework.title.toLowerCase().includes(filters.search.toLowerCase())) return false;
    return true;
  });

  // Get frameworks assigned to a specific agent
  const getAgentFrameworks = (agentId) => {
    return filteredFrameworks.filter(framework => 
      framework.assignedAgents && framework.assignedAgents.some(agent => agent._id === agentId)
    );
  };

  const FrameworkCard = ({ framework, index, isDragDisabled = false }) => (
    <Draggable draggableId={framework._id} index={index} isDragDisabled={isDragDisabled}>
      {(provided, snapshot) => (
        <Card
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          sx={{
            mb: 1,
            opacity: snapshot.isDragging ? 0.8 : 1,
            transform: snapshot.isDragging ? 'rotate(5deg)' : 'none',
            transition: 'all 0.2s ease',
            cursor: isDragDisabled ? 'default' : 'grab',
            '&:hover': {
              boxShadow: isDragDisabled ? 1 : 3,
              transform: isDragDisabled ? 'none' : 'scale(1.02)'
            }
          }}
        >
          <CardContent sx={{ py: 1, px: 2, '&:last-child': { pb: 1 } }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              {!isDragDisabled && <DragIcon color="action" fontSize="small" />}
              <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                <Typography variant="subtitle2" noWrap>
                  {framework.title}
                </Typography>
                <Stack direction="row" spacing={1} sx={{ mt: 0.5 }}>
                  <Chip label={framework.category} size="small" color="primary" variant="outlined" />
                  {framework.assignedAgents && framework.assignedAgents.length > 1 && (
                    <Chip 
                      label={`${framework.assignedAgents.length} agents`} 
                      size="small" 
                      color="info" 
                      variant="filled" 
                    />
                  )}
                  {framework.totalRules > 0 && (
                    <Chip 
                      label={`${framework.totalRules} rules`} 
                      size="small" 
                      color="secondary" 
                      variant="outlined" 
                    />
                  )}
                </Stack>
              </Box>
            </Box>
          </CardContent>
        </Card>
      )}
    </Draggable>
  );

  const AgentDropZone = ({ agent }) => {
    const agentFrameworks = getAgentFrameworks(agent._id);
    
    return (
      <Card sx={{ height: 400, display: 'flex', flexDirection: 'column' }}>
        <CardHeader
          avatar={
            <Badge badgeContent={agentFrameworks.length} color="primary">
              <Avatar sx={{ bgcolor: agent.color === 'primary' ? '#1976d2' : '#9c27b0' }}>
                <PersonIcon />
              </Avatar>
            </Badge>
          }
          title={agent.displayName}
          subheader={`${agent.category} • ${agentFrameworks.length} frameworks`}
          sx={{ pb: 1 }}
        />
        <Divider />
        <Box sx={{ flexGrow: 1, overflow: 'hidden' }}>
          <Droppable droppableId={`agent-${agent._id}`}>
            {(provided, snapshot) => (
              <Box
                ref={provided.innerRef}
                {...provided.droppableProps}
                sx={{
                  height: '100%',
                  p: 1,
                  backgroundColor: snapshot.isDraggingOver ? '#e3f2fd' : 'transparent',
                  overflowY: 'auto'
                }}
              >
                {agentFrameworks.map((framework, index) => (
                  <FrameworkCard key={framework._id} framework={framework} index={index} />
                ))}
                {provided.placeholder}
                {agentFrameworks.length === 0 && (
                  <Box sx={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    height: '100%',
                    color: 'text.secondary',
                    fontStyle: 'italic'
                  }}>
                    Drop frameworks here
                  </Box>
                )}
              </Box>
            )}
          </Droppable>
        </Box>
      </Card>
    );
  };

  if (loading) {
    return (
      <Container maxWidth="xl" sx={{ py: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 400 }}>
          <Typography>Loading assignment data...</Typography>
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" gutterBottom>
          Agent Framework Assignment
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Drag and drop frameworks between agents to manage assignments
        </Typography>
      </Box>

      {/* Action Bar */}
      <Paper sx={{ p: 2, mb: 3 }} elevation={1}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={6} md={3}>
            <FormControl fullWidth size="small">
              <InputLabel>Agent Category</InputLabel>
              <Select
                value={filters.agentCategory}
                onChange={(e) => setFilters(prev => ({ ...prev, agentCategory: e.target.value }))}
                label="Agent Category"
              >
                <MenuItem value="">All Categories</MenuItem>
                {agentCategories.map(category => (
                  <MenuItem key={category} value={category}>{category}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <FormControl fullWidth size="small">
              <InputLabel>Framework Category</InputLabel>
              <Select
                value={filters.frameworkCategory}
                onChange={(e) => setFilters(prev => ({ ...prev, frameworkCategory: e.target.value }))}
                label="Framework Category"
              >
                <MenuItem value="">All Categories</MenuItem>
                {frameworkCategories.map(category => (
                  <MenuItem key={category} value={category}>{category}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <TextField
              fullWidth
              size="small"
              placeholder="Search agents or frameworks..."
              value={filters.search}
              onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={2}>
            <Stack direction="row" spacing={1}>
              <Tooltip title="View Analytics">
                <IconButton onClick={() => setAnalyticsDialog(true)} color="primary">
                  <AnalyticsIcon />
                </IconButton>
              </Tooltip>
              <Tooltip title="Refresh Data">
                <IconButton onClick={fetchMappingData} color="primary">
                  <RefreshIcon />
                </IconButton>
              </Tooltip>
              <Tooltip title="Clear Filters">
                <IconButton 
                  onClick={() => setFilters({ agentCategory: '', frameworkCategory: '', search: '' })}
                  color="secondary"
                >
                  <ClearIcon />
                </IconButton>
              </Tooltip>
            </Stack>
          </Grid>
        </Grid>
      </Paper>

      <DragDropContext onDragEnd={onDragEnd}>
        <Grid container spacing={3}>
          {/* Unassigned Frameworks */}
          <Grid item xs={12} md={3}>
            <Card sx={{ height: 600, display: 'flex', flexDirection: 'column' }}>
              <CardHeader
                avatar={
                  <Badge badgeContent={filteredUnassigned.length} color="error">
                    <Avatar sx={{ bgcolor: '#f44336' }}>
                      <AssignmentIcon />
                    </Avatar>
                  </Badge>
                }
                title="Unassigned Frameworks"
                subheader={`${filteredUnassigned.length} frameworks`}
                sx={{ pb: 1 }}
              />
              <Divider />
              <Box sx={{ flexGrow: 1, overflow: 'hidden' }}>
                <Droppable droppableId="unassigned">
                  {(provided, snapshot) => (
                    <Box
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      sx={{
                        height: '100%',
                        p: 1,
                        backgroundColor: snapshot.isDraggingOver ? '#ffebee' : 'transparent',
                        overflowY: 'auto'
                      }}
                    >
                      {filteredUnassigned.map((framework, index) => (
                        <FrameworkCard key={framework._id} framework={framework} index={index} />
                      ))}
                      {provided.placeholder}
                      {filteredUnassigned.length === 0 && (
                        <Box sx={{ 
                          display: 'flex', 
                          alignItems: 'center', 
                          justifyContent: 'center', 
                          height: '100%',
                          color: 'text.secondary',
                          fontStyle: 'italic'
                        }}>
                          {unassignedFrameworks.length === 0 ? 'All frameworks assigned!' : 'No unassigned frameworks match filters'}
                        </Box>
                      )}
                    </Box>
                  )}
                </Droppable>
              </Box>
            </Card>
          </Grid>

          {/* Agents */}
          <Grid item xs={12} md={9}>
            <Grid container spacing={2}>
              {filteredAgents.map((agent) => (
                <Grid item xs={12} sm={6} lg={4} key={agent._id}>
                  <AgentDropZone agent={agent} />
                </Grid>
              ))}
              {filteredAgents.length === 0 && (
                <Grid item xs={12}>
                  <Paper sx={{ p: 4, textAlign: 'center' }}>
                    <Typography color="text.secondary">
                      No agents match the current filters
                    </Typography>
                  </Paper>
                </Grid>
              )}
            </Grid>
          </Grid>
        </Grid>
      </DragDropContext>

      {/* Analytics Dialog */}
      <Dialog open={analyticsDialog} onClose={() => setAnalyticsDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>Assignment Analytics</DialogTitle>
        <DialogContent>
          {analytics && (
            <Grid container spacing={3}>
              <Grid item xs={12} sm={6}>
                <Paper sx={{ p: 2, textAlign: 'center' }}>
                  <Typography variant="h4" color="primary">{analytics.totalAgents}</Typography>
                  <Typography variant="subtitle1">Total Agents</Typography>
                </Paper>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Paper sx={{ p: 2, textAlign: 'center' }}>
                  <Typography variant="h4" color="success.main">{analytics.totalFrameworks}</Typography>
                  <Typography variant="subtitle1">Total Frameworks</Typography>
                </Paper>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Paper sx={{ p: 2, textAlign: 'center' }}>
                  <Typography variant="h4" color="info.main">{analytics.totalRules}</Typography>
                  <Typography variant="subtitle1">Total Rules</Typography>
                </Paper>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Paper sx={{ p: 2, textAlign: 'center' }}>
                  <Typography variant="h4" color="warning.main">{analytics.mappedRules}</Typography>
                  <Typography variant="subtitle1">Mapped Rules</Typography>
                </Paper>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Paper sx={{ p: 2, textAlign: 'center' }}>
                  <Typography variant="h4" color="error.main">{analytics.unmappedRules}</Typography>
                  <Typography variant="subtitle1">Unmapped Rules</Typography>
                </Paper>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Paper sx={{ p: 2, textAlign: 'center' }}>
                  <Typography variant="h4" color="secondary.main">{analytics.multiFrameworkRules}</Typography>
                  <Typography variant="subtitle1">Multi-Framework Rules</Typography>
                </Paper>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Paper sx={{ p: 2, textAlign: 'center' }}>
                  <Typography variant="h4" color="primary">{analytics.averageRulesPerFramework}</Typography>
                  <Typography variant="subtitle1">Avg Rules/Framework</Typography>
                </Paper>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Paper sx={{ p: 2, textAlign: 'center' }}>
                  <Typography variant="h4" color="success.main">{analytics.averageFrameworksPerAgent}</Typography>
                  <Typography variant="subtitle1">Avg Frameworks/Agent</Typography>
                </Paper>
              </Grid>
              
              {/* Coverage Analysis */}
              <Grid item xs={12}>
                <Typography variant="h6" gutterBottom>Coverage Analysis</Typography>
                <Stack spacing={2}>
                  <Alert severity={analytics.unmappedRules > 0 ? "warning" : "success"}>
                    {analytics.unmappedRules} rules are not assigned to any framework. 
                    {analytics.unmappedRules > 0 ? " Consider reviewing and assigning these rules to improve coverage." : " All rules are properly mapped!"}
                  </Alert>
                  <Alert severity="info">
                    {analytics.multiFrameworkRules} rules are used across multiple frameworks, 
                    indicating {analytics.multiFrameworkRules > 0 ? "good reusability and consistency" : "limited rule sharing"}.
                  </Alert>
                </Stack>
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAnalyticsDialog(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* Toast */}
      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={handleCloseToast}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert onClose={handleCloseToast} severity={toast.severity} sx={{ width: '100%' }}>
          {toast.message}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default AgentFrameworkAssignment;