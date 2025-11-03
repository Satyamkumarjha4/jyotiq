import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Container,
  Card,
  CardContent,
  Typography,
  Alert,
  CircularProgress,
  Chip,
  Paper,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Button
} from '@mui/material';
import {
  Psychology as BrainIcon,
  ExpandMore as ExpandMoreIcon,
  Timeline as TimelineIcon,
  Info as InfoIcon
} from '@mui/icons-material';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL } from '../config';

const ThinkingProcessViewer = () => {
  const { messageId } = useParams();
  const [loading, setLoading] = useState(true);
  const [thinkingData, setThinkingData] = useState(null);
  const [error, setError] = useState(null);

  const fetchThinkingProcess = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      console.log('Making fresh API call for thinking process data');

      // Get auth token for authenticated request
      const token = localStorage.getItem('token');
      const config = token ? {
        headers: { Authorization: `Bearer ${token}` }
      } : {};

      const response = await axios.get(
        `${API_BASE_URL}/api/thinking-process/message/${messageId}`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('local_token')}`
          }
      }
      );

      if (response.data.success) {
        // Accept both .data and .thinkingProcess for compatibility
        setThinkingData(response.data.data || response.data.thinkingProcess);
        console.log(response.data.thinkingProcess || response.data.data);
        console.log('Thinking process data loaded successfully');
      } else {
        setError('Thinking process data not found');
      }
    } catch (error) {
      console.error('Error fetching thinking process:', error);
      if (error.response?.status === 401) {
        setError('Session expired. Please login again.');
      } else if (error.response?.status === 404) {
        setError('Thinking process data not found for this message.');
      } else {
        setError('Failed to load thinking process data. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  }, [messageId]);

  useEffect(() => {
    fetchThinkingProcess();
  }, [fetchThinkingProcess]);

  // Render a single step, including substeps, metadata, and data
  const renderThinkingStep = (step, index, level = 0) => {
    const getStepIcon = (type) => {
      switch (type) {
        case 'analysis': return '🔍';
        case 'reasoning': return '🧠';
        case 'calculation': return '📊';
        case 'conclusion': return '✅';
        case 'process_started': return '🚦';
        case 'process_completed': return '🏁';
        default: return '💭';
      }
    };

    return (
      <Paper key={step.stepId || index} sx={{ p: 2, mb: 2, ml: level * 2 }}>
        <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
          Step {index + 1}: {step.title || 'Processing'} {getStepIcon(step.stepType || step.type)}
        </Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 1 }}>
          {step.stepType && <Chip label={step.stepType} size="small" color="info" />}
          {step.level && <Chip label={`Level: ${step.level}`} size="small" color="secondary" />}
          {step.duration != null && <Chip label={`Duration: ${step.duration}ms`} size="small" color="primary" />}
          {step.timestamp && <Chip label={new Date(step.timestamp).toLocaleString()} size="small" />}
        </Box>
        {step.description && (
          <Typography variant="body2" color="text.secondary" gutterBottom>
            {step.description}
          </Typography>
        )}
        {step.data && (
          <Accordion sx={{ mt: 1 }}>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography variant="body2">Step Data</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                {JSON.stringify(step.data, null, 2)}
              </Typography>
            </AccordionDetails>
          </Accordion>
        )}
        {step.metadata && (
          <Accordion sx={{ mt: 1 }}>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography variant="body2">Step Metadata</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                {JSON.stringify(step.metadata, null, 2)}
              </Typography>
            </AccordionDetails>
          </Accordion>
        )}
        {step.details && (
          <Accordion sx={{ mt: 1 }}>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography variant="body2">View Details</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                {step.details}
              </Typography>
            </AccordionDetails>
          </Accordion>
        )}
        {step.confidence && (
          <Chip
            label={`Confidence: ${step.confidence}`}
            size="small"
            color={step.confidence === 'high' ? 'success' : 'warning'}
            sx={{ mt: 1 }}
          />
        )}
        {/* Render substeps recursively if present */}
        {Array.isArray(step.substeps) && step.substeps.length > 0 && (
          <Box sx={{ mt: 2, ml: 2 }}>
            <Typography variant="subtitle2" color="primary" gutterBottom>
              Substeps:
            </Typography>
            {step.substeps.map((sub, i) => renderThinkingStep(sub, i, level + 1))}
          </Box>
        )}
      </Paper>
    );
  };

  if (loading) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
          <CircularProgress size={60} />
          <Typography variant="h6" sx={{ ml: 2 }}>
            Loading AI thinking process...
          </Typography>
        </Box>
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Alert severity="error" sx={{ mb: 4 }}>
          {error}
          <Button
            onClick={fetchThinkingProcess}
            sx={{ ml: 2 }}
            variant="outlined"
            size="small"
            disabled={loading}
          >
            {loading ? 'Loading...' : 'Retry'}
          </Button>
        </Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      {/* Header */}
      <Card sx={{ mb: 4, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <BrainIcon sx={{ fontSize: 48 }} />
            <Box>
              <Typography variant="h4" fontWeight="bold">
                AI Thinking Process
              </Typography>
              <Typography variant="body1" sx={{ opacity: 0.9 }}>
                See how our AI analyzed your question and formulated the response
              </Typography>
            </Box>
          </Box>
        </CardContent>
      </Card>

      {/* Session & Query Info */}
      {thinkingData && (
        <Card sx={{ mb: 4 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Session & Query Info
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
              {thinkingData.sessionId?.title && (
                <Chip label={`Session: ${thinkingData.sessionId.title}`} variant="outlined" />
              )}
              {thinkingData.sessionId?.agentType && (
                <Chip label={`Agent: ${thinkingData.sessionId.agentType}`} variant="outlined" />
              )}
              {thinkingData.agentType && (
                <Chip label={`Agent Type: ${thinkingData.agentType}`} variant="outlined" />
              )}
              {thinkingData.userQuery && (
                <Chip label={`User Query: ${thinkingData.userQuery}`} variant="outlined" />
              )}
              {thinkingData.messageId && (
                <Chip label={`Message ID: ${thinkingData.messageId}`} variant="outlined" />
              )}
            </Box>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
              {thinkingData.startTime && (
                <Chip label={`Start: ${new Date(thinkingData.startTime).toLocaleString()}`} variant="outlined" />
              )}
              {thinkingData.endTime && (
                <Chip label={`End: ${new Date(thinkingData.endTime).toLocaleString()}`} variant="outlined" />
              )}
              {thinkingData.totalDuration != null && (
                <Chip label={`Total Duration: ${thinkingData.totalDuration}ms`} variant="outlined" />
              )}
            </Box>
            {thinkingData.userQuery && (
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                <strong>Query:</strong> {thinkingData.userQuery}
              </Typography>
            )}
          </CardContent>
        </Card>
      )}

      {/* Thinking Steps */}
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <TimelineIcon color="primary" />
            Thinking Process Steps
          </Typography>

          {thinkingData?.steps && thinkingData.steps.length > 0 ? (
            <Box>
              {thinkingData.steps.map((step, index) => renderThinkingStep(step, index))}
            </Box>
          ) : (
            <Alert severity="info" sx={{ mt: 2 }}>
              <Typography variant="body2">
                No detailed thinking process steps available for this response.
              </Typography>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Footer Note */}
      <Box sx={{ mt: 4, textAlign: 'center' }}>
        <Alert severity="info" icon={<InfoIcon />}>
          This thinking process view helps you understand how our AI formulates responses.
          The actual reasoning may be more complex than what's shown here.
        </Alert>
      </Box>
    </Container>
  );
};

export default ThinkingProcessViewer;
