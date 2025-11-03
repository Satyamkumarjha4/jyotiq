// ProcessedFrameworksList.jsx - Shows frameworks extracted from current processing session
import React, { useState, useEffect } from 'react';
import { Link as RouterLink, useSearchParams } from 'react-router-dom';
import {
  Box,
  Typography,
  Button,
  Stack,
  Container,
  Grid,
  Card,
  CardContent,
  CardHeader,
  Chip,
  IconButton,
  Tooltip,
  CircularProgress,
  Alert,
  Snackbar,
  Badge,
  Divider,
  Paper
} from '@mui/material';
import {
  Visibility as VisibilityIcon,
  ArrowBack as ArrowBackIcon,
  CheckCircle as CheckCircleIcon
} from '@mui/icons-material';
import axios from 'axios';
import { API_BASE_URL } from '../config';

const ProcessedFrameworksList = () => {
  const [searchParams] = useSearchParams();
  const frameworkIds = searchParams.get('ids')?.split(',') || [];
  const submissionId = searchParams.get('submissionId');
  
  const [frameworks, setFrameworks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'info'
  });

  // Fetch frameworks by IDs
  const fetchProcessedFrameworks = async () => {
    if (!frameworkIds.length) {
      setError('No framework IDs provided');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      
      // Fetch frameworks by IDs
      const response = await axios.post(`${API_BASE_URL}/api/frameworks/by-ids`, {
        ids: frameworkIds
      });
      
      setFrameworks(response.data.frameworks || []);
      
    } catch (err) {
      console.error('Error fetching processed frameworks:', err);
      setError('Failed to load processed frameworks. Please try again later.');
      
      setSnackbar({
        open: true,
        message: "Failed to fetch processed frameworks.",
        severity: "error"
      });
      
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProcessedFrameworks();
  }, []);

  // Function to truncate text
  const truncateText = (text, maxLength = 150) => {
    if (!text) return '';
    return text.length > maxLength ? `${text.substring(0, maxLength)}...` : text;
  };
  
  // Function to format array of steps for preview
  const formatStepsPreview = (steps) => {
    if (!steps || !Array.isArray(steps) || steps.length === 0) return 'No steps defined';
    return `${steps.length} analysis steps defined`;
  };

  // Handle closing snackbar
  const handleCloseSnackbar = (event, reason) => {
    if (reason === 'clickaway') {
      return;
    }
    setSnackbar({ ...snackbar, open: false });
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <Button
          startIcon={<ArrowBackIcon />}
          variant="outlined"
          component={RouterLink}
          to="/input"
          sx={{ mr: 2 }}
        >
          Back to Input
        </Button>
        <Typography variant="h4" component="h1">
          Processed Analysis Frameworks
        </Typography>
        <Box sx={{ flexGrow: 1 }} />
        <Badge badgeContent={frameworks.length} color="primary">
          <CheckCircleIcon color="success" />
        </Badge>
      </Box>
      
      {/* Processing Summary */}
      <Card sx={{ mb: 4 }}>
        <CardHeader 
          title="Processing Summary" 
          subheader={submissionId ? `Submission ID: ${submissionId}` : undefined}
        />
        <CardContent>
          <Stack direction="row" spacing={3} alignItems="center">
            <Box>
              <Typography variant="h4" color="primary.main">
                {frameworks.length}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Frameworks Extracted
              </Typography>
            </Box>
            <Divider orientation="vertical" flexItem />
            <Box>
              <Typography variant="body1">
                These analysis frameworks were successfully extracted and processed from your submitted astrological text.
              </Typography>
            </Box>
          </Stack>
        </CardContent>
      </Card>
      
      {/* Results */}
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px' }}>
          <CircularProgress />
        </Box>
      ) : error ? (
        <Alert severity="error" sx={{ mt: 2 }}>
          {error}
        </Alert>
      ) : (
        <>
          {frameworks.length === 0 ? (
            <Paper sx={{ p: 3, textAlign: 'center' }}>
              <Box sx={{ py: 5 }}>
                <Typography variant="body1" sx={{ mb: 2 }}>
                  No analysis frameworks found in this processing session.
                </Typography>
              </Box>
            </Paper>
          ) : (
            <Grid container spacing={3}>
              {frameworks.map((framework) => (
                <Grid item xs={12} sm={6} md={4} key={framework._id}>
                  <Card sx={{ height: '100%', '&:hover': { boxShadow: 3 } }}>
                    <CardHeader
                      title={
                        <Typography variant="h6">{framework.title}</Typography>
                      }
                      subheader={
                        <Chip 
                          label={framework.category}
                          color="secondary" 
                          size="small"
                          sx={{ mt: 1 }}
                        />
                      }
                      action={
                        <Tooltip title="View Details">
                          <IconButton
                            aria-label="View details"
                            component={RouterLink}
                            to={`/frameworks/${framework._id}`}
                            size="small"
                          >
                            <VisibilityIcon />
                          </IconButton>
                        </Tooltip>
                      }
                      sx={{ pb: 1 }}
                    />
                    <CardContent>
                      <Stack spacing={2}>
                        {/* <Box>
                          <Typography variant="caption" color="text.secondary">
                            Main Question:
                          </Typography>
                          <Typography variant="body2">
                            {framework.mainQuestion}
                          </Typography>
                        </Box> */}
                        
                        {framework.clientProfile && (
                          <Box>
                            <Typography variant="caption" color="text.secondary">
                              Client Profile:
                            </Typography>
                            <Typography variant="body2">
                              {truncateText(framework.clientProfile, 100)}
                            </Typography>
                          </Box>
                        )}
                        
                        <Divider />
                        
                        <Box>
                          <Typography variant="caption" color="text.secondary">
                            Analysis Structure:
                          </Typography>
                          <Typography variant="body2">
                            {formatStepsPreview(framework.analysisSteps)}
                          </Typography>
                        </Box>
                        
                        {framework.tags && framework.tags.length > 0 && (
                          <Box sx={{ mt: 1 }}>
                            <Stack direction="row" spacing={1} flexWrap="wrap" gap={1}>
                              {framework.tags.slice(0, 4).map((tag, index) => (
                                <Chip
                                  key={index}
                                  label={tag}
                                  size="small"
                                  color="primary"
                                  variant="outlined"
                                />
                              ))}
                              {framework.tags.length > 4 && (
                                <Chip
                                  label={`+${framework.tags.length - 4} more`}
                                  size="small"
                                  variant="outlined"
                                />
                              )}
                            </Stack>
                          </Box>
                        )}
                      </Stack>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}
          
          {/* Navigation */}
          <Box sx={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'space-between', 
            mt: 3
          }}>
            <Button
              variant="outlined"
              component={RouterLink}
              to="/frameworks"
            >
              View All Frameworks
            </Button>
            
            <Button
              variant="contained"
              component={RouterLink}
              to="/input"
            >
              Process More Text
            </Button>
          </Box>
        </>
      )}

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={5000}
        onClose={handleCloseSnackbar}
      >
        <Alert 
          onClose={handleCloseSnackbar} 
          severity={snackbar.severity} 
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default ProcessedFrameworksList;