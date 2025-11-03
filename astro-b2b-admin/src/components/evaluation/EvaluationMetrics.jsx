import React, { useState, useMemo } from 'react';
import {
  Alert,
  Box,
  Card,
  CardContent,
  Chip,
  Divider,
  Grid,
  LinearProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Tooltip
} from '@mui/material';
import {
  ExpandMore,
  TrendingUp,
  Assessment,
  Timeline,
  Speed,
  Person,
  Stars,
  Schedule,
  DataUsage
} from '@mui/icons-material';

const EvaluationMetrics = ({ evaluations, frameworks }) => {
  const [selectedTimeRange, setSelectedTimeRange] = useState('all');
  const [selectedFramework, setSelectedFramework] = useState('all');

  // Filter evaluations based on selected criteria
  const filteredEvaluations = useMemo(() => {
    let filtered = [...evaluations];

    // Filter by time range
    if (selectedTimeRange !== 'all') {
      const now = new Date();
      const cutoff = new Date();
      
      switch (selectedTimeRange) {
        case '24h':
          cutoff.setHours(cutoff.getHours() - 24);
          break;
        case '7d':
          cutoff.setDate(cutoff.getDate() - 7);
          break;
        case '30d':
          cutoff.setDate(cutoff.getDate() - 30);
          break;
      }
      
      filtered = filtered.filter(evaluation => new Date(evaluation.startTime) >= cutoff);
    }

    // Filter by framework
    if (selectedFramework !== 'all') {
      filtered = filtered.filter(evaluation => evaluation.frameworkId === selectedFramework);
    }

    return filtered;
  }, [evaluations, selectedTimeRange, selectedFramework]);

  const getStatusChip = (accuracy) => {
    if (accuracy >= 80) return <Chip label="Excellent" color="success" size="small" />;
    if (accuracy >= 60) return <Chip label="Good" color="primary" size="small" />;
    if (accuracy >= 40) return <Chip label="Fair" color="warning" size="small" />;
    return <Chip label="Poor" color="error" size="small" />;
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

  // Calculate enhanced framework performance
  const getEnhancedFrameworkPerformance = () => {
    const performance = {};

    filteredEvaluations.forEach(evaluation => {
      if (!performance[evaluation.frameworkTitle]) {
        performance[evaluation.frameworkTitle] = {
          evaluations: 0,
          totalRecords: 0,
          accuracySum: 0,
          avgAccuracy: 0,
          avgDuration: 0,
          successfulAnalyses: 0,
          failedAnalyses: 0,
          metricPerformance: {},
          recentEvaluations: []
        };
      }

      const perf = performance[evaluation.frameworkTitle];
      perf.evaluations++;
      perf.totalRecords += evaluation.totalRecords;
      perf.accuracySum += (evaluation.summary?.overallAccuracy || 0);
      perf.avgDuration += evaluation.totalDuration;
      perf.successfulAnalyses += (evaluation.summary?.successfulAnalyses || 0);
      perf.failedAnalyses += (evaluation.summary?.failedAnalyses || 0);
      
      // Track metric performance
      if (evaluation.metricResults) {
        Object.entries(evaluation.metricResults).forEach(([metric, data]) => {
          if (!perf.metricPerformance[metric]) {
            perf.metricPerformance[metric] = {
              totalTests: 0,
              correctPredictions: 0,
              accuracy: 0
            };
          }
          perf.metricPerformance[metric].totalTests += data.totalTests;
          perf.metricPerformance[metric].correctPredictions += data.correctPredictions;
        });
      }

      perf.recentEvaluations.push({
        evaluationId: evaluation.evaluationId,
        accuracy: evaluation.summary?.overallAccuracy || 0,
        startTime: evaluation.startTime,
        recordCount: evaluation.totalRecords
      });
    });

    // Calculate averages and metric accuracies
    Object.keys(performance).forEach(framework => {
      const perf = performance[framework];
      perf.avgAccuracy = perf.accuracySum / perf.evaluations;
      perf.avgDuration = perf.avgDuration / perf.evaluations;
      
      // Calculate metric accuracies
      Object.keys(perf.metricPerformance).forEach(metric => {
        const metricData = perf.metricPerformance[metric];
        metricData.accuracy = metricData.totalTests > 0 
          ? (metricData.correctPredictions / metricData.totalTests) * 100 
          : 0;
      });

      // Sort recent evaluations
      perf.recentEvaluations.sort((a, b) => new Date(b.startTime) - new Date(a.startTime));
      perf.recentEvaluations = perf.recentEvaluations.slice(0, 5);
    });

    return performance;
  };

  // Calculate overall metrics insights
  const getMetricsInsights = () => {
    const allMetrics = {};

    filteredEvaluations.forEach(evaluation => {
      if (evaluation.metricResults) {
        Object.entries(evaluation.metricResults).forEach(([metric, data]) => {
          if (!allMetrics[metric]) {
            allMetrics[metric] = {
              totalEvaluations: 0,
              totalTests: 0,
              correctPredictions: 0,
              frameworks: new Set(),
              bestAccuracy: 0,
              worstAccuracy: 100
            };
          }

          const metricData = allMetrics[metric];
          metricData.totalEvaluations++;
          metricData.totalTests += data.totalTests;
          metricData.correctPredictions += data.correctPredictions;
          metricData.frameworks.add(evaluation.frameworkTitle);
          metricData.bestAccuracy = Math.max(metricData.bestAccuracy, data.accuracy || 0);
          metricData.worstAccuracy = Math.min(metricData.worstAccuracy, data.accuracy || 0);
        });
      }
    });

    // Calculate overall accuracy for each metric
    Object.keys(allMetrics).forEach(metric => {
      const data = allMetrics[metric];
      data.overallAccuracy = data.totalTests > 0 
        ? (data.correctPredictions / data.totalTests) * 100 
        : 0;
      data.frameworks = Array.from(data.frameworks);
    });

    return allMetrics;
  };

  const frameworkPerformance = getEnhancedFrameworkPerformance();
  const metricsInsights = getMetricsInsights();

  return (
    <Grid container spacing={3}>
      {/* Filter Controls */}
      <Grid item xs={12}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              📊 Enhanced Analytics Dashboard
            </Typography>
            
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>Time Range</InputLabel>
                  <Select
                    value={selectedTimeRange}
                    onChange={(e) => setSelectedTimeRange(e.target.value)}
                  >
                    <MenuItem value="all">All Time</MenuItem>
                    <MenuItem value="24h">Last 24 Hours</MenuItem>
                    <MenuItem value="7d">Last 7 Days</MenuItem>
                    <MenuItem value="30d">Last 30 Days</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>Framework</InputLabel>
                  <Select
                    value={selectedFramework}
                    onChange={(e) => setSelectedFramework(e.target.value)}
                  >
                    <MenuItem value="all">All Frameworks</MenuItem>
                    {frameworks.map((framework) => (
                      <MenuItem key={framework._id} value={framework._id}>
                        {framework.title}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
            </Grid>

            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              Showing {filteredEvaluations.length} evaluations
            </Typography>
          </CardContent>
        </Card>
      </Grid>

      {/* Framework Performance Cards */}
      <Grid item xs={12}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              🏆 Framework Performance Summary
            </Typography>

            {Object.keys(frameworkPerformance).length === 0 ? (
              <Alert severity="info">
                No evaluation data available for the selected filters. Run some evaluations first.
              </Alert>
            ) : (
              <Grid container spacing={3}>
                {Object.entries(frameworkPerformance)
                  .sort(([,a], [,b]) => b.avgAccuracy - a.avgAccuracy)
                  .map(([framework, perf]) => (
                    <Grid item xs={12} md={6} lg={4} key={framework}>
                      <Card variant="outlined" sx={{ height: '100%' }}>
                        <CardContent>
                          <Typography variant="h6" gutterBottom noWrap>
                            {framework}
                          </Typography>

                          <Box sx={{ mb: 2 }}>
                            <Typography variant="body2" color="text.secondary">
                              Average Accuracy
                            </Typography>
                            <Typography variant="h3" color="primary">
                              {perf.avgAccuracy.toFixed(1)}%
                            </Typography>
                            <LinearProgress
                              variant="determinate"
                              value={perf.avgAccuracy}
                              sx={{ mt: 1 }}
                              color={
                                perf.avgAccuracy >= 80 ? 'success' :
                                perf.avgAccuracy >= 60 ? 'primary' :
                                perf.avgAccuracy >= 40 ? 'warning' : 'error'
                              }
                            />
                            {getStatusChip(perf.avgAccuracy)}
                          </Box>

                          <Divider sx={{ my: 2 }} />

                          <Grid container spacing={2} sx={{ mb: 2 }}>
                            <Grid item xs={6}>
                              <Typography variant="body2" color="text.secondary">
                                Evaluations
                              </Typography>
                              <Typography variant="h6">
                                {perf.evaluations}
                              </Typography>
                            </Grid>
                            <Grid item xs={6}>
                              <Typography variant="body2" color="text.secondary">
                                Total Records
                              </Typography>
                              <Typography variant="h6">
                                {perf.totalRecords}
                              </Typography>
                            </Grid>
                            <Grid item xs={6}>
                              <Typography variant="body2" color="text.secondary">
                                Success Rate
                              </Typography>
                              <Typography variant="h6">
                                {((perf.successfulAnalyses / Math.max(perf.totalRecords, 1)) * 100).toFixed(1)}%
                              </Typography>
                            </Grid>
                            <Grid item xs={6}>
                              <Typography variant="body2" color="text.secondary">
                                Avg Duration
                              </Typography>
                              <Typography variant="h6">
                                {Math.round(perf.avgDuration / 1000)}s
                              </Typography>
                            </Grid>
                          </Grid>

                          {/* Metric Performance for this Framework */}
                          {Object.keys(perf.metricPerformance).length > 0 && (
                            <Accordion>
                              <AccordionSummary expandIcon={<ExpandMore />}>
                                <Typography variant="body2">
                                  Metric Performance ({Object.keys(perf.metricPerformance).length})
                                </Typography>
                              </AccordionSummary>
                              <AccordionDetails>
                                <List dense>
                                  {Object.entries(perf.metricPerformance)
                                    .sort(([,a], [,b]) => b.accuracy - a.accuracy)
                                    .slice(0, 5)
                                    .map(([metric, data]) => (
                                      <ListItem key={metric}>
                                        <ListItemIcon>
                                          {getMetricIcon(metric)}
                                        </ListItemIcon>
                                        <ListItemText
                                          primary={
                                            <Box display="flex" justifyContent="space-between">
                                              <Typography variant="body2">
                                                {metric.replace(/_/g, ' ')}
                                              </Typography>
                                              <Chip
                                                label={`${data.accuracy.toFixed(1)}%`}
                                                size="small"
                                                color={data.accuracy >= 70 ? 'success' : data.accuracy >= 50 ? 'warning' : 'error'}
                                              />
                                            </Box>
                                          }
                                          secondary={`${data.correctPredictions}/${data.totalTests} correct`}
                                        />
                                      </ListItem>
                                    ))}
                                </List>
                              </AccordionDetails>
                            </Accordion>
                          )}
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
              </Grid>
            )}
          </CardContent>
        </Card>
      </Grid>

      {/* Metrics Insights */}
      <Grid item xs={12}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              🎯 Metrics Performance Insights
            </Typography>

            {Object.keys(metricsInsights).length === 0 ? (
              <Alert severity="info">
                No metric data available for analysis.
              </Alert>
            ) : (
              <Grid container spacing={2}>
                {Object.entries(metricsInsights)
                  .sort(([,a], [,b]) => b.overallAccuracy - a.overallAccuracy)
                  .map(([metric, data]) => (
                    <Grid item xs={12} md={6} lg={4} key={metric}>
                      <Card variant="outlined">
                        <CardContent>
                          <Box display="flex" alignItems="center" gap={1} mb={2}>
                            {getMetricIcon(metric)}
                            <Typography variant="h6">
                              {metric.replace(/_/g, ' ').toUpperCase()}
                            </Typography>
                          </Box>

                          <Box mb={2}>
                            <Typography variant="h4" color="primary">
                              {data.overallAccuracy.toFixed(1)}%
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              Overall Accuracy
                            </Typography>
                            <LinearProgress
                              variant="determinate"
                              value={data.overallAccuracy}
                              sx={{ mt: 1 }}
                              color={data.overallAccuracy >= 70 ? 'success' : data.overallAccuracy >= 50 ? 'warning' : 'error'}
                            />
                          </Box>

                          <Grid container spacing={1} sx={{ mb: 2 }}>
                            <Grid item xs={6}>
                              <Typography variant="body2" color="text.secondary">
                                Tests
                              </Typography>
                              <Typography variant="body1" fontWeight="bold">
                                {data.totalTests}
                              </Typography>
                            </Grid>
                            <Grid item xs={6}>
                              <Typography variant="body2" color="text.secondary">
                                Evaluations
                              </Typography>
                              <Typography variant="body1" fontWeight="bold">
                                {data.totalEvaluations}
                              </Typography>
                            </Grid>
                          </Grid>

                          <Box mb={2}>
                            <Typography variant="body2" color="text.secondary" gutterBottom>
                              Accuracy Range
                            </Typography>
                            <Box display="flex" justifyContent="space-between">
                              <Chip label={`Best: ${data.bestAccuracy.toFixed(1)}%`} color="success" size="small" />
                              <Chip label={`Worst: ${data.worstAccuracy.toFixed(1)}%`} color="error" size="small" />
                            </Box>
                          </Box>

                          <Typography variant="body2" color="text.secondary">
                            <strong>Frameworks using this metric:</strong> {data.frameworks.length}
                          </Typography>
                          <Box display="flex" flexWrap="wrap" gap={0.5} mt={1}>
                            {data.frameworks.slice(0, 3).map((fw, idx) => (
                              <Chip
                                key={idx}
                                label={fw.length > 15 ? fw.substring(0, 15) + '...' : fw}
                                size="small"
                                variant="outlined"
                              />
                            ))}
                            {data.frameworks.length > 3 && (
                              <Chip label={`+${data.frameworks.length - 3} more`} size="small" variant="outlined" />
                            )}
                          </Box>
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
              </Grid>
            )}
          </CardContent>
        </Card>
      </Grid>

      {/* Recent Evaluations Timeline */}
      <Grid item xs={12}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              📈 Recent Evaluations Timeline
            </Typography>

            {filteredEvaluations.length === 0 ? (
              <Alert severity="info">
                No evaluations to display in timeline for the selected filters.
              </Alert>
            ) : (
              <TableContainer component={Paper} variant="outlined">
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Time</TableCell>
                      <TableCell>Framework</TableCell>
                      <TableCell>Dataset</TableCell>
                      <TableCell>Records</TableCell>
                      <TableCell>Metrics</TableCell>
                      <TableCell>Accuracy</TableCell>
                      <TableCell>Performance</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredEvaluations
                      .sort((a, b) => new Date(b.startTime) - new Date(a.startTime))
                      .slice(0, 15)
                      .map((evaluation, index) => (
                        <TableRow key={index}>
                          <TableCell>
                            <Tooltip title={new Date(evaluation.startTime).toLocaleString()}>
                              <Typography variant="body2">
                                {new Date(evaluation.startTime).toLocaleDateString()}
                              </Typography>
                            </Tooltip>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2" noWrap>
                              {evaluation.frameworkTitle.length > 20 
                                ? evaluation.frameworkTitle.substring(0, 20) + '...'
                                : evaluation.frameworkTitle}
                            </Typography>
                          </TableCell>
                          <TableCell>{evaluation.datasetName}</TableCell>
                          <TableCell>
                            <Chip 
                              label={evaluation.totalRecords} 
                              size="small" 
                              color="primary"
                            />
                          </TableCell>
                          <TableCell>
                            <Chip 
                              label={Object.keys(evaluation.metricResults || {}).length}
                              size="small"
                              color="secondary"
                            />
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2" fontWeight="bold">
                              {evaluation.summary?.overallAccuracy?.toFixed(1) || 0}%
                            </Typography>
                          </TableCell>
                          <TableCell>
                            {getStatusChip(evaluation.summary?.overallAccuracy || 0)}
                          </TableCell>
                        </TableRow>
                      ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );
};

export default EvaluationMetrics;