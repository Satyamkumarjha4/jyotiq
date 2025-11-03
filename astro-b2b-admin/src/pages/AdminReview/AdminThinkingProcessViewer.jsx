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
  Tab
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  ExpandMore as ExpandMoreIcon,
  Save as SaveIcon,
  Flag as FlagIcon,
  Assessment as AssessmentIcon,
  Psychology as PsychologyIcon,
  Schedule as ScheduleIcon,
  Memory as MemoryIcon,
  Speed as SpeedIcon,
  CheckCircle as CheckCircleIcon,
  Warning as WarningIcon,
  Error as ErrorIcon,
  Info as InfoIcon,
  TrendingUp as TrendingUpIcon,
  Lightbulb as LightbulbIcon,
  School as SchoolIcon,
  Close
} from '@mui/icons-material';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../services/api';

const AdminThinkingProcessViewer = () => {
  const navigate = useNavigate();
  const { thinkingProcessId, mode } = useParams(); // mode can be 'view' or 'edit'
  const isEditMode = mode === 'edit'; // Only edit mode when explicitly specified
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [thinkingProcess, setThinkingProcess] = useState(null);
  const [existingReview, setExistingReview] = useState(null);
  const [activeTab, setActiveTab] = useState(0);
  
  // Review form state
  const [reviewDialog, setReviewDialog] = useState(false);
  const [reviewForm, setReviewForm] = useState({
    overallRating: 5,
    processSummary: '',
    processPerformance: {
      efficiency: 5,
      accuracy: 5,
      completeness: 5,
      resourceUsage: 5,
      errorHandling: 5
    },
    technicalAnalysis: {
      totalSteps: 0,
      averageStepDuration: 0,
      memoryPeakUsage: 0,
      errorCount: 0,
      warningCount: 0,
      successRate: 100,
      bottleneckSteps: [],
      redundantSteps: [],
      missingSteps: []
    },
    agentSpecificAnalysis: {
      frameworkUsageEffectiveness: 5,
      ruleApplicationQuality: 5,
      chartDataUtilization: 5,
      responseQuality: 5,
      contextAwareness: 5
    },
    processStrengths: [],
    processWeaknesses: [],
    optimizationRecommendations: [],
    flagged: false,
    flagReason: '',
    trainingDataCandidate: false,
    trainingDataType: '',
    reviewNotes: '',
    tags: [],
    reviewStatus: 'draft'
  });

  // Step review states
  const [stepReviewDialog, setStepReviewDialog] = useState(false);
  const [selectedStep, setSelectedStep] = useState(null);
  const [stepReviewForm, setStepReviewForm] = useState({
    rating: 5,
    comment: '',
    performanceIssues: [],
    optimizations: []
  });

  useEffect(() => {
    fetchThinkingProcess();
    fetchExistingReview();
  }, [thinkingProcessId]);

  const fetchThinkingProcess = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/api/admin/reviews/thinking-processes/${thinkingProcessId}`);
      setThinkingProcess(response.data.thinkingProcess);
      
      // Auto-fill technical analysis from actual data
      if (response.data.thinkingProcess) {
        const tp = response.data.thinkingProcess;
        setReviewForm(prev => ({
          ...prev,
          technicalAnalysis: {
            ...prev.technicalAnalysis,
            totalSteps: tp.steps?.length || 0,
            averageStepDuration: tp.metadata?.averageStepDuration || 0,
            memoryPeakUsage: Math.max(...(tp.steps?.map(s => s.metadata?.memoryUsage?.rss || 0) || [0])),
            errorCount: tp.steps?.filter(s => s.level === 'error')?.length || 0,
            warningCount: tp.steps?.filter(s => s.level === 'warning')?.length || 0,
            successRate: tp.success ? 100 : 0
          },
          agentSpecificAnalysis: {
            ...prev.agentSpecificAnalysis,
            agentType: tp.agentType
          }
        }));
      }
    } catch (error) {
      console.error('Error fetching thinking process:', error);
      setError('Failed to load thinking process');
    } finally {
      setLoading(false);
    }
  };

  const fetchExistingReview = async () => {
    try {
      const response = await api.get(`/api/admin/reviews/reviews/thinking-processes/${thinkingProcessId}`);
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
        thinkingProcessId
      };
      
      await api.post('/api/admin/reviews/reviews/thinking-processes', payload);
      
      setReviewDialog(false);
      await fetchExistingReview();
      
      // Show success notification
      alert('Review saved successfully!');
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
      processStrengths: [
        ...prev.processStrengths,
        { category: 'algorithm_design', description: '' }
      ]
    }));
  };

  const addWeakness = () => {
    setReviewForm(prev => ({
      ...prev,
      processWeaknesses: [
        ...prev.processWeaknesses,
        { category: 'algorithm_design', description: '', impact: 'medium' }
      ]
    }));
  };

  const addOptimization = () => {
    setReviewForm(prev => ({
      ...prev,
      optimizationRecommendations: [
        ...prev.optimizationRecommendations,
        {
          area: 'step_elimination',
          recommendation: '',
          expectedImpact: 'medium',
          implementationDifficulty: 'medium',
          priority: 'medium'
        }
      ]
    }));
  };

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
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

  const formatMemory = (bytes) => {
    if (!bytes) return 'N/A';
    const mb = bytes / 1024 / 1024;
    return `${mb.toFixed(1)} MB`;
  };

  const getStepIcon = (stepType, level) => {
    if (level === 'error') return <ErrorIcon color="error" />;
    if (level === 'warning') return <WarningIcon color="warning" />;
    if (level === 'success') return <CheckCircleIcon color="success" />;
    return <InfoIcon color="info" />;
  };

  const getStepColor = (level) => {
    const colors = {
      'error': 'error',
      'warning': 'warning',
      'success': 'success',
      'info': 'info'
    };
    return colors[level] || 'default';
  };

  // Review Summary Component
  const ReviewSummaryTab = () => (
    <Box>
      {existingReview ? (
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
                {existingReview.trainingDataCandidate && (
                  <Tooltip title="Training Data Candidate">
                    <SchoolIcon color="info" />
                  </Tooltip>
                )}
                <Chip
                  label={existingReview.reviewStatus}
                  color={existingReview.reviewStatus === 'completed' ? 'success' : 'default'}
                />
              </Box>
            </Box>
            
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" gutterBottom>
                  Overall Rating
                </Typography>
                <Rating value={existingReview.overallRating} readOnly />
                
                <Typography variant="subtitle2" gutterBottom sx={{ mt: 2 }}>
                  Process Performance
                </Typography>
                <Box sx={{ display: 'grid', gap: 1 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="body2">Efficiency:</Typography>
                    <Rating size="small" value={existingReview.processPerformance.efficiency} readOnly />
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="body2">Accuracy:</Typography>
                    <Rating size="small" value={existingReview.processPerformance.accuracy} readOnly />
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="body2">Completeness:</Typography>
                    <Rating size="small" value={existingReview.processPerformance.completeness} readOnly />
                  </Box>
                </Box>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" gutterBottom>
                  Summary
                </Typography>
                <Typography variant="body2" paragraph>
                  {existingReview.processSummary}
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
            
            <Box sx={{ mt: 2, display: 'flex', gap: 2 }}>
              {isEditMode && (
                <Button
                  variant="outlined"
                  onClick={() => setReviewDialog(true)}
                  startIcon={<AssessmentIcon />}
                >
                  {existingReview ? 'Edit Review' : 'Create Review'}
                </Button>
              )}
              {existingReview.processStrengths?.length > 0 && (
                <Chip
                  label={`${existingReview.processStrengths.length} Strengths`}
                  color="success"
                  variant="outlined"
                />
              )}
              {existingReview.processWeaknesses?.length > 0 && (
                <Chip
                  label={`${existingReview.processWeaknesses.length} Weaknesses`}
                  color="warning"
                  variant="outlined"
                />
              )}
              {existingReview.optimizationRecommendations?.length > 0 && (
                <Chip
                  label={`${existingReview.optimizationRecommendations.length} Optimizations`}
                  color="info"
                  variant="outlined"
                />
              )}
            </Box>
          </CardContent>
        </Card>
      ) : (
        <Card sx={{ mb: 2, border: '1px solid', borderColor: 'warning.main' }}>
          <CardContent>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Box>
                <Typography variant="h6" color="warning.main">
                  No Review Yet
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  This thinking process hasn't been reviewed by an admin yet.
                </Typography>
              </Box>
              <Button
                variant="contained"
                onClick={() => setReviewDialog(true)}
                startIcon={<AssessmentIcon />}
              >
                Create Review
              </Button>
            </Box>
          </CardContent>
        </Card>
      )}
      
      {/* Process Overview */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <PsychologyIcon color="primary" />
                <Typography variant="h6">Process Info</Typography>
              </Box>
              <List dense>
                <ListItem>
                  <ListItemText
                    primary="Agent Type"
                    secondary={thinkingProcess?.agentType}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="Status"
                    secondary={
                      <Chip
                        label={thinkingProcess?.status}
                        size="small"
                        color={thinkingProcess?.success ? 'success' : 'error'}
                      />
                    }
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="Duration"
                    secondary={formatDuration(thinkingProcess?.totalDuration)}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="Steps"
                    secondary={thinkingProcess?.steps?.length || 0}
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
                <SpeedIcon color="info" />
                <Typography variant="h6">Performance</Typography>
              </Box>
              <List dense>
                <ListItem>
                  <ListItemText
                    primary="Avg Step Duration"
                    secondary={formatDuration(thinkingProcess?.metadata?.averageStepDuration)}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="Error Count"
                    secondary={thinkingProcess?.steps?.filter(s => s.level === 'error')?.length || 0}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="Warning Count"
                    secondary={thinkingProcess?.steps?.filter(s => s.level === 'warning')?.length || 0}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="Success Rate"
                    secondary={`${thinkingProcess?.success ? 100 : 0}%`}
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
                <MemoryIcon color="secondary" />
                <Typography variant="h6">Resources</Typography>
              </Box>
              <List dense>
                <ListItem>
                  <ListItemText
                    primary="Peak Memory"
                    secondary={formatMemory(Math.max(...(thinkingProcess?.steps?.map(s => s.metadata?.memoryUsage?.rss || 0) || [0])))}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="Platform"
                    secondary={thinkingProcess?.metadata?.platform || 'N/A'}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="Node Version"
                    secondary={thinkingProcess?.metadata?.nodeVersion || 'N/A'}
                  />
                </ListItem>
              </List>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );

  // Step Analysis Tab Component (reusing from original ThinkingProcessViewer)
  const StepAnalysisTab = () => (
    <Box>
      {thinkingProcess?.steps?.map((step, index) => (
        <Accordion key={step.stepId} sx={{ mb: 1 }}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
              {getStepIcon(step.stepType, step.level)}
              <Box sx={{ flex: 1 }}>
                <Typography variant="subtitle2">
                  {step.title}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {step.stepType} • {formatDuration(step.duration)} • {step.level}
                </Typography>
              </Box>
              <Button
                size="small"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedStep(step);
                  setStepReviewDialog(true);
                }}
              >
                Review Step
              </Button>
            </Box>
          </AccordionSummary>
          <AccordionDetails>
            {/* Step details content from original component */}
            {step.data && Object.keys(step.data).length > 0 && (
              <Paper variant="outlined" sx={{ p: 2, mt: 1 }}>
                <Typography variant="subtitle2" gutterBottom>
                  Step Data
                </Typography>
                <Typography 
                  variant="body2" 
                  component="pre" 
                  sx={{ 
                    whiteSpace: 'pre-wrap', 
                    fontFamily: 'monospace',
                    fontSize: '0.8rem'
                  }}
                >
                  {JSON.stringify(step.data, null, 2)}
                </Typography>
              </Paper>
            )}
            
            {step.metadata && (
              <Paper variant="outlined" sx={{ p: 2, mt: 1 }}>
                <Typography variant="subtitle2" gutterBottom>
                  System Metrics
                </Typography>
                <Grid container spacing={1}>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="caption" display="block">
                      <strong>Memory:</strong>
                    </Typography>
                    <Typography variant="caption" display="block">
                      RSS: {formatMemory(step.metadata.memoryUsage?.rss)}
                    </Typography>
                    <Typography variant="caption" display="block">
                      Heap Used: {formatMemory(step.metadata.memoryUsage?.heapUsed)}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="caption" display="block">
                      <strong>CPU:</strong>
                    </Typography>
                    <Typography variant="caption" display="block">
                      User: {step.metadata.cpuTime?.user || 0}μs
                    </Typography>
                    <Typography variant="caption" display="block">
                      System: {step.metadata.cpuTime?.system || 0}μs
                    </Typography>
                  </Grid>
                </Grid>
              </Paper>
            )}
          </AccordionDetails>
        </Accordion>
      )) || (
        <Typography variant="body2" color="text.secondary" align="center">
          No steps available
        </Typography>
      )}
    </Box>
  );

  if (loading) {
    return (
      <Box sx={{ p: 3 }}>
        <LinearProgress />
        <Typography sx={{ mt: 2 }}>Loading thinking process...</Typography>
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

  if (!thinkingProcess) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="warning">Thinking process not found</Alert>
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
          <Typography color="text.primary">
            {isEditMode ? 'Thinking Process Review' : 'Thinking Process Viewer'}
          </Typography>
        </Breadcrumbs>
        
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h4">
            Thinking Process Analysis
          </Typography>
          {!isEditMode && (
            <Button
              variant="contained"
              startIcon={<AssessmentIcon />}
              onClick={() => navigate(`/admin-review/thinking-process-reviews/${thinkingProcessId}/edit`)}
            >
              Review Process
            </Button>
          )}
        </Box>
        
        <Card variant="outlined" sx={{ p: 2, bgcolor: 'grey.50', mb: 2 }}>
          <Typography variant="subtitle1" gutterBottom>
            <strong>User Query:</strong>
          </Typography>
          <Typography variant="body1" sx={{ fontStyle: 'italic' }}>
            "{thinkingProcess.userQuery}"
          </Typography>
          <Box sx={{ mt: 1, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            <Chip 
              label={`Agent: ${thinkingProcess.agentType}`} 
              size="small" 
              color="primary" 
            />
            <Chip 
              label={`Message ID: ${thinkingProcess.messageId}`} 
              size="small" 
              variant="outlined" 
            />
            <Chip 
              label={new Date(thinkingProcess.startTime).toLocaleString()} 
              size="small" 
              variant="outlined" 
            />
          </Box>
        </Card>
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
                  <PsychologyIcon />
                  Step Analysis
                </Box>
              } 
            />
          </Tabs>
        </Box>
        
        <CardContent>
          {activeTab === 0 && <ReviewSummaryTab />}
          {activeTab === 1 && <StepAnalysisTab />}
        </CardContent>
      </Card>

      {/* Review Dialog */}
      <Dialog
        open={reviewDialog}
        onClose={() => setReviewDialog(false)}
        maxWidth="lg"
        fullWidth
      >
        <DialogTitle>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            {existingReview ? 'Edit Review' : 'Create Review'}
            <IconButton onClick={() => setReviewDialog(false)}>
              <Close />
            </IconButton>
          </Box>
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Typography variant="subtitle2" gutterBottom>
                Overall Rating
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
                label="Process Summary"
                value={reviewForm.processSummary}
                onChange={(e) => setReviewForm(prev => ({ ...prev, processSummary: e.target.value }))}
                sx={{ mt: 2 }}
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Typography variant="subtitle2" gutterBottom>
                Process Performance
              </Typography>
              <Box sx={{ display: 'grid', gap: 2 }}>
                {Object.entries(reviewForm.processPerformance).map(([key, value]) => (
                  <Box key={key} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="body2" sx={{ minWidth: '120px' }}>
                      {key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1')}:
                    </Typography>
                    <Rating
                      value={value}
                      onChange={(event, newValue) =>
                        setReviewForm(prev => ({
                          ...prev,
                          processPerformance: {
                            ...prev.processPerformance,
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
                
                <FormControlLabel
                  control={
                    <Switch
                      checked={reviewForm.trainingDataCandidate}
                      onChange={(e) => setReviewForm(prev => ({ 
                        ...prev, 
                        trainingDataCandidate: e.target.checked,
                        trainingDataType: e.target.checked ? prev.trainingDataType : ''
                      }))}
                    />
                  }
                  label="Training Data Candidate"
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
                    <MenuItem value="performance_bottleneck">Performance Bottleneck</MenuItem>
                    <MenuItem value="resource_intensive">Resource Intensive</MenuItem>
                    <MenuItem value="error_prone">Error Prone</MenuItem>
                    <MenuItem value="logic_issues">Logic Issues</MenuItem>
                    <MenuItem value="optimization_needed">Optimization Needed</MenuItem>
                    <MenuItem value="training_required">Training Required</MenuItem>
                    <MenuItem value="other">Other</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            )}
            
            {reviewForm.trainingDataCandidate && (
              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel>Training Data Type</InputLabel>
                  <Select
                    value={reviewForm.trainingDataType}
                    onChange={(e) => setReviewForm(prev => ({ ...prev, trainingDataType: e.target.value }))}
                  >
                    <MenuItem value="positive_example">Positive Example</MenuItem>
                    <MenuItem value="negative_example">Negative Example</MenuItem>
                    <MenuItem value="edge_case">Edge Case</MenuItem>
                    <MenuItem value="optimization_case">Optimization Case</MenuItem>
                    <MenuItem value="error_case">Error Case</MenuItem>
                    <MenuItem value="best_practice">Best Practice</MenuItem>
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
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setReviewDialog(false)}>Cancel</Button>
          <Button onClick={saveReview} variant="contained" startIcon={<SaveIcon />}>
            Save Review
          </Button>
        </DialogActions>
      </Dialog>

      {/* Step Review Dialog */}
      <Dialog
        open={stepReviewDialog}
        onClose={() => setStepReviewDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          Review Step: {selectedStep?.title}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'grid', gap: 2, mt: 1 }}>
            <Box>
              <Typography variant="subtitle2" gutterBottom>
                Step Rating
              </Typography>
              <Rating
                value={stepReviewForm.rating}
                onChange={(event, newValue) =>
                  setStepReviewForm(prev => ({ ...prev, rating: newValue }))
                }
              />
            </Box>
            
            <TextField
              fullWidth
              multiline
              rows={4}
              label="Step Comment"
              value={stepReviewForm.comment}
              onChange={(e) => setStepReviewForm(prev => ({ ...prev, comment: e.target.value }))}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setStepReviewDialog(false)}>Cancel</Button>
          <Button variant="contained">
            Save Step Review
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AdminThinkingProcessViewer;