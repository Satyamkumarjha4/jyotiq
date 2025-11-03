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
  IconButton,
  Tooltip,
  Avatar,
  LinearProgress,
  Alert,
  Tabs,
  Tab,
  Breadcrumbs,
  Link,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Badge
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Person as PersonIcon,
  Chat as ChatIcon,
  Psychology as PsychologyIcon,
  Flag as FlagIcon,
  Visibility as ViewIcon,
  Edit as EditIcon,
  Assessment as AssessmentIcon,
  Schedule as ScheduleIcon,
  Message as MessageIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  Warning as WarningIcon,
  Info as InfoIcon
} from '@mui/icons-material';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../services/api';

const UserDetailView = () => {
  const navigate = useNavigate();
  const { userId } = useParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState(0);
  const [user, setUser] = useState(null);

  useEffect(() => {
    fetchUserDetails();
  }, [userId]);

  const fetchUserDetails = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/api/admin/reviews/users/${userId}`);
      setUser(response.data.user);
    } catch (error) {
      console.error('Error fetching user details:', error);
      setError('Failed to load user details');
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const getStatusColor = (status) => {
    const colors = {
      'active': 'success',
      'archived': 'default',
      'ended': 'secondary',
      'in_progress': 'info',
      'completed': 'success',
      'failed': 'error'
    };
    return colors[status] || 'default';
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

  const formatDuration = (milliseconds) => {
    if (!milliseconds) return 'N/A';
    const seconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(seconds / 60);
    if (minutes > 0) {
      return `${minutes}m ${seconds % 60}s`;
    }
    return `${seconds}s`;
  };

  // User Stats Component
  const UserStatsCards = () => {
    if (!user) return null;
    
    const totalMessages = user.sessions?.reduce((sum, session) => 
      sum + (session.metrics?.totalMessages || 0), 0
    ) || 0;

    const activeSessionsCount = user.sessions?.filter(session => 
      session.status === 'active'
    ).length || 0;

    const avgRating = user.reviews?.length > 0 
      ? user.reviews.reduce((sum, review) => sum + review.overallRating, 0) / user.reviews.length 
      : 0;

    const flaggedCount = user.reviews?.filter(review => review.flagged).length || 0;

    return (
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography color="textSecondary" gutterBottom variant="h6">
                    Total Sessions
                  </Typography>
                  <Typography variant="h4">
                    {user.sessions?.length || 0}
                  </Typography>
                </Box>
                <ChatIcon sx={{ fontSize: 40, color: 'primary.main' }} />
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
                    Total Messages
                  </Typography>
                  <Typography variant="h4">
                    {totalMessages}
                  </Typography>
                </Box>
                <MessageIcon sx={{ fontSize: 40, color: 'info.main' }} />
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
                    Avg Rating
                  </Typography>
                  <Typography variant="h4" color={avgRating >= 4 ? 'success.main' : avgRating >= 3 ? 'warning.main' : 'error.main'}>
                    {avgRating.toFixed(1)}
                  </Typography>
                </Box>
                <AssessmentIcon sx={{ fontSize: 40, color: 'success.main' }} />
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
                    Active Sessions
                  </Typography>
                  <Typography variant="h4">
                    {activeSessionsCount}
                  </Typography>
                  {flaggedCount > 0 && (
                    <Typography variant="caption" color="error">
                      {flaggedCount} flagged
                    </Typography>
                  )}
                </Box>
                <CheckCircleIcon sx={{ fontSize: 40, color: 'success.main' }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    );
  };

  // User Info Component
  const UserInfoTab = () => (
    <Grid container spacing={3}>
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
              <Avatar sx={{ width: 56, height: 56, fontSize: '1.5rem' }}>
                {user?.name?.charAt(0)?.toUpperCase()}
              </Avatar>
              <Box>
                <Typography variant="h6">
                  {user?.name}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {user?.email}
                </Typography>
                <Chip
                  label={user?.role}
                  size="small"
                  color={user?.role === 'admin' ? 'primary' : 'default'}
                />
              </Box>
            </Box>
            
            <Divider sx={{ my: 2 }} />
            
            <List dense>
              <ListItem>
                <ListItemIcon>
                  <PersonIcon />
                </ListItemIcon>
                <ListItemText
                  primary="User ID"
                  secondary={user?._id}
                />
              </ListItem>
              <ListItem>
                <ListItemIcon>
                  <ScheduleIcon />
                </ListItemIcon>
                <ListItemText
                  primary="Created At"
                  secondary={formatDate(user?.createdAt)}
                />
              </ListItem>
              <ListItem>
                <ListItemIcon>
                  <CheckCircleIcon />
                </ListItemIcon>
                <ListItemText
                  primary="Status"
                  secondary={
                    <Chip
                      label={user?.isActive ? 'Active' : 'Inactive'}
                      size="small"
                      color={user?.isActive ? 'success' : 'default'}
                    />
                  }
                />
              </ListItem>
              {user?.lastLoginAt && (
                <ListItem>
                  <ListItemIcon>
                    <ScheduleIcon />
                  </ListItemIcon>
                  <ListItemText
                    primary="Last Login"
                    secondary={formatDate(user?.lastLoginAt)}
                  />
                </ListItem>
              )}
            </List>
          </CardContent>
        </Card>
      </Grid>
      
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Recent Activity
            </Typography>
            
            {user?.sessions && user.sessions.length > 0 ? (
              <List>
                {user.sessions.slice(0, 5).map((session) => (
                  <ListItem key={session._id} sx={{ pl: 0 }}>
                    <ListItemIcon>
                      <ChatIcon color="primary" />
                    </ListItemIcon>
                    <ListItemText
                      primary={session.title}
                      secondary={
                        <Box>
                          <Typography variant="caption" display="block">
                            {formatDate(session.lastActiveAt)}
                          </Typography>
                          <Box sx={{ display: 'flex', gap: 1, mt: 0.5 }}>
                            <Chip
                              label={session.agentType}
                              size="small"
                              variant="outlined"
                            />
                            <Chip
                              label={session.status}
                              size="small"
                              color={getStatusColor(session.status)}
                            />
                          </Box>
                        </Box>
                      }
                    />
                  </ListItem>
                ))}
              </List>
            ) : (
              <Typography variant="body2" color="text.secondary">
                No recent activity
              </Typography>
            )}
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  // Chat Sessions Tab Component
  const ChatSessionsTab = () => (
    <Box>
      <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h6">
          Chat Sessions ({user?.sessions?.length || 0})
        </Typography>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Title</TableCell>
              <TableCell>Agent Type</TableCell>
              <TableCell>Messages</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Started At</TableCell>
              <TableCell>Last Active</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {user?.sessions?.map((session) => (
              <TableRow key={session._id} hover>
                <TableCell>
                  <Typography variant="body2" fontWeight="medium">
                    {session.title}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Chip
                    label={session.agentType}
                    size="small"
                    variant="outlined"
                  />
                </TableCell>
                <TableCell>
                  <Typography variant="body2">
                    {session.metrics?.totalMessages || 0}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Chip
                    label={session.status}
                    size="small"
                    color={getStatusColor(session.status)}
                  />
                </TableCell>
                <TableCell>
                  <Typography variant="body2">
                    {formatDate(session.startedAt)}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2">
                    {formatDate(session.lastActiveAt)}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <Tooltip title="View Session">
                      <IconButton
                        size="small"
                        onClick={() => navigate(`/admin-review/chat-reviews/${session._id}`)}
                      >
                        <ViewIcon />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Review Session">
                      <IconButton
                        size="small"
                        onClick={() => navigate(`/admin-review/chat-reviews/${session._id}/edit`)}
                      >
                        <EditIcon />
                      </IconButton>
                    </Tooltip>
                  </Box>
                </TableCell>
              </TableRow>
            )) || (
              <TableRow>
                <TableCell colSpan={7}>
                  <Typography variant="body2" color="text.secondary" align="center">
                    No chat sessions found
                  </Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );

  // Thinking Processes Tab Component
  const ThinkingProcessesTab = () => (
    <Box>
      <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h6">
          Thinking Processes ({user?.thinkingProcesses?.length || 0})
        </Typography>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Query</TableCell>
              <TableCell>Agent Type</TableCell>
              <TableCell>Duration</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Success</TableCell>
              <TableCell>Started At</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {user?.thinkingProcesses?.map((process) => (
              <TableRow key={process._id} hover>
                <TableCell>
                  <Typography variant="body2" fontWeight="medium">
                    {process.userQuery?.substring(0, 60)}
                    {process.userQuery?.length > 60 && '...'}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    ID: {process.messageId}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Chip
                    label={process.agentType}
                    size="small"
                    variant="outlined"
                  />
                </TableCell>
                <TableCell>
                  <Typography variant="body2">
                    {formatDuration(process.totalDuration)}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Chip
                    label={process.status}
                    size="small"
                    color={getStatusColor(process.status)}
                  />
                </TableCell>
                <TableCell>
                  {process.success ? (
                    <CheckCircleIcon color="success" />
                  ) : (
                    <ErrorIcon color="error" />
                  )}
                </TableCell>
                <TableCell>
                  <Typography variant="body2">
                    {formatDate(process.startTime)}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <Tooltip title="View Process">
                      <IconButton
                        size="small"
                        onClick={() => navigate(`/thinking-process/${process.messageId}`)}
                      >
                        <ViewIcon />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Review Process">
                      <IconButton
                        size="small"
                        onClick={() => navigate(`/admin-review/thinking-process-reviews/${process._id}/edit`)}
                      >
                        <EditIcon />
                      </IconButton>
                    </Tooltip>
                  </Box>
                </TableCell>
              </TableRow>
            )) || (
              <TableRow>
                <TableCell colSpan={7}>
                  <Typography variant="body2" color="text.secondary" align="center">
                    No thinking processes found
                  </Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );

  // Reviews Tab Component
  const ReviewsTab = () => (
    <Box>
      <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h6">
          Reviews ({user?.reviews?.length || 0})
        </Typography>
      </Box>

      {user?.reviews && user.reviews.length > 0 ? (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Session</TableCell>
                <TableCell>Rating</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Reviewer</TableCell>
                <TableCell>Flags</TableCell>
                <TableCell>Reviewed At</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {user.reviews.map((review) => (
                <TableRow key={review._id} hover>
                  <TableCell>
                    <Typography variant="body2" fontWeight="medium">
                      {review.sessionId?.title || 'Untitled Session'}
                    </Typography>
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
                      color={review.overallRating >= 4 ? 'success' : review.overallRating >= 3 ? 'warning' : 'error'}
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
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      {review.flagged && (
                        <Tooltip title={review.flagReason}>
                          <FlagIcon color="error" fontSize="small" />
                        </Tooltip>
                      )}
                      {review.strengths?.length > 0 && (
                        <Badge badgeContent={review.strengths.length} color="success">
                          <CheckCircleIcon fontSize="small" />
                        </Badge>
                      )}
                      {review.weaknesses?.length > 0 && (
                        <Badge badgeContent={review.weaknesses.length} color="warning">
                          <WarningIcon fontSize="small" />
                        </Badge>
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
        </TableContainer>
      ) : (
        <Card>
          <CardContent>
            <Typography variant="body2" color="text.secondary" align="center">
              No reviews found for this user
            </Typography>
          </CardContent>
        </Card>
      )}
    </Box>
  );

  if (loading) {
    return (
      <Box sx={{ p: 3 }}>
        <LinearProgress />
        <Typography sx={{ mt: 2 }}>Loading user details...</Typography>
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

  if (!user) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="warning">User not found</Alert>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ mb: 3 }}>
        <Breadcrumbs sx={{ mb: 1 }}>
          <Link 
            color="inherit" 
            href="/admin-review"
            onClick={(e) => { e.preventDefault(); navigate('/admin-review'); }}
            sx={{ display: 'flex', alignItems: 'center' }}
          >
            <ArrowBackIcon sx={{ mr: 0.5 }} fontSize="inherit" />
            Admin Dashboard
          </Link>
          <Typography color="text.primary">User Details</Typography>
        </Breadcrumbs>
        
        <Typography variant="h4" gutterBottom>
          User Profile: {user.name}
        </Typography>
      </Box>

      <UserStatsCards />

      <Card>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={activeTab} onChange={handleTabChange}>
            <Tab 
              label={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <PersonIcon />
                  User Info
                </Box>
              } 
            />
            <Tab 
              label={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <ChatIcon />
                  Chat Sessions ({user.sessions?.length || 0})
                </Box>
              } 
            />
            <Tab 
              label={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <PsychologyIcon />
                  Thinking Processes ({user.thinkingProcesses?.length || 0})
                </Box>
              } 
            />
            <Tab 
              label={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <AssessmentIcon />
                  Reviews ({user.reviews?.length || 0})
                </Box>
              } 
            />
          </Tabs>
        </Box>
        
        <CardContent>
          {activeTab === 0 && <UserInfoTab />}
          {activeTab === 1 && <ChatSessionsTab />}
          {activeTab === 2 && <ThinkingProcessesTab />}
          {activeTab === 3 && <ReviewsTab />}
        </CardContent>
      </Card>
    </Box>
  );
};

export default UserDetailView;