// ProcessedRulesList.jsx - Shows rules extracted from current processing session
import React, { useState, useEffect } from 'react';
import { Link as RouterLink, useSearchParams } from 'react-router-dom';
import {
  Box,
  Typography,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  Button,
  Stack,
  Container,
  Paper,
  Card,
  CardContent,
  CardHeader,
  Chip,
  IconButton,
  Tooltip,
  CircularProgress,
  Alert,
  Snackbar,
  TableContainer,
  Badge,
  Divider
} from '@mui/material';
import {
  Visibility as ViewIcon,
  ArrowBack as ArrowBackIcon,
  Psychology as PsychologyIcon,
  Schedule as ScheduleIcon,
  TrendingUp as TrendingUpIcon,
  CheckCircle as CheckCircleIcon
} from '@mui/icons-material';
import { styled } from '@mui/material/styles';
import axios from 'axios';
import { API_BASE_URL } from '../config';

const StyledTableRow = styled(TableRow)(({ theme }) => ({
  '&:hover': {
    backgroundColor: theme.palette.action.hover,
  },
}));

const CategoryChip = styled(Chip)(({ theme }) => ({
  marginBottom: theme.spacing(0.5)
}));

const ProcessedRulesList = () => {
  const [searchParams] = useSearchParams();
  const ruleIds = searchParams.get('ids')?.split(',') || [];
  const submissionId = searchParams.get('submissionId');
  
  const [rules, setRules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'info'
  });

  // Fetch rules by IDs
  const fetchProcessedRules = async () => {
    if (!ruleIds.length) {
      setError('No rule IDs provided');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      
      // Fetch rules by IDs
      const response = await axios.post(`${API_BASE_URL}/api/rules/by-ids`, {
        ids: ruleIds
      });
      
      setRules(response.data.rules || []);
      
    } catch (err) {
      console.error('Error fetching processed rules:', err);
      setError('Failed to load processed rules. Please try again later.');
      
      setSnackbar({
        open: true,
        message: "Failed to fetch processed rules.",
        severity: "error"
      });
      
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProcessedRules();
  }, []);

  // Function to truncate text
  const truncateText = (text, maxLength = 100) => {
    if (!text) return '';
    return text.length > maxLength ? `${text.substring(0, maxLength)}...` : text;
  };
  
  // Function to format array values for display
  const formatArrayValues = (arr, maxItems = 3) => {
    if (!arr || !Array.isArray(arr) || arr.length === 0) return '-';
    
    if (arr.length <= maxItems) {
      return arr.join(', ');
    }
    
    return `${arr.slice(0, maxItems).join(', ')} (+${arr.length - maxItems} more)`;
  };
  
  // Get strength color
  const getStrengthColor = (strength) => {
    switch (strength?.toLowerCase()) {
      case 'high':
      case 'certain':
        return 'success';
      case 'medium':
        return 'primary';
      case 'low':
      case 'contributory':
        return 'warning';
      default:
        return 'default';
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
    <Container maxWidth="xl" sx={{ py: 4 }}>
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
          Processed Astrological Rules
        </Typography>
        <Box sx={{ flexGrow: 1 }} />
        <Badge badgeContent={rules.length} color="primary">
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
                {rules.length}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Rules Extracted
              </Typography>
            </Box>
            <Divider orientation="vertical" flexItem />
            <Box>
              <Typography variant="body1">
                These rules were successfully extracted and processed from your submitted astrological text.
              </Typography>
            </Box>
          </Stack>
        </CardContent>
      </Card>
      
      {/* Results */}
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '300px' }}>
          <CircularProgress size={60} />
        </Box>
      ) : error ? (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      ) : (
        <>
          <Card>
            <CardHeader title={`Extracted Rules (${rules.length})`} />
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow sx={{ backgroundColor: 'action.hover' }}>
                    <TableCell>Rule Info</TableCell>
                    <TableCell>Astrological Factors</TableCell>
                    <TableCell>Condition & Effect</TableCell>
                    <TableCell>Timing Context</TableCell>
                    <TableCell>Tags</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {rules.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                        <Typography variant="h6" gutterBottom>
                          No rules found
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          The processed rules could not be loaded
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    rules.map((rule) => (
                      <StyledTableRow key={rule._id}>
                        {/* Rule Info */}
                        <TableCell sx={{ minWidth: 200 }}>
                          <Typography variant="body1" fontWeight="medium" gutterBottom>
                            {rule.ruleId || 'Unnamed Rule'}
                          </Typography>
                          <CategoryChip 
                            label={rule.category} 
                            color="primary" 
                            size="small"
                          />
                          {rule.subCategory && (
                            <CategoryChip 
                              label={rule.subCategory} 
                              color="secondary" 
                              size="small"
                              variant="outlined"
                            />
                          )}
                          <Box sx={{ mt: 1 }}>
                            <Chip
                              label={`${rule.probabilityOrStrength || 'Medium'}`}
                              color={getStrengthColor(rule.probabilityOrStrength)}
                              size="small"
                            />
                          </Box>
                        </TableCell>
                        
                        {/* Astrological Factors */}
                        <TableCell sx={{ minWidth: 220 }}>
                          {rule.chartsConsidered && rule.chartsConsidered.length > 0 && (
                            <Typography variant="body2" sx={{ mb: 0.5 }}>
                              <Typography variant="body2" component="span" fontWeight="medium">
                                Charts:
                              </Typography>{' '}
                              {formatArrayValues(rule.chartsConsidered, 2)}
                            </Typography>
                          )}
                          {rule.housesInvolved && rule.housesInvolved.length > 0 && (
                            <Typography variant="body2" sx={{ mb: 0.5 }}>
                              <Typography variant="body2" component="span" fontWeight="medium">
                                Houses:
                              </Typography>{' '}
                              {formatArrayValues(rule.housesInvolved, 3)}
                            </Typography>
                          )}
                          {rule.planetsInvolved && rule.planetsInvolved.length > 0 && (
                            <Typography variant="body2" sx={{ mb: 0.5 }}>
                              <Typography variant="body2" component="span" fontWeight="medium">
                                Planets:
                              </Typography>{' '}
                              {formatArrayValues(rule.planetsInvolved, 3)}
                            </Typography>
                          )}
                          {rule.karakasInvolved && rule.karakasInvolved.length > 0 && (
                            <Typography variant="body2" sx={{ mb: 0.5 }}>
                              <Typography variant="body2" component="span" fontWeight="medium">
                                Karakas:
                              </Typography>{' '}
                              {formatArrayValues(rule.karakasInvolved, 2)}
                            </Typography>
                          )}
                          {rule.yogasInvolved && rule.yogasInvolved.length > 0 && (
                            <Typography variant="body2">
                              <Typography variant="body2" component="span" fontWeight="medium">
                                Yogas:
                              </Typography>{' '}
                              {formatArrayValues(rule.yogasInvolved, 2)}
                            </Typography>
                          )}
                        </TableCell>
                        
                        {/* Condition & Effect */}
                        <TableCell sx={{ minWidth: 300 }}>
                          <Typography variant="body2" sx={{ mb: 1 }}>
                            <Typography variant="body2" component="span" fontWeight="medium">
                              Condition:
                            </Typography>{' '}
                            {truncateText(rule.conditionDescription, 80)}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            <Typography variant="body2" component="span" fontWeight="medium">
                              Effect:
                            </Typography>{' '}
                            {truncateText(rule.effectDescription, 80)}
                          </Typography>
                        </TableCell>
                        
                        {/* Timing Context */}
                        <TableCell sx={{ minWidth: 180 }}>
                          {rule.dashaContext && rule.dashaContext.length > 0 && (
                            <Box sx={{ mb: 1 }}>
                              <Typography variant="caption" fontWeight="medium" display="block">
                                <ScheduleIcon sx={{ fontSize: 14, verticalAlign: 'middle', mr: 0.5 }} />
                                Dasha:
                              </Typography>
                              <Typography variant="body2">
                                {truncateText(rule.dashaContext[0], 50)}
                                {rule.dashaContext.length > 1 && ` (+${rule.dashaContext.length - 1} more)`}
                              </Typography>
                            </Box>
                          )}
                          {rule.transitContext && rule.transitContext.length > 0 && (
                            <Box>
                              <Typography variant="caption" fontWeight="medium" display="block">
                                <TrendingUpIcon sx={{ fontSize: 14, verticalAlign: 'middle', mr: 0.5 }} />
                                Transit:
                              </Typography>
                              <Typography variant="body2">
                                {truncateText(rule.transitContext[0], 50)}
                                {rule.transitContext.length > 1 && ` (+${rule.transitContext.length - 1} more)`}
                              </Typography>
                            </Box>
                          )}
                          {(!rule.dashaContext || rule.dashaContext.length === 0) && 
                           (!rule.transitContext || rule.transitContext.length === 0) && (
                            <Typography variant="body2" color="text.secondary">
                              No timing context
                            </Typography>
                          )}
                        </TableCell>
                        
                        {/* Tags */}
                        <TableCell sx={{ minWidth: 150 }}>
                          <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap sx={{ gap: 0.5 }}>
                            {rule.tags && rule.tags.slice(0, 3).map((tag, index) => (
                              <Chip
                                key={index}
                                label={tag}
                                size="small"
                                color="primary"
                                variant="outlined"
                              />
                            ))}
                            {rule.tags && rule.tags.length > 3 && (
                              <Chip
                                label={`+${rule.tags.length - 3}`}
                                size="small"
                                variant="outlined"
                                color="default"
                              />
                            )}
                          </Stack>
                        </TableCell>
                        
                        {/* Actions */}
                        <TableCell>
                          <Tooltip title="View Details">
                            <IconButton
                              aria-label="View details"
                              size="small"
                              component={RouterLink}
                              to={`/rules/${rule._id}`}
                              color="primary"
                            >
                              <ViewIcon />
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                      </StyledTableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Card>
          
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
              to="/rules"
            >
              View All Rules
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

export default ProcessedRulesList;