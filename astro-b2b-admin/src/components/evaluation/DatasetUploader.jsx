import React, { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Grid,
  IconButton,
  LinearProgress,
  TextField,
  Typography,
  Chip,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Tooltip
} from '@mui/material';
import {
  Upload,
  Refresh,
  ExpandMore,
  Info,
  DataUsage,
  Assessment,
  Visibility
} from '@mui/icons-material';
import axios from 'axios';

const DatasetUploader = ({ datasets, onDatasetUploaded, onRefresh }) => {
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [selectedFile, setSelectedFile] = useState(null);
  const [datasetName, setDatasetName] = useState('');
  const [uploadResult, setUploadResult] = useState(null);

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    console.log("[DatasetUploader] File selected:", file);
    if (file && file.type === 'text/csv') {
      setSelectedFile(file);
      setDatasetName(file.name.replace('.csv', ''));
      setUploadResult(null);
    } else {
      console.error("[DatasetUploader] Invalid file selected:", file);
      alert('Please select a valid CSV file');
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      console.warn("[DatasetUploader] Upload attempted with no file selected.");
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    const formData = new FormData();
    formData.append('csvFile', selectedFile);
    formData.append('datasetName', datasetName);

    console.log("[DatasetUploader] Starting upload:", {
      file: selectedFile,
      datasetName
    });

    try {
      const response = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/api/evaluation/dataset/upload`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          const progress = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          setUploadProgress(progress);
          console.log(`[DatasetUploader] Upload progress: ${progress}%`);
        },
      });

      console.log("[DatasetUploader] Upload success:", response.data);

      setUploadResult({
        success: true,
        message: 'Dataset uploaded and analyzed successfully',
        data: response.data
      });
      
      setSelectedFile(null);
      setDatasetName('');
      onDatasetUploaded();

    } catch (error) {
      console.error("[DatasetUploader] Upload failed:", error, error?.response);
      setUploadResult({
        success: false,
        message: error.response?.data?.error || 'Upload failed'
      });
    } finally {
      setUploading(false);
      setUploadProgress(0);
      console.log("[DatasetUploader] Upload finished.");
    }
  };

  const getMetricCategoryColor = (category) => {
    switch (category) {
      case 'basic': return 'primary';
      case 'astrological': return 'secondary';
      case 'personal': return 'success';
      case 'timing': return 'warning';
      default: return 'default';
    }
  };

  return (
    <Grid container spacing={3}>
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              📤 Upload New Dataset
            </Typography>
            
            <Box sx={{ mb: 2 }}>
              <input
                accept=".csv"
                style={{ display: 'none' }}
                id="csv-file-input"
                type="file"
                onChange={handleFileSelect}
              />
              <label htmlFor="csv-file-input">
                <Button
                  variant="outlined"
                  component="span"
                  startIcon={<Upload />}
                  fullWidth
                  sx={{ mb: 2 }}
                >
                  Select CSV File
                </Button>
              </label>
            </Box>

            {selectedFile && (
              <Box sx={{ mb: 2, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
                <Typography variant="body2" color="text.secondary">
                  <strong>Selected:</strong> {selectedFile.name}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  <strong>Size:</strong> {(selectedFile.size / 1024).toFixed(2)} KB
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  <strong>Type:</strong> {selectedFile.type}
                </Typography>
              </Box>
            )}

            <TextField
              fullWidth
              label="Dataset Name"
              value={datasetName}
              onChange={(e) => setDatasetName(e.target.value)}
              sx={{ mb: 2 }}
              disabled={uploading}
              helperText="Choose a descriptive name for your dataset"
            />

            {uploading && (
              <Box sx={{ mb: 2 }}>
                <LinearProgress variant="determinate" value={uploadProgress} />
                <Typography variant="body2" textAlign="center" sx={{ mt: 1 }}>
                  Uploading and analyzing... {uploadProgress}%
                </Typography>
              </Box>
            )}

            <Button
              variant="contained"
              onClick={handleUpload}
              disabled={!selectedFile || !datasetName || uploading}
              startIcon={uploading ? <CircularProgress size={20} /> : <Upload />}
              fullWidth
              size="large"
            >
              {uploading ? 'Processing...' : 'Upload & Analyze Dataset'}
            </Button>

            {uploadResult && (
              <Alert
                severity={uploadResult.success ? 'success' : 'error'}
                sx={{ mt: 2 }}
              >
                {uploadResult.message}
                {uploadResult.success && uploadResult.data && (
                  <Box sx={{ mt: 2 }}>
                    <Typography variant="body2">
                      📊 <strong>Records:</strong> {uploadResult.data.recordCount}
                    </Typography>
                    <Typography variant="body2">
                      📋 <strong>Columns:</strong> {uploadResult.data.columns?.length}
                    </Typography>
                    <Typography variant="body2">
                      🎯 <strong>Available Metrics:</strong> {Object.values(uploadResult.data.availableMetrics || {}).flat().length}
                    </Typography>
                  </Box>
                )}
              </Alert>
            )}
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
              <Typography variant="h6">
                📚 Available Datasets
              </Typography>
              <Tooltip title="Refresh dataset list">
                <IconButton onClick={onRefresh}>
                  <Refresh />
                </IconButton>
              </Tooltip>
            </Box>

            {datasets.length === 0 ? (
              <Alert severity="info" icon={<Info />}>
                No datasets available. Upload a CSV file to get started with framework evaluation.
              </Alert>
            ) : (
              <Box>
                {datasets.map((dataset, index) => (
                  <Card key={index} variant="outlined" sx={{ mb: 2 }}>
                    <CardContent>
                      <Box display="flex" justifyContent="space-between" alignItems="start" mb={2}>
                        <Box>
                          <Typography variant="h6" gutterBottom>
                            {dataset.name}
                          </Typography>
                          <Box display="flex" gap={1} mb={1}>
                            <Chip 
                              label={`${dataset.recordCount} records`} 
                              size="small" 
                              color="primary"
                              icon={<DataUsage />}
                            />
                            <Chip 
                              label={`${dataset.columns?.length || 0} columns`} 
                              size="small" 
                              color="secondary"
                            />
                          </Box>
                        </Box>
                        <Typography variant="caption" color="text.secondary">
                          {new Date(dataset.loadedAt).toLocaleDateString()}
                        </Typography>
                      </Box>

                      {/* Available Metrics Summary */}
                      {dataset.availableMetrics && (
                        <Accordion>
                          <AccordionSummary expandIcon={<ExpandMore />}>
                            <Box display="flex" alignItems="center" gap={1}>
                              <Assessment />
                              <Typography variant="body2">
                                Available Metrics ({Object.values(dataset.availableMetrics).flat().length})
                              </Typography>
                            </Box>
                          </AccordionSummary>
                          <AccordionDetails>
                            <Grid container spacing={2}>
                              {Object.entries(dataset.availableMetrics).map(([category, metrics]) => (
                                metrics.length > 0 && (
                                  <Grid item xs={12} key={category}>
                                    <Typography variant="subtitle2" gutterBottom sx={{ textTransform: 'capitalize' }}>
                                      {category.replace('_', ' ')} ({metrics.length})
                                    </Typography>
                                    <Box display="flex" flexWrap="wrap" gap={1} mb={2}>
                                      {metrics.map((metric, idx) => (
                                        <Chip
                                          key={idx}
                                          label={metric.metric.replace('_', ' ')}
                                          size="small"
                                          color={getMetricCategoryColor(category)}
                                          variant="outlined"
                                        />
                                      ))}
                                    </Box>
                                  </Grid>
                                )
                              ))}
                            </Grid>
                          </AccordionDetails>
                        </Accordion>
                      )}

                      {/* Column Types Summary */}
                      {dataset.columnTypes && (
                        <Accordion>
                          <AccordionSummary expandIcon={<ExpandMore />}>
                            <Box display="flex" alignItems="center" gap={1}>
                              <Visibility />
                              <Typography variant="body2">
                                Column Details ({Object.keys(dataset.columnTypes).length})
                              </Typography>
                            </Box>
                          </AccordionSummary>
                          <AccordionDetails>
                            <TableContainer component={Paper} variant="outlined">
                              <Table size="small">
                                <TableHead>
                                  <TableRow>
                                    <TableCell>Column Name</TableCell>
                                    <TableCell>Data Type</TableCell>
                                  </TableRow>
                                </TableHead>
                                <TableBody>
                                  {Object.entries(dataset.columnTypes).slice(0, 10).map(([column, type]) => (
                                    <TableRow key={column}>
                                      <TableCell>
                                        <Typography variant="body2" noWrap>
                                          {column}
                                        </Typography>
                                      </TableCell>
                                      <TableCell>
                                        <Chip 
                                          label={type} 
                                          size="small" 
                                          color={
                                            type === 'date' ? 'warning' :
                                            type === 'time' ? 'info' :
                                            type === 'numeric' ? 'success' :
                                            type === 'list' ? 'secondary' : 'default'
                                          }
                                        />
                                      </TableCell>
                                    </TableRow>
                                  ))}
                                  {Object.keys(dataset.columnTypes).length > 10 && (
                                    <TableRow>
                                      <TableCell colSpan={2}>
                                        <Typography variant="caption" color="text.secondary">
                                          ... and {Object.keys(dataset.columnTypes).length - 10} more columns
                                        </Typography>
                                      </TableCell>
                                    </TableRow>
                                  )}
                                </TableBody>
                              </Table>
                            </TableContainer>
                          </AccordionDetails>
                        </Accordion>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </Box>
            )}
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );
};

export default DatasetUploader;