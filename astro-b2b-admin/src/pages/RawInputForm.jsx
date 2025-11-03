// RawInputForm.js - For submitting astrological text for processing (Material UI version)
import React, { useState } from 'react';
import {
  Box,
  Typography,
  TextField,
  Button,
  Stack,
  Container,
  Paper,
  Alert,
  AlertTitle,
  LinearProgress,
  Divider,
  Grid,
  Snackbar,
  Card,
  CardHeader,
  CardContent,
  CardActions
} from '@mui/material';
import axios from 'axios';
import { API_BASE_URL } from '../config';
import { styled } from '@mui/material/styles';

// Custom styled components
const FormCard = styled(Card)(({ theme }) => ({
  marginBottom: theme.spacing(4)
}));

const ExampleText = styled(Typography)(({ theme }) => ({
  fontStyle: 'italic',
  color: theme.palette.text.secondary,
  fontSize: '0.875rem',
  marginBottom: theme.spacing(2)
}));

const RawInputForm = () => {
  const [content, setContent] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [rawInputId, setRawInputId] = useState(null);
  const [processingStatus, setProcessingStatus] = useState(null);
  const [processingNotes, setProcessingNotes] = useState(null);
  const [lastProcessingResponse, setLastProcessingResponse] = useState(null);
  const [statusPolling, setStatusPolling] = useState(null);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'info'
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!content.trim()) {
      setSnackbar({
        open: true,
        message: "Please enter some astrological text content.",
        severity: "error"
      });
      return;
    }
    
    try {
      setIsLoading(true);
      
      // Submit raw input to API
      const response = await axios.post(`${API_BASE_URL}/api/raw-input`, { content });
      
      setSnackbar({
        open: true,
        message: "Text submitted for processing.",
        severity: "success"
      });
      
      // Save the raw input ID and set initial processing status
      setRawInputId(response.data.rawInputId);
      setProcessingStatus('pending');
      
      // Start polling for status updates
      startStatusPolling(response.data.rawInputId);
      
    } catch (error) {
      console.error('Error submitting text:', error);
      
      setSnackbar({
        open: true,
        message: error.response?.data?.error || "Failed to submit text for processing.",
        severity: "error"
      });
      
    } finally {
      setIsLoading(false);
    }
  };

  // Function to start polling for status updates
  const startStatusPolling = (id) => {
    if (statusPolling) {
      clearInterval(statusPolling);
    }
    
    const interval = setInterval(async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/api/raw-input/${id}/status`);
        
        // Handle the nested response structure
        const statusData = response.data.success ? response.data.data : response.data;
        const status = statusData.processedStatus || statusData.status;
        
        setProcessingStatus(status);
        setProcessingNotes(statusData.processingNotes);
        
        // Store the full response for later use
        if (status === 'processed') {
          setLastProcessingResponse({ data: statusData });
        }
        
        // If processing is complete (either success or failure), stop polling
        if (status === 'processed' || status === 'failed') {
          clearInterval(interval);
          setStatusPolling(null);
          
          // Show appropriate snackbar
          setSnackbar({
            open: true,
            message: status === 'processed' 
              ? "Your astrological text has been successfully processed." 
              : `Processing failed: ${statusData.processingNotes || statusData.notes || 'Unknown error'}`,
            severity: status === 'processed' ? "success" : "error"
          });
        }
      } catch (error) {
        console.error('Error checking processing status:', error);
        clearInterval(interval);
        setStatusPolling(null);
        
        setSnackbar({
          open: true,
          message: "Failed to get processing status updates.",
          severity: "error"
        });
      }
    }, 3000); // Check every 3 seconds
    
    setStatusPolling(interval);
  };

  // Function to get the last processing response
  const getLastProcessingResponse = () => {
    return lastProcessingResponse;
  };

  // Function to reset the form
  const handleReset = () => {
    setContent('');
    setRawInputId(null);
    setProcessingStatus(null);
    setProcessingNotes(null);
    setLastProcessingResponse(null);
    
    if (statusPolling) {
      clearInterval(statusPolling);
      setStatusPolling(null);
    }
  };

  // Handle closing snackbar
  const handleCloseSnackbar = (event, reason) => {
    if (reason === 'clickaway') {
      return;
    }
    setSnackbar({ ...snackbar, open: false });
  };

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Astrology Data Input
      </Typography>
      
      <Stack spacing={4}>
        <FormCard>
          <CardHeader title="Submit Astrological Text" />
          <CardContent>
            <form onSubmit={handleSubmit}>
              <TextField
                fullWidth
                required
                label="Astrological Text Content"
                multiline
                rows={8}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Enter astrological rules, principles, or consultation frameworks here..."
                variant="outlined"
                margin="normal"
                disabled={isLoading || processingStatus === 'processing'}
              />
              
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2, gap: 2 }}>
                <Button 
                  variant="outlined"
                  color="inherit"
                  onClick={handleReset}
                  disabled={isLoading || processingStatus === 'processing'}
                >
                  Reset
                </Button>
                <Button 
                  variant="contained" 
                  color="primary" 
                  type="submit" 
                  disabled={isLoading || processingStatus === 'processing'}
                >
                  {isLoading ? "Submitting..." : "Process Text"}
                </Button>
              </Box>
            </form>
          </CardContent>
        </FormCard>
        
        {processingStatus && (
          <Card>
            <CardHeader title="Processing Status" />
            <CardContent>
              {processingStatus === 'pending' && (
                <Alert severity="info">
                  <AlertTitle>Pending</AlertTitle>
                  Your text is waiting to be processed.
                </Alert>
              )}
              
              {processingStatus === 'processing' && (
                <Box>
                  <Alert severity="info" sx={{ mb: 2 }}>
                    <AlertTitle>Processing</AlertTitle>
                    Your astrological text is being processed. This may take a minute or two.
                  </Alert>
                  <LinearProgress color="primary" />
                </Box>
              )}
              
              {processingStatus === 'processed' && (
                <Alert severity="success">
                  <AlertTitle>Processing Complete</AlertTitle>
                  Your astrological text has been successfully processed and the data has been extracted.
                  {processingNotes && (
                    <Typography variant="body2" sx={{ mt: 1 }}>
                      {processingNotes}
                    </Typography>
                  )}
                </Alert>
              )}
              
              {processingStatus === 'failed' && (
                <Alert severity="error">
                  <AlertTitle>Processing Failed</AlertTitle>
                  There was an error processing your astrological text. Please check the format and try again.
                  {processingNotes && (
                    <Typography variant="body2" sx={{ mt: 1 }}>
                      {processingNotes}
                    </Typography>
                  )}
                </Alert>
              )}
              
              {rawInputId && (
                <Typography variant="body2" sx={{ mt: 2, color: 'text.secondary' }}>
                  Submission ID: {rawInputId}
                </Typography>
              )}
              
              {processingStatus === 'processed' && (
                <Box sx={{ display: 'flex', gap: 2, mt: 3 }}>
                  <Button 
                    variant="contained" 
                    color="primary" 
                    onClick={() => {
                      const response = statusPolling ? null : getLastProcessingResponse();
                      if (response?.data?.extractedRules) {
                        const ruleIds = response.data.extractedRules.join(',');
                        window.open(`/processed-rules?ids=${ruleIds}&submissionId=${rawInputId}`, '_blank');
                      } else {
                        window.open('/rules', '_blank');
                      }
                    }}
                  >
                    View Extracted Rules
                  </Button>
                  <Button 
                    variant="contained" 
                    color="primary" 
                    onClick={() => {
                      const response = statusPolling ? null : getLastProcessingResponse();
                      if (response?.data?.extractedFrameworks) {
                        const frameworkIds = response.data.extractedFrameworks.join(',');
                        window.open(`/processed-frameworks?ids=${frameworkIds}&submissionId=${rawInputId}`, '_blank');
                      } else {
                        window.open('/frameworks', '_blank');
                      }
                    }}
                  >
                    View Extracted Analysis Frameworks
                  </Button>
                </Box>
              )}
            </CardContent>
          </Card>
        )}
        
        <Card>
          <CardHeader title="Example Inputs" />
          <CardContent>
            <Stack spacing={3}>
              <Box>
                <Typography variant="subtitle1" sx={{ mb: 1 }}>
                  Example 1: Simple Rule
                </Typography>
                <ExampleText>
                  "Rule 1: Retrograde always good. A planet possesses strength when he is retrograde. 
                  Benefit goes to the house they own. If own good house then good result and vice versa."
                </ExampleText>
                <Button 
                  size="small" 
                  variant="outlined"
                  onClick={() => setContent("Rule 1: Retrograde always good. A planet possesses strength when he is retrograde. Benefit goes to the house they own. If own good house then good result and vice versa.")}
                >
                  Use This Example
                </Button>
              </Box>
              
              <Divider />
              
              <Box>
                <Typography variant="subtitle1" sx={{ mb: 1 }}>
                  Example 2: Marriage Analysis Framework
                </Typography>
                <ExampleText>
                  "For marriage analysis: Question: How will be my marriage? Look at D-1: 7H, 7L (Who is spouse) --&gt; What we want. 
                  Paap prabhav on 7H (Marriage ka sukh nahi hai); 7L if peedit then spouse --problem from spouse side. 
                  Look at D-9: 7H (experience) - I.e. planet sitting in 7H is the lagna of your spouse. 7H (Desire) - Planets in 7H is 
                  deepest desire for birth. 7L (What is your spouse) --&gt; What we get. 1H (native intent in marriage) planet sitting or aspecting."
                </ExampleText>
                <Button 
                  size="small" 
                  variant="outlined"
                  onClick={() => setContent("For marriage analysis: Question: How will be my marriage? Look at D-1: 7H, 7L (Who is spouse) --> What we want. Paap prabhav on 7H (Marriage ka sukh nahi hai); 7L if peedit then spouse --problem from spouse side. Look at D-9: 7H (experience) - I.e. planet sitting in 7H is the lagna of your spouse. 7H (Desire) - Planets in 7H is deepest desire for birth. 7L (What is your spouse) --> What we get. 1H (native intent in marriage) planet sitting or aspecting.")}
                >
                  Use This Example
                </Button>
              </Box>
            </Stack>
          </CardContent>
        </Card>
      </Stack>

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
          variant="filled"
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default RawInputForm;