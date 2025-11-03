// RuleDetail.js - Enhanced for comprehensive display of astrology rule details
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link as RouterLink } from 'react-router-dom';
import {
  Box,
  Typography,
  Button,
  Stack,
  Chip,
  Grid,
  Container,
  Paper,
  Divider,
  CircularProgress,
  Alert,
  IconButton,
  Tooltip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  TextField,
  Card,
  CardContent,
  CardHeader,
  Snackbar,
  List,
  ListItem,
  ListItemText,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Badge,
  Tabs,
  Tab
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Info as InfoIcon,
  Timeline as TimelineIcon,
  TrendingUp as TrendingUpIcon,
  Psychology as PsychologyIcon,
  Schedule as ScheduleIcon,
  Star as StarIcon,
  Category as CategoryIcon,
  Analytics as AnalyticsIcon,
  Assessment as AssessmentIcon,
  AccountTree as AccountTreeIcon,
  Speed as SpeedIcon,
  Visibility as VisibilityIcon,
  BookmarkBorder as BookmarkIcon,
  Code as CodeIcon
} from '@mui/icons-material';
import { styled } from '@mui/material/styles';
import axios from 'axios';
import { API_BASE_URL } from '../config';

// Custom styled components
const SectionTitle = styled(Typography)(({ theme }) => ({
  fontWeight: 600,
  marginBottom: theme.spacing(1),
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(1)
}));

const ChipsContainer = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexWrap: 'wrap',
  gap: theme.spacing(0.5)
}));

// Tab panel component
function TabPanel(props) {
  const { children, value, index, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`rule-tabpanel-${index}`}
      aria-labelledby={`rule-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ p: 3 }}>
          {children}
        </Box>
      )}
    </div>
  );
}

const RuleDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  // State for rule data
  const [rule, setRule] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState(0);
  
  // Modal state for editing and deletion
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  
  // State for edit form
  const [editForm, setEditForm] = useState({
    ruleId: '',
    category: '',
    subCategory: '',
    chartsConsidered: [],
    housesInvolved: [],
    planetsInvolved: [],
    karakasInvolved: [],
    yogasInvolved: [],
    dashaContext: [],
    transitContext: [],
    conditionDescription: '',
    effectDescription: '',
    probabilityOrStrength: 'Medium',
    relatedQuestions: [],
    tags: []
  });
  
  // Snackbar state
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'info'
  });

  const strengthOptions = ['Low', 'Medium', 'High', 'Certain', 'Contributory'];
  
  // Fetch rule data
  useEffect(() => {
    const fetchRuleDetail = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`${API_BASE_URL}/api/rules/${id}`);
        const ruleData = response.data;
        setRule(ruleData);
        
        // Initialize edit form
        setEditForm({
          ruleId: ruleData.ruleId || '',
          category: ruleData.category || '',
          subCategory: ruleData.subCategory || '',
          chartsConsidered: ruleData.chartsConsidered || ['D-1'],
          housesInvolved: ruleData.housesInvolved || [],
          planetsInvolved: ruleData.planetsInvolved || [],
          karakasInvolved: ruleData.karakasInvolved || [],
          yogasInvolved: ruleData.yogasInvolved || [],
          dashaContext: ruleData.dashaContext || [],
          transitContext: ruleData.transitContext || [],
          conditionDescription: ruleData.conditionDescription || '',
          effectDescription: ruleData.effectDescription || '',
          probabilityOrStrength: ruleData.probabilityOrStrength || 'Medium',
          relatedQuestions: ruleData.relatedQuestions || [],
          tags: ruleData.tags || []
        });
        
      } catch (err) {
        console.error('Error fetching rule details:', err);
        setError('Failed to load rule details. Please try again later.');
        setSnackbar({
          open: true,
          message: "Failed to fetch rule details.",
          severity: "error"
        });
      } finally {
        setLoading(false);
      }
    };
    
    fetchRuleDetail();
  }, [id]);
  
  // Helper functions
  const handleEditFormChange = (field, value) => {
    setEditForm(prev => ({ ...prev, [field]: value }));
  };
  
  const handleArrayFieldChange = (field, value) => {
    const array = value.split(',').map(item => item.trim()).filter(item => item !== '');
    setEditForm(prev => ({ ...prev, [field]: array }));
  };
  
  const formatArrayForInput = (arr) => {
    if (!arr || !Array.isArray(arr)) return '';
    return arr.join(', ');
  };
  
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

  const renderArrayAsChips = (arr, color = 'primary', size = 'small', variant = 'outlined') => {
    if (!arr || !Array.isArray(arr) || arr.length === 0) {
      return <Typography variant="body2" color="text.secondary">None specified</Typography>;
    }
    
    return (
      <ChipsContainer>
        {arr.map((item, index) => (
          <Chip 
            key={index} 
            label={item} 
            color={color} 
            size={size}
            variant={variant}
          />
        ))}
      </ChipsContainer>
    );
  };

  const renderArrayAsList = (arr, dense = true) => {
    if (!arr || !Array.isArray(arr) || arr.length === 0) {
      return <Typography variant="body2" color="text.secondary">None specified</Typography>;
    }
    
    return (
      <List dense={dense} disablePadding>
        {arr.map((item, idx) => (
          <ListItem key={idx} sx={{ py: 0.5, pl: 0 }}>
            <ListItemText 
              primary={`• ${item}`}
              primaryTypographyProps={{ variant: 'body2' }}
            />
          </ListItem>
        ))}
      </List>
    );
  };
  
  // Event handlers
  const handleEditSubmit = async () => {
    try {
      const response = await axios.put(`${API_BASE_URL}/api/rules/${id}`, editForm);
      setRule(response.data);
      setEditDialogOpen(false);
      setSnackbar({ open: true, message: "Rule updated successfully.", severity: "success" });
    } catch (err) {
      console.error('Error updating rule:', err);
      setSnackbar({ open: true, message: "Failed to update rule.", severity: "error" });
    }
  };
  
  const handleDelete = async () => {
    try {
      await axios.delete(`${API_BASE_URL}/api/rules/${id}`);
      setDeleteDialogOpen(false);
      setSnackbar({ open: true, message: "Rule deleted successfully.", severity: "success" });
      navigate('/rules');
    } catch (err) {
      console.error('Error deleting rule:', err);
      setSnackbar({ open: true, message: "Failed to delete rule.", severity: "error" });
    }
  };
  
  const handleCloseSnackbar = (event, reason) => {
    if (reason === 'clickaway') return;
    setSnackbar({ ...snackbar, open: false });
  };

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  // Loading and error states
  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'center', height: '300px', alignItems: 'center' }}>
          <CircularProgress size={60} />
        </Box>
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>
      </Container>
    );
  }

  if (!rule) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Alert severity="warning" sx={{ mb: 3 }}>Rule not found.</Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <Button
          startIcon={<ArrowBackIcon />}
          component={RouterLink}
          to="/rules"
          variant="outlined"
        >
          Back to Rules
        </Button>
        <Box sx={{ flexGrow: 1 }} />
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Tooltip title="Edit Rule">
            <IconButton color="primary" onClick={() => setEditDialogOpen(true)}>
              <EditIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Delete Rule">
            <IconButton color="error" onClick={() => setDeleteDialogOpen(true)}>
              <DeleteIcon />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* Header Card */}
      <Card sx={{ mb: 3 }}>
        <CardHeader
          title={
            <Box>
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }} flexWrap="wrap">
                <Chip label={rule.category} color="primary" size="small" icon={<CategoryIcon />} />
                {rule.subCategory && (
                  <Chip label={rule.subCategory} color="secondary" size="small" variant="outlined" />
                )}
                <Chip
                  label={`Strength: ${rule.probabilityOrStrength || 'Medium'}`}
                  color={getStrengthColor(rule.probabilityOrStrength)}
                  size="small"
                  icon={<SpeedIcon />}
                />
                {rule.sourceRef && (
                  <Chip 
                    label={`Source: ${rule.sourceRef.title || 'Unknown'}`} 
                    color="info" 
                    size="small"
                    variant="outlined"
                    icon={<BookmarkIcon />}
                  />
                )}
              </Stack>
              <Typography variant="h4" component="h1" gutterBottom>
                {rule.ruleId || 'Unnamed Rule'}
              </Typography>
            </Box>
          }
        />
      </Card>

      {/* Tabbed Content */}
      <Card>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs 
            value={activeTab} 
            onChange={handleTabChange} 
            variant="scrollable"
            scrollButtons="auto"
          >
            <Tab label="Core Rule" icon={<InfoIcon />} iconPosition="start" />
            <Tab label="Astrological Factors" icon={<StarIcon />} iconPosition="start" />
            <Tab label="Timing Context" icon={<ScheduleIcon />} iconPosition="start" />
            <Tab label="Meta & Analytics" icon={<AnalyticsIcon />} iconPosition="start" />
          </Tabs>
        </Box>

        {/* Tab 1: Core Rule */}
        <TabPanel value={activeTab} index={0}>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Paper sx={{ p: 3, bgcolor: 'grey.50' }}>
                <SectionTitle variant="h6">
                  <CodeIcon color="primary" />
                  Rule Description
                </SectionTitle>
                
                <Box sx={{ mb: 3 }}>
                  <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 600, color: 'primary.main' }}>
                    Condition:
                  </Typography>
                  <Typography variant="body1" paragraph sx={{ pl: 2, borderLeft: 3, borderColor: 'primary.light' }}>
                    {rule.conditionDescription}
                  </Typography>
                </Box>
                
                <Box>
                  <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 600, color: 'success.main' }}>
                    Effect/Result:
                  </Typography>
                  <Typography variant="body1" sx={{ pl: 2, borderLeft: 3, borderColor: 'success.light' }}>
                    {rule.effectDescription}
                  </Typography>
                </Box>
              </Paper>
            </Grid>

            {/* Structured Condition */}
            {rule.structuredCondition && (
              <Grid item xs={12}>
                <Card variant="outlined">
                  <CardHeader
                    title="Structured Condition"
                    titleTypographyProps={{ variant: 'h6' }}
                    avatar={<CodeIcon color="secondary" />}
                  />
                  <CardContent>
                    <Paper sx={{ p: 2, bgcolor: 'grey.100' }}>
                      <Typography variant="body2" component="pre" sx={{ fontFamily: 'monospace', whiteSpace: 'pre-wrap' }}>
                        {typeof rule.structuredCondition === 'object' 
                          ? JSON.stringify(rule.structuredCondition, null, 2)
                          : rule.structuredCondition
                        }
                      </Typography>
                    </Paper>
                  </CardContent>
                </Card>
              </Grid>
            )}

            {/* Related Questions */}
            <Grid item xs={12}>
              <Card variant="outlined">
                <CardHeader
                  title="Related Questions"
                  titleTypographyProps={{ variant: 'h6' }}
                  avatar={<PsychologyIcon color="warning" />}
                />
                <CardContent>
                  {rule.relatedQuestions && rule.relatedQuestions.length > 0 ? (
                    renderArrayAsList(rule.relatedQuestions)
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      No related questions specified.
                    </Typography>
                  )}
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </TabPanel>

        {/* Tab 2: Astrological Factors */}
        <TabPanel value={activeTab} index={1}>
          <Grid container spacing={3}>
            {/* Charts */}
            <Grid item xs={12} md={6}>
              <Card variant="outlined" sx={{ height: '100%' }}>
                <CardHeader
                  title="Charts Considered"
                  titleTypographyProps={{ variant: 'h6' }}
                  avatar={<VisibilityIcon color="info" />}
                />
                <CardContent>
                  {renderArrayAsChips(rule.chartsConsidered, 'info', 'small')}
                </CardContent>
              </Card>
            </Grid>

            {/* Houses */}
            <Grid item xs={12} md={6}>
              <Card variant="outlined" sx={{ height: '100%' }}>
                <CardHeader
                  title="Houses Involved"
                  titleTypographyProps={{ variant: 'h6' }}
                  avatar={
                    <Badge badgeContent={rule.housesInvolved?.length || 0} color="primary">
                      <AccountTreeIcon color="primary" />
                    </Badge>
                  }
                />
                <CardContent>
                  {renderArrayAsChips(rule.housesInvolved, 'primary', 'small', 'outlined')}
                </CardContent>
              </Card>
            </Grid>

            {/* Planets */}
            <Grid item xs={12} md={6}>
              <Card variant="outlined" sx={{ height: '100%' }}>
                <CardHeader
                  title="Planets Involved"
                  titleTypographyProps={{ variant: 'h6' }}
                  avatar={
                    <Badge badgeContent={rule.planetsInvolved?.length || 0} color="secondary">
                      <StarIcon color="secondary" />
                    </Badge>
                  }
                />
                <CardContent>
                  {renderArrayAsChips(rule.planetsInvolved, 'secondary', 'small', 'outlined')}
                </CardContent>
              </Card>
            </Grid>

            {/* Karakas */}
            <Grid item xs={12} md={6}>
              <Card variant="outlined" sx={{ height: '100%' }}>
                <CardHeader
                  title="Karakas Involved"
                  titleTypographyProps={{ variant: 'h6' }}
                  avatar={
                    <Badge badgeContent={rule.karakasInvolved?.length || 0} color="warning">
                      <TrendingUpIcon color="warning" />
                    </Badge>
                  }
                />
                <CardContent>
                  {renderArrayAsChips(rule.karakasInvolved, 'warning', 'small')}
                </CardContent>
              </Card>
            </Grid>

            {/* Yogas */}
            <Grid item xs={12}>
              <Card variant="outlined">
                <CardHeader
                  title="Yogas Involved"
                  titleTypographyProps={{ variant: 'h6' }}
                  avatar={
                    <Badge badgeContent={rule.yogasInvolved?.length || 0} color="success">
                      <AssessmentIcon color="success" />
                    </Badge>
                  }
                />
                <CardContent>
                  {renderArrayAsChips(rule.yogasInvolved, 'success', 'small')}
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </TabPanel>

        {/* Tab 3: Timing Context */}
        <TabPanel value={activeTab} index={2}>
          <Grid container spacing={3}>
            {/* Dasha Context */}
            <Grid item xs={12} md={6}>
              <Card variant="outlined" sx={{ height: '100%' }}>
                <CardHeader
                  title="Dasha Context"
                  titleTypographyProps={{ variant: 'h6' }}
                  avatar={
                    <Badge badgeContent={rule.dashaContext?.length || 0} color="primary">
                      <TimelineIcon color="primary" />
                    </Badge>
                  }
                />
                <CardContent>
                  {rule.dashaContext && rule.dashaContext.length > 0 ? (
                    renderArrayAsList(rule.dashaContext)
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      No dasha context specified
                    </Typography>
                  )}
                </CardContent>
              </Card>
            </Grid>

            {/* Transit Context */}
            <Grid item xs={12} md={6}>
              <Card variant="outlined" sx={{ height: '100%' }}>
                <CardHeader
                  title="Transit Context"
                  titleTypographyProps={{ variant: 'h6' }}
                  avatar={
                    <Badge badgeContent={rule.transitContext?.length || 0} color="warning">
                      <TrendingUpIcon color="warning" />
                    </Badge>
                  }
                />
                <CardContent>
                  {rule.transitContext && rule.transitContext.length > 0 ? (
                    renderArrayAsList(rule.transitContext)
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      No transit context specified
                    </Typography>
                  )}
                </CardContent>
              </Card>
            </Grid>

            {/* Timing Summary */}
            {((rule.dashaContext && rule.dashaContext.length > 0) || 
              (rule.transitContext && rule.transitContext.length > 0)) && (
              <Grid item xs={12}>
                <Paper sx={{ p: 3, bgcolor: 'info.50', border: 1, borderColor: 'info.200' }}>
                  <Typography variant="h6" gutterBottom color="info.main">
                    <ScheduleIcon sx={{ verticalAlign: 'middle', mr: 1 }} />
                    Timing Summary
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    This rule involves {rule.dashaContext?.length || 0} dasha considerations and {rule.transitContext?.length || 0} transit factors for timing analysis.
                  </Typography>
                </Paper>
              </Grid>
            )}
          </Grid>
        </TabPanel>

        {/* Tab 4: Meta & Analytics */}
        <TabPanel value={activeTab} index={3}>
          <Grid container spacing={3}>
            {/* Tags */}
            <Grid item xs={12} md={6}>
              <Card variant="outlined">
                <CardHeader
                  title="Tags"
                  titleTypographyProps={{ variant: 'h6' }}
                  avatar={
                    <Badge badgeContent={rule.tags?.length || 0} color="primary">
                      <BookmarkIcon color="primary" />
                    </Badge>
                  }
                />
                <CardContent>
                  {renderArrayAsChips(rule.tags, 'primary', 'small', 'outlined')}
                </CardContent>
              </Card>
            </Grid>

            {/* Validation Metrics */}
            <Grid item xs={12} md={6}>
              <Card variant="outlined">
                <CardHeader
                  title="Validation Metrics"
                  titleTypographyProps={{ variant: 'h6' }}
                  avatar={<AnalyticsIcon color="success" />}
                />
                <CardContent>
                  {rule.validationMetrics ? (
                    <Stack spacing={1}>
                      <Typography variant="body2">
                        <strong>Cases Applied:</strong> {rule.validationMetrics.casesApplied || 'N/A'}
                      </Typography>
                      <Typography variant="body2">
                        <strong>Accuracy:</strong> {rule.validationMetrics.accuracy || 'N/A'}
                      </Typography>
                      {rule.validationMetrics.notes && (
                        <Typography variant="body2">
                          <strong>Notes:</strong> {rule.validationMetrics.notes}
                        </Typography>
                      )}
                    </Stack>
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      No validation metrics available
                    </Typography>
                  )}
                </CardContent>
              </Card>
            </Grid>

            {/* Source Information */}
            {rule.sourceRef && (
              <Grid item xs={12}>
                <Card variant="outlined">
                  <CardHeader
                    title="Source Information"
                    titleTypographyProps={{ variant: 'h6' }}
                    avatar={<InfoIcon color="info" />}
                  />
                  <CardContent>
                    <Grid container spacing={2}>
                      <Grid item xs={12} sm={6}>
                        <Typography variant="body2">
                          <strong>Title:</strong> {rule.sourceRef.title || 'Unknown'}
                        </Typography>
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <Typography variant="body2">
                          <strong>Type:</strong> {rule.sourceRef.sourceType || 'Unknown'}
                        </Typography>
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <Typography variant="body2">
                          <strong>Confidence Level:</strong> {rule.sourceRef.confidenceLevel || 'Unknown'}
                        </Typography>
                      </Grid>
                    </Grid>
                  </CardContent>
                </Card>
              </Grid>
            )}

            {/* Metadata */}
            <Grid item xs={12}>
              <Card variant="outlined">
                <CardHeader
                  title="Rule Metadata"
                  titleTypographyProps={{ variant: 'h6' }}
                  avatar={<TimelineIcon color="secondary" />}
                />
                <CardContent>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="body2">
                        <strong>Created:</strong> {new Date(rule.createdAt).toLocaleDateString('en-IN', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </Typography>
                    </Grid>
                    {rule.updatedAt && rule.updatedAt !== rule.createdAt && (
                      <Grid item xs={12} sm={6}>
                        <Typography variant="body2">
                          <strong>Last Updated:</strong> {new Date(rule.updatedAt).toLocaleDateString('en-IN', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </Typography>
                      </Grid>
                    )}
                    <Grid item xs={12} sm={6}>
                      <Typography variant="body2">
                        <strong>Rule ID:</strong> {rule._id}
                      </Typography>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </TabPanel>
      </Card>

      {/* Edit Dialog */}
      <Dialog open={editDialogOpen} onClose={() => setEditDialogOpen(false)} maxWidth="lg" fullWidth>
        <DialogTitle>Edit Astrology Rule</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={3}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Rule ID"
                  fullWidth
                  value={editForm.ruleId}
                  onChange={(e) => handleEditFormChange('ruleId', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Probability/Strength</InputLabel>
                  <Select
                    value={editForm.probabilityOrStrength}
                    label="Probability/Strength"
                    onChange={(e) => handleEditFormChange('probabilityOrStrength', e.target.value)}
                  >
                    {strengthOptions.map(option => (
                      <MenuItem key={option} value={option}>{option}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
            
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Category"
                  fullWidth
                  value={editForm.category}
                  onChange={(e) => handleEditFormChange('category', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Subcategory"
                  fullWidth
                  value={editForm.subCategory}
                  onChange={(e) => handleEditFormChange('subCategory', e.target.value)}
                />
              </Grid>
            </Grid>
            
            <TextField
              label="Charts Considered"
              fullWidth
              value={formatArrayForInput(editForm.chartsConsidered)}
              onChange={(e) => handleArrayFieldChange('chartsConsidered', e.target.value)}
              helperText="Comma-separated list (e.g., 'D-1, D-9, Chandra Kundali')"
            />
            
            <TextField
              label="Condition Description"
              fullWidth
              multiline
              rows={3}
              value={editForm.conditionDescription}
              onChange={(e) => handleEditFormChange('conditionDescription', e.target.value)}
            />
            
            <TextField
              label="Effect Description"
              fullWidth
              multiline
              rows={3}
              value={editForm.effectDescription}
              onChange={(e) => handleEditFormChange('effectDescription', e.target.value)}
            />
            
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Houses Involved"
                  fullWidth
                  value={formatArrayForInput(editForm.housesInvolved)}
                  onChange={(e) => handleArrayFieldChange('housesInvolved', e.target.value)}
                  helperText="Comma-separated list (e.g., '1, 7, 11')"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Planets Involved"
                  fullWidth
                  value={formatArrayForInput(editForm.planetsInvolved)}
                  onChange={(e) => handleArrayFieldChange('planetsInvolved', e.target.value)}
                  helperText="Comma-separated list (e.g., 'Rahu, Ketu, Venus')"
                />
              </Grid>
            </Grid>
            
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Karakas Involved"
                  fullWidth
                  value={formatArrayForInput(editForm.karakasInvolved)}
                  onChange={(e) => handleArrayFieldChange('karakasInvolved', e.target.value)}
                  helperText="Comma-separated list (e.g., 'Atmakaraka, Darakaraka')"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Yogas Involved"
                  fullWidth
                  value={formatArrayForInput(editForm.yogasInvolved)}
                 onChange={(e) => handleArrayFieldChange('yogasInvolved', e.target.value)}
                 helperText="Comma-separated list (e.g., 'Gajakesari Yoga, Raj Yoga')"
               />
             </Grid>
           </Grid>
           
           <TextField
             label="Dasha Context"
             fullWidth
             multiline
             rows={2}
             value={formatArrayForInput(editForm.dashaContext)}
             onChange={(e) => handleArrayFieldChange('dashaContext', e.target.value)}
             helperText="Comma-separated list or one per line"
           />
           
           <TextField
             label="Transit Context"
             fullWidth
             multiline
             rows={2}
             value={formatArrayForInput(editForm.transitContext)}
             onChange={(e) => handleArrayFieldChange('transitContext', e.target.value)}
             helperText="Comma-separated list or one per line"
           />
           
           <TextField
             label="Related Questions"
             fullWidth
             multiline
             rows={3}
             value={formatArrayForInput(editForm.relatedQuestions)}
             onChange={(e) => handleArrayFieldChange('relatedQuestions', e.target.value)}
             helperText="One question per line or comma-separated"
           />
           
           <TextField
             label="Tags"
             fullWidth
             value={formatArrayForInput(editForm.tags)}
             onChange={(e) => handleArrayFieldChange('tags', e.target.value)}
             helperText="Comma-separated list (e.g., 'marriage, transit, rahu')"
           />
         </Stack>
       </DialogContent>
       <DialogActions>
         <Button onClick={() => setEditDialogOpen(false)}>Cancel</Button>
         <Button variant="contained" color="primary" onClick={handleEditSubmit}>
           Save Changes
         </Button>
       </DialogActions>
     </Dialog>
     
     {/* Delete Confirmation Dialog */}
     <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
       <DialogTitle>Confirm Deletion</DialogTitle>
       <DialogContent>
         <DialogContentText>
           Are you sure you want to delete this astrology rule? This action cannot be undone.
           <br /><br />
           <strong>Rule:</strong> {rule.ruleId} - {rule.category}
         </DialogContentText>
       </DialogContent>
       <DialogActions>
         <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
         <Button variant="contained" color="error" onClick={handleDelete}>
           Delete Rule
         </Button>
       </DialogActions>
     </Dialog>
     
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

export default RuleDetail;