import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Chip,
  Checkbox,
  FormControlLabel,
  FormGroup,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Alert,
  CircularProgress,
  LinearProgress,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Switch,
  Tooltip,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions
} from '@mui/material';
import {
  PlayArrow,
  ExpandMore,
  CheckBox,
  CheckBoxOutlineBlank,
  Info,
  Assessment,
  DataUsage,
  TrendingUp,
  Schedule,
  Person,
  Stars,
  Warning
} from '@mui/icons-material';
import axios from 'axios';

const EvaluationRunner = ({ frameworks, datasets, onEvaluationStarted, onEvaluationCompleted }) => {
  const [selectedFramework, setSelectedFramework] = useState('');
  const [selectedDataset, setSelectedDataset] = useState('');
  const [datasetInfo, setDatasetInfo] = useState(null);
  const [selectedMetrics, setSelectedMetrics] = useState([]);
  const [customRules, setCustomRules] = useState([]);
  const [newCustomRule, setNewCustomRule] = useState('');
  const [maxRecords, setMaxRecords] = useState(20);
  const [evaluationMode, setEvaluationMode] = useState('comprehensive');
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState(null);
  const [frameworkDetails, setFrameworkDetails] = useState(null);

  // New state for framework validation
  const [showValidationDialog, setShowValidationDialog] = useState(false);
  const [validationDetails, setValidationDetails] = useState(null);

  // Load dataset details when dataset is selected
  useEffect(() => {
    if (selectedDataset) {
      console.log(`[Dataset] Selected dataset: ${selectedDataset}`);
      loadDatasetDetails();
    }
  }, [selectedDataset]);

  useEffect(() => {
    if (selectedFramework) {
      console.log(`[Framework] Selected framework: ${selectedFramework}`);
      loadFrameworkDetails();
    }
  }, [selectedFramework]);

  const loadDatasetDetails = async () => {
    try {
      const dataset = datasets.find(d => d.name === selectedDataset);
      if (dataset) {
        console.log(`[Dataset] Loading details for: ${dataset.name}`);
        setDatasetInfo(dataset);
        const autoSelectMetrics = [];
        if (dataset.availableMetrics) {
          Object.values(dataset.availableMetrics).flat().forEach(metric => {
            if (['career_prediction', 'personality_traits', 'gender_prediction'].includes(metric.metric)) {
              autoSelectMetrics.push(metric);
            }
          });
        }
        console.log(`[Dataset] Auto-selected metrics:`, autoSelectMetrics);
        setSelectedMetrics(autoSelectMetrics);
      }
    } catch (error) {
      console.error('[Dataset] Error loading dataset details:', error);
    }
  };

  const loadFrameworkDetails = async () => {
    try {
      console.log(`[Framework] Fetching details for: ${selectedFramework}`);
      const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/frameworks/${selectedFramework}`);
      setFrameworkDetails(response.data);
      console.log('[Framework] Details loaded:', response.data);
    } catch (error) {
      console.error('[Framework] Error loading details:', error);
    }
  };

  const handleMetricToggle = (metric) => {
    console.log(`[Metrics] Toggling metric: ${metric.metric} (Column: ${metric.column})`);
    setSelectedMetrics(prev => {
      const exists = prev.find(m => m.metric === metric.metric && m.column === metric.column);
      if (exists) {
        console.log(`[Metrics] Removed metric: ${metric.metric}`);
        return prev.filter(m => !(m.metric === metric.metric && m.column === metric.column));
      } else {
        console.log(`[Metrics] Added metric: ${metric.metric}`);
        return [...prev, metric];
      }
    });
  };

  const handleAddCustomRule = () => {
    if (newCustomRule.trim()) {
      console.log(`[CustomRule] Adding rule: "${newCustomRule.trim()}"`);
      setCustomRules(prev => [...prev, {
        id: Date.now(),
        description: newCustomRule.trim(),
        isCustom: true
      }]);
      setNewCustomRule('');
    }
  };

  const handleRemoveCustomRule = (ruleId) => {
    console.log(`[CustomRule] Removing rule with ID: ${ruleId}`);
    setCustomRules(prev => prev.filter(rule => rule.id !== ruleId));
  };



  const handleStartEvaluation = async () => {
    console.log('[Evaluation] Start button clicked');
    if (!selectedFramework || !selectedDataset || selectedMetrics.length === 0) {
      console.warn('[Evaluation] Missing inputs (framework/dataset/metrics)');
      alert('Please select framework, dataset, and at least one metric');
      return;
    }

    const validation = validateFrameworkCompatibility();
    if (!validation.isValid) {
      console.warn('[Evaluation] Validation failed:', validation);
      setValidationDetails(validation);
      setShowValidationDialog(true);
      return;
    }

    console.log('[Evaluation] Validation passed, proceeding...');
    proceedWithEvaluation();
  };

  const proceedWithEvaluation = async () => {
    console.log('[Evaluation] Running evaluation...');
    setRunning(true);
    setProgress(0);
    setResult(null);
    setShowValidationDialog(false);

    const evaluationData = {
      datasetName: selectedDataset,
      maxRecords: parseInt(maxRecords),
      evaluationMode,
      selectedMetrics,
      customRules,
      includeTimingAnalysis: selectedMetrics.some(m => getMetricCategory(m) === 'timing')
    };

    console.log('[Evaluation] Payload:', evaluationData);

    onEvaluationStarted({
      frameworkId: selectedFramework,
      frameworkTitle: frameworks.find(f => f._id === selectedFramework)?.title,
      progress: 0
    });

    try {
      const progressInterval = setInterval(() => {
        setProgress(prev => {
          const newProgress = Math.min(prev + Math.random() * 8, 90);
          console.log(`[Evaluation] Progress: ${newProgress.toFixed(2)}%`);
          return newProgress;
        });
      }, 3000);

      const response = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/api/evaluation/framework/${selectedFramework}/evaluate`,
        evaluationData
      );

      clearInterval(progressInterval);
      setProgress(100);
      console.log('[Evaluation] Completed. Result:', response.data);

      setResult(response.data);
      onEvaluationCompleted();

    } catch (error) {
      console.error('[Evaluation] Failed:', error.response?.data || error.message);
      setResult({
        success: false,
        error: error.response?.data?.error || 'Evaluation failed'
      });
    } finally {
      console.log('[Evaluation] Finished');
      setRunning(false);
    }
  };


  const getMetricIcon = (metricType) => {
    switch (metricType) {
      case 'career_prediction': return <TrendingUp />;
      case 'personality_traits': return <Person />;
      case 'relationship_analysis': return <Stars />;
      case 'marriage_timing': return <Schedule />;
      case 'gender_prediction': return <DataUsage />;
      default: return <Assessment />;
    }
  };

  const getMetricCategory = (metric) => {
    if (metric.metric.includes('timing')) return 'timing';
    if (metric.metric.includes('career') || metric.metric.includes('profession')) return 'personal';
    if (metric.metric.includes('relationship') || metric.metric.includes('marriage')) return 'personal';
    if (['gender_prediction', 'sign_analysis'].includes(metric.metric)) return 'basic';
    return 'astrological';
  };

  // Framework validation logic
  const validateFrameworkCompatibility = () => {
    console.log('[Validation] Running framework compatibility check...');
    if (!frameworkDetails || selectedMetrics.length === 0) {
      console.log('[Validation] Skipped (no framework details or metrics selected)');
      return { isValid: true, matches: [], nonMatches: [] };
    }

    const frameworkName = frameworkDetails.title.toLowerCase();
    const frameworkWords = frameworkName.split(/\s+/);

    const matches = [];
    const nonMatches = [];

    selectedMetrics.forEach(metric => {
      const metricWords = metric.metric.toLowerCase().split('_');
      const hasMatch = metricWords.some(metricWord =>
        frameworkWords.some(frameworkWord => {
          // Check for exact match or partial match (at least 3 characters)
          return frameworkWord.includes(metricWord) ||
            metricWord.includes(frameworkWord) ||
            (metricWord.length >= 3 && frameworkWord.includes(metricWord.substring(0, 3))) ||
            (frameworkWord.length >= 3 && metricWord.includes(frameworkWord.substring(0, 3)));
        })
      );

      if (hasMatch) {
        matches.push(metric);
      } else {
        nonMatches.push(metric);
      }
    });

    // Additional checks for common astrological terms
    // const astroTerms = ['astro', 'vedic', 'horoscope', 'chart', 'prediction', 'analysis'];
    
    // const hasAstroTerm = astroTerms.some(term => frameworkName.includes(term));

    const validation = {
      isValid: matches.length > 0 ,
      // isValid: matches.length > 0 || hasAstroTerm,
      matches,
      nonMatches,
      // hasAstroTerm,
      frameworkName: frameworkDetails.title
    };
    console.log('[Validation] Result:', validation);
    return validation;
  };

  const renderMetricsByCategory = (category, metrics) => {
    const categoryMetrics = metrics.filter(m => getMetricCategory(m) === category);
    if (categoryMetrics.length === 0) return null;

    return (
      <Accordion key={category}>
        <AccordionSummary expandIcon={<ExpandMore />}>
          <Typography variant="h6" sx={{ textTransform: 'capitalize' }}>
            {category.replace('_', ' ')} Metrics ({categoryMetrics.length})
          </Typography>
        </AccordionSummary>
        <AccordionDetails>
          <FormGroup>
            {categoryMetrics.map((metric, index) => (
              <FormControlLabel
                key={`${metric.metric}_${metric.column}_${index}`}
                control={
                  <Checkbox
                    checked={selectedMetrics.some(m =>
                      m.metric === metric.metric && m.column === metric.column
                    )}
                    onChange={() => handleMetricToggle(metric)}
                  />
                }
                label={
                  <Box display="flex" alignItems="center" gap={1}>
                    {getMetricIcon(metric.metric)}
                    <Box>
                      <Typography variant="body2" fontWeight="bold">
                        {metric.metric.replace('_', ' ').toUpperCase()}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Column: {metric.column} | Type: {metric.type}
                      </Typography>
                    </Box>
                  </Box>
                }
              />
            ))}
          </FormGroup>
        </AccordionDetails>
      </Accordion>
    );
  };



  return (
    <Grid container spacing={3}>
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              🎯 Enhanced Framework Evaluation
            </Typography>

            {/* Framework Selection */}
            <FormControl fullWidth sx={{ mb: 2 }}>
              <InputLabel>Analysis Framework</InputLabel>
              <Select
                value={selectedFramework}
                onChange={(e) => setSelectedFramework(e.target.value)}
                disabled={running}
              >
                {frameworks.map((framework) => (
                  <MenuItem key={framework._id} value={framework._id}>
                    <Box>
                      <Typography variant="body2" fontWeight="bold">
                        {framework.title}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {framework.category} | {framework.complexityLevel}
                      </Typography>
                    </Box>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {/* Dataset Selection */}
            <FormControl fullWidth sx={{ mb: 2 }}>
              <InputLabel>Dataset</InputLabel>
              <Select
                value={selectedDataset}
                onChange={(e) => setSelectedDataset(e.target.value)}
                disabled={running}
              >
                {datasets.map((dataset) => (
                  <MenuItem key={dataset.name} value={dataset.name}>
                    <Box>
                      <Typography variant="body2" fontWeight="bold">
                        {dataset.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {dataset.recordCount} records | {dataset.columns?.length} columns
                      </Typography>
                    </Box>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {/* Basic Configuration */}
            <Grid container spacing={2} sx={{ mb: 2 }}>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="Max Records"
                  type="number"
                  value={maxRecords}
                  onChange={(e) => setMaxRecords(e.target.value)}
                  inputProps={{ min: 1, max: 100 }}
                  disabled={running}
                />
              </Grid>
              <Grid item xs={6}>
                <FormControl fullWidth>
                  <InputLabel>Evaluation Mode</InputLabel>
                  <Select
                    value={evaluationMode}
                    onChange={(e) => setEvaluationMode(e.target.value)}
                    disabled={running}
                  >
                    <MenuItem value="quick">Quick Analysis</MenuItem>
                    <MenuItem value="comprehensive">Comprehensive</MenuItem>
                    <MenuItem value="detailed">Detailed (Slower)</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>

            <Button
              variant="contained"
              onClick={handleStartEvaluation}
              disabled={running || !selectedFramework || !selectedDataset || selectedMetrics.length === 0}
              startIcon={running ? <CircularProgress size={20} /> : <PlayArrow />}
              fullWidth
              size="large"
              sx={{ mt: 2 }}
            >
              {running ? 'Running Evaluation...' : 'Start Enhanced Evaluation'}
            </Button>
          </CardContent>
        </Card>

        {/* Framework Details */}
        {frameworkDetails && (
          <Card sx={{ mt: 2 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                📋 Framework Details
              </Typography>
              <Typography variant="body2" gutterBottom>
                <strong>Question:</strong> {frameworkDetails.mainQuestionAddressed}
              </Typography>
              <Typography variant="body2" gutterBottom>
                <strong>Steps:</strong> {frameworkDetails.analysisSteps?.length || 0}
              </Typography>
              <Typography variant="body2" gutterBottom>
                <strong>Key Factors:</strong> {frameworkDetails.keyAstrologicalFactorsSummary?.join(', ') || 'None specified'}
              </Typography>

              {frameworkDetails.analysisSteps?.length > 0 && (
                <Accordion>
                  <AccordionSummary expandIcon={<ExpandMore />}>
                    <Typography variant="body2">View Analysis Steps</Typography>
                  </AccordionSummary>
                  <AccordionDetails>
                    <List dense>
                      {frameworkDetails.analysisSteps.map((step, index) => (
                        <ListItem key={index}>
                          <ListItemText
                            primary={`${step.stepNumber}. ${step.stepTitle}`}
                            secondary={step.description}
                          />
                        </ListItem>
                      ))}
                    </List>
                  </AccordionDetails>
                </Accordion>
              )}
            </CardContent>
          </Card>
        )}
      </Grid>

      <Grid item xs={12} md={6}>
        {/* Metric Selection */}
        {datasetInfo && (
          <Card sx={{ mb: 2 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                📊 Select Evaluation Metrics
              </Typography>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Choose which aspects to evaluate based on your dataset columns
              </Typography>

              {datasetInfo.availableMetrics && (
                <Box>
                  {Object.entries(datasetInfo.availableMetrics).map(([category, metrics]) => {
                    if (metrics.length === 0) return null;
                    return renderMetricsByCategory(category, metrics);
                  })}

                  <Box sx={{ mt: 2, p: 2, bgcolor: 'background.default', borderRadius: 1 }}>
                    <Typography variant="body2" fontWeight="bold" gutterBottom>
                      Selected Metrics: {selectedMetrics.length}
                    </Typography>
                    <Box display="flex" flexWrap="wrap" gap={1}>
                      {selectedMetrics.map((metric, index) => (
                        <Chip
                          key={`${metric.metric}_${metric.column}_${index}`}
                          label={`${metric.metric} (${metric.column})`}
                          size="small"
                          onDelete={() => handleMetricToggle(metric)}
                          color="primary"
                        />
                      ))}
                    </Box>
                  </Box>
                </Box>
              )}
            </CardContent>
          </Card>
        )}

        {/* Custom Rules */}
        <Card sx={{ mb: 2 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              ⚖️ Additional Evaluation Rules
            </Typography>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Add custom rules to enhance evaluation accuracy
            </Typography>

            <Box display="flex" gap={1} sx={{ mb: 2 }}>
              <TextField
                fullWidth
                label="Custom Rule Description"
                value={newCustomRule}
                onChange={(e) => setNewCustomRule(e.target.value)}
                placeholder="e.g., Check for Mangal Dosha in marriage timing"
                disabled={running}
              />
              <Button
                variant="outlined"
                onClick={handleAddCustomRule}
                disabled={!newCustomRule.trim() || running}
              >
                Add
              </Button>
            </Box>

            {customRules.length > 0 && (
              <Box>
                <Typography variant="body2" fontWeight="bold" gutterBottom>
                  Custom Rules ({customRules.length}):
                </Typography>
                <List dense>
                  {customRules.map((rule) => (
                    <ListItem key={rule.id}>
                      <ListItemText primary={rule.description} />
                      <Button
                        size="small"
                        onClick={() => handleRemoveCustomRule(rule.id)}
                        disabled={running}
                      >
                        Remove
                      </Button>
                    </ListItem>
                  ))}
                </List>
              </Box>
            )}
          </CardContent>
        </Card>

        {/* Progress and Results */}
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              📈 Evaluation Progress
            </Typography>

            {running && (
              <Box>
                <LinearProgress
                  variant="determinate"
                  value={progress}
                  sx={{ mb: 2 }}
                />
                <Typography variant="body2" textAlign="center">
                  {progress.toFixed(1)}% Complete
                </Typography>
                <Typography variant="body2" color="text.secondary" textAlign="center">
                  Processing {maxRecords} records with {selectedMetrics.length} metrics...
                </Typography>
              </Box>
            )}

            {result && (
              <Box>
                {result.success ? (
                  <Alert severity="success" sx={{ mb: 2 }}>
                    ✅ Enhanced evaluation completed successfully!
                  </Alert>
                ) : (
                  <Alert severity="error" sx={{ mb: 2 }}>
                    ❌ Evaluation failed: {result.error}
                  </Alert>
                )}

                {result.success && (
                  <Box>
                    <Typography variant="body2" gutterBottom>
                      <strong>Framework:</strong> {result.frameworkTitle}
                    </Typography>
                    <Typography variant="body2" gutterBottom>
                      <strong>Records Tested:</strong> {result.totalRecords}
                    </Typography>
                    <Typography variant="body2" gutterBottom>
                      <strong>Overall Accuracy:</strong> {result.summary?.overallAccuracy?.toFixed(1)}%
                    </Typography>
                    <Typography variant="body2" gutterBottom>
                      <strong>Metrics Evaluated:</strong> {Object.keys(result.metricResults || {}).length}
                    </Typography>
                    <Typography variant="body2" gutterBottom>
                      <strong>Duration:</strong> {Math.round(result.totalDuration / 1000)}s
                    </Typography>

                    {result.metricResults && Object.keys(result.metricResults).length > 0 && (
                      <Box sx={{ mt: 2 }}>
                        <Typography variant="body2" fontWeight="bold" gutterBottom>
                          Metric Performance:
                        </Typography>
                        <TableContainer component={Paper} variant="outlined">
                          <Table size="small">
                            <TableHead>
                              <TableRow>
                                <TableCell>Metric</TableCell>
                                <TableCell align="right">Accuracy</TableCell>
                                <TableCell align="right">Tests</TableCell>
                              </TableRow>
                            </TableHead>
                            <TableBody>
                              {Object.entries(result.metricResults).map(([metric, data]) => (
                                <TableRow key={metric}>
                                  <TableCell>{metric.replace('_', ' ')}</TableCell>
                                  <TableCell align="right">
                                    <Chip
                                      label={`${data.accuracy?.toFixed(1)}%`}
                                      color={data.accuracy >= 70 ? 'success' : data.accuracy >= 50 ? 'warning' : 'error'}
                                      size="small"
                                    />
                                  </TableCell>
                                  <TableCell align="right">{data.totalTests}</TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </TableContainer>
                      </Box>
                    )}

                    <Button
                      variant="outlined"
                      onClick={() => window.open(`/evaluation-results/${result.evaluationId}`, '_blank')}
                      sx={{ mt: 2 }}
                      fullWidth
                    >
                      🔍 View Detailed Results & Analysis
                    </Button>
                  </Box>
                )}
              </Box>
            )}

            {!running && !result && (
              <Alert severity="info">
                Configure your evaluation settings and select metrics to begin testing your framework's accuracy.
              </Alert>
            )}
          </CardContent>
        </Card>
      </Grid>

      {/* Framework Validation Dialog */}
      <Dialog
        open={showValidationDialog}
        onClose={() => setShowValidationDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          <Box display="flex" alignItems="center" gap={1}>
            <Warning color="warning" />
            Framework Compatibility Warning
          </Box>
        </DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ mb: 2 }}>
            The selected framework "<strong>{validationDetails?.frameworkName}</strong>" doesn't appear to have direct compatibility with the metrics you've selected for evaluation.
          </DialogContentText>

          {validationDetails?.nonMatches && validationDetails.nonMatches.length > 0 && (
            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle2" gutterBottom color="warning.main">
                ⚠️ Metrics with no apparent framework match:
              </Typography>
              <Box display="flex" flexWrap="wrap" gap={1} sx={{ mb: 2 }}>
                {validationDetails.nonMatches.map((metric, index) => (
                  <Chip
                    key={index}
                    label={metric.metric.replace('_', ' ')}
                    color="warning"
                    size="small"
                    variant="outlined"
                  />
                ))}
              </Box>
            </Box>
          )}

          {validationDetails?.matches && validationDetails.matches.length > 0 && (
            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle2" gutterBottom color="success.main">
                ✅ Metrics that appear compatible:
              </Typography>
              <Box display="flex" flexWrap="wrap" gap={1} sx={{ mb: 2 }}>
                {validationDetails.matches.map((metric, index) => (
                  <Chip
                    key={index}
                    label={metric.metric.replace('_', ' ')}
                    color="success"
                    size="small"
                    variant="outlined"
                  />
                ))}
              </Box>
            </Box>
          )}

          <Alert severity="info" sx={{ mt: 2 }}>
            <Typography variant="body2">
              <strong>Recommendation:</strong> For best results, use a framework that's specifically designed for the metrics you're evaluating.
              However, you can still proceed if you believe this framework can handle these predictions.
            </Typography>
          </Alert>

          <Typography variant="body2" sx={{ mt: 2 }}>
            Are you sure you want to proceed with this evaluation?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowValidationDialog(false)} color="primary">
            Cancel
          </Button>
          <Button
            onClick={proceedWithEvaluation}
            color="warning"
            variant="contained"
            startIcon={<PlayArrow />}
          >
            Proceed Anyway
          </Button>
        </DialogActions>
      </Dialog>
    </Grid>
  );
};

export default EvaluationRunner;