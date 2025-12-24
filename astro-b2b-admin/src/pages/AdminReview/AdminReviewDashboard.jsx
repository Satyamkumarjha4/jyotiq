import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  IconButton,
  Tooltip,
  Badge,
  Avatar,
  LinearProgress,
  Alert,
  Tabs,
  Tab,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TablePagination
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  People as PeopleIcon,
  Chat as ChatIcon,
  Psychology as PsychologyIcon,
  Flag as FlagIcon,
  Analytics as AnalyticsIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  Visibility as ViewIcon,
  Edit as EditIcon,
  Warning as WarningIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  Assessment as AssessmentIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { ADMIN_CONFIG } from '../../config';
import { getRealtimeSocket } from '../../services/realtimeService';

const AdminReviewDashboard = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState(0);
  const [socketConnected, setSocketConnected] = useState(false);
  
  // Data states
  const [users, setUsers] = useState([]);
  const [chatReviews, setChatReviews] = useState([]);
  const [processReviews, setProcessReviews] = useState([]);
  const [analytics, setAnalytics] = useState({});
  
  // Pagination states
  const [usersPagination, setUsersPagination] = useState({ page: 0, rowsPerPage: 10, total: 0 });
  const [chatPagination, setChatPagination] = useState({ page: 0, rowsPerPage: 10, total: 0 });
  const [processPagination, setProcessPagination] = useState({ page: 0, rowsPerPage: 10, total: 0 });
  
  // Filter states
  const [userSearch, setUserSearch] = useState('');
  const [chatFilters, setChatFilters] = useState({ status: '', flagged: '', minRating: '' });
  const [processFilters, setProcessFilters] = useState({ status: '', flagged: '', trainingData: '' });
  
  // Dialog states
  const [analyticsDialog, setAnalyticsDialog] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Realtime refresh via operation logs + polling fallback
  useEffect(() => {
    const pollMs = ADMIN_CONFIG.REALTIME?.FALLBACK_POLL_MS || 30000;
    const debounceMs = ADMIN_CONFIG.REALTIME?.REFRESH_DEBOUNCE_MS || 1200;
    let t = null;

    const refreshCurrent = () => {
      // Refresh analytics + current tab data
      fetchDashboardData();
      if (activeTab === 0) fetchUsers();
      else if (activeTab === 1) fetchChatReviews();
      else if (activeTab === 2) fetchProcessReviews();
    };

    const schedule = () => {
      if (t) clearTimeout(t);
      t = setTimeout(refreshCurrent, debounceMs);
    };

    const interval = setInterval(refreshCurrent, pollMs);

    if (ADMIN_CONFIG.REALTIME?.ENABLED) {
      const socket = getRealtimeSocket();
      const onConnect = () => setSocketConnected(true);
      const onDisconnect = () => setSocketConnected(false);
      const onOpLog = (payload) => {
        const evt = payload?.event;
        if (!evt) return;
        if (
          evt === 'session_created' ||
          evt === 'user_message' ||
          evt === 'assistant_message_saved' ||
          evt === 'token_deduct' ||
          evt === 'credit_tokens' ||
          evt === 'debit_tokens'
        ) {
          schedule();
        }
      };

      socket.on('connect', onConnect);
      socket.on('disconnect', onDisconnect);
      socket.on('operation_log', onOpLog);

      // initial status
      setSocketConnected(socket.connected);

      return () => {
        clearInterval(interval);
        if (t) clearTimeout(t);
        socket.off('connect', onConnect);
        socket.off('disconnect', onDisconnect);
        socket.off('operation_log', onOpLog);
      };
    }

    return () => {
      clearInterval(interval);
      if (t) clearTimeout(t);
    };
  }, [activeTab]);

  useEffect(() => {
    if (activeTab === 0) fetchUsers();
    else if (activeTab === 1) fetchChatReviews();
    else if (activeTab === 2) fetchProcessReviews();
  }, [activeTab, usersPagination.page, chatPagination.page, processPagination.page]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [analyticsRes] = await Promise.all([
        api.get('/api/admin/reviews/analytics/dashboard')
      ]);
      
      setAnalytics(analyticsRes.data.analytics);
      await fetchUsers(); // Load initial tab data
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const params = {
        page: usersPagination.page + 1,
        limit: usersPagination.rowsPerPage,
        search: userSearch
      };
      
      const response = await api.get('/api/admin/reviews/users', { params });
      setUsers(response.data.users);
      setUsersPagination(prev => ({
        ...prev,
        total: response.data.pagination.total
      }));
    } catch (error) {
      console.error('Error fetching users:', error);
      setError('Failed to load users');
    }
  };

  const fetchChatReviews = async () => {
    try {
      const params = {
        page: chatPagination.page + 1,
        limit: chatPagination.rowsPerPage,
        ...chatFilters
      };

      const response = await api.get('/api/admin/reviews/reviews/chats', { params });
      setChatReviews(response.data.reviews);
      setChatPagination(prev => ({
        ...prev,
        total: response.data.pagination.total
      }));
    } catch (error) {
      console.error('Error fetching chat reviews:', error);
      setError('Failed to load chat reviews');
    }
  };

  const fetchProcessReviews = async () => {
    try {
      const params = {
        page: processPagination.page + 1,
        limit: processPagination.rowsPerPage,
        ...processFilters
      };

      const response = await api.get('/api/admin/reviews/reviews/thinking-processes', { params });
      setProcessReviews(response.data.reviews);
      setProcessPagination(prev => ({
        ...prev,
        total: response.data.pagination.total
      }));
    } catch (error) {
      console.error('Error fetching process reviews:', error);
      setError('Failed to load process reviews');
    }
  };

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const handleUserSearch = () => {
    setUsersPagination(prev => ({ ...prev, page: 0 }));
    fetchUsers();
  };

  const handleChatFilterChange = (field, value) => {
    setChatFilters(prev => ({ ...prev, [field]: value }));
    setChatPagination(prev => ({ ...prev, page: 0 }));
  };

  const handleProcessFilterChange = (field, value) => {
    setProcessFilters(prev => ({ ...prev, [field]: value }));
    setProcessPagination(prev => ({ ...prev, page: 0 }));
  };

  const getStatusColor = (status) => {
    const colors = {
      'draft': 'default',
      'completed': 'success',
      'requires_followup': 'warning',
      'escalated': 'error',
      'active': 'success',
      'archived': 'default',
      'ended': 'secondary'
    };
    return colors[status] || 'default';
  };

  const getRatingColor = (rating) => {
    if (rating >= 4) return 'success';
    if (rating >= 3) return 'warning';
    return 'error';
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Analytics Cards Component
  const AnalyticsCards = () => (
    <Grid container spacing={3} sx={{ mb: 3 }}>
      <Grid item xs={12} sm={6} md={3}>
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Box>
                <Typography color="textSecondary" gutterBottom variant="h6">
                  Total Users
                </Typography>
                <Typography variant="h4">
                  {usersPagination.total}
                </Typography>
              </Box>
              <PeopleIcon sx={{ fontSize: 40, color: 'primary.main' }} />
            </Box>
          </CardContent>
        </Card>
      </Grid>
      
      <Grid item xs={12} sm={6} md={3}>
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Box>
                <Typography color="textSecondary" gutterBottom variant="h6">
                  Chat Reviews
                </Typography>
                <Typography variant="h4">
                  {chatPagination.total}
                </Typography>
              </Box>
              <ChatIcon sx={{ fontSize: 40, color: 'info.main' }} />
            </Box>
          </CardContent>
        </Card>
      </Grid>
      
      <Grid item xs={12} sm={6} md={3}>
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Box>
                <Typography color="textSecondary" gutterBottom variant="h6">
                  Process Reviews
                </Typography>
                <Typography variant="h4">
                  {processPagination.total}
                </Typography>
              </Box>
              <PsychologyIcon sx={{ fontSize: 40, color: 'secondary.main' }} />
            </Box>
          </CardContent>
        </Card>
      </Grid>
      
      <Grid item xs={12} sm={6} md={3}>
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Box>
                <Typography color="textSecondary" gutterBottom variant="h6">
                  Avg Chat Rating
                </Typography>
                <Typography variant="h4" color={getRatingColor(analytics.chatAnalytics?.avgOverallRating || 0)}>
                  {(analytics.chatAnalytics?.avgOverallRating || 0).toFixed(1)}
                </Typography>
              </Box>
              <AssessmentIcon sx={{ fontSize: 40, color: 'success.main' }} />
            </Box>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  // Users Tab Component
  const UsersTab = () => (
    <Box>
      <Box sx={{ mb: 3, display: 'flex', gap: 2, alignItems: 'center' }}>
        <TextField
          label="Search Users"
          variant="outlined"
          size="small"
          value={userSearch}
          onChange={(e) => setUserSearch(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleUserSearch()}
        />
        <Button
          variant="contained"
          startIcon={<SearchIcon />}
          onClick={handleUserSearch}
        >
          Search
        </Button>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>User</TableCell>
              <TableCell>Role</TableCell>
              <TableCell>Sessions</TableCell>
              <TableCell>Messages</TableCell>
              <TableCell>Reviews</TableCell>
              <TableCell>Avg Rating</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {users.map((user) => (
              <TableRow key={user._id} hover>
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Avatar sx={{ width: 32, height: 32 }}>
                      {user.name?.charAt(0)?.toUpperCase()}
                    </Avatar>
                    <Box>
                      <Typography variant="body2" fontWeight="medium">
                        {user.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {user.email}
                      </Typography>
                    </Box>
                  </Box>
                </TableCell>
                <TableCell>
                  <Chip
                    label={user.role}
                    size="small"
                    color={user.role === 'admin' ? 'primary' : 'default'}
                  />
                </TableCell>
                <TableCell>{user.stats.totalSessions || 0}</TableCell>
                <TableCell>{user.stats.totalMessages || 0}</TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    {user.stats.totalReviews || 0}
                    {user.stats.flaggedCount > 0 && (
                      <Badge badgeContent={user.stats.flaggedCount} color="error">
                        <FlagIcon fontSize="small" />
                      </Badge>
                    )}
                  </Box>
                </TableCell>
                <TableCell>
                  <Chip
                    label={(user.stats.avgRating || 0).toFixed(1)}
                    size="small"
                    color={getRatingColor(user.stats.avgRating || 0)}
                  />
                </TableCell>
                <TableCell>
                  <Chip
                    label={user.isActive ? 'Active' : 'Inactive'}
                    size="small"
                    color={user.isActive ? 'success' : 'default'}
                  />
                </TableCell>
                <TableCell>
                  <Tooltip title="View Details">
                    <IconButton
                      size="small"
                      onClick={() => navigate(`/admin-review/users/${user._id}`)}
                    >
                      <ViewIcon />
                    </IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={usersPagination.total}
          rowsPerPage={usersPagination.rowsPerPage}
          page={usersPagination.page}
          onPageChange={(event, newPage) => 
            setUsersPagination(prev => ({ ...prev, page: newPage }))
          }
          onRowsPerPageChange={(event) => 
            setUsersPagination(prev => ({ 
              ...prev, 
              rowsPerPage: parseInt(event.target.value, 10), 
              page: 0 
            }))
          }
        />
      </TableContainer>
    </Box>
  );

  // Chat Reviews Tab Component
  const ChatReviewsTab = () => (
    <Box>
      <Box sx={{ mb: 3, display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
        <FormControl size="small" sx={{ minWidth: 120 }}>
          <InputLabel>Status</InputLabel>
          <Select
            value={chatFilters.status}
            label="Status"
            onChange={(e) => handleChatFilterChange('status', e.target.value)}
          >
            <MenuItem value="">All</MenuItem>
            <MenuItem value="draft">Draft</MenuItem>
            <MenuItem value="completed">Completed</MenuItem>
            <MenuItem value="requires_followup">Needs Follow-up</MenuItem>
          </Select>
        </FormControl>
        
        <FormControl size="small" sx={{ minWidth: 120 }}>
          <InputLabel>Flagged</InputLabel>
          <Select
            value={chatFilters.flagged}
            label="Flagged"
            onChange={(e) => handleChatFilterChange('flagged', e.target.value)}
          >
            <MenuItem value="">All</MenuItem>
            <MenuItem value="true">Flagged</MenuItem>
            <MenuItem value="false">Not Flagged</MenuItem>
          </Select>
        </FormControl>
        
        <TextField
          label="Min Rating"
          type="number"
          size="small"
          value={chatFilters.minRating}
          onChange={(e) => handleChatFilterChange('minRating', e.target.value)}
          inputProps={{ min: 1, max: 5, step: 0.1 }}
          sx={{ width: 120 }}
        />
        
        <Button
          variant="contained"
          startIcon={<FilterIcon />}
          onClick={fetchChatReviews}
        >
          Apply Filters
        </Button>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Session</TableCell>
              <TableCell>User</TableCell>
              <TableCell>Agent Type</TableCell>
              <TableCell>Rating</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Reviewer</TableCell>
              <TableCell>Date</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {chatReviews.map((review) => (
              <TableRow key={review._id} hover>
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography variant="body2" fontWeight="medium">
                      {review.sessionId?.title || 'Untitled Session'}
                    </Typography>
                    {review.flagged && (
                      <FlagIcon color="error" fontSize="small" />
                    )}
                  </Box>
                </TableCell>
                <TableCell>
                  <Typography variant="body2">
                    {review.userId?.name || 'Unknown User'}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {review.userId?.email}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Chip
                    label={review.sessionId?.agentType || 'general'}
                    size="small"
                    variant="outlined"
                  />
                </TableCell>
                <TableCell>
                  <Chip
                    label={`${review.overallRating}/5`}
                    size="small"
                    color={getRatingColor(review.overallRating)}
                  />
                </TableCell>
                <TableCell>
                  <Chip
                    label={review.reviewStatus}
                    size="small"
                    color={getStatusColor(review.reviewStatus)}
                  />
                </TableCell>
                <TableCell>
                  <Typography variant="body2">
                    {review.reviewerId?.name || 'System'}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2">
                    {formatDate(review.reviewedAt)}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <Tooltip title="View Review">
                      <IconButton
                        size="small"
                        onClick={() => navigate(`/admin-review/chat-reviews/${review.sessionId._id}`)}
                      >
                        <ViewIcon />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Edit Review">
                      <IconButton
                        size="small"
                        onClick={() => navigate(`/admin-review/chat-reviews/${review.sessionId._id}/edit`)}
                      >
                        <EditIcon />
                      </IconButton>
                    </Tooltip>
                  </Box>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={chatPagination.total}
          rowsPerPage={chatPagination.rowsPerPage}
          page={chatPagination.page}
          onPageChange={(event, newPage) => 
            setChatPagination(prev => ({ ...prev, page: newPage }))
          }
          onRowsPerPageChange={(event) => 
            setChatPagination(prev => ({ 
              ...prev, 
              rowsPerPage: parseInt(event.target.value, 10), 
              page: 0 
            }))
          }
        />
      </TableContainer>
    </Box>
  );

  // Process Reviews Tab Component
  const ProcessReviewsTab = () => (
    <Box>
      <Box sx={{ mb: 3, display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
        <FormControl size="small" sx={{ minWidth: 120 }}>
          <InputLabel>Status</InputLabel>
          <Select
            value={processFilters.status}
            label="Status"
            onChange={(e) => handleProcessFilterChange('status', e.target.value)}
          >
            <MenuItem value="">All</MenuItem>
            <MenuItem value="draft">Draft</MenuItem>
            <MenuItem value="completed">Completed</MenuItem>
            <MenuItem value="requires_followup">Needs Follow-up</MenuItem>
            <MenuItem value="escalated">Escalated</MenuItem>
          </Select>
        </FormControl>
        
        <FormControl size="small" sx={{ minWidth: 120 }}>
          <InputLabel>Training Data</InputLabel>
          <Select
            value={processFilters.trainingData}
            label="Training Data"
            onChange={(e) => handleProcessFilterChange('trainingData', e.target.value)}
          >
            <MenuItem value="">All</MenuItem>
            <MenuItem value="true">Training Candidate</MenuItem>
            <MenuItem value="false">Not Training Data</MenuItem>
          </Select>
        </FormControl>
        
        <FormControl size="small" sx={{ minWidth: 120 }}>
          <InputLabel>Flagged</InputLabel>
          <Select
            value={processFilters.flagged}
            label="Flagged"
            onChange={(e) => handleProcessFilterChange('flagged', e.target.value)}
          >
            <MenuItem value="">All</MenuItem>
            <MenuItem value="true">Flagged</MenuItem>
            <MenuItem value="false">Not Flagged</MenuItem>
          </Select>
        </FormControl>
        
        <Button
          variant="contained"
          startIcon={<FilterIcon />}
          onClick={fetchProcessReviews}
        >
          Apply Filters
        </Button>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Process</TableCell>
              <TableCell>Agent Type</TableCell>
              <TableCell>Rating</TableCell>
              <TableCell>Duration</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Flags</TableCell>
              <TableCell>Date</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {processReviews.map((review) => (
              <TableRow key={review._id} hover>
                <TableCell>
                  <Box>
                    <Typography variant="body2" fontWeight="medium">
                      {review.thinkingProcessId?.userQuery?.substring(0, 50) + '...' || 'No query'}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      ID: {review.messageId}
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell>
                  <Chip
                    label={review.thinkingProcessId?.agentType || 'general'}
                    size="small"
                    variant="outlined"
                  />
                </TableCell>
                <TableCell>
                  <Chip
                    label={`${review.overallRating}/5`}
                    size="small"
                    color={getRatingColor(review.overallRating)}
                  />
                </TableCell>
                <TableCell>
                  <Typography variant="body2">
                    {review.thinkingProcessId?.totalDuration ? 
                      `${(review.thinkingProcessId.totalDuration / 1000).toFixed(1)}s` : 
                      'N/A'}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Chip
                    label={review.reviewStatus}
                    size="small"
                    color={getStatusColor(review.reviewStatus)}
                  />
                </TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    {review.flagged && (
                      <Tooltip title={review.flagReason}>
                        <FlagIcon color="error" fontSize="small" />
                      </Tooltip>
                    )}
                    {review.trainingDataCandidate && (
                      <Tooltip title="Training Data Candidate">
                        <AssessmentIcon color="info" fontSize="small" />
                      </Tooltip>
                    )}
                  </Box>
                </TableCell>
                <TableCell>
                  <Typography variant="body2">
                    {formatDate(review.reviewedAt)}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <Tooltip title="View Review">
                      <IconButton
                        size="small"
                        onClick={() => navigate(`/admin-review/thinking-process-reviews/${review.thinkingProcessId._id}`)}
                      >
                        <ViewIcon />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Edit Review">
                      <IconButton
                        size="small"
                        onClick={() => navigate(`/admin-review/thinking-process-reviews/${review.thinkingProcessId._id}/edit`)}
                      >
                        <EditIcon />
                      </IconButton>
                    </Tooltip>
                  </Box>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={processPagination.total}
          rowsPerPage={processPagination.rowsPerPage}
          page={processPagination.page}
          onPageChange={(event, newPage) => 
            setProcessPagination(prev => ({ ...prev, page: newPage }))
          }
          onRowsPerPageChange={(event) => 
            setProcessPagination(prev => ({ 
              ...prev, 
              rowsPerPage: parseInt(event.target.value, 10), 
              page: 0 
            }))
          }
        />
      </TableContainer>
    </Box>
  );

  if (loading) {
    return (
      <Box sx={{ p: 3 }}>
        <LinearProgress />
        <Typography sx={{ mt: 2 }}>Loading admin dashboard...</Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">{error}</Alert>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h4" gutterBottom>
          Admin Review Dashboard
        </Typography>
        <Button
          variant="outlined"
          startIcon={<AnalyticsIcon />}
          onClick={() => setAnalyticsDialog(true)}
        >
          View Analytics
        </Button>
      </Box>

      <AnalyticsCards />

      <Card>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={activeTab} onChange={handleTabChange}>
            <Tab 
              label={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <PeopleIcon />
                  Users
                </Box>
              } 
            />
            <Tab 
              label={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <ChatIcon />
                  Chat Reviews
                </Box>
              } 
            />
            <Tab 
              label={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <PsychologyIcon />
                  Process Reviews
                </Box>
              } 
            />
          </Tabs>
        </Box>
        
        <CardContent>
          {activeTab === 0 && <UsersTab />}
          {activeTab === 1 && <ChatReviewsTab />}
          {activeTab === 2 && <ProcessReviewsTab />}
        </CardContent>
      </Card>

      {/* Analytics Dialog */}
      <Dialog
        open={analyticsDialog}
        onClose={() => setAnalyticsDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>Detailed Analytics</DialogTitle>
        <DialogContent>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Chat Performance
                  </Typography>
                  <Box sx={{ mt: 2 }}>
                    <Typography variant="body2">
                      Average Rating: {(analytics.chatAnalytics?.avgOverallRating || 0).toFixed(2)}
                    </Typography>
                    <Typography variant="body2">
                      Average Accuracy: {(analytics.chatAnalytics?.avgAccuracy || 0).toFixed(2)}
                    </Typography>
                    <Typography variant="body2">
                      Total Reviews: {analytics.chatAnalytics?.totalReviews || 0}
                    </Typography>
                    <Typography variant="body2">
                      Flagged Count: {analytics.chatAnalytics?.flaggedCount || 0}
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Process Performance
                  </Typography>
                  <Box sx={{ mt: 2 }}>
                    <Typography variant="body2">
                      Average Rating: {(analytics.processAnalytics?.avgOverallRating || 0).toFixed(2)}
                    </Typography>
                    <Typography variant="body2">
                      Average Efficiency: {(analytics.processAnalytics?.avgEfficiency || 0).toFixed(2)}
                    </Typography>
                    <Typography variant="body2">
                      Total Reviews: {analytics.processAnalytics?.totalReviews || 0}
                    </Typography>
                    <Typography variant="body2">
                      Training Data Candidates: {analytics.processAnalytics?.trainingDataCount || 0}
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAnalyticsDialog(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AdminReviewDashboard;