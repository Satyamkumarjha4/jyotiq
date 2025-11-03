import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Paper,
  Chip,
  Button,
  IconButton,
  Tooltip,
  LinearProgress,
  Alert,
  Breadcrumbs,
  Link,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Rating,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  Switch,
  FormControlLabel,
  Tabs,
  Tab,
  Badge,
  Avatar
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  ExpandMore as ExpandMoreIcon,
  Save as SaveIcon,
  Flag as FlagIcon,
  Assessment as AssessmentIcon,
  Chat as ChatIcon,
  Person as PersonIcon,
  Message as MessageIcon,
  CheckCircle as CheckCircleIcon,
  Warning as WarningIcon,
  Error as ErrorIcon,
  Info as InfoIcon,
  TrendingUp as TrendingUpIcon,
  Lightbulb as LightbulbIcon,
  Add as AddIcon,
  Delete as DeleteIcon,
} from '@mui/icons-material';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../services/api';

const ChatReviewComponent = () => {
  const navigate = useNavigate();
  const { sessionId, mode } = useParams(); // mode can be 'view' or 'edit'
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [chatSession, setChatSession] = useState(null);
  const [existingReview, setExistingReview] = useState(null);
  const [activeTab, setActiveTab] = useState(0);
  
  // Review form state
  const [reviewForm, setReviewForm] = useState({
    overallRating: 5,
    sessionSummary: '',
    agentPerformance: {
      accuracy: 5,
      responsiveness: 5,
      frameworkUsage: 5,
      ruleApplication: 5,
      userSatisfaction: 5
    },
    messageReviews: [],
    strengths: [],
    weaknesses: [],
    improvements: [],
    flagged: false,
    flagReason: '',
    reviewNotes: '',
    tags: [],
    reviewStatus: 'draft'
  });

  // Message review states
  const [messageReviewDialog, setMessageReviewDialog] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [messageReviewForm, setMessageReviewForm] = useState({
    rating: 5,
    comment: '',
    issues: [],
    positives: []
  });

  const isEditMode = mode === 'edit';

  useEffect(() => {
    fetchChatSession();
    fetchExistingReview();
  }, [sessionId]);

  const fetchChatSession = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/api/chat/session/${sessionId}`);
      setChatSession(response.data.session);
    } catch (error) {
      console.error('Error fetching chat session:', error);
      setError('Failed to load chat session');
    } finally {
      setLoading(false);
    }
  };

  const fetchExistingReview = async () => {
    try {
      const response = await api.get(`/api/admin/reviews/reviews/chats/${sessionId}`);
      if (response.data.review) {
        setExistingReview(response.data.review);
        setReviewForm(response.data.review);
      }
    } catch (error) {
      // Review doesn't exist yet, that's okay
      console.log('No existing review found');
    }
  };

  const saveReview = async () => {
    try {
      setLoading(true);
      const payload = {
        ...reviewForm,
        sessionId
      };
      
      await api.post('/api/admin/reviews/reviews/chats', payload);
      
      await fetchExistingReview();
      
      // Show success notification
      alert('Review saved successfully!');
      navigate('/api/admin-review');
    } catch (error) {
      console.error('Error saving review:', error);
      alert('Failed to save review');
    } finally {
      setLoading(false);
    }
  };

  const addStrength = () => {
    setReviewForm(prev => ({
      ...prev,
      strengths: [
        ...prev.strengths,
        { category: 'framework_selection', description: '' }
      ]
    }));
  };

  const addWeakness = () => {
    setReviewForm(prev => ({
      ...prev,
      weaknesses: [
        ...prev.weaknesses,
        { category: 'framework_selection', description: '', severity: 'medium' }
      ]
    }));
  };

  const addImprovement = () => {
    setReviewForm(prev => ({
      ...prev,
      improvements: [
        ...prev.improvements,
        {
          area: 'agent_training',
          suggestion: '',
          priority: 'medium'
        }
      ]
    }));
  };

  const removeItem = (arrayName, index) => {
    setReviewForm(prev => ({
      ...prev,
      [arrayName]: prev[arrayName].filter((_, i) => i !== index)
    }));
  };

  const updateItem = (arrayName, index, field, value) => {
    setReviewForm(prev => ({
      ...prev,
      [arrayName]: prev[arrayName].map((item, i) => 
        i === index ? { ...item, [field]: value } : item
      )
    }));
  };

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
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

  const getMessageIcon = (role) => {
    if (role === 'user') return <PersonIcon color="primary" />;
    if (role === 'assistant') return <ChatIcon color="secondary" />;
    return <InfoIcon color="info" />;
  };

  // Review Summary Tab
  const ReviewSummaryTab = () => (
    <Box>
      {existingReview && !isEditMode ? (
        <Card sx={{ mb: 2, border: '1px solid', borderColor: 'success.main' }}>
          <CardContent>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6" color="success.main">
                Review Completed
              </Typography>
              <Box sx={{ display: 'flex', gap: 1 }}>
                {existingReview.flagged && (
                  <Tooltip title={existingReview.flagReason}>
                    <FlagIcon color="error" />
                  </Tooltip>
                )}
                <Chip
                  label={existingReview.reviewStatus}
                  color={existingReview.reviewStatus === 'completed' ? 'success' : 'default'}
                />
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() => navigate(`/api/admin-review/chat-reviews/${sessionId}/edit`)}
                >
                  Edit Review
                </Button>
              </Box>
            </Box>
            
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" gutterBottom>
                  Overall Rating
                </Typography>
                <Rating value={existingReview.overallRating} readOnly />
                
                <Typography variant="subtitle2" gutterBottom sx={{ mt: 2 }}>
                  Agent Performance
                </Typography>
                <Box sx={{ display: 'grid', gap: 1 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="body2">Accuracy:</Typography>
                    <Rating size="small" value={existingReview.agentPerformance.accuracy} readOnly />
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="body2">Responsiveness:</Typography>
                    <Rating size="small" value={existingReview.agentPerformance.responsiveness} readOnly />
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="body2">Framework Usage:</Typography>
                    <Rating size="small" value={existingReview.agentPerformance.frameworkUsage} readOnly />
                  </Box>
                </Box>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" gutterBottom>
                  Summary
                </Typography>
                <Typography variant="body2" paragraph>
                  {existingReview.sessionSummary}
                </Typography>
                
                {existingReview.reviewNotes && (
                  <>
                    <Typography variant="subtitle2" gutterBottom>
                      Notes
                    </Typography>
                    <Typography variant="body2">
                      {existingReview.reviewNotes}
                    </Typography>
                  </>
                )}
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      ) : (
        <Card sx={{ mb: 2, border: isEditMode ? '1px solid orange' : '1px solid', borderColor: isEditMode ? 'warning.main' : 'warning.main' }}>
          <CardContent>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6" color={isEditMode ? 'primary.main' : 'warning.main'}>
                {isEditMode ? 'Edit Review' : 'No Review Yet'}
              </Typography>
              <Box sx={{ display: 'flex', gap: 1 }}>
                {isEditMode && (
                  <>
                    <Button
                      variant="contained"
                      onClick={saveReview}
                      startIcon={<SaveIcon />}
                    >
                      Save Review
                    </Button>
                    <Button
                      variant="outlined"
                      onClick={() => navigate(`/api/admin-review/chat-reviews/${sessionId}`)}
                    >
                      Cancel
                    </Button>
                  </>
                )}
              </Box>
            </Box>
            
            {isEditMode && (
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" gutterBottom>
                    Overall Rating *
                  </Typography>
                  <Rating
                    value={reviewForm.overallRating}
                    onChange={(event, newValue) =>
                      setReviewForm(prev => ({ ...prev, overallRating: newValue }))
                    }
                    size="large"
                  />
                  
                  <TextField
                    fullWidth
                    multiline
                    rows={4}
                    label="Session Summary *"
                    value={reviewForm.sessionSummary}
                    onChange={(e) => setReviewForm(prev => ({ ...prev, sessionSummary: e.target.value }))}
                    sx={{ mt: 2 }}
                    required
                  />
                </Grid>
                
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" gutterBottom>
                    Agent Performance *
                  </Typography>
                  <Box sx={{ display: 'grid', gap: 2 }}>
                    {Object.entries(reviewForm.agentPerformance).map(([key, value]) => (
                      <Box key={key} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="body2" sx={{ minWidth: '120px' }}>
                          {key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1')}:
                        </Typography>
                        <Rating
                          value={value}
                          onChange={(event, newValue) =>
                            setReviewForm(prev => ({
                              ...prev,
                              agentPerformance: {
                                ...prev.agentPerformance,
                                [key]: newValue
                              }
                            }))
                          }
                          size="small"
                        />
                      </Box>
                    ))}
                  </Box>
                </Grid>
                
                <Grid item xs={12}>
                  <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={reviewForm.flagged}
                          onChange={(e) => setReviewForm(prev => ({ ...prev, flagged: e.target.checked }))}
                        />
                      }
                      label="Flag for Review"
                    />
                  </Box>
                </Grid>
                
                {reviewForm.flagged && (
                  <Grid item xs={12}>
                    <FormControl fullWidth>
                      <InputLabel>Flag Reason</InputLabel>
                      <Select
                        value={reviewForm.flagReason}
                        onChange={(e) => setReviewForm(prev => ({ ...prev, flagReason: e.target.value }))}
                      >
                        <MenuItem value="poor_performance">Poor Performance</MenuItem>
                        <MenuItem value="user_complaint">User Complaint</MenuItem>
                        <MenuItem value="technical_issues">Technical Issues</MenuItem>
                        <MenuItem value="training_data">Training Data</MenuItem>
                        <MenuItem value="quality_assurance">Quality Assurance</MenuItem>
                        <MenuItem value="other">Other</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                )}
                
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    multiline
                    rows={3}
                    label="Review Notes"
                    value={reviewForm.reviewNotes}
                    onChange={(e) => setReviewForm(prev => ({ ...prev, reviewNotes: e.target.value }))}
                  />
                </Grid>

                <Grid item xs={12}>
                  <FormControl fullWidth>
                    <InputLabel>Review Status</InputLabel>
                    <Select
                      value={reviewForm.reviewStatus}
                      onChange={(e) => setReviewForm(prev => ({ ...prev, reviewStatus: e.target.value }))}
                    >
                      <MenuItem value="draft">Draft</MenuItem>
                      <MenuItem value="completed">Completed</MenuItem>
                      <MenuItem value="requires_followup">Requires Follow-up</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>
            )}

            {!isEditMode && !existingReview && (
              <Typography variant="body2" color="text.secondary">
                This chat session hasn't been reviewed yet.{' '}
                <Link 
                  href={`/api/admin-review/chat-reviews/${sessionId}/edit`}
                  // onClick={(e) => {
                  //   e.preventDefault();
                  //   navigate(`/api/admin-review/chat-reviews/${sessionId}/edit`);
                  // }}
                >
                  Create a review
                </Link>
              </Typography>
            )}
          </CardContent>
        </Card>
      )}
      
      {/* Session Overview */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <ChatIcon color="primary" />
                <Typography variant="h6">Session Info</Typography>
              </Box>
              <List dense>
                <ListItem>
                  <ListItemText
                    primary="Title"
                    secondary={chatSession?.title}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="Agent Type"
                    secondary={
                      <Chip
                        label={chatSession?.agentType}
                        size="small"
                        variant="outlined"
                      />
                    }
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="Status"
                    secondary={
                      <Chip
                        label={chatSession?.status}
                        size="small"
                        color={chatSession?.status === 'active' ? 'success' : 'default'}
                      />
                    }
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="Messages"
                    secondary={chatSession?.messages?.length || 0}
                  />
                </ListItem>
              </List>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <PersonIcon color="info" />
                <Typography variant="h6">User Info</Typography>
              </Box>
              <List dense>
                <ListItem>
                  <ListItemText
                    primary="User"
                    secondary={chatSession?.userId?.name || 'Unknown'}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="Email"
                    secondary={chatSession?.userId?.email || 'N/A'}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="Started At"
                    secondary={formatDate(chatSession?.startedAt)}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="Last Active"
                    secondary={formatDate(chatSession?.lastActiveAt)}
                  />
                </ListItem>
              </List>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <AssessmentIcon color="secondary" />
                <Typography variant="h6">Metrics</Typography>
              </Box>
              <List dense>
                <ListItem>
                  <ListItemText
                    primary="Total Messages"
                    secondary={chatSession?.metrics?.totalMessages || 0}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="Frameworks Used"
                    secondary={chatSession?.context?.totalFrameworksUsed || 0}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="Charts Analyzed"
                    secondary={chatSession?.context?.totalChartsAnalyzed || 0}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="Report Generated"
                    secondary={chatSession?.reportGenerated ? 'Yes' : 'No'}
                  />
                </ListItem>
              </List>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );

  // Messages Tab
  const MessagesTab = () => (
    <Box>
      <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h6">
          Messages ({chatSession?.messages?.length || 0})
        </Typography>
      </Box>

      {chatSession?.messages?.map((message, index) => (
        <Card key={index} sx={{ mb: 2 }}>
          <CardContent>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                {getMessageIcon(message.role)}
                <Typography variant="subtitle2">
                  {message.role.charAt(0).toUpperCase() + message.role.slice(1)}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {formatDate(message.timestamp)}
                </Typography>
              </Box>
              
              <Box sx={{ display: 'flex', gap: 1 }}>
                {isEditMode && (
                  <Button
                    size="small"
                    onClick={() => {
                      setSelectedMessage({ ...message, index });
                      setMessageReviewDialog(true);
                    }}
                  >
                    Review Message
                  </Button>
                )}
                {message.metadata?.thinkingProcessId && (
                  <>
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={() => navigate(`/admin-review/thinking-process-reviews/${message.metadata.thinkingProcessId}/view`)}
                    >
                      View Process
                    </Button>
                    {isEditMode && (
                      <Button
                        size="small"
                        variant="outlined"
                        color="secondary"
                        onClick={() => navigate(`/admin-review/thinking-process-reviews/${message.metadata.thinkingProcessId}/edit`)}
                      >
                        Review Process
                      </Button>
                    )}
                  </>
                )}
              </Box>
            </Box>
            
            <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', mb: 2 }}>
              {message.content.length > 500 ? 
                `${message.content.substring(0, 500)}...` : 
                message.content
              }
            </Typography>
            
            {message.metadata && (
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                {message.metadata.agentType && (
                  <Chip label={`Agent: ${message.metadata.agentType}`} size="small" variant="outlined" />
                )}
                {message.metadata.confidence && (
                  <Chip label={`Confidence: ${message.metadata.confidence}`} size="small" variant="outlined" />
                )}
                {message.metadata.frameworkUsed && (
                  <Chip label="Framework Used" size="small" color="info" />
                )}
              </Box>
            )}
          </CardContent>
        </Card>
      )) || (
        <Typography variant="body2" color="text.secondary" align="center">
          No messages found
        </Typography>
      )}
    </Box>
  );

  // Insights Tab (for edit mode)
  const InsightsTab = () => (
    <Box>
      {/* Strengths Section */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6" color="success.main">
              Strengths
            </Typography>
            {isEditMode && (
              <Button
                startIcon={<AddIcon />}
                onClick={addStrength}
                size="small"
              >
                Add Strength
              </Button>
            )}
          </Box>
          
          {reviewForm.strengths.length > 0 ? (
            reviewForm.strengths.map((strength, index) => (
              <Box key={index} sx={{ mb: 2, p: 2, bgcolor: 'success.light', borderRadius: 1 }}>
                {isEditMode ? (
                  <Grid container spacing={2} alignItems="center">
                    <Grid item xs={12} sm={3}>
                      <FormControl fullWidth size="small">
                        <InputLabel>Category</InputLabel>
                        <Select
                          value={strength.category}
                          onChange={(e) => updateItem('strengths', index, 'category', e.target.value)}
                        >
                          <MenuItem value="framework_selection">Framework Selection</MenuItem>
                          <MenuItem value="rule_application">Rule Application</MenuItem>
                          <MenuItem value="response_quality">Response Quality</MenuItem>
                          <MenuItem value="user_interaction">User Interaction</MenuItem>
                          <MenuItem value="technical_accuracy">Technical Accuracy</MenuItem>
                          <MenuItem value="other">Other</MenuItem>
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={12} sm={8}>
                      <TextField
                        fullWidth
                        size="small"
                        placeholder="Description"
                        value={strength.description}
                        onChange={(e) => updateItem('strengths', index, 'description', e.target.value)}
                      />
                    </Grid>
                    <Grid item xs={12} sm={1}>
                      <IconButton
                        size="small"
                        onClick={() => removeItem('strengths', index)}
                        color="error"
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Grid>
                  </Grid>
                ) : (
                  <Box>
                    <Typography variant="subtitle2">
                      {strength.category?.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                    </Typography>
                    <Typography variant="body2">
                      {strength.description}
                    </Typography>
                  </Box>
                )}
              </Box>
            ))
          ) : (
            <Typography variant="body2" color="text.secondary">
              No strengths identified yet
            </Typography>
          )}
        </CardContent>
      </Card>

      {/* Weaknesses Section */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6" color="warning.main">
              Weaknesses
            </Typography>
            {isEditMode && (
              <Button
                startIcon={<AddIcon />}
                onClick={addWeakness}
                size="small"
              >
                Add Weakness
              </Button>
            )}
          </Box>
          
          {reviewForm.weaknesses.length > 0 ? (
            reviewForm.weaknesses.map((weakness, index) => (
              <Box key={index} sx={{ mb: 2, p: 2, bgcolor: 'warning.light', borderRadius: 1 }}>
                {isEditMode ? (
                  <Grid container spacing={2} alignItems="center">
                    <Grid item xs={12} sm={3}>
                      <FormControl fullWidth size="small">
                        <InputLabel>Category</InputLabel>
                        <Select
                          value={weakness.category}
                          onChange={(e) => updateItem('weaknesses', index, 'category', e.target.value)}
                        >
                          <MenuItem value="framework_selection">Framework Selection</MenuItem>
                          <MenuItem value="rule_application">Rule Application</MenuItem>
                          <MenuItem value="response_quality">Response Quality</MenuItem>
                          <MenuItem value="user_interaction">User Interaction</MenuItem>
                          <MenuItem value="technical_accuracy">Technical Accuracy</MenuItem>
                          <MenuItem value="other">Other</MenuItem>
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        size="small"
                        placeholder="Description"
                        value={weakness.description}
                        onChange={(e) => updateItem('weaknesses', index, 'description', e.target.value)}
                      />
                    </Grid>
                    <Grid item xs={12} sm={2}>
                      <FormControl fullWidth size="small">
                        <InputLabel>Severity</InputLabel>
                        <Select
                          value={weakness.severity}
                          onChange={(e) => updateItem('weaknesses', index, 'severity', e.target.value)}
                        >
                          <MenuItem value="low">Low</MenuItem>
                          <MenuItem value="medium">Medium</MenuItem>
                          <MenuItem value="high">High</MenuItem>
                          <MenuItem value="critical">Critical</MenuItem>
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={12} sm={1}>
                      <IconButton
                        size="small"
                        onClick={() => removeItem('weaknesses', index)}
                        color="error"
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Grid>
                  </Grid>
                ) : (
                  <Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="subtitle2">
                        {weakness.category?.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      </Typography>
                      <Chip
                        label={weakness.severity}
                        size="small"
                        color={weakness.severity === 'critical' ? 'error' : weakness.severity === 'high' ? 'warning' : 'default'}
                      />
                    </Box>
                    <Typography variant="body2">
                      {weakness.description}
                    </Typography>
                  </Box>
                )}
              </Box>
            ))
          ) : (
            <Typography variant="body2" color="text.secondary">
              No weaknesses identified yet
            </Typography>
          )}
        </CardContent>
      </Card>

      {/* Improvements Section */}
      <Card>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6" color="info.main">
              Improvement Suggestions
            </Typography>
            {isEditMode && (
              <Button
                startIcon={<AddIcon />}
                onClick={addImprovement}
                size="small"
              >
                Add Improvement
              </Button>
            )}
          </Box>
          
          {reviewForm.improvements.length > 0 ? (
            reviewForm.improvements.map((improvement, index) => (
              <Box key={index} sx={{ mb: 2, p: 2, bgcolor: 'info.light', borderRadius: 1 }}>
                {isEditMode ? (
                  <Grid container spacing={2} alignItems="center">
                    <Grid item xs={12} sm={3}>
                      <FormControl fullWidth size="small">
                        <InputLabel>Area</InputLabel>
                        <Select
                          value={improvement.area}
                          onChange={(e) => updateItem('improvements', index, 'area', e.target.value)}
                        >
                          <MenuItem value="agent_training">Agent Training</MenuItem>
                          <MenuItem value="framework_tuning">Framework Tuning</MenuItem>
                          <MenuItem value="rule_refinement">Rule Refinement</MenuItem>
                          <MenuItem value="response_templates">Response Templates</MenuItem>
                          <MenuItem value="user_experience">User Experience</MenuItem>
                          <MenuItem value="other">Other</MenuItem>
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        size="small"
                        placeholder="Suggestion"
                        value={improvement.suggestion}
                        onChange={(e) => updateItem('improvements', index, 'suggestion', e.target.value)}
                      />
                    </Grid>
                    <Grid item xs={12} sm={2}>
                      <FormControl fullWidth size="small">
                        <InputLabel>Priority</InputLabel>
                        <Select
                          value={improvement.priority}
                          onChange={(e) => updateItem('improvements', index, 'priority', e.target.value)}
                        >
                          <MenuItem value="low">Low</MenuItem>
                          <MenuItem value="medium">Medium</MenuItem>
                          <MenuItem value="high">High</MenuItem>
                          <MenuItem value="urgent">Urgent</MenuItem>
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={12} sm={1}>
                      <IconButton
                        size="small"
                        onClick={() => removeItem('improvements', index)}
                        color="error"
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Grid>
                  </Grid>
                ) : (
                  <Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="subtitle2">
                        {improvement.area?.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      </Typography>
                      <Chip
                        label={improvement.priority}
                        size="small"
                        color={improvement.priority === 'urgent' ? 'error' : improvement.priority === 'high' ? 'warning' : 'default'}
                      />
                    </Box>
                    <Typography variant="body2">
                      {improvement.suggestion}
                    </Typography>
                  </Box>
                )}
              </Box>
            ))
          ) : (
            <Typography variant="body2" color="text.secondary">
              No improvement suggestions yet
            </Typography>
          )}
        </CardContent>
      </Card>
    </Box>
  );

  if (loading) {
    return (
      <Box sx={{ p: 3 }}>
        <LinearProgress />
        <Typography sx={{ mt: 2 }}>Loading chat session...</Typography>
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

  if (!chatSession) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="warning">Chat session not found</Alert>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ mb: 3 }}>
        <Breadcrumbs sx={{ mb: 1 }}>
          <Link 
            color="inherit" 
            href="/api/admin-review"
            onClick={(e) => { e.preventDefault(); navigate('/api/admin-review'); }}
            sx={{ display: 'flex', alignItems: 'center' }}
          >
            <ArrowBackIcon sx={{ mr: 0.5 }} fontSize="inherit" />
            Admin Dashboard
          </Link>
          <Typography color="text.primary">
            {isEditMode ? 'Edit Review' : 'Chat Review'}
          </Typography>
        </Breadcrumbs>
        
        <Typography variant="h4" gutterBottom>
          Chat Session Review: {chatSession.title}
        </Typography>
      </Box>

      <Card>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={activeTab} onChange={handleTabChange}>
            <Tab 
              label={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <AssessmentIcon />
                  Review Summary
                </Box>
              } 
            />
            <Tab 
              label={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <MessageIcon />
                  Messages ({chatSession.messages?.length || 0})
                </Box>
              } 
            />
            {(isEditMode || (existingReview && (existingReview.strengths?.length > 0 || existingReview.weaknesses?.length > 0 || existingReview.improvements?.length > 0))) && (
              <Tab 
                label={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <LightbulbIcon />
                    Insights
                  </Box>
                } 
              />
            )}
          </Tabs>
        </Box>
        
        <CardContent>
          {activeTab === 0 && <ReviewSummaryTab />}
          {activeTab === 1 && <MessagesTab />}
          {activeTab === 2 && <InsightsTab />}
        </CardContent>
      </Card>

      {/* Message Review Dialog */}
      <Dialog
        open={messageReviewDialog}
        onClose={() => setMessageReviewDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          Review Message #{(selectedMessage?.index || 0) + 1}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'grid', gap: 2, mt: 1 }}>
            <Box>
              <Typography variant="subtitle2" gutterBottom>
                Message Rating
              </Typography>
              <Rating
                value={messageReviewForm.rating}
                onChange={(event, newValue) =>
                  setMessageReviewForm(prev => ({ ...prev, rating: newValue }))
                }
              />
            </Box>
            
            <TextField
              fullWidth
              multiline
              rows={4}
              label="Message Comment"
              value={messageReviewForm.comment}
              onChange={(e) => setMessageReviewForm(prev => ({ ...prev, comment: e.target.value }))}
            />
            
            <Typography variant="body2" sx={{ 
              maxHeight: 200, 
              overflow: 'auto', 
              p: 2, 
              bgcolor: 'grey.100', 
              borderRadius: 1 
            }}>
              {selectedMessage?.content}
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setMessageReviewDialog(false)}>Cancel</Button>
          <Button variant="contained">
            Save Message Review
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ChatReviewComponent;