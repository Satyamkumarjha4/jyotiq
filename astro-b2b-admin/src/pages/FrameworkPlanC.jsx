// FrameworkPlanC.jsx - Plan C specific framework interface with custom rules and hybrid toggle
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Paper,
  Typography,
  Button,
  Chip,
  Switch,
  FormControlLabel,
  FormControl,
  FormLabel,
  RadioGroup,
  Radio,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  Card,
  CardContent,
  Grid,
  IconButton,
  Tooltip,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider
} from '@mui/material';
import {
  ArrowBack,
  Edit,
  Save,
  Settings,
  ExpandMore,
  CheckCircle,
  RadioButtonUnchecked,
  RadioButtonChecked,
  Info,
  Star,
  Psychology,
  AutoAwesome,
  Tune
} from '@mui/icons-material';
import PlanBadge from '../components/PlanBadge';
import FrameworkComprehensiveView from '../components/FrameworkComprehensiveView';
import planService from '../services/planService';
import api from '../services/api';

const FrameworkPlanC = ({ isComprehensiveView }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [framework, setFramework] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [planInfo, setPlanInfo] = useState(null);
  
  // Plan C specific settings
  const [ruleConfiguration, setRuleConfiguration] = useState({
    mode: 'hybrid', // 'custom', 'system', 'hybrid'
    prioritizeCustom: true,
    fallbackToSystem: true,
    autoGenerate: true
  });
  console.log('ruleConfiguration', ruleConfiguration);
  // Rule mode options
  const ruleModes = [
    {
      value: 'custom',
      label: 'Custom Rules Only',
      description: 'Use only your custom-created rules for analysis',
      icon: <Psychology color="primary" />
    },
    {
      value: 'system',
      label: 'System Rules Only', 
      description: 'Use only our pre-built astrological rules',
      icon: <AutoAwesome color="secondary" />
    },
    {
      value: 'hybrid',
      label: 'Hybrid Configuration',
      description: 'Intelligently combine custom and system rules',
      icon: <Tune color="success" />
    }
  ];

  useEffect(() => {
    loadFrameworkAndPlan();
  }, [id]);

  const loadFrameworkAndPlan = async () => {
    try {
      setLoading(true);
      const [frameworkResponse, plan] = await Promise.all([
        api.get(`/api/frameworks/${id}`),
        planService.getCurrentPlan()
      ]);
      
      setFramework(frameworkResponse.data);
      setPlanInfo(plan.planInfo);
      
      // Load existing rule configuration if available
      if (frameworkResponse.data.ruleConfiguration) {
        setRuleConfiguration(frameworkResponse.data.ruleConfiguration);
      }
    } catch (error) {
      console.error('Error loading framework:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRuleModeChange = (event) => {
    const newMode = event.target.value;
    setRuleConfiguration(prev => ({
      ...prev,
      mode: newMode,
      // Set default options based on mode
      prioritizeCustom: newMode === 'custom' || newMode === 'hybrid',
      fallbackToSystem: newMode === 'system' || newMode === 'hybrid',
      autoGenerate: newMode === 'hybrid'
    }));
  };

  const handleConfigChange = (field, value) => {
    setRuleConfiguration(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const saveConfiguration = async () => {
    try {
      setSaving(true);
      await api.put(`/api/frameworks/${id}/rule-config`, {
        ruleConfiguration
      });
      
      // Update local state
      setFramework(prev => ({
        ...prev,
        ruleConfiguration
      }));
      
      // Show success notification would go here
    } catch (error) {
      console.error('Error saving configuration:', error);
    } finally {
      setSaving(false);
    }
  };

  const editFramework = () => {
    navigate(`/frameworks/${id}/edit`);
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress />
      </Box>
    );
  }

  if (!framework) {
    return (
      <Box p={3}>
        <Alert severity="error">Framework not found</Alert>
      </Box>
    );
  }

  const getRuleModeInfo = (mode) => {
    return ruleModes.find(m => m.value === mode);
  };

  const currentModeInfo = getRuleModeInfo(ruleConfiguration.mode);

  // If comprehensive view is enabled, render that instead
  if (isComprehensiveView) {
    return (
      <Box>
        {/* Header */}
        <Box display="flex" alignItems="center" gap={2} mb={3}>
          <IconButton onClick={() => navigate('/frameworks')}>
            <ArrowBack />
          </IconButton>
          <Typography variant="h4" component="h1" flexGrow={1}>
            {framework.title}
          </Typography>
          <PlanBadge planInfo={planInfo} />
        </Box>

        {/* Plan Info */}
        <PlanBadge 
          planInfo={planInfo} 
          showDetails={true}
        />

        {/* Comprehensive View */}
        <FrameworkComprehensiveView
          framework={framework}
          planInfo={planInfo}
          ruleConfiguration={ruleConfiguration}
        />
      </Box>
    );
  }

  return (
    <Box>
      {/* Header */}
      <Box display="flex" alignItems="center" gap={2} mb={3}>
        <IconButton onClick={() => navigate('/frameworks')}>
          <ArrowBack />
        </IconButton>
        <Typography variant="h4" component="h1" flexGrow={1}>
          {framework.title}
        </Typography>
        <PlanBadge planInfo={planInfo} />
      </Box>

      {/* Plan Info */}
      <PlanBadge 
        planInfo={planInfo} 
        showDetails={true}
      />

      {/* Framework Details */}
      <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
        <Box display="flex" justify="space-between" alignItems="start" mb={2}>
          <Box>
            <Typography variant="h6" gutterBottom>
              Framework Overview
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              {framework.description}
            </Typography>
          </Box>
          
          <Button
            variant="contained"
            onClick={editFramework}
            startIcon={<Edit />}
          >
            Edit Framework
          </Button>
        </Box>
        
        <Box display="flex" gap={1} flexWrap="wrap">
          <Chip label={framework.category} color="primary" size="small" />
          <Chip label={framework.complexityLevel} color="secondary" size="small" />
          {framework.tags?.map((tag, index) => (
            <Chip key={index} label={tag} variant="outlined" size="small" />
          ))}
        </Box>
      </Paper>

      {/* Plan C Rule Configuration */}
      <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
        <Box display="flex" alignItems="center" gap={2} mb={3}>
          <Settings color="success" />
          <Typography variant="h6">
            Rule Configuration
          </Typography>
          <Chip 
            label="Plan C Exclusive" 
            color="success" 
            size="small" 
            icon={<Star />}
          />
        </Box>

        <Alert severity="success" sx={{ mb: 3 }}>
          <Typography variant="body2">
            <strong>Plan C Premium Feature:</strong> Configure how rules are applied during analysis. 
            Choose between custom rules, system rules, or intelligent hybrid combinations.
          </Typography>
        </Alert>

        {/* Rule Mode Selection */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <FormControl component="fieldset" fullWidth>
              <FormLabel component="legend">
                <Typography variant="h6" gutterBottom>
                  Rule Application Mode
                </Typography>
              </FormLabel>
              
              <RadioGroup
                value={ruleConfiguration.mode}
                onChange={handleRuleModeChange}
              >
                {ruleModes.map((mode) => (
                  <Paper 
                    key={mode.value}
                    variant="outlined"
                    sx={{ 
                      p: 2, 
                      mb: 2,
                      border: ruleConfiguration.mode === mode.value ? 2 : 1,
                      borderColor: ruleConfiguration.mode === mode.value ? 'success.main' : 'divider'
                    }}
                  >
                    <FormControlLabel
                      value={mode.value}
                      control={<Radio />}
                      label={
                        <Box display="flex" alignItems="center" gap={2} width="100%">
                          {mode.icon}
                          <Box flexGrow={1}>
                            <Typography variant="subtitle1" gutterBottom>
                              {mode.label}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              {mode.description}
                            </Typography>
                          </Box>
                        </Box>
                      }
                      sx={{ margin: 0, width: '100%' }}
                    />
                  </Paper>
                ))}
              </RadioGroup>
            </FormControl>
          </CardContent>
        </Card>

        {/* Advanced Configuration for Hybrid Mode */}
        {ruleConfiguration.mode === 'hybrid' && (
          <Accordion defaultExpanded>
            <AccordionSummary expandIcon={<ExpandMore />}>
              <Typography variant="h6">Advanced Hybrid Configuration</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={ruleConfiguration.prioritizeCustom}
                        onChange={(e) => handleConfigChange('prioritizeCustom', e.target.checked)}
                      />
                    }
                    label="Prioritize Custom Rules"
                  />
                  <Typography variant="body2" color="text.secondary">
                    When both custom and system rules apply, prioritize custom rules
                  </Typography>
                </Grid>
                
                <Grid item xs={12} md={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={ruleConfiguration.fallbackToSystem}
                        onChange={(e) => handleConfigChange('fallbackToSystem', e.target.checked)}
                      />
                    }
                    label="System Rule Fallback"
                  />
                  <Typography variant="body2" color="text.secondary">
                    Use system rules when custom rules don't cover a scenario
                  </Typography>
                </Grid>
                
                <Grid item xs={12}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={ruleConfiguration.autoGenerate}
                        onChange={(e) => handleConfigChange('autoGenerate', e.target.checked)}
                      />
                    }
                    label="Auto-Generate Missing Rules"
                  />
                  <Typography variant="body2" color="text.secondary">
                    Automatically generate rules for framework steps that lack sufficient coverage
                  </Typography>
                </Grid>
              </Grid>
            </AccordionDetails>
          </Accordion>
        )}

        {/* Current Configuration Summary */}
        <Paper 
          variant="outlined" 
          sx={{ 
            p: 2, 
            mt: 3,
            bgcolor: 'action.hover'
          }}
        >
          <Typography variant="h6" gutterBottom>
            Current Configuration Summary
          </Typography>
          
          <List dense>
            <ListItem>
              <ListItemIcon>
                {currentModeInfo?.icon}
              </ListItemIcon>
              <ListItemText 
                primary={`Mode: ${currentModeInfo?.label}`}
                secondary={currentModeInfo?.description}
              />
            </ListItem>
            
            {ruleConfiguration.mode === 'hybrid' && (
              <>
                <ListItem>
                  <ListItemIcon>
                    {ruleConfiguration.prioritizeCustom ? <CheckCircle color="success" /> : <RadioButtonUnchecked />}
                  </ListItemIcon>
                  <ListItemText primary="Custom Rule Priority" />
                </ListItem>
                
                <ListItem>
                  <ListItemIcon>
                    {ruleConfiguration.fallbackToSystem ? <CheckCircle color="success" /> : <RadioButtonUnchecked />}
                  </ListItemIcon>
                  <ListItemText primary="System Rule Fallback" />
                </ListItem>
                
                <ListItem>
                  <ListItemIcon>
                    {ruleConfiguration.autoGenerate ? <CheckCircle color="success" /> : <RadioButtonUnchecked />}
                  </ListItemIcon>
                  <ListItemText primary="Auto-Generate Missing Rules" />
                </ListItem>
              </>
            )}
          </List>
        </Paper>

        {/* Save Button */}
        <Box display="flex" justifyContent="flex-end" mt={3}>
          <Button
            variant="contained"
            onClick={saveConfiguration}
            disabled={saving}
            startIcon={saving ? <CircularProgress size={16} /> : <Save />}
            color="success"
          >
            {saving ? 'Saving...' : 'Save Configuration'}
          </Button>
        </Box>
      </Paper>

      {/* Framework Steps Preview */}
      <Paper elevation={2} sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>
          Analysis Steps ({framework.analysisSteps?.length || 0})
        </Typography>
        
        {framework.analysisSteps?.map((step, index) => (
          <Card key={index} sx={{ mb: 2 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Step {step.stepNumber || index + 1}: {step.stepTitle}
              </Typography>
              <Typography variant="body2" color="text.secondary" paragraph>
                {step.description}
              </Typography>
              
              {step.rulesToApplyRef?.length > 0 && (
                <Box>
                  <Typography variant="subtitle2" gutterBottom>
                    Associated Rules: {step.rulesToApplyRef.length}
                  </Typography>
                  <Typography variant="body2" color="success.main">
                    Rules will be applied according to your configuration: {currentModeInfo?.label}
                  </Typography>
                </Box>
              )}
            </CardContent>
          </Card>
        ))}
      </Paper>
    </Box>
  );
};

export default FrameworkPlanC;