// FrameworkPlanB.jsx - Plan B specific framework interface with fake rules generation
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Paper,
  Typography,
  Button,
  Chip,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  LinearProgress,
  Card,
  CardContent,
  Grid,
  IconButton,
  Tooltip
} from '@mui/material';
import {
  ArrowBack,
  AutoAwesome,
  Psychology,
  CheckCircle,
  Lock,
  Upgrade,
  Visibility,
  Edit,
  Refresh,
  Star
} from '@mui/icons-material';
import PlanBadge from '../components/PlanBadge';
import FrameworkComprehensiveView from '../components/FrameworkComprehensiveView';
import planService from '../services/planService';
import api from '../services/api';

const FrameworkPlanB = ({ isComprehensiveView }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [framework, setFramework] = useState(null);
  const [loading, setLoading] = useState(true);
  const [planInfo, setPlanInfo] = useState(null);
  const [generatingRules, setGeneratingRules] = useState(false);
  const [generatedRules, setGeneratedRules] = useState([]);
  const [upgradeDialogOpen, setUpgradeDialogOpen] = useState(false);
  const [generationProgress, setGenerationProgress] = useState(0);
  const [generationStep, setGenerationStep] = useState('');

  // Fake generation steps
  const generationSteps = [
    'Analyzing framework structure...',
    'Identifying astrological patterns...',
    'Generating rules with AI...',
    'Validating rule consistency...',
    'Optimizing rule effectiveness...',
    'Finalizing generated rules...'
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
      
      // Generate fake rules if not already generated
      if (!generatedRules.length) {
        generateFakeRules(frameworkResponse.data);
      }
    } catch (error) {
      console.error('Error loading framework:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateFakeRules = (frameworkData) => {
    const fakeRules = [];
    
    frameworkData.analysisSteps?.forEach((step, stepIndex) => {
      const stepRules = [];
      
      // Generate 2-4 fake rules per step
      const ruleCount = Math.floor(Math.random() * 3) + 2;
      
      for (let i = 0; i < ruleCount; i++) {
        stepRules.push({
          id: `generated_${stepIndex}_${i}`,
          title: `Auto-Generated Rule ${stepIndex + 1}.${i + 1}`,
          description: `AI-generated rule for ${step.stepTitle || `Step ${stepIndex + 1}`}`,
          effect: `Generated effect based on ${step.description?.substring(0, 50)}...`,
          confidence: Math.floor(Math.random() * 20) + 80, // 80-100%
          source: 'AI Generated',
          category: frameworkData.category,
          isGenerated: true,
          generatedAt: new Date().toISOString()
        });
      }
      
      fakeRules.push({
        stepIndex,
        stepTitle: step.stepTitle || `Step ${stepIndex + 1}`,
        rules: stepRules
      });
    });
    
    setGeneratedRules(fakeRules);
  };

  const handleGenerateRules = async () => {
    setGeneratingRules(true);
    setGenerationProgress(0);
    
    // Simulate rule generation process
    for (let i = 0; i < generationSteps.length; i++) {
      setGenerationStep(generationSteps[i]);
      setGenerationProgress((i + 1) / generationSteps.length * 100);
      await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 1000));
    }
    
    // Generate new fake rules
    generateFakeRules(framework);
    setGeneratingRules(false);
    setGenerationProgress(100);
  };

  const handleEditAttempt = () => {
    setUpgradeDialogOpen(true);
  };

  const handleUpgrade = () => {
    // Redirect to upgrade page or contact
    window.open('mailto:upgrade@astroai.com?subject=Upgrade to Plan C Request', '_blank');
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

        {/* Comprehensive View with fake generated rules */}
        <FrameworkComprehensiveView
          framework={{
            ...framework,
            analysisSteps: generatedRules.map((stepData, idx) => ({
              ...framework.analysisSteps[idx],
              rules: stepData.rules || []
            }))
          }}
          planInfo={planInfo}
          ruleConfiguration={{ mode: 'system', prioritizeCustom: false, fallbackToSystem: true }}
        />
      </Box>
    );
  }

  return (
    <Box p={3}>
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
        upgradeMessage={planService.getUpgradeMessage()}
      />

      {/* Framework Details */}
      <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Framework Overview
        </Typography>
        <Typography variant="body2" color="text.secondary" paragraph>
          {framework.description}
        </Typography>
        
        <Box display="flex" gap={1} flexWrap="wrap" mb={2}>
          <Chip label={framework.category} color="primary" size="small" />
          <Chip label={framework.complexityLevel} color="secondary" size="small" />
          {framework.tags?.map((tag, index) => (
            <Chip key={index} label={tag} variant="outlined" size="small" />
          ))}
        </Box>
      </Paper>

      {/* Auto-Generated Rules Section */}
      <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
        <Box display="flex" alignItems="center" justify="space-between" mb={3}>
          <Box display="flex" alignItems="center" gap={2}>
            <AutoAwesome color="secondary" />
            <Typography variant="h6">
              AI-Generated Rules
            </Typography>
            <Chip 
              label="Plan B Feature" 
              color="secondary" 
              size="small" 
              icon={<Star />}
            />
          </Box>
          
          <Box display="flex" gap={2}>
            <Button
              variant="outlined"
              onClick={handleGenerateRules}
              disabled={generatingRules}
              startIcon={generatingRules ? <CircularProgress size={16} /> : <Refresh />}
            >
              {generatingRules ? 'Generating...' : 'Regenerate Rules'}
            </Button>
            
            <Button
              variant="contained"
              onClick={handleEditAttempt}
              startIcon={<Edit />}
              color="warning"
            >
              Edit Rules
            </Button>
          </Box>
        </Box>

        {generatingRules && (
          <Box mb={3}>
            <Typography variant="body2" color="text.secondary" mb={1}>
              {generationStep}
            </Typography>
            <LinearProgress 
              variant="determinate" 
              value={generationProgress} 
              sx={{ height: 8, borderRadius: 4 }}
            />
          </Box>
        )}

        <Alert severity="info" sx={{ mb: 3 }}>
          <Typography variant="body2">
            <strong>Plan B Feature:</strong> Our AI automatically generates optimized rules for your frameworks. 
            To create custom rules and gain full editing control, upgrade to Plan C.
          </Typography>
        </Alert>

        {/* Generated Rules Display */}
        {generatedRules.map((stepRules, index) => (
          <Card key={index} sx={{ mb: 2 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                {stepRules.stepTitle}
              </Typography>
              
              <Grid container spacing={2}>
                {stepRules.rules.map((rule, ruleIndex) => (
                  <Grid item xs={12} md={6} key={ruleIndex}>
                    <Paper 
                      variant="outlined" 
                      sx={{ 
                        p: 2, 
                        bgcolor: 'background.default',
                        border: '1px solid',
                        borderColor: 'secondary.light'
                      }}
                    >
                      <Box display="flex" alignItems="center" gap={1} mb={1}>
                        <Psychology color="secondary" fontSize="small" />
                        <Typography variant="subtitle2">
                          {rule.title}
                        </Typography>
                        <Chip 
                          label={`${rule.confidence}%`} 
                          color="success" 
                          size="small" 
                        />
                      </Box>
                      
                      <Typography variant="body2" color="text.secondary" mb={2}>
                        {rule.description}
                      </Typography>
                      
                      <Typography variant="body2" sx={{ 
                        fontStyle: 'italic',
                        bgcolor: 'action.hover',
                        p: 1,
                        borderRadius: 1
                      }}>
                        Effect: {rule.effect}
                      </Typography>
                    </Paper>
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          </Card>
        ))}
      </Paper>

      {/* Upgrade Dialog */}
      <Dialog 
        open={upgradeDialogOpen} 
        onClose={() => setUpgradeDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          <Box display="flex" alignItems="center" gap={1}>
            <Lock color="warning" />
            Upgrade Required
          </Box>
        </DialogTitle>
        
        <DialogContent>
          <Alert severity="warning" sx={{ mb: 2 }}>
            <Typography variant="body1" gutterBottom>
              <strong>Custom Rule Editing is a Plan C Feature</strong>
            </Typography>
            <Typography variant="body2">
              Plan B provides AI-generated rules that are automatically optimized for your frameworks. 
              To create and edit custom rules, you need to upgrade to Plan C.
            </Typography>
          </Alert>

          <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
            Plan C Features:
          </Typography>
          
          <List dense>
            {[
              'Create custom astrological rules',
              'Edit and modify existing rules',
              'Hybrid rule configurations',
              'Advanced framework customization',
              'Priority rule selection',
              'Full administrative control'
            ].map((feature, index) => (
              <ListItem key={index}>
                <ListItemIcon>
                  <CheckCircle color="success" fontSize="small" />
                </ListItemIcon>
                <ListItemText 
                  primary={feature}
                  primaryTypographyProps={{ variant: 'body2' }}
                />
              </ListItem>
            ))}
          </List>
        </DialogContent>
        
        <DialogActions>
          <Button onClick={() => setUpgradeDialogOpen(false)}>
            Cancel
          </Button>
          <Button 
            variant="contained" 
            onClick={handleUpgrade}
            startIcon={<Upgrade />}
            color="success"
          >
            Upgrade to Plan C
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default FrameworkPlanB;