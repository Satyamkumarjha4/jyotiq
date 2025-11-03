import React, { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Grid,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  LinearProgress
} from '@mui/material';
import {
  Refresh,
  Visibility,
  Download,
  Assessment,
  CheckCircle,
  Error,
  TrendingUp,
  Person,
  Stars,
  Schedule,
  DataUsage,
  Close
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const ResultsViewer = ({ evaluations, onRefresh }) => {
  const [selectedEvaluation, setSelectedEvaluation] = useState(null);
  const [previewDialogOpen, setPreviewDialogOpen] = useState(false);
  const [exportingId, setExportingId] = useState(null);
  const navigate = useNavigate();

  const handleViewDetails = (evaluationId) => {
    // Navigate to the detailed results page
    navigate(`/evaluation-results/${evaluationId}`);
  };

  const handlePreviewResults = async (evaluationId) => {
    try {
      const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/evaluation/results/${evaluationId}`);
      setSelectedEvaluation(response.data.results);
      setPreviewDialogOpen(true);
    } catch (error) {
      console.error('Error loading preview:', error);
    }
  };

  const handleExportResults = async (evaluationId) => {
    setExportingId(evaluationId);
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/api/evaluation/results/${evaluationId}/export`,
        { responseType: 'blob' }
      );
      
      const blob = new Blob([response.data], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `evaluation_${evaluationId}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error exporting results:', error);
    } finally {
      setExportingId(null);
    }
  };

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

  return (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Card>
          <CardContent>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
              <Typography variant="h6">
                📊 Enhanced Evaluation Results
              </Typography>
              <Button
                variant="outlined"
                startIcon={<Refresh />}
                onClick={onRefresh}
              >
                Refresh Results
              </Button>
            </Box>

            {evaluations.length === 0 ? (
              <Alert severity="info">
                No evaluations completed yet. Run an enhanced evaluation to see results here.
              </Alert>
            ) : (
              <TableContainer component={Paper}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Framework</TableCell>
                      <TableCell>Dataset</TableCell>
                      <TableCell>Records</TableCell>
                      <TableCell>Metrics</TableCell>
                      <TableCell>Overall Accuracy</TableCell>
                      <TableCell>Duration</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {evaluations
                      .sort((a, b) => new Date(b.startTime) - new Date(a.startTime))
                      .map((evaluation) => (
                        <TableRow key={evaluation.evaluationId}>
                          <TableCell>
                            <Box>
                              <Typography variant="body2" fontWeight="bold">
                                {evaluation.frameworkTitle}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {new Date(evaluation.startTime).toLocaleString()}
                              </Typography>
                            </Box>
                          </TableCell>
                          <TableCell>{evaluation.datasetName}</TableCell>
                          <TableCell>
                            <Box>
                              <Typography variant="body2">
                                {evaluation.totalRecords}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {evaluation.summary?.successfulAnalyses || 0} successful
                              </Typography>
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Chip 
                              label={Object.keys(evaluation.metricResults || {}).length}
                              size="small"
                              color="secondary"
                              icon={<Assessment />}
                            />
                          </TableCell>
                          <TableCell>
                            <Box display="flex" alignItems="center" gap={1}>
                              <Typography variant="body2" fontWeight="bold">
                                {evaluation.summary?.overallAccuracy?.toFixed(1) || 0}%
                              </Typography>
                              <LinearProgress
                                variant="determinate"
                                value={evaluation.summary?.overallAccuracy || 0}
                                sx={{ width: 60, height: 6 }}
                                color={
                                  evaluation.summary?.overallAccuracy >= 80 ? 'success' :
                                  evaluation.summary?.overallAccuracy >= 60 ? 'primary' :
                                  evaluation.summary?.overallAccuracy >= 40 ? 'warning' : 'error'
                                }
                              />
                            </Box>
                          </TableCell>
                          <TableCell>
                            {Math.round(evaluation.totalDuration / 1000)}s
                          </TableCell>
                          <TableCell>
                            {getStatusChip(evaluation.summary?.overallAccuracy || 0)}
                          </TableCell>
                          <TableCell>
                            <Box display="flex" gap={1}>
                              <Tooltip title="Quick Preview">
                                <IconButton
                                  size="small"
                                  onClick={() => handlePreviewResults(evaluation.evaluationId)}
                                >
                                  <Assessment />
                                </IconButton>
                              </Tooltip>
                              
                              <Tooltip title="View Full Details">
                                <IconButton
                                  size="small"
                                  onClick={() => handleViewDetails(evaluation.evaluationId)}
                                  color="primary"
                                >
                                  <Visibility />
                                </IconButton>
                              </Tooltip>
                              
                              <Tooltip title="Export CSV">
                                <IconButton
                                  size="small"
                                  onClick={() => handleExportResults(evaluation.evaluationId)}
                                  disabled={exportingId === evaluation.evaluationId}
                                >
                                  <Download />
                                </IconButton>
                              </Tooltip>
                            </Box>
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

      {/* Quick Preview Dialog */}
      <Dialog
        open={previewDialogOpen}
        onClose={() => setPreviewDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          <Box display="flex" justifyContent="space-between" alignItems="center">
            <Typography variant="h6">
              📊 Quick Results Preview
            </Typography>
            <IconButton onClick={() => setPreviewDialogOpen(false)}>
              <Close />
            </IconButton>
          </Box>
        </DialogTitle>
        
        <DialogContent>
          {selectedEvaluation && (
            <Box>
              {/* Summary Stats */}
              <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid item xs={3}>
                  <Paper sx={{ p: 2, textAlign: 'center' }}>
                    <Typography variant="h4" color="primary">
                      {selectedEvaluation.summary?.overallAccuracy?.toFixed(1) || 0}%
                    </Typography>
                    <Typography variant="caption">Overall Accuracy</Typography>
                  </Paper>
                </Grid>
                <Grid item xs={3}>
                  <Paper sx={{ p: 2, textAlign: 'center' }}>
                    <Typography variant="h4" color="success.main">
                      {selectedEvaluation.summary?.successfulAnalyses || 0}
                    </Typography>
                    <Typography variant="caption">Successful</Typography>
                  </Paper>
                </Grid>
                <Grid item xs={3}>
                  <Paper sx={{ p: 2, textAlign: 'center' }}>
                    <Typography variant="h4" color="error.main">
                      {selectedEvaluation.summary?.failedAnalyses || 0}
                    </Typography>
                    <Typography variant="caption">Failed</Typography>
                  </Paper>
                </Grid>
                <Grid item xs={3}>
                  <Paper sx={{ p: 2, textAlign: 'center' }}>
                    <Typography variant="h4">
                      {Object.keys(selectedEvaluation.metricResults || {}).length}
                    </Typography>
                    <Typography variant="caption">Metrics</Typography>
                  </Paper>
                </Grid>
              </Grid>

              {/* Metric Results */}
              {selectedEvaluation.metricResults && Object.keys(selectedEvaluation.metricResults).length > 0 && (
                <Box>
                  <Typography variant="h6" gutterBottom>
                    🎯 Metric Performance
                  </Typography>
                  <List>
                    {Object.entries(selectedEvaluation.metricResults).map(([metricName, metricData]) => (
                      <ListItem key={metricName}>
                        <ListItemIcon>
                          {getMetricIcon(metricName)}
                        </ListItemIcon>
                        <ListItemText
                          primary={
                            <Box display="flex" justifyContent="space-between" alignItems="center">
                              <Typography variant="body1">
                                {metricName.replace(/_/g, ' ').toUpperCase()}
                              </Typography>
                              <Box display="flex" alignItems="center" gap={1}>
                                <Typography variant="body2" fontWeight="bold">
                                  {metricData.accuracy?.toFixed(1) || 0}%
                                </Typography>
                                <Chip
                                  label={`${metricData.correctPredictions}/${metricData.totalTests}`}
                                  size="small"
                                  color={metricData.accuracy >= 70 ? 'success' : metricData.accuracy >= 50 ? 'warning' : 'error'}
                                />
                              </Box>
                            </Box>
                          }
                          secondary={
                            <LinearProgress
                              variant="determinate"
                              value={metricData.accuracy || 0}
                              color={metricData.accuracy >= 70 ? 'success' : metricData.accuracy >= 50 ? 'warning' : 'error'}
                              sx={{ mt: 1 }}
                            />
                          }
                        />
                      </ListItem>
                    ))}
                  </List>
                </Box>
              )}

              <Divider sx={{ my: 2 }} />

              {/* Performance Distribution */}
              {selectedEvaluation.analytics?.recordPerformanceDistribution && (
                <Box>
                  <Typography variant="h6" gutterBottom>
                    📈 Performance Distribution
                  </Typography>
                  <Grid container spacing={2}>
                    {Object.entries(selectedEvaluation.analytics.recordPerformanceDistribution).map(([level, count]) => (
                      <Grid item xs={3} key={level}>
                        <Paper sx={{ p: 2, textAlign: 'center' }}>
                          <Typography variant="h5" color={
                            level === 'excellent' ? 'success.main' :
                            level === 'good' ? 'primary.main' :
                            level === 'fair' ? 'warning.main' : 'error.main'
                          }>
                            {count}
                          </Typography>
                          <Typography variant="caption" sx={{ textTransform: 'capitalize' }}>
                            {level}
                          </Typography>
                        </Paper>
                      </Grid>
                    ))}
                  </Grid>
                </Box>
              )}
            </Box>
          )}
        </DialogContent>
        
        <DialogActions>
          <Button onClick={() => setPreviewDialogOpen(false)}>
            Close
          </Button>
          {selectedEvaluation && (
            <Button
              variant="contained"
              onClick={() => {
                setPreviewDialogOpen(false);
                handleViewDetails(selectedEvaluation.evaluationId);
              }}
            >
              View Full Details
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </Grid>
  );
};

export default ResultsViewer;