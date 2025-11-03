// ThinkingProcessVisualization.jsx - Shows fake thinking process with rules applied (black box)
import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  Card,
  CardContent,
  Grid,
  Chip,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  Alert,
  Divider,
  LinearProgress,
  Switch,
  FormControlLabel
} from '@mui/material';
import Timeline from '@mui/lab/Timeline';
import TimelineItem from '@mui/lab/TimelineItem';
import TimelineSeparator from '@mui/lab/TimelineSeparator';
import TimelineConnector from '@mui/lab/TimelineConnector';
import TimelineContent from '@mui/lab/TimelineContent';
import TimelineDot from '@mui/lab/TimelineDot';
import {
  Psychology,
  CheckCircle,
  AutoAwesome,
  Visibility,
  ExpandMore,
  PlayArrow,
  Refresh,
  Download,
  Share,
  Timeline as TimelineIcon,
  Rule,
  AccountTree,
  Star,
  Info,
  Close,
  ViewList,
  ViewModule
} from '@mui/icons-material';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import ComprehensiveAnalysisDisplay from '../components/ComprehensiveAnalysisDisplay';

const ThinkingProcessVisualization = () => {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  
  const [session, setSession] = useState(null);
  const [thinkingProcess, setThinkingProcess] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedStep, setSelectedStep] = useState(null);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [simulationRunning, setSimulationRunning] = useState(false);
  const [simulationProgress, setSimulationProgress] = useState(0);
  const [isComprehensiveView, setIsComprehensiveView] = useState(true);

  useEffect(() => {
    if (sessionId) {
      loadThinkingProcess();
    } else {
      generateSampleThinkingProcess();
    }
  }, [sessionId]);

  const loadThinkingProcess = async () => {
    try {
      setLoading(true);
      // Load comprehensive thinking process data from our enhanced endpoint
      const response = await api.get(`/api/admin/reviews/sessions/${sessionId}/thinking-process`);
      console.log('Loaded comprehensive thinking process:', response.data.thinkingProcess);
      setSession(response.data.session);
      setThinkingProcess(response.data.thinkingProcess);
    } catch (error) {
      console.error('Error loading thinking process:', error);
      // Fallback to sample data
      generateSampleThinkingProcess();
    } finally {
      setLoading(false);
    }
  };

  const generateSampleThinkingProcess = () => {
    // Generate fake thinking process for demonstration
    const sampleProcess = {
      id: 'sample_process_1',
      query: 'When will I get married? Please analyze my birth chart.',
      analysisStartTime: new Date(Date.now() - 45000).toISOString(),
      analysisEndTime: new Date().toISOString(),
      frameworkUsed: {
        id: 'framework_marriage_timing',
        title: 'Comprehensive Marriage Timing Analysis',
        category: 'Marriage Timing'
      },
      planUsed: 'B',
      totalSteps: 6,
      rulesApplied: 23,
      confidence: 87,
      steps: [
        {
          stepNumber: 1,
          stepTitle: 'Chart Foundation Analysis',
          startTime: new Date(Date.now() - 45000).toISOString(),
          endTime: new Date(Date.now() - 38000).toISOString(),
          rulesApplied: [
            {
              id: 'rule_1',
              title: '7th House Strength Assessment',
              applied: true,
              result: 'Strong 7th house with benefic influence',
              confidence: 92
            },
            {
              id: 'rule_2', 
              title: 'Venus Placement Analysis',
              applied: true,
              result: 'Venus well-placed in own sign',
              confidence: 88
            }
          ],
          output: 'Foundation shows favorable marriage indicators with strong 7th house and well-placed Venus.',
          status: 'completed'
        },
        {
          stepNumber: 2,
          stepTitle: 'Karaka Analysis',
          startTime: new Date(Date.now() - 38000).toISOString(),
          endTime: new Date(Date.now() - 32000).toISOString(),
          rulesApplied: [
            {
              id: 'rule_3',
              title: 'Darakaraka Position',
              applied: true,
              result: 'Darakaraka in exaltation',
              confidence: 95
            },
            {
              id: 'rule_4',
              title: 'Jupiter as Marriage Significator',
              applied: true,
              result: 'Jupiter aspects 7th house',
              confidence: 85
            }
          ],
          output: 'Excellent karaka positions indicating strong marriage potential.',
          status: 'completed'
        },
        {
          stepNumber: 3,
          stepTitle: 'Dasha Analysis',
          startTime: new Date(Date.now() - 32000).toISOString(),
          endTime: new Date(Date.now() - 24000).toISOString(),
          rulesApplied: [
            {
              id: 'rule_5',
              title: 'Current Mahadasha Effect',
              applied: true,
              result: 'Venus Mahadasha running - favorable for marriage',
              confidence: 90
            },
            {
              id: 'rule_6',
              title: 'Antardasha Timing',
              applied: true,
              result: 'Jupiter Antardasha in 2024-2025',
              confidence: 88
            }
          ],
          output: 'Venus-Jupiter period strongly indicates marriage timing in 2024-2025.',
          status: 'completed'
        },
        {
          stepNumber: 4,
          stepTitle: 'Transit Analysis',
          startTime: new Date(Date.now() - 24000).toISOString(),
          endTime: new Date(Date.now() - 18000).toISOString(),
          rulesApplied: [
            {
              id: 'rule_7',
              title: 'Jupiter Transit Effect',
              applied: true,
              result: 'Jupiter transiting 7th house in 2024',
              confidence: 87
            },
            {
              id: 'rule_8',
              title: 'Saturn Double Transit',
              applied: false,
              result: 'Not applicable in current period',
              confidence: 0
            }
          ],
          output: 'Jupiter transit supports marriage timing, Saturn transit not active.',
          status: 'completed'
        },
        {
          stepNumber: 5,
          stepTitle: 'D-9 Chart Confirmation',
          startTime: new Date(Date.now() - 18000).toISOString(),
          endTime: new Date(Date.now() - 12000).toISOString(),
          rulesApplied: [
            {
              id: 'rule_9',
              title: 'Navamsha 7th House',
              applied: true,
              result: 'Strong in navamsha with exalted planet',
              confidence: 91
            },
            {
              id: 'rule_10',
              title: 'Upapada Lagna Analysis',
              applied: true,
              result: 'Upapada well-placed and activated',
              confidence: 86
            }
          ],
          output: 'D-9 chart strongly confirms marriage potential and timing.',
          status: 'completed'
        },
        {
          stepNumber: 6,
          stepTitle: 'Final Synthesis',
          startTime: new Date(Date.now() - 12000).toISOString(),
          endTime: new Date().toISOString(),
          rulesApplied: [
            {
              id: 'rule_11',
              title: 'Overall Pattern Integration',
              applied: true,
              result: 'Multiple positive indicators align',
              confidence: 89
            }
          ],
          output: 'High probability of marriage between June 2024 and March 2025 based on comprehensive analysis.',
          status: 'completed'
        }
      ],
      finalResponse: 'Based on comprehensive astrological analysis, marriage is highly likely between June 2024 and March 2025. The Venus-Jupiter dasha period combined with Jupiter\'s transit creates an extremely favorable window. The strength of your 7th house and excellent karaka positions support a harmonious union.',
      metadata: {
        processingTime: '45 seconds',
        rulesEvaluated: 23,
        rulesApplied: 20,
        frameworkSteps: 6,
        confidenceLevel: 87
      }
    };

    setThinkingProcess(sampleProcess);
    setLoading(false);
  };

  const runSimulation = async () => {
    setSimulationRunning(true);
    setSimulationProgress(0);

    // Simulate processing each step
    for (let i = 0; i < thinkingProcess.steps.length; i++) {
      setSimulationProgress((i + 1) / thinkingProcess.steps.length * 100);
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
    
    setSimulationRunning(false);
  };

  const openStepDetail = (step) => {
    setSelectedStep(step);
    setDetailDialogOpen(true);
  };

  const closeStepDetail = () => {
    setDetailDialogOpen(false);
    setSelectedStep(null);
  };

  const getStepIcon = (step) => {
    if (simulationRunning && simulationProgress < (step.stepNumber / thinkingProcess.steps.length * 100)) {
      return <CircularProgress size={20} />;
    }
    
    switch (step.status) {
      case 'completed':
        return <CheckCircle color="success" />;
      case 'processing':
        return <CircularProgress size={20} />;
      default:
        return <Psychology color="action" />;
    }
  };

  const exportThinkingProcess = () => {
    const exportData = {
      query: thinkingProcess.query,
      analysis: thinkingProcess.steps,
      result: thinkingProcess.finalResponse,
      metadata: thinkingProcess.metadata
    };
    
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `thinking-process-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress />
      </Box>
    );
  }

  if (!thinkingProcess) {
    return (
      <Box p={3}>
        <Alert severity="error">Thinking process data not available</Alert>
      </Box>
    );
  }

  return (
    <Box p={3}>
      {/* Header */}
      <Box display="flex" alignItems="center" justify="space-between" mb={3}>
        <Box>
          <Typography variant="h4" component="h1" gutterBottom>
            Analysis Thinking Process
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Visualize how rules were applied during astrological analysis
          </Typography>
        </Box>
        
        <Box display="flex" gap={2} alignItems="center">
          <FormControlLabel
            control={
              <Switch
                checked={isComprehensiveView}
                onChange={(e) => setIsComprehensiveView(e.target.checked)}
                color="primary"
              />
            }
            label={
              <Box display="flex" alignItems="center" gap={1}>
                {isComprehensiveView ? <ViewModule /> : <ViewList />}
                <Typography variant="body2">
                  {isComprehensiveView ? 'Comprehensive' : 'Timeline'}
                </Typography>
              </Box>
            }
          />
          
          <Button
            variant="outlined"
            onClick={runSimulation}
            disabled={simulationRunning || isComprehensiveView}
            startIcon={simulationRunning ? <CircularProgress size={16} /> : <PlayArrow />}
          >
            {simulationRunning ? 'Running...' : 'Run Simulation'}
          </Button>
          
          <Button
            variant="outlined"
            onClick={exportThinkingProcess}
            startIcon={<Download />}
          >
            Export
          </Button>
        </Box>
      </Box>

      {/* Query and Metadata */}
      <Grid container spacing={3} mb={3}>
        <Grid item xs={12} md={8}>
          <Paper elevation={2} sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Query Analyzed
            </Typography>
            <Typography variant="body1" paragraph sx={{ 
              fontStyle: 'italic',
              bgcolor: 'action.hover',
              p: 2,
              borderRadius: 1
            }}>
              "{thinkingProcess.query}"
            </Typography>
            
            <Box display="flex" gap={1} flexWrap="wrap">
              <Chip 
                icon={<AccountTree />}
                label={thinkingProcess.frameworkUsed.title} 
                color="primary" 
                size="small" 
              />
              <Chip 
                icon={<Star />}
                label={`Plan ${thinkingProcess.planUsed}`} 
                color="secondary" 
                size="small" 
              />
            </Box>
          </Paper>
        </Grid>
        
        <Grid item xs={12} md={4}>
          <Paper elevation={2} sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Analysis Metrics
            </Typography>
            
            <List dense>
              <ListItem>
                <ListItemIcon><TimelineIcon /></ListItemIcon>
                <ListItemText 
                  primary="Processing Time" 
                  secondary={thinkingProcess.metadata.processingTime}
                />
              </ListItem>
              
              <ListItem>
                <ListItemIcon><Rule /></ListItemIcon>
                <ListItemText 
                  primary="Rules Applied" 
                  secondary={`${thinkingProcess.metadata.rulesApplied}/${thinkingProcess.metadata.rulesEvaluated}`}
                />
              </ListItem>
              
              <ListItem>
                <ListItemIcon><CheckCircle /></ListItemIcon>
                <ListItemText 
                  primary="Confidence Level" 
                  secondary={`${thinkingProcess.metadata.confidenceLevel}%`}
                />
              </ListItem>
            </List>
          </Paper>
        </Grid>
      </Grid>

      {/* Comprehensive Analysis View */}
      {isComprehensiveView ? (
        <ComprehensiveAnalysisDisplay thinkingProcess={thinkingProcess} />
      ) : (
        <>
          {/* Simulation Progress */}
          {simulationRunning && (
            <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
              <Typography variant="h6" gutterBottom>
                Simulating Analysis Process...
              </Typography>
              <LinearProgress 
                variant="determinate" 
                value={simulationProgress}
                sx={{ height: 8, borderRadius: 4, mb: 1 }}
              />
              <Typography variant="body2" color="text.secondary">
                Step {Math.ceil(simulationProgress / 100 * thinkingProcess.steps.length)} of {thinkingProcess.steps.length}
              </Typography>
            </Paper>
          )}

          {/* Thinking Process Timeline */}
      <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Analysis Timeline
        </Typography>
        
        <Timeline>
          {thinkingProcess.steps.map((step, index) => (
            <TimelineItem key={step.stepNumber}>
              <TimelineSeparator>
                <TimelineDot>
                  {getStepIcon(step)}
                </TimelineDot>
                {index < thinkingProcess.steps.length - 1 && <TimelineConnector />}
              </TimelineSeparator>
              
              <TimelineContent>
                <Card sx={{ mb: 2 }}>
                  <CardContent>
                    <Box display="flex" justify="space-between" alignItems="start" mb={2}>
                      <Box>
                        <Typography variant="h6">
                          Step {step.stepNumber}: {step.stepTitle}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {step.rulesApplied.filter(r => r.applied).length} rules applied
                        </Typography>
                      </Box>
                      
                      <Button
                        size="small"
                        onClick={() => openStepDetail(step)}
                        startIcon={<Visibility />}
                      >
                        View Details
                      </Button>
                    </Box>
                    
                    <Typography variant="body2" paragraph sx={{
                      bgcolor: 'success.light',
                      p: 2,
                      borderRadius: 1,
                      color: 'success.contrastText'
                    }}>
                      {step.output}
                    </Typography>
                    
                    <Box display="flex" gap={1} flexWrap="wrap">
                      {step.rulesApplied.filter(r => r.applied).map((rule, rIndex) => (
                        <Chip
                          key={rIndex}
                          label={rule.title}
                          size="small"
                          color="primary"
                          variant="outlined"
                        />
                      ))}
                    </Box>
                  </CardContent>
                </Card>
              </TimelineContent>
            </TimelineItem>
          ))}
        </Timeline>
      </Paper>

      {/* Final Response */}
      <Paper elevation={2} sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>
          Analysis Result
        </Typography>
        
        <Paper sx={{ 
          p: 3, 
          bgcolor: 'primary.light',
          color: 'primary.contrastText',
          border: '2px solid',
          borderColor: 'primary.main'
        }}>
          <Typography variant="body1">
            {thinkingProcess.finalResponse}
          </Typography>
        </Paper>
        
        <Box display="flex" justify="space-between" alignItems="center" mt={2}>
          <Chip 
            label={`${thinkingProcess.confidence}% Confidence`}
            color="success"
            icon={<CheckCircle />}
          />
          
          <Typography variant="caption" color="text.secondary">
            Analysis completed at {new Date(thinkingProcess.analysisEndTime).toLocaleString()}
          </Typography>
        </Box>
      </Paper>
        </>
      )}

      {/* Step Detail Dialog */}
      <Dialog 
        open={detailDialogOpen} 
        onClose={closeStepDetail}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          <Box display="flex" alignItems="center" justify="space-between">
            <Typography variant="h6">
              {selectedStep?.stepTitle}
            </Typography>
            <IconButton onClick={closeStepDetail}>
              <Close />
            </IconButton>
          </Box>
        </DialogTitle>
        
        <DialogContent>
          {selectedStep && (
            <Box>
              <Typography variant="body1" paragraph>
                <strong>Step Output:</strong>
              </Typography>
              <Paper sx={{ p: 2, mb: 3, bgcolor: 'action.hover' }}>
                <Typography variant="body2">
                  {selectedStep.output}
                </Typography>
              </Paper>
              
              <Typography variant="body1" paragraph>
                <strong>Rules Applied:</strong>
              </Typography>
              
              {selectedStep.rulesApplied.map((rule, index) => (
                <Paper 
                  key={index}
                  variant="outlined" 
                  sx={{ 
                    p: 2, 
                    mb: 2,
                    bgcolor: rule.applied ? 'success.light' : 'action.disabledBackground'
                  }}
                >
                  <Box display="flex" alignItems="center" gap={2} mb={1}>
                    <CheckCircle 
                      color={rule.applied ? 'success' : 'disabled'} 
                      fontSize="small" 
                    />
                    <Typography variant="subtitle2">
                      {rule.title}
                    </Typography>
                    <Chip 
                      label={`${rule.confidence}%`} 
                      size="small"
                      color={rule.applied ? 'success' : 'default'}
                    />
                  </Box>
                  
                  <Typography variant="body2" color="white">
                    Result: {rule.result}
                  </Typography>
                </Paper>
              ))}
            </Box>
          )}
        </DialogContent>
      </Dialog>
    </Box>
  );
};

export default ThinkingProcessVisualization;