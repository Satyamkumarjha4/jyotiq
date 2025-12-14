import React, { useState, useCallback, useEffect } from 'react';
import {
  Box,
  Button,
  Typography,
  Paper,
  List,
  ListItem,
  ListItemText,
  CircularProgress,
  Alert,
  Stack,
  LinearProgress,
  Accordion,
  AccordionSummary,
  AccordionDetails
} from '@mui/material';
import { useDropzone } from 'react-dropzone';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import axios from 'axios';
import io from 'socket.io-client';

const PptxProcessor = () => {
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [socket, setSocket] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState({ processed: 0, total: 0, percentage: 0 });
  const [results, setResults] = useState([]);
  const [currentSlide, setCurrentSlide] = useState('');

  const onDrop = useCallback((acceptedFiles) => {
    setFiles(acceptedFiles);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/vnd.openxmlformats-officedocument.presentationml.presentation': ['.pptx'],
      'application/vnd.ms-powerpoint': ['.ppt']
    }
  });
  
  const apiurl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';

  // Setup socket connection
  useEffect(() => {
    const socketConnection = io(apiurl, {
      transports: ['websocket', 'polling'],
      auth: { token: localStorage.getItem('local_token') || '' }
    });
    setSocket(socketConnection);

    socketConnection.on('processing-progress', (progressData) => {
      console.log('📊 Progress update:', progressData);
      setProgress(progressData);
      setCurrentSlide(progressData.currentSlide);

      if (progressData.result) {
        setResults(prev => [...prev, {
          slide: progressData.currentSlide,
          rawContent: progressData.rawContent,
          rules: progressData.result.rules || [],
          frameworks: progressData.result.frameworks || [],
          status: progressData.status
        }]);
      }
    });

    socketConnection.on('processing-complete', (data) => {
      console.log('✅ Processing completed:', data);
      setProcessing(false);
      setSuccess('Processing completed successfully!');
    });

    socketConnection.on('processing-error', (data) => {
      console.log('❌ Processing error:', data);
      setProcessing(false);
      setError(`Processing error: ${data.error}`);
    });

    return () => {
      console.log('🔌 Closing socket connection');
      socketConnection.close();
    };
  }, []);

  const handleUpload = async () => {
    if (files.length === 0) return;

    const formData = new FormData();
    files.forEach(file => {
      formData.append('files', file);
    });

    setUploading(true);
    setProcessing(true);
    setResults([]);
    setProgress({ processed: 0, total: 0, percentage: 0 });
    setError(null);
    setSuccess(null);
    setCurrentSlide('');

    try {
      console.log('📤 Uploading files...');
      await axios.post(`${apiurl}/api/pptx/upload`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setFiles([]);
      console.log('✅ Files uploaded, processing started');
    } catch (err) {
      console.error('❌ Upload error:', err);
      setError(err.response?.data?.message || 'Error uploading files');
      setProcessing(false);
    } finally {
      setUploading(false);
    }
  };

  return (
    <Box sx={{ maxWidth: 800, mx: 'auto', mt: 4 }}>
      <Typography variant="h4" gutterBottom>
        PowerPoint Processor
      </Typography>

      <Paper
        {...getRootProps()}
        sx={{
          p: 3,
          textAlign: 'center',
          cursor: 'pointer',
          bgcolor: isDragActive ? 'action.hover' : 'background.paper',
          border: '2px dashed',
          borderColor: isDragActive ? 'primary.main' : 'grey.300',
          mb: 2
        }}
      >
        <input {...getInputProps()} />
        <CloudUploadIcon sx={{ fontSize: 48, color: 'primary.main', mb: 1 }} />
        <Typography>
          {isDragActive
            ? "Drop the files here"
            : "Drag 'n' drop PowerPoint files here, or click to select files"}
        </Typography>
      </Paper>

      {files.length > 0 && (
        <>
          <Typography variant="h6" gutterBottom>
            Selected Files:
          </Typography>
          <List>
            {files.map((file, index) => (
              <ListItem key={index}>
                <ListItemText primary={file.name} secondary={`${(file.size / 1024 / 1024).toFixed(2)} MB`} />
              </ListItem>
            ))}
          </List>
        </>
      )}

      <Stack spacing={2} sx={{ mt: 2 }}>
        {error && <Alert severity="error">{error}</Alert>}
        {success && <Alert severity="success">{success}</Alert>}

        <Button
          variant="contained"
          onClick={handleUpload}
          disabled={files.length === 0 || uploading}
          startIcon={uploading ? <CircularProgress size={20} /> : null}
        >
          {uploading ? 'Uploading...' : 'Upload and Process Files'}
        </Button>

        {processing && (
          <Box sx={{ mt: 3 }}>
            <Typography variant="h6">Processing Progress</Typography>
            <LinearProgress
              variant="determinate"
              value={progress.percentage}
              sx={{ mt: 1, mb: 1 }}
            />
            <Typography variant="body2">
              {progress.processed} / {progress.total} slides processed ({progress.percentage}%)
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Current: {currentSlide}
            </Typography>
          </Box>
        )}

        {results.length > 0 && (
          <Box sx={{ mt: 3 }}>
            <Typography variant="h6" gutterBottom>
              Extracted Results ({results.length} slides processed)
            </Typography>
            {results.map((result, index) => (
              <Accordion key={index} sx={{ mb: 1 }}>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 'medium' }}>
                    {result.slide} - {result.status === 'completed' ? '✅' : result.status === 'error' ? '❌' : '⏳'}
                  </Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 'bold' }}>
                    Raw Content:
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{
                      mb: 2,
                      p: 2,
                      bgcolor: 'grey.100',
                      borderRadius: 1,
                      fontFamily: 'monospace',
                      fontSize: '0.85rem',
                      maxHeight: 200,
                      overflow: 'auto'
                    }}
                  >
                    {result.rawContent || 'No content available'}
                  </Typography>

                  <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 'bold', mt: 2 }}>
                    Rules Extracted ({result.rules.length}):
                  </Typography>
                  {result.rules.length > 0 ? (
                    <List dense sx={{ bgcolor: 'primary.50', borderRadius: 1, p: 1 }}>
                      {result.rules.map((rule, i) => (
                        <ListItem key={i} sx={{ py: 0.5 }}>
                          <ListItemText
                            primary={`${i + 1}. ${rule}`}
                            primaryTypographyProps={{ fontSize: '0.9rem' }}
                          />
                        </ListItem>
                      ))}
                    </List>
                  ) : (
                    <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                      No rules extracted from this slide
                    </Typography>
                  )}

                  <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 'bold', mt: 2 }}>
                    Frameworks Extracted ({result.frameworks.length}):
                  </Typography>
                  {result.frameworks.length > 0 ? (
                    <List dense sx={{ bgcolor: 'secondary.50', borderRadius: 1, p: 1 }}>
                      {result.frameworks.map((framework, i) => (
                        <ListItem key={i} sx={{ py: 0.5 }}>
                          <ListItemText
                            primary={`${i + 1}. ${framework}`}
                            primaryTypographyProps={{ fontSize: '0.9rem' }}
                          />
                        </ListItem>
                      ))}
                    </List>
                  ) : (
                    <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                      No frameworks extracted from this slide
                    </Typography>
                  )}
                </AccordionDetails>
              </Accordion>
            ))}
          </Box>
        )}
      </Stack>
    </Box>
  );
};

export default PptxProcessor;