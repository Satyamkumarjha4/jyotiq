// FrameworkDetail.js - For displaying detailed information about a specific analysis framework
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link as RouterLink } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL } from '../config';

// Material UI imports
import {
  Box,
  Typography,
  Button,
  Stack,
  Chip,
  Container,
  Card,
  CardContent,
  CardHeader,
  CardActions,
  Divider,
  Snackbar,
  Alert,
  CircularProgress,
  IconButton,
  Tooltip,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  List,
  ListItem,
  ListItemText,
  Paper
} from '@mui/material';

// Material UI Icons
import {
  ArrowBack as ArrowBackIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  ExpandMore as ExpandMoreIcon,
  Info as InfoIcon
} from '@mui/icons-material';
import FrameworkComprehensiveView from '../components/FrameworkComprehensiveView';

const FrameworkDetail = ({ isComprehensiveView }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  // State for framework data
  const [framework, setFramework] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Toast state
  const [toast, setToast] = useState({
    open: false,
    message: '',
    severity: 'info'
  });
  
  // Modal state for deletion
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  
  // Handle toast close
  const handleCloseToast = () => {
    setToast({...toast, open: false});
  };
  
  // Show toast notification
  const showToast = (message, severity = 'info') => {
    setToast({
      open: true,
      message,
      severity
    });
  };
  
  // Dialog handlers
  const handleOpenDeleteDialog = () => {
    setDeleteDialogOpen(true);
  };
  
  const handleCloseDeleteDialog = () => {
    setDeleteDialogOpen(false);
  };
  
  // Fetch framework data
  useEffect(() => {
    const fetchFrameworkDetail = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`${API_BASE_URL}/api/frameworks/${id}`);
        setFramework(response.data);
      } catch (err) {
        console.error('Error fetching framework details:', err);
        setError('Failed to load framework details. Please try again later.');
        
        showToast("Failed to fetch framework details.", "error");
      } finally {
        setLoading(false);
      }
    };
    
    fetchFrameworkDetail();
  }, [id]);
  
  // Handle framework deletion
  const handleDelete = async () => {
    try {
      // Send delete request
      await axios.delete(`${API_BASE_URL}/api/frameworks/${id}`);
      
      // Close dialog and show success message
      handleCloseDeleteDialog();
      
      showToast("Framework deleted successfully.", "success");
      
      // Redirect to frameworks list
      navigate('/frameworks');
      
    } catch (err) {
      console.error('Error deleting framework:', err);
      
      showToast("Failed to delete framework.", "error");
    }
  };
  
  // Format array values for display
  const formatArrayValues = (arr) => {
    if (!arr || !Array.isArray(arr) || arr.length === 0) return 'None specified';
    return arr.join(', ');
  };
  
  // Helper function to truncate text
  const truncateText = (text, maxLength = 100) => {
    if (!text) return '';
    return text.length > maxLength ? `${text.substring(0, maxLength)}...` : text;
  };

  // If comprehensive view is enabled, render that instead
  if (isComprehensiveView && framework) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Box sx={{ display: 'flex', mb: 3 }}>
          <Button
            startIcon={<ArrowBackIcon />}
            component={RouterLink}
            to="/frameworks"
            variant="outlined"
          >
            Back to Frameworks
          </Button>
        </Box>
        
        <FrameworkComprehensiveView
          framework={framework}
          planInfo={{ currentPlan: 'A' }}
          ruleConfiguration={{ mode: 'system' }}
        />
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', mb: 3 }}>
        <Button
          startIcon={<ArrowBackIcon />}
          component={RouterLink}
          to="/frameworks"
          variant="outlined"
        >
          Back to Frameworks
        </Button>
        <Box sx={{ flexGrow: 1 }} />
        {framework && (
          <Stack direction="row" spacing={1}>
            <Tooltip title="Edit Framework">
              <IconButton
                color="primary"
                component={RouterLink}
                to={`/frameworks/${id}/edit`}
                aria-label="Edit framework"
              >
                <EditIcon />
              </IconButton>
            </Tooltip>
            <Tooltip title="Delete Framework">
              <IconButton
                color="error"
                onClick={handleOpenDeleteDialog}
                aria-label="Delete framework"
              >
                <DeleteIcon />
              </IconButton>
            </Tooltip>
          </Stack>
        )}
      </Box>
      
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '300px' }}>
          <CircularProgress />
        </Box>
      ) : error ? (
        <Alert severity="error" sx={{ mt: 2 }}>
          {error}
        </Alert>
      ) : framework ? (
        <Stack spacing={3}>
          <Card>
            <CardHeader
              title={
                <Box>
                  <Chip 
                    label={framework.category} 
                    color="secondary" 
                    size="small" 
                    sx={{ mb: 1 }} 
                  />
                  <Typography variant="h5" component="h1">
                    {framework.title}
                  </Typography>
                </Box>
              }
              action={
                framework.sourceRef && (
                  <Chip 
                    color="primary" 
                    label={`Source: ${framework.sourceRef.title || 'Unknown'}`} 
                    size="small"
                    sx={{ mt: 1 }} 
                  />
                )
              }
            />
            <CardContent>
              <Stack spacing={3}>
                <Box>
                  <Typography variant="subtitle1" sx={{ mb: 1 }}>
                    Main Question
                  </Typography>
                  <Typography variant="body1">
                    {framework.mainQuestion}
                  </Typography>
                </Box>
                
                {framework.clientProfile && (
                  <Box>
                    <Typography variant="subtitle1" sx={{ mb: 1 }}>
                      Client Profile
                    </Typography>
                    <Typography variant="body1">
                      {framework.clientProfile}
                    </Typography>
                  </Box>
                )}
                
                <Divider />
                
                <Box>
                  <Typography variant="subtitle1" sx={{ mb: 2 }}>
                    Analysis Steps
                  </Typography>
                  {framework.analysisSteps && framework.analysisSteps.length > 0 ? (
                    <div>
                      {framework.analysisSteps.map((step, index) => (
                        <Accordion key={index} defaultExpanded={index === 0}>
                          <AccordionSummary
                            expandIcon={<ExpandMoreIcon />}
                            aria-controls={`panel${index}-content`}
                            id={`panel${index}-header`}
                            sx={{ bgcolor: 'action.hover' }}
                          >
                            <Typography fontWeight="medium">
                              Step {step.stepNumber || index + 1}: {step.stepTitle || truncateText(step.description, 50)}
                            </Typography>
                          </AccordionSummary>
                          <AccordionDetails>
                            <Stack spacing={2}>
                              <Box>
                                <Typography variant="caption" color="text.secondary">
                                  Description:
                                </Typography>
                                <Typography variant="body2">
                                  {step.description}
                                </Typography>
                              </Box>
                              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3, mt: 1 }}>
                                {step.chartsToExamine && step.chartsToExamine.length > 0 && (
                                  <Box>
                                    <Typography variant="caption" color="text.secondary">
                                      Charts to Examine:
                                    </Typography>
                                    <List dense disablePadding>
                                      {step.chartsToExamine.map((chart, idx) => (
                                        <ListItem key={idx} disablePadding>
                                          <ListItemText primary={`• ${chart}`} />
                                        </ListItem>
                                      ))}
                                    </List>
                                  </Box>
                                )}
                                {step.housesToExamine && step.housesToExamine.length > 0 && (
                                  <Box>
                                    <Typography variant="caption" color="text.secondary">
                                      Houses to Examine:
                                    </Typography>
                                    <List dense disablePadding>
                                      {step.housesToExamine.map((house, idx) => (
                                        <ListItem key={idx} disablePadding>
                                          <ListItemText primary={`• ${house}`} />
                                        </ListItem>
                                      ))}
                                    </List>
                                  </Box>
                                )}
                                {step.planetsToExamine && step.planetsToExamine.length > 0 && (
                                  <Box>
                                    <Typography variant="caption" color="text.secondary">
                                      Planets to Examine:
                                    </Typography>
                                    <List dense disablePadding>
                                      {step.planetsToExamine.map((planet, idx) => (
                                        <ListItem key={idx} disablePadding>
                                          <ListItemText primary={`• ${planet}`} />
                                        </ListItem>
                                      ))}
                                    </List>
                                  </Box>
                                )}
                              </Box>
                              {/* Show all other arrays similarly... */}
                              {step.keyIndicatorsToNote && step.keyIndicatorsToNote.length > 0 && (
                                <Box>
                                  <Typography variant="caption" color="text.secondary">
                                    Key Indicators to Note:
                                  </Typography>
                                  <List dense disablePadding>
                                    {step.keyIndicatorsToNote.map((item, idx) => (
                                      <ListItem key={idx} disablePadding>
                                        <ListItemText primary={`• ${item}`} />
                                      </ListItem>
                                    ))}
                                  </List>
                                </Box>
                              )}
                              {step.potentialInterpretations && step.potentialInterpretations.length > 0 && (
                                <Box>
                                  <Typography variant="caption" color="text.secondary">
                                    Potential Interpretations:
                                  </Typography>
                                  <List dense disablePadding>
                                    {step.potentialInterpretations.map((item, idx) => (
                                      <ListItem key={idx} disablePadding>
                                        <ListItemText primary={`• ${item}`} />
                                      </ListItem>
                                    ))}
                                  </List>
                                </Box>
                              )}
                              {/* Assigned Rules */}
                              {step.rulesToApply && step.rulesToApply.length > 0 && (
                                <Box>
                                  <Typography variant="caption" color="text.secondary">
                                    Assigned Rules:
                                  </Typography>
                                  <List dense disablePadding>
                                    {step.rulesToApply.map((rule, idx) => (
                                      <ListItem key={rule._id || idx} disablePadding>
                                        <ListItemText
                                          primary={
                                            <Box>
                                              <Typography variant="subtitle2">{rule.category} {rule.subCategory && `• ${rule.subCategory}`}</Typography>
                                              <Typography variant="body2">{rule.conditionDescription}</Typography>
                                              <Typography variant="caption" color="text.secondary">
                                                Effect: {rule.effectDescription} | Strength: {rule.probabilityOrStrength}
                                              </Typography>
                                            </Box>
                                          }
                                          secondary={
                                            <Box sx={{ mt: 1, display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                              {rule.chartsConsidered && rule.chartsConsidered.length > 0 && (
                                                <Chip label={`Charts: ${rule.chartsConsidered.join(', ')}`} size="small" color="primary" variant="outlined" />
                                              )}
                                              {rule.housesInvolved && rule.housesInvolved.length > 0 && (
                                                <Chip label={`Houses: ${rule.housesInvolved.join(', ')}`} size="small" color="secondary" variant="outlined" />
                                              )}
                                              {rule.planetsInvolved && rule.planetsInvolved.length > 0 && (
                                                <Chip label={`Planets: ${rule.planetsInvolved.join(', ')}`} size="small" color="success" variant="outlined" />
                                              )}
                                              {rule.tags && rule.tags.length > 0 && rule.tags.slice(0, 5).map((tag, i) => (
                                                <Chip key={i} label={tag} size="small" sx={{ mr: 0.5, mb: 0.5 }} />
                                              ))}
                                            </Box>
                                          }
                                        />
                                      </ListItem>
                                    ))}
                                  </List>
                                </Box>
                              )}
                            </Stack>
                          </AccordionDetails>
                        </Accordion>
                      ))}
                    </div>
                  ) : (
                    <Typography variant="body2">
                      No analysis steps defined for this framework.
                    </Typography>
                  )}
                </Box>
                
                <Divider />
                
                <Box>
                  <Typography variant="subtitle1" sx={{ mb: 1 }}>
                    Tags
                  </Typography>
                  {framework.tags && framework.tags.length > 0 ? (
                    <Stack direction="row" spacing={1} flexWrap="wrap" gap={1}>
                      {framework.tags.map((tag, index) => (
                        <Chip 
                          key={index} 
                          label={tag} 
                          color="primary" 
                          size="small" 
                        />
                      ))}
                    </Stack>
                  ) : (
                    <Typography variant="body2">
                      No tags specified.
                    </Typography>
                  )}
                </Box>
                
                <Divider />
                
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" color="text.secondary">
                    Created: {new Date(framework.createdAt).toLocaleDateString()}
                  </Typography>
                  {framework.updatedAt && framework.updatedAt !== framework.createdAt && (
                    <Typography variant="body2" color="text.secondary">
                      Last Updated: {new Date(framework.updatedAt).toLocaleDateString()}
                    </Typography>
                  )}
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Stack>
      ) : (
        <Alert severity="warning" sx={{ mt: 2 }}>
          Framework not found.
        </Alert>
      )}
      
      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={handleCloseDeleteDialog}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
      >
        <DialogTitle id="alert-dialog-title">
          Confirm Deletion
        </DialogTitle>
        <DialogContent>
          <DialogContentText id="alert-dialog-description">
            Are you sure you want to delete this analysis framework? This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDeleteDialog} color="primary">
            Cancel
          </Button>
          <Button onClick={handleDelete} color="error" autoFocus>
            Delete
          </Button>
        </DialogActions>
      </Dialog>
      
      {/* Toast notification */}
      <Snackbar 
        open={toast.open} 
        autoHideDuration={5000} 
        onClose={handleCloseToast}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert onClose={handleCloseToast} severity={toast.severity}>
          {toast.message}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default FrameworkDetail;