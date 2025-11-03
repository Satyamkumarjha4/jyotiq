// ========================
//  Frontend: Framework Evaluation Dashboard
// ========================

import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Tabs,
  Tab,
  Alert,
  CircularProgress,
  Chip,
  Grid,
  Paper
} from '@mui/material';
import {
  Upload,
  PlayArrow,
  Assessment,
  TrendingUp,
  Refresh,
  Info
} from '@mui/icons-material';
import axios from 'axios';

// Import components
import EvaluationRunner from '../components/evaluation/EvaluationRunner';
import ResultsViewer from '../components/evaluation/ResultsViewer';
import EvaluationMetrics from '../components/evaluation/EvaluationMetrics';
import DatasetUploader from '../components/evaluation/DatasetUploader';

const FrameworkEvaluationDashboard = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [frameworks, setFrameworks] = useState([]);
  const [datasets, setDatasets] = useState([]);
  const [evaluations, setEvaluations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [runningEvaluation, setRunningEvaluation] = useState(null);
  const [dashboardStats, setDashboardStats] = useState(null);

  useEffect(() => {
    loadInitialData();
    // Set up periodic refresh for running evaluations
    const interval = setInterval(() => {
      if (runningEvaluation) {
        loadEvaluations();
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [runningEvaluation]);

  const loadInitialData = async () => {
    setLoading(true);
    try {
      await Promise.all([
        loadFrameworks(),
        loadDatasets(),
        loadEvaluations()
      ]);
      await loadDashboardStats();
    } catch (error) {
      console.error('Error loading initial data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadFrameworks = async () => {
    try {
      const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/evaluation/frameworks`);
      setFrameworks(response.data.frameworks);
    } catch (error) {
      console.error('Error loading frameworks:', error);
    }
  };

  const loadDatasets = async () => {
    try {
      const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/evaluation/datasets`);
      setDatasets(response.data.datasets);
    } catch (error) {
      console.error('Error loading datasets:', error);
    }
  };

  const loadEvaluations = async () => {
    try {
      const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/evaluation/results?limit=100`);
      setEvaluations(response.data.evaluations);
    } catch (error) {
      console.error('Error loading evaluations:', error);
    }
  };

  const loadDashboardStats = async () => {
    try {
      const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/evaluation/results`);
      setDashboardStats(response.data.summary);
    } catch (error) {
      console.error('Error loading dashboard stats:', error);
    }
  };

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const handleDatasetUploaded = () => {
    loadDatasets();
  };

  const handleEvaluationStarted = (evaluationInfo) => {
    setRunningEvaluation(evaluationInfo);
  };

  const handleEvaluationCompleted = () => {
    setRunningEvaluation(null);
    loadEvaluations();
    loadDashboardStats();
  };

  const handleRefreshAll = () => {
    loadInitialData();
  };
  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress size={60} />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      {/* Header Section */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3} flexWrap={'wrap'} gap={2}>
        <Box>
          <Typography variant="h4" gutterBottom>
            🧪  Framework Evaluation System
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Test and validate astrological frameworks using real birth chart data with flexible metrics
          </Typography>
        </Box>
        <Button
          variant="outlined"
          startIcon={<Refresh />}
          onClick={handleRefreshAll}
          disabled={loading}
        >
          Refresh All
        </Button>
      </Box>

      {/* Dashboard Stats */}
      {dashboardStats && (
        <Grid
          container
          spacing={2}
          sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center' , mb: 3 }}
        >
          {[
            { value: dashboardStats.totalEvaluations || 0, label: 'Total Evaluations', color: 'primary' },
            { value: `${dashboardStats.averageAccuracy?.toFixed(1) || 0}%`, label: 'Average Accuracy', color: 'success.main' },
            { value: frameworks.length, label: 'Available Frameworks', color: 'info.main' },
            { value: datasets.length, label: 'Loaded Datasets', color: 'warning.main' },
          ].map((stat, i) => (
            <Grid
              item
              key={i}
              sx={{ flex: '1 1 220px', maxWidth: 280 }}  // 👈 sets card width range
            >
              <Paper sx={{ p: 2, textAlign: 'center' }}>
                <Typography variant="h4" color={stat.color}>
                  {stat.value}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {stat.label}
                </Typography>
              </Paper>
            </Grid>
          ))}
        </Grid>

      )}

      {/* Running Evaluation Alert */}
      {runningEvaluation && (
        <Alert
          severity="info"
          sx={{ mb: 2 }}
          action={
            <Button
              color="inherit"
              size="small"
              onClick={() => setActiveTab(2)}
            >
              View Progress
            </Button>
          }
        >
          🔄 Evaluation "{runningEvaluation.frameworkTitle}" is running...
          ({runningEvaluation.progress || 0}% complete)
        </Alert>
      )}

      {/* Main Navigation Tabs */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Tabs value={activeTab} onChange={handleTabChange} variant="fullWidth">
            <Tab
              label="Upload Dataset"
              icon={<Upload />}
              disabled={runningEvaluation}
            />
            <Tab
              label="Run Evaluation"
              icon={<PlayArrow />}
              disabled={runningEvaluation || datasets.length === 0 || frameworks.length === 0}
            />
            <Tab
              label="View Results"
              icon={<Assessment />}
            />
            <Tab
              label="Analytics"
              icon={<TrendingUp />}
            />
          </Tabs>
        </CardContent>
      </Card>

      {/* System Status Alerts */}
      {frameworks.length === 0 && (
        <Alert severity="warning" sx={{ mb: 2 }} icon={<Info />}>
          No analysis frameworks available. Please create frameworks before running evaluations.
        </Alert>
      )}

      {datasets.length === 0 && activeTab !== 0 && (
        <Alert severity="warning" sx={{ mb: 2 }} icon={<Info />}>
          No datasets uploaded. Please upload a CSV dataset first.
        </Alert>
      )}

      {/* Tab Content */}
      {activeTab === 0 && (
        <DatasetUploader
          datasets={datasets}
          onDatasetUploaded={handleDatasetUploaded}
          onRefresh={loadDatasets}
        />
      )}

      {activeTab === 1 && (
        <Box>
          {datasets.length === 0 || frameworks.length === 0 ? (
            <Alert severity="info">
              Please upload a dataset and ensure frameworks are available before running evaluations.
            </Alert>
          ) : (
            <EvaluationRunner
              frameworks={frameworks}
              datasets={datasets}
              onEvaluationStarted={handleEvaluationStarted}
              onEvaluationCompleted={handleEvaluationCompleted}
            />
          )}
        </Box>
      )}

      {activeTab === 2 && (
        <ResultsViewer
          evaluations={evaluations}
          onRefresh={loadEvaluations}
        />
      )}

      {activeTab === 3 && (
        <EvaluationMetrics
          evaluations={evaluations}
          frameworks={frameworks}
        />
      )}

      {/* Quick Actions Footer */}
      <Card sx={{ mt: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            🚀 Quick Actions
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} md={4}>
              <Button
                variant="outlined"
                fullWidth
                startIcon={<Upload />}
                onClick={() => setActiveTab(0)}
                disabled={runningEvaluation}
              >
                Upload New Dataset
              </Button>
            </Grid>
            <Grid item xs={12} md={4}>
              <Button
                variant="contained"
                fullWidth
                startIcon={<PlayArrow />}
                onClick={() => setActiveTab(1)}
                disabled={runningEvaluation || datasets.length === 0 || frameworks.length === 0}
              >
                Start New Evaluation
              </Button>
            </Grid>
            <Grid item xs={12} md={4}>
              <Button
                variant="outlined"
                fullWidth
                startIcon={<Assessment />}
                onClick={() => setActiveTab(2)}
              >
                View Latest Results
              </Button>
            </Grid>
          </Grid>

          <Box sx={{ mt: 2 }}>
            <Typography variant="body2" color="text.secondary">
              💡 <strong>Tip:</strong> Upload datasets with multiple columns (biography, relationships, career data, etc.)
              to evaluate various aspects of your framework's accuracy.
            </Typography>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default FrameworkEvaluationDashboard;