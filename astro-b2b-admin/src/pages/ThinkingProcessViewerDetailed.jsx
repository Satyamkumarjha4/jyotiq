import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Paper,
  Typography,
  Card,
  CardContent,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  Chip,
  Avatar,
  Grid,
  IconButton,
  Collapse,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  Alert,
  Skeleton,
  Breadcrumbs,
  Link,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  LinearProgress,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Tab,
  Tabs,
  Badge
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Psychology as PsychologyIcon,
  AccessTime as TimeIcon,
  Memory as MemoryIcon,
  Speed as SpeedIcon,
  CheckCircle as SuccessIcon,
  Error as ErrorIcon,
  Warning as WarningIcon,
  Info as InfoIcon,
  ExpandMore as ExpandMoreIcon,
  Visibility as VisibilityIcon,
  Code as CodeIcon,
  Timeline as TimelineIcon,
  DataUsage as DataIcon,
  Search as SearchIcon,
  Build as BuildIcon,
  AutoAwesome as MagicIcon,
  Analytics as AnalyticsIcon,
  Close as CloseIcon,
  OpenInNew as OpenInNewIcon,
  Description as DescriptionIcon,
  TableChart as TableChartIcon
} from '@mui/icons-material';
import axios from 'axios';
import { API_BASE_URL } from '../config';

import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { tomorrow } from 'react-syntax-highlighter/dist/esm/styles/prism';

const ThinkingProcessViewer = () => {
  const { messageId } = useParams();
  const navigate = useNavigate();
  const [thinkingProcess, setThinkingProcess] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedSteps, setExpandedSteps] = useState(new Set());
  const [selectedStep, setSelectedStep] = useState(null);
  const [stepDetailsDialog, setStepDetailsDialog] = useState(false);
  const [detailTabValue, setDetailTabValue] = useState(0);

  useEffect(() => {
    fetchThinkingProcess();
  }, [messageId]);

  const fetchThinkingProcess = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/api/thinking-process/message/${messageId}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('local_token')}`
        }
      });
      setThinkingProcess(response.data.thinkingProcess);
    } catch (error) {
      console.error('Error fetching thinking process:', error);
      setError('Failed to load thinking process');
    } finally {
      setLoading(false);
    }
  };

  // Navigate to framework detail page
  const openFrameworkDetail = (frameworkId) => {
    if (frameworkId) {
      window.open(`/frameworks/${frameworkId}`, '_blank');
    }
  };

  // Render detailed data in different formats
  const renderDetailedData = (data, title) => {
    if (!data) return null;

    if (title === 'Selected Framework' && data.fullFramework) {
      return (
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
            <Typography variant="h6">Selected Framework</Typography>
            <Button
              size="small"
              startIcon={<OpenInNewIcon />}
              onClick={() => openFrameworkDetail(data.fullFramework._id)}
            >
              View Full Framework
            </Button>
          </Box>
          <Paper variant="outlined" sx={{ p: 2 }}>
            <Typography variant="subtitle2">Framework: {data.fullFramework.title}</Typography>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Category: {data.fullFramework.category}
            </Typography>
            <Typography variant="body2" gutterBottom>
              {data.fullFramework.description}
            </Typography>
            <Chip 
              label={`Score: ${data.selectionScore?.toFixed(3) || 'N/A'}`} 
              size="small" 
              color="primary" 
            />
            <Chip 
              label={`${data.analysisStepsCount || 0} analysis steps`} 
              size="small" 
              sx={{ ml: 1 }} 
            />
          </Paper>
        </Box>
      );
    }

    if ((title.includes('Chart Data') || title.includes('Fetched')) && data.fullChartData) {
      return (
        <Box>
          <Typography variant="h6" gutterBottom>Chart Data Visualization</Typography>
          {renderChartDataTable(data.fullChartData)}
        </Box>
      );
    }

    if (title.includes('LLM') || title.includes('Gemini') || (data.fullPrompt || data.fullResponse)) {
      return (
        <Box>
          <Tabs value={detailTabValue} onChange={(e, newValue) => setDetailTabValue(newValue)}>
            <Tab label="Prompt Sent" />
            <Tab label="Response Received" />
            <Tab label="Configuration" />
          </Tabs>
          
          {detailTabValue === 0 && (
            <Paper variant="outlined" sx={{ p: 2, mt: 2, maxHeight: 400, overflow: 'auto' }}>
              <Typography variant="subtitle2" gutterBottom>Complete Prompt:</Typography>
              <Typography 
                variant="body2" 
                component="pre" 
                sx={{ 
                  whiteSpace: 'pre-wrap', 
                  fontFamily: 'monospace',
                  fontSize: '0.8rem',
                  lineHeight: 1.4
                }}
              >
                {data.fullPrompt || 'Prompt not available'}
              </Typography>
            </Paper>
          )}
          
          {detailTabValue === 1 && (
            <Paper variant="outlined" sx={{ p: 2, mt: 2, maxHeight: 400, overflow: 'auto' }}>
              <Typography variant="subtitle2" gutterBottom>Complete Response:</Typography>
              <Box sx={{ 
                '& h1, & h2, & h3, & h4, & h5, & h6': {
                  marginTop: 2,
                  marginBottom: 1,
                  fontWeight: 600
                },
                '& p': {
                  marginBottom: 1,
                  lineHeight: 1.6
                },
                '& ul, & ol': {
                  paddingLeft: 2,
                  marginBottom: 1
                },
                '& li': {
                  marginBottom: 0.5
                },
                '& blockquote': {
                  borderLeft: '4px solid #ddd',
                  paddingLeft: 2,
                  margin: '1rem 0',
                  fontStyle: 'italic',
                  color: 'text.secondary'
                },
                '& code': {
                  backgroundColor: 'grey.100',
                  padding: '2px 4px',
                  borderRadius: 1,
                  fontFamily: 'monospace',
                  fontSize: '0.875rem'
                },
                '& pre': {
                  margin: '1rem 0',
                  borderRadius: 1,
                  overflow: 'auto'
                }
              }}>
                <ReactMarkdown
                  components={{
                    code({ node, inline, className, children, ...props }) {
                      const match = /language-(\w+)/.exec(className || '');
                      return !inline && match ? (
                        <SyntaxHighlighter
                          style={tomorrow}
                          language={match[1]}
                          PreTag="div"
                          customStyle={{
                            margin: 0,
                            borderRadius: '4px',
                            fontSize: '0.875rem'
                          }}
                          {...props}
                        >
                          {String(children).replace(/\n$/, '')}
                        </SyntaxHighlighter>
                      ) : (
                        <code className={className} {...props}>
                          {children}
                        </code>
                      );
                    }
                  }}
                >
                  {data.fullResponse || 'Response not available'}
                </ReactMarkdown>
              </Box>
            </Paper>
          )}

          
          {detailTabValue === 2 && (
            <Paper variant="outlined" sx={{ p: 2, mt: 2 }}>
              <Typography variant="subtitle2" gutterBottom>Model Configuration:</Typography>
              <TableContainer>
                <Table size="small">
                  <TableBody>
                    <TableRow>
                      <TableCell>Model</TableCell>
                      <TableCell>{data.modelConfig?.model || 'gemini-2.0-flash'}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Temperature</TableCell>
                      <TableCell>{data.modelConfig?.temperature || 0.7}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Max Tokens</TableCell>
                      <TableCell>{data.modelConfig?.maxOutputTokens || 3000}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Estimated Input Tokens</TableCell>
                      <TableCell>{data.interactionMetadata?.estimatedTokens || 'N/A'}</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>
          )}
        </Box>
      );
    }

    // Default JSON view for other data
    return (
      <Paper variant="outlined" sx={{ p: 2, maxHeight: 400, overflow: 'auto' }}>
        <Typography 
          variant="body2" 
          component="pre" 
          sx={{ 
            whiteSpace: 'pre-wrap', 
            fontFamily: 'monospace',
            fontSize: '0.8rem'
          }}
        >
          {JSON.stringify(data, null, 2)}
        </Typography>
      </Paper>
    );
  };

  // Render chart data in a structured table format
  const renderChartDataTable = (chartData) => {
    if (!chartData) return null;

    if (Array.isArray(chartData)) {
      return (
        <TableContainer component={Paper} variant="outlined" sx={{ maxHeight: 400 }}>
          <Table stickyHeader size="small">
            <TableHead>
              <TableRow>
                {Object.keys(chartData[0] || {}).map(key => (
                  <TableCell key={key}><strong>{key}</strong></TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {chartData.map((row, index) => (
                <TableRow key={index}>
                  {Object.values(row).map((value, i) => (
                    <TableCell key={i}>
                      {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      );
    } else if (typeof chartData === 'object') {
      return (
        <TableContainer component={Paper} variant="outlined" sx={{ maxHeight: 400 }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell><strong>Property</strong></TableCell>
                <TableCell><strong>Value</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {Object.entries(chartData).map(([key, value]) => (
                <TableRow key={key}>
                  <TableCell sx={{ fontFamily: 'monospace' }}>{key}</TableCell>
                  <TableCell>
                    {typeof value === 'object' ? (
                      <Typography variant="body2" sx={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>
                        {JSON.stringify(value, null, 2)}
                      </Typography>
                    ) : (
                      String(value)
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      );
    }

    return (
      <Typography variant="body2" sx={{ fontStyle: 'italic' }}>
        Chart data format not recognized for table view
      </Typography>
    );
  };

  const getStepIcon = (stepType) => {
    const icons = {
      'process_started': <PsychologyIcon />,
      'user_message_processing': <InfoIcon />,
      'semantic_search': <SearchIcon />,
      'framework_search': <SearchIcon />,
      'framework_selection': <SuccessIcon />,
      'chart_data_fetch': <DataIcon />,
      'llm_processing': <MagicIcon />,
      'detailed_response': <BuildIcon />,
      'processed_response': <BuildIcon />,
      'data_optimization': <AnalyticsIcon />,
      'timing_analysis': <TimelineIcon />,
      'process_completed': <SuccessIcon />,
      // Streaming-specific icons
      'stream_init': <InfoIcon />,
      'stream_detailed_analysis': <MagicIcon />,
      'stream_user_response': <BuildIcon />,
      'stream_completion': <SuccessIcon />,
      // Additional icons
      'session_creation': <InfoIcon />,
      'session_loading': <InfoIcon />,
      'rule_extraction': <SearchIcon />,
      'response_processing': <BuildIcon />,
      'fallback_response': <WarningIcon />
    };
    return icons[stepType] || <InfoIcon />;
  };

  const getStepColor = (level) => {
    const colors = {
      'info': 'primary',
      'success': 'success',
      'warning': 'warning',
      'error': 'error'
    };
    return colors[level] || 'primary';
  };

  const formatDuration = (milliseconds) => {
    if (milliseconds < 1000) return `${milliseconds}ms`;
    const seconds = Math.floor(milliseconds / 1000);
    if (seconds < 60) return `${seconds}s`;
    const minutes = Math.floor(seconds / 60);
    return `${minutes}m ${seconds % 60}s`;
  };

  const formatMemory = (bytes) => {
    if (!bytes) return 'N/A';
    const mb = bytes / (1024 * 1024);
    return `${mb.toFixed(1)}MB`;
  };

  const toggleStepExpansion = (stepId) => {
    const newExpanded = new Set(expandedSteps);
    if (newExpanded.has(stepId)) {
      newExpanded.delete(stepId);
    } else {
      newExpanded.add(stepId);
    }
    setExpandedSteps(newExpanded);
  };

  const showStepDetails = (step) => {
    setSelectedStep(step);
    setStepDetailsDialog(true);
    setDetailTabValue(0); // Reset tab
  };

  const renderStepData = (data) => {
    if (!data || Object.keys(data).length === 0) return null;

    return (
      <TableContainer component={Paper} variant="outlined" sx={{ mt: 1 }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell><strong>Property</strong></TableCell>
              <TableCell><strong>Value</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {Object.entries(data).map(([key, value]) => (
              <TableRow key={key}>
                <TableCell component="th" scope="row">
                  <Typography variant="body2" fontFamily="monospace">
                    {key}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2" sx={{ wordBreak: 'break-word' }}>
                    {typeof value === 'object' 
                      ? JSON.stringify(value, null, 2) 
                      : String(value)
                    }
                  </Typography>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    );
  };

  const renderSubsteps = (substeps) => {
    if (!substeps || substeps.length === 0) return null;

    return (
      <List dense sx={{ pl: 2, bgcolor: 'grey.50', borderRadius: 1, mt: 1 }}>
        {substeps.map((substep, index) => (
          <ListItem key={substep.substepId || index}>
            <ListItemIcon>
              <Avatar sx={{ 
                width: 24, 
                height: 24, 
                bgcolor: `${getStepColor(substep.level)}.main`,
                fontSize: 12 
              }}>
                {index + 1}
              </Avatar>
            </ListItemIcon>
            <ListItemText
              primary={substep.title}
              secondary={
                <Box>
                  <Typography variant="caption" component="div">
                    Duration: {formatDuration(substep.duration)} • Level: {substep.level}
                  </Typography>
                  {substep.data && Object.keys(substep.data).length > 0 && (
                    <Box sx={{ mt: 0.5 }}>
                      {renderStepData(substep.data)}
                    </Box>
                  )}
                </Box>
              }
            />
          </ListItem>
        ))}
      </List>
    );
  };

  const renderProcessSummary = () => {
    if (!thinkingProcess?.summary) return null;

    const { summary } = thinkingProcess;

    return (
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Process Summary
          </Typography>
          
          <Grid container spacing={2}>
            <Grid item xs={12} md={3}>
              <Box textAlign="center">
                <Avatar sx={{ 
                  width: 48, 
                  height: 48, 
                  bgcolor: thinkingProcess.success ? 'success.main' : 'error.main',
                  mx: 'auto',
                  mb: 1 
                }}>
                  {thinkingProcess.success ? <SuccessIcon /> : <ErrorIcon />}
                </Avatar>
                <Typography variant="body2" color="text.secondary">
                  Status
                </Typography>
                <Typography variant="h6">
                  {thinkingProcess.success ? 'Success' : 'Failed'}
                </Typography>
              </Box>
            </Grid>
            
            <Grid item xs={12} md={3}>
              <Box textAlign="center">
                <Avatar sx={{ 
                  width: 48, 
                  height: 48, 
                  bgcolor: 'primary.main',
                  mx: 'auto',
                  mb: 1 
                }}>
                  <TimeIcon />
                </Avatar>
                <Typography variant="body2" color="text.secondary">
                  Total Duration
                </Typography>
                <Typography variant="h6">
                  {formatDuration(thinkingProcess.totalDuration)}
                </Typography>
              </Box>
            </Grid>
            
            <Grid item xs={12} md={3}>
              <Box textAlign="center">
                <Avatar sx={{ 
                  width: 48, 
                  height: 48, 
                  bgcolor: 'info.main',
                  mx: 'auto',
                  mb: 1 
                }}>
                  <TimelineIcon />
                </Avatar>
                <Typography variant="body2" color="text.secondary">
                  Total Steps
                </Typography>
                <Typography variant="h6">
                  {summary.totalSteps}
                </Typography>
              </Box>
            </Grid>
            
            <Grid item xs={12} md={3}>
              <Box textAlign="center">
                <Avatar sx={{ 
                  width: 48, 
                  height: 48, 
                  bgcolor: 'secondary.main',
                  mx: 'auto',
                  mb: 1 
                }}>
                  <SpeedIcon />
                </Avatar>
                <Typography variant="body2" color="text.secondary">
                  Agent Type
                </Typography>
                <Typography variant="h6" textTransform="capitalize">
                  {thinkingProcess.agentType}
                </Typography>
              </Box>
            </Grid>
          </Grid>

          <Divider sx={{ my: 2 }} />

          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <Typography variant="subtitle2" gutterBottom>
                Step Distribution
              </Typography>
              <Box>
                {Object.entries(summary.stepTypes).map(([stepType, count]) => (
                  <Chip
                    key={stepType}
                    label={`${stepType.replace(/_/g, ' ')}: ${count}`}
                    size="small"
                    sx={{ mr: 1, mb: 1 }}
                    variant="outlined"
                  />
                ))}
              </Box>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Typography variant="subtitle2" gutterBottom>
                Level Distribution
              </Typography>
              <Box>
                {Object.entries(summary.levelCounts).map(([level, count]) => (
                  <Chip
                    key={level}
                    label={`${level}: ${count}`}
                    size="small"
                    color={getStepColor(level)}
                    sx={{ mr: 1, mb: 1 }}
                  />
                ))}
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    );
  };

  const renderStepTimeline = () => {
    if (!thinkingProcess?.steps) return null;

    return (
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Thinking Process Timeline
          </Typography>
          
          <Stepper orientation="vertical">
            {thinkingProcess.steps.map((step, index) => (
              <Step key={step.stepId} active={true} completed={true}>
                <StepLabel
                  StepIconComponent={() => (
                    <Avatar sx={{ 
                      width: 32, 
                      height: 32, 
                      bgcolor: `${getStepColor(step.level)}.main` 
                    }}>
                      {getStepIcon(step.stepType)}
                    </Avatar>
                  )}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                    <Typography variant="subtitle1" fontWeight="medium">
                      {step.title}
                    </Typography>
                    <Chip 
                      label={formatDuration(step.duration)} 
                      size="small" 
                      color={getStepColor(step.level)}
                      variant="outlined"
                    />
                    {step.substeps && step.substeps.length > 0 && (
                      <Chip 
                        label={`${step.substeps.length} substeps`} 
                        size="small" 
                        variant="outlined"
                      />
                    )}
                    {step.detailedData && Object.keys(step.detailedData).length > 0 && (
                      <Badge 
                        badgeContent={<DescriptionIcon fontSize="small" />} 
                        color="info"
                      >
                        <Chip 
                          label="Rich Data" 
                          size="small" 
                          color="info"
                          variant="outlined"
                        />
                      </Badge>
                    )}
                    <IconButton 
                      size="small"
                      onClick={() => toggleStepExpansion(step.stepId)}
                    >
                      <ExpandMoreIcon 
                        sx={{ 
                          transform: expandedSteps.has(step.stepId) ? 'rotate(180deg)' : 'rotate(0deg)',
                          transition: 'transform 0.3s'
                        }} 
                      />
                    </IconButton>
                    <IconButton 
                      size="small"
                      onClick={() => showStepDetails(step)}
                    >
                      <VisibilityIcon />
                    </IconButton>
                  </Box>
                </StepLabel>
                
                <StepContent>
                  <Collapse in={expandedSteps.has(step.stepId)}>
                    <Box sx={{ py: 1 }}>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        Step Type: {step.stepType} • 
                        Timestamp: {new Date(step.timestamp).toLocaleTimeString()} • 
                        Level: {step.level}
                      </Typography>

                      {step.metadata && (
                        <Box sx={{ mb: 2 }}>
                          <Typography variant="subtitle2" gutterBottom>
                            System Metrics
                          </Typography>
                          <Grid container spacing={1}>
                            <Grid item xs={6}>
                              <Typography variant="caption" display="block">
                                Memory Used: {formatMemory(step.metadata.memoryUsage?.heapUsed)}
                              </Typography>
                            </Grid>
                            <Grid item xs={6}>
                              <Typography variant="caption" display="block">
                                CPU Time: {step.metadata.cpuTime?.user || 0}μs
                              </Typography>
                            </Grid>
                          </Grid>
                        </Box>
                      )}

                      {step.data && Object.keys(step.data).length > 0 && (
                        <Accordion variant="outlined" sx={{ mb: 1 }}>
                          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                            <Typography variant="subtitle2">
                              Step Data ({Object.keys(step.data).length} properties)
                            </Typography>
                          </AccordionSummary>
                          <AccordionDetails>
                            {renderStepData(step.data)}
                          </AccordionDetails>
                        </Accordion>
                      )}

                      {step.detailedData && Object.keys(step.detailedData).length > 0 && (
                        <Accordion variant="outlined" sx={{ mb: 1 }}>
                          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                            <Typography variant="subtitle2">
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <TableChartIcon fontSize="small" />
                                Detailed Data ({Object.keys(step.detailedData).length} items)
                              </Box>
                            </Typography>
                          </AccordionSummary>
                          <AccordionDetails>
                            {renderDetailedData(step.detailedData, step.title)}
                          </AccordionDetails>
                        </Accordion>
                      )}

                      {step.substeps && step.substeps.length > 0 && (
                        <Box>
                          <Typography variant="subtitle2" gutterBottom>
                            Substeps ({step.substeps.length})
                          </Typography>
                          {renderSubsteps(step.substeps)}
                        </Box>
                      )}
                    </Box>
                  </Collapse>
                </StepContent>
              </Step>
            ))}
          </Stepper>
        </CardContent>
      </Card>
    );
  };

  const renderStepDetailsDialog = () => (
    <Dialog
      open={stepDetailsDialog}
      onClose={() => setStepDetailsDialog(false)}
      maxWidth="lg"
      fullWidth
    >
      <DialogTitle>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          Step Details: {selectedStep?.title}
          <IconButton onClick={() => setStepDetailsDialog(false)}>
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>
      <DialogContent>
        {selectedStep && (
          <Box>
            <Grid container spacing={2} sx={{ mb: 2 }}>
              <Grid item xs={6}>
                <Typography variant="subtitle2">Step Type</Typography>
                <Typography variant="body2" fontFamily="monospace">
                  {selectedStep.stepType}
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="subtitle2">Duration</Typography>
                <Typography variant="body2">
                  {formatDuration(selectedStep.duration)}
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="subtitle2">Level</Typography>
                <Chip 
                  label={selectedStep.level} 
                  size="small" 
                  color={getStepColor(selectedStep.level)} 
                />
              </Grid>
              <Grid item xs={6}>
                <Typography variant="subtitle2">Timestamp</Typography>
                <Typography variant="body2">
                  {new Date(selectedStep.timestamp).toLocaleString()}
                </Typography>
              </Grid>
            </Grid>

            {selectedStep.metadata && (
              <Box sx={{ mb: 2 }}>
                <Typography variant="subtitle2" gutterBottom>
                  System Metrics
                </Typography>
                <Paper variant="outlined" sx={{ p: 1 }}>
                  <Grid container spacing={1}>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="caption" display="block">
                        <strong>Memory:</strong>
                      </Typography>
                      <Typography variant="caption" display="block">
                        RSS: {formatMemory(selectedStep.metadata.memoryUsage?.rss)}
                      </Typography>
                      <Typography variant="caption" display="block">
                        Heap Used: {formatMemory(selectedStep.metadata.memoryUsage?.heapUsed)}
                      </Typography>
                      <Typography variant="caption" display="block">
                        Heap Total: {formatMemory(selectedStep.metadata.memoryUsage?.heapTotal)}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="caption" display="block">
                        <strong>CPU:</strong>
                      </Typography>
                      <Typography variant="caption" display="block">
                        User: {selectedStep.metadata.cpuTime?.user || 0}μs
                      </Typography>
                      <Typography variant="caption" display="block">
                        System: {selectedStep.metadata.cpuTime?.system || 0}μs
                      </Typography>
                    </Grid>
                  </Grid>
                </Paper>
              </Box>
            )}

            {selectedStep.data && Object.keys(selectedStep.data).length > 0 && (
              <Box sx={{ mb: 2 }}>
                <Typography variant="subtitle2" gutterBottom>
                  Step Data
                </Typography>
                {renderStepData(selectedStep.data)}
              </Box>
            )}

            {selectedStep.detailedData && Object.keys(selectedStep.detailedData).length > 0 && (
              <Box sx={{ mb: 2 }}>
                <Typography variant="subtitle2" gutterBottom>
                  Detailed Information
                </Typography>
                {renderDetailedData(selectedStep.detailedData, selectedStep.title)}
              </Box>
            )}

            {selectedStep.substeps && selectedStep.substeps.length > 0 && (
              <Box>
                <Typography variant="subtitle2" gutterBottom>
                  Substeps ({selectedStep.substeps.length})
                </Typography>
                {renderSubsteps(selectedStep.substeps)}
              </Box>
            )}
          </Box>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={() => setStepDetailsDialog(false)}>Close</Button>
      </DialogActions>
    </Dialog>
  );

  if (loading) {
    return (
      <Box sx={{ p: 3 }}>
        <Skeleton variant="text" width="60%" height={40} />
        <Skeleton variant="rectangular" width="100%" height={200} sx={{ mt: 2 }} />
        <Skeleton variant="rectangular" width="100%" height={300} sx={{ mt: 2 }} />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/chat')}
        >
          Go Back
        </Button>
      </Box>
    );
  }

  if (!thinkingProcess) {
    return (
      <Box sx={{ p: 3 }}>
       <Alert severity="info">
         Thinking process not found
       </Alert>
       <Button
         startIcon={<ArrowBackIcon />}
         onClick={() => navigate(-1)}
         sx={{ mt: 2 }}
       >
         Go Back
       </Button>
     </Box>
   );
 }

 return (
   <Box sx={{ p: 3 }}>
     {/* Header */}
     <Box sx={{ mb: 3 }}>
       <Breadcrumbs sx={{ mb: 1 }}>
         <Link 
           color="inherit" 
           href="/chat" 
           onClick={() => navigate(-1)}
           sx={{ display: 'flex', alignItems: 'center' }}
         >
           <ArrowBackIcon sx={{ mr: 0.5 }} fontSize="inherit" />
           Back to Chat
         </Link>
         <Typography color="text.primary">Thinking Process</Typography>
       </Breadcrumbs>
       
       <Typography variant="h4" gutterBottom>
         AI Agent Thinking Process
       </Typography>
       
       <Card variant="outlined" sx={{ p: 2, bgcolor: 'grey.50' }}>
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

     {/* Process Summary */}
     {renderProcessSummary()}

     {/* Step Timeline */}
     {renderStepTimeline()}

     {/* Step Details Dialog */}
     {renderStepDetailsDialog()}

     {/* Final Response Preview */}
     {thinkingProcess.finalResponse && (
       <Card sx={{ mt: 3 }}>
         <CardContent>
           <Typography variant="h6" gutterBottom>
             Final Response Generated
           </Typography>
           <Paper 
             variant="outlined" 
             sx={{ 
               p: 2, 
               bgcolor: 'grey.50',
               maxHeight: 200,
               overflow: 'auto'
             }}
           >
             <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
               {thinkingProcess.finalResponse.substring(0, 500)}
               {thinkingProcess.finalResponse.length > 500 && '...'}
             </Typography>
           </Paper>
           <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
             Response length: {thinkingProcess.finalResponse.length} characters
           </Typography>
         </CardContent>
       </Card>
     )}
   </Box>
 );
};

export default ThinkingProcessViewer;