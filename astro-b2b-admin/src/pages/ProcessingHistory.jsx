// ProcessingHistory.jsx - Shows history of processed texts with quick access to results
import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Stack,
  Card,
  CardContent,
  CardActions,
  Chip,
  CircularProgress,
  Alert,
  Divider,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Badge,
  Pagination,
  Select,
  MenuItem,
  FormControl,
  InputLabel
} from '@mui/material';
import {
  ExpandMore as ExpandMoreIcon,
  Visibility as ViewIcon,
  Schedule as ScheduleIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  Pending as PendingIcon,
  Refresh as RefreshIcon
} from '@mui/icons-material';
import { styled } from '@mui/material/styles';
import axios from 'axios';
import { API_BASE_URL } from '../config';

const StatusChip = styled(Chip)(({ theme, status }) => {
  const getStatusColor = () => {
    switch (status) {
      case 'processed': return { bgcolor: theme.palette.success.light, color: theme.palette.success.contrastText };
      case 'processing': return { bgcolor: theme.palette.warning.light, color: theme.palette.warning.contrastText };
      case 'failed': return { bgcolor: theme.palette.error.light, color: theme.palette.error.contrastText };
      case 'pending': return { bgcolor: theme.palette.info.light, color: theme.palette.info.contrastText };
      default: return { bgcolor: theme.palette.grey[300], color: theme.palette.grey[700] };
    }
  };
  
  return {
    ...getStatusColor(),
    fontWeight: 600,
    textTransform: 'capitalize'
  };
});

const ContentPreview = styled(Typography)(({ theme }) => ({
  backgroundColor: theme.palette.grey[50],
  padding: theme.spacing(1.5),
  borderRadius: theme.spacing(1),
  border: `1px solid ${theme.palette.grey[200]}`,
  fontFamily: 'monospace',
  fontSize: '0.875rem',
  maxHeight: '120px',
  overflow: 'auto'
}));

const PaginationContainer = styled(Box)(({ theme }) => ({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginTop: theme.spacing(3),
  marginBottom: theme.spacing(2),
  flexWrap: 'wrap',
  gap: theme.spacing(2),
  [theme.breakpoints.down('sm')]: {
    flexDirection: 'column',
    alignItems: 'stretch'
  }
}));

const ProcessingHistory = () => {
  const [processedTexts, setProcessedTexts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedItem, setExpandedItem] = useState(null);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [totalItems, setTotalItems] = useState(0);

  // Fetch processing history with pagination
  const fetchProcessingHistory = async (page = 1, limit = itemsPerPage) => {
    try {
      setLoading(true);
      
      // Get all raw input data with their processing status
      const response = await axios.get(`${API_BASE_URL}/api/raw-input/history`, {
        params: {
          page,
          limit,
          sortBy: 'createdAt',
          sortOrder: 'desc'
        }
      });
      
      if (response.data.pagination) {
        // If API supports pagination
        setProcessedTexts(response.data.data || []);
        setTotalItems(response.data.pagination.total || 0);
      } else {
        // If API doesn't support pagination, handle client-side
        const allData = response.data.data || [];
        setTotalItems(allData.length);
        
        // Calculate pagination on client side
        const startIndex = (page - 1) * limit;
        const endIndex = startIndex + limit;
        const paginatedData = allData.slice(startIndex, endIndex);
        setProcessedTexts(paginatedData);
      }
      
    } catch (err) {
      console.error('Error fetching processing history:', err);
      setError('Failed to load processing history');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProcessingHistory(currentPage, itemsPerPage);
  }, [currentPage, itemsPerPage]);

  // Handle page change
  const handlePageChange = (event, newPage) => {
    setCurrentPage(newPage);
    setExpandedItem(null); // Close any expanded items when changing pages
  };

  // Handle items per page change
  const handleItemsPerPageChange = (event) => {
    const newItemsPerPage = event.target.value;
    setItemsPerPage(newItemsPerPage);
    setCurrentPage(1); // Reset to first page when changing items per page
    setExpandedItem(null); // Close any expanded items
  };

  // Handle accordion expansion
  const handleAccordionChange = (itemId) => (event, isExpanded) => {
    setExpandedItem(isExpanded ? itemId : null);
  };

  // Get status icon
  const getStatusIcon = (status) => {
    switch (status) {
      case 'processed': return <CheckCircleIcon color="success" />;
      case 'processing': return <RefreshIcon color="warning" />;
      case 'failed': return <ErrorIcon color="error" />;
      case 'pending': return <PendingIcon color="info" />;
      default: return <ScheduleIcon color="disabled" />;
    }
  };

  // Truncate text for preview
  const truncateText = (text, maxLength = 200) => {
    if (!text) return '';
    return text.length > maxLength ? `${text.substring(0, maxLength)}...` : text;
  };

  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Calculate total pages
  const totalPages = Math.ceil(totalItems / itemsPerPage);

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" sx={{ py: 3 }}>
        <CircularProgress size={40} />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ mb: 2 }}>
        {error}
        <Button size="small" onClick={() => fetchProcessingHistory(currentPage, itemsPerPage)} sx={{ ml: 2 }}>
          Retry
        </Button>
      </Alert>
    );
  }

  if (totalItems === 0) {
    return (
      <Box textAlign="center" sx={{ py: 4 }}>
        <Typography variant="body1" color="text.secondary" gutterBottom>
          No processed texts found
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Start by adding some astrological content to process
        </Typography>
      </Box>
    );
  }

  return (
    <Box>
      {/* Results summary */}
      <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Typography variant="body2" color="text.secondary">
          Showing {((currentPage - 1) * itemsPerPage) + 1}-{Math.min(currentPage * itemsPerPage, totalItems)} of {totalItems} items
        </Typography>
        
        <FormControl size="small" sx={{ minWidth: 120 }}>
          <InputLabel>Items per page</InputLabel>
          <Select
            value={itemsPerPage}
            label="Items per page"
            onChange={handleItemsPerPageChange}
          >
            <MenuItem value={5}>5</MenuItem>
            <MenuItem value={10}>10</MenuItem>
            <MenuItem value={20}>20</MenuItem>
            <MenuItem value={50}>50</MenuItem>
          </Select>
        </FormControl>
      </Box>

      {/* Processing history items */}
      <Stack spacing={2}>
        {processedTexts.map((item) => (
          <Accordion
            key={item._id}
            expanded={expandedItem === item._id}
            onChange={handleAccordionChange(item._id)}
            elevation={1}
          >
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Box sx={{ display: 'flex', alignItems: 'center', width: '100%', pr: 2 }}>
                <Box sx={{ mr: 2 }}>
                  {getStatusIcon(item.processedStatus)}
                </Box>
                
                <Box sx={{ flex: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 0.5 }}>
                    <Typography variant="subtitle1" fontWeight="medium">
                      {item.title || `Submission ${item._id.slice(-6)}`}
                    </Typography>
                    <StatusChip 
                      label={item.processedStatus} 
                      size="small" 
                      status={item.processedStatus}
                    />
                    {item.processedStatus === 'processed' && (
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        {item.extractedRules && item.extractedRules.length > 0 && (
                          <Badge badgeContent={item.extractedRules.length} color="primary">
                            <Chip label="Rules" size="small" variant="outlined" />
                          </Badge>
                        )}
                        {item.extractedFrameworks && item.extractedFrameworks.length > 0 && (
                          <Badge badgeContent={item.extractedFrameworks.length} color="secondary">
                            <Chip label="Frameworks" size="small" variant="outlined" />
                          </Badge>
                        )}
                      </Box>
                    )}
                  </Box>
                  
                  <Typography variant="body2" color="text.secondary">
                    {truncateText(item.content, 120)}
                  </Typography>
                  
                  <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                    Created: {formatDate(item.createdAt)}
                    {item.processedAt && ` • Processed: ${formatDate(item.processedAt)}`}
                  </Typography>
                </Box>
              </Box>
            </AccordionSummary>
            
            <AccordionDetails>
              <Stack spacing={2}>
                {/* Full content preview */}
                <Box>
                  <Typography variant="subtitle2" gutterBottom>
                    Original Content:
                  </Typography>
                  <ContentPreview variant="body2">
                    {item.content}
                  </ContentPreview>
                </Box>

                {/* Processing notes */}
                {item.processingNotes && (
                  <Box>
                    <Typography variant="subtitle2" gutterBottom>
                      Processing Notes:
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {item.processingNotes}
                    </Typography>
                  </Box>
                )}

                <Divider />

                {/* Action buttons */}
                <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                  {item.processedStatus === 'processed' && (
                    <>
                      {item.extractedRules && item.extractedRules.length > 0 && (
                        <Button
                          variant="contained"
                          color="primary"
                          size="small"
                          startIcon={<ViewIcon />}
                          onClick={() => {
                            const ruleIds = item.extractedRules.join(',');
                            window.open(`/processed-rules?ids=${ruleIds}&submissionId=${item._id}`, '_blank');
                          }}
                        >
                          View {item.extractedRules.length} Rule{item.extractedRules.length !== 1 ? 's' : ''}
                        </Button>
                      )}
                      
                      {item.extractedFrameworks && item.extractedFrameworks.length > 0 && (
                        <Button
                          variant="contained"
                          color="secondary"
                          size="small"
                          startIcon={<ViewIcon />}
                          onClick={() => {
                            const frameworkIds = item.extractedFrameworks.join(',');
                            window.open(`/processed-frameworks?ids=${frameworkIds}&submissionId=${item._id}`, '_blank');
                          }}
                        >
                          View {item.extractedFrameworks.length} Framework{item.extractedFrameworks.length !== 1 ? 's' : ''}
                        </Button>
                      )}
                      
                      {(!item.extractedRules || item.extractedRules.length === 0) && 
                       (!item.extractedFrameworks || item.extractedFrameworks.length === 0) && (
                        <Typography variant="body2" color="text.secondary">
                          No rules or frameworks were extracted from this text
                        </Typography>
                      )}
                    </>
                  )}
                  
                  {item.processedStatus === 'failed' && (
                    <Button
                      variant="outlined"
                      color="error"
                      size="small"
                      onClick={() => {
                        // Could implement retry logic here
                        console.log('Retry processing for:', item._id);
                      }}
                    >
                      Retry Processing
                    </Button>
                  )}
                  
                  {(item.processedStatus === 'pending' || item.processedStatus === 'processing') && (
                    <Typography variant="body2" color="text.secondary">
                      Processing in progress... Please check back later.
                    </Typography>
                  )}
                </Box>
              </Stack>
            </AccordionDetails>
          </Accordion>
        ))}
      </Stack>

      {/* Pagination controls */}
      {totalPages > 1 && (
        <PaginationContainer>
          <Typography variant="body2" color="text.secondary">
            Page {currentPage} of {totalPages}
          </Typography>
          
          <Pagination
            count={totalPages}
            page={currentPage}
            onChange={handlePageChange}
            color="primary"
            shape="rounded"
            showFirstButton
            showLastButton
            siblingCount={1}
            boundaryCount={1}
          />
        </PaginationContainer>
      )}
    </Box>
  );
};

export default ProcessingHistory;