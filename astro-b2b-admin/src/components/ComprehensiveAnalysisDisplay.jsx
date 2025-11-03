// ComprehensiveAnalysisDisplay.jsx - Display comprehensive thinking process with framework and rule details
import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Card,
  CardContent,
  Grid,
  Chip,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  Alert,
  LinearProgress,
  Badge,
  Avatar,
  IconButton,
  Tooltip
} from '@mui/material';
import {
  ExpandMore,
  AccountTree,
  Rule,
  CheckCircle,
  Cancel,
  Timeline,
  Psychology,
  AutoAwesome,
  Star,
  Info,
  Visibility,
  Speed,
  Assessment
} from '@mui/icons-material';

const ComprehensiveAnalysisDisplay = ({ thinkingProcess }) => {
  const [expandedPanels, setExpandedPanels] = useState({});

  const togglePanel = (panelId) => {
    setExpandedPanels(prev => ({
      ...prev,
      [panelId]: !prev[panelId]
    }));
  };

  const getRuleTypeIcon = (rule) => {
    return rule.metadata?.isCustomRule ? <Psychology color="primary" /> : <AutoAwesome color="secondary" />;
  };

  const getConfidenceColor = (confidence) => {
    if (confidence >= 90) return 'success';
    if (confidence >= 70) return 'warning';
    return 'error';
  };

  const formatTime = (timeString) => {
    return new Date(timeString).toLocaleTimeString();
  };

  if (!thinkingProcess) {
    return <Alert severity="info">No thinking process data available</Alert>;
  }

  return (
    <Box>
      {/* Framework Overview Section */}
      <Paper elevation={2} sx={{ p: 3, mb: 3, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
        <Box display="flex" alignItems="center" gap={2} mb={2}>
          <AccountTree sx={{ fontSize: 40 }} />
          <Box>
            <Typography variant="h5" gutterBottom sx={{ fontWeight: 'bold' }}>
              Framework Analysis Details
            </Typography>
            <Typography variant="subtitle1">
              {thinkingProcess.frameworkUsed?.title}
            </Typography>
          </Box>
        </Box>
        
        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <Typography variant="body2" sx={{ mb: 1, opacity: 0.9 }}>
              <strong>Category:</strong> {thinkingProcess.frameworkUsed?.category}
            </Typography>
            <Typography variant="body2" sx={{ mb: 1, opacity: 0.9 }}>
              <strong>Plan Used:</strong> {thinkingProcess.planUsed} ({thinkingProcess.planConfiguration?.name})
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.9 }}>
              <strong>Overall Confidence:</strong> {thinkingProcess.confidence}%
            </Typography>
          </Grid>
          <Grid item xs={12} md={6}>
            <Typography variant="body2" sx={{ mb: 1, opacity: 0.9 }}>
              <strong>Processing Time:</strong> {thinkingProcess.metadata?.processingTime}
            </Typography>
            <Typography variant="body2" sx={{ mb: 1, opacity: 0.9 }}>
              <strong>Rules Applied:</strong> {thinkingProcess.rulesApplied}/{thinkingProcess.metadata?.rulesEvaluated}
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.9 }}>
              <strong>Framework Steps:</strong> {thinkingProcess.totalSteps}
            </Typography>
          </Grid>
        </Grid>

        {/* Key Astrological Factors */}
        {thinkingProcess.frameworkUsed?.keyAstrologicalFactorsSummary && (
          <Box mt={3}>
            <Typography variant="subtitle2" gutterBottom sx={{ opacity: 0.9 }}>
              Key Astrological Factors Analyzed:
            </Typography>
            <Box display="flex" gap={1} flexWrap="wrap">
              {thinkingProcess.frameworkUsed.keyAstrologicalFactorsSummary.map((factor, index) => (
                <Chip
                  key={index}
                  label={factor}
                  size="small"
                  sx={{ 
                    bgcolor: 'rgba(255,255,255,0.2)', 
                    color: 'white',
                    '& .MuiChip-label': { fontWeight: 'bold' }
                  }}
                />
              ))}
            </Box>
          </Box>
        )}
      </Paper>

      {/* User Context & Chart Data */}
      {thinkingProcess.userContext && (
        <Accordion expanded={expandedPanels.userContext} onChange={() => togglePanel('userContext')}>
          <AccordionSummary expandIcon={<ExpandMore />}>
            <Box display="flex" alignItems="center" gap={1}>
              <Assessment color="info" />
              <Typography variant="h6">User Context & Chart Data Used</Typography>
            </Box>
          </AccordionSummary>
          <AccordionDetails>
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" gutterBottom color="primary">
                  User Information:
                </Typography>
                <List dense>
                  <ListItem>
                    <ListItemText primary="Age" secondary={thinkingProcess.userContext.age} />
                  </ListItem>
                  <ListItem>
                    <ListItemText primary="Gender" secondary={thinkingProcess.userContext.gender} />
                  </ListItem>
                  <ListItem>
                    <ListItemText 
                      primary="Current Dasha" 
                      secondary={thinkingProcess.userContext.chartDataUsed?.currentDasha} 
                    />
                  </ListItem>
                </List>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" gutterBottom color="primary">
                  Chart Data Available:
                </Typography>
                <Box display="flex" gap={1} flexWrap="wrap">
                  {Object.entries(thinkingProcess.userContext.chartDataUsed || {}).map(([key, value]) => (
                    <Chip
                      key={key}
                      label={`${key}: ${value}`}
                      size="small"
                      color={value === true || value === 'Available' ? 'success' : 'default'}
                      icon={value === true || value === 'Available' ? <CheckCircle /> : <Info />}
                    />
                  ))}
                </Box>
              </Grid>
            </Grid>
          </AccordionDetails>
        </Accordion>
      )}

      {/* Detailed Steps Analysis */}
      <Typography variant="h6" gutterBottom sx={{ mt: 3, mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
        <Timeline color="primary" />
        Step-by-Step Analysis with Applied Rules
      </Typography>

      {thinkingProcess.steps?.map((step, stepIndex) => (
        <Card key={stepIndex} sx={{ mb: 3, border: '2px solid', borderColor: 'primary.light' }}>
          <CardContent>
            <Box display="flex" alignItems="center" justify="space-between" mb={2}>
              <Box display="flex" alignItems="center" gap={2}>
                <Avatar sx={{ bgcolor: 'primary.main', fontWeight: 'bold' }}>
                  {step.stepNumber}
                </Avatar>
                <Box>
                  <Typography variant="h6" color="primary">
                    {step.stepTitle}
                  </Typography>
                  {step.frameworkStepRef && (
                    <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                      {step.frameworkStepRef.description}
                    </Typography>
                  )}
                </Box>
              </Box>
              
              <Box display="flex" gap={1} alignItems="center">
                <Chip 
                  label={`${step.processingTime || 'N/A'}`} 
                  size="small" 
                  icon={<Speed />}
                />
                <Badge badgeContent={step.rulesEvaluated?.length || 0} color="primary">
                  <Rule />
                </Badge>
              </Box>
            </Box>

            {/* Step Output */}
            <Alert severity="success" sx={{ mb: 2 }}>
              <Typography variant="body2">
                <strong>Step Result:</strong> {step.stepOutput || step.output}
              </Typography>
            </Alert>

            {/* Key Insights */}
            {step.keyInsights && (
              <Box mb={2}>
                <Typography variant="subtitle2" gutterBottom>Key Insights:</Typography>
                <List dense>
                  {step.keyInsights.map((insight, idx) => (
                    <ListItem key={idx}>
                      <ListItemIcon><Star color="warning" fontSize="small" /></ListItemIcon>
                      <ListItemText primary={insight} />
                    </ListItem>
                  ))}
                </List>
              </Box>
            )}

            {/* Rules Applied in This Step */}
            <Accordion expanded={expandedPanels[`step_${stepIndex}`]} onChange={() => togglePanel(`step_${stepIndex}`)}>
              <AccordionSummary expandIcon={<ExpandMore />}>
                <Typography variant="subtitle1">
                  Rules Evaluated in This Step ({step.rulesEvaluated?.length || step.rulesApplied?.length || 0})
                </Typography>
              </AccordionSummary>
              <AccordionDetails>
                {(step.rulesEvaluated || step.rulesApplied || []).map((rule, ruleIndex) => (
                  <Paper
                    key={ruleIndex}
                    variant="outlined"
                    sx={{
                      p: 2,
                      mb: 2,
                      bgcolor: rule.evaluationResult?.applied || rule.applied 
                        ? 'rgba(46, 125, 50, 0.1)' 
                        : 'rgba(158, 158, 158, 0.1)',
                      border: '1px solid',
                      borderColor: rule.evaluationResult?.applied || rule.applied 
                        ? 'success.light' 
                        : 'grey.300'
                    }}
                  >
                    <Box display="flex" alignItems="start" gap={2}>
                      <Box display="flex" alignItems="center" gap={1}>
                        {getRuleTypeIcon(rule)}
                        {rule.evaluationResult?.applied || rule.applied ? 
                          <CheckCircle color="success" fontSize="small" /> : 
                          <Cancel color="disabled" fontSize="small" />
                        }
                      </Box>
                      
                      <Box flex={1}>
                        <Box display="flex" alignItems="center" gap={1} mb={1}>
                          <Typography variant="subtitle2" fontWeight="bold">
                            {rule.title}
                          </Typography>
                          <Chip 
                            label={rule.category} 
                            size="small" 
                            variant="outlined" 
                          />
                          {rule.subCategory && (
                            <Chip 
                              label={rule.subCategory} 
                              size="small" 
                              color="secondary"
                            />
                          )}
                          <Chip
                            label={`${rule.evaluationResult?.confidence || rule.confidence || 0}%`}
                            size="small"
                            color={getConfidenceColor(rule.evaluationResult?.confidence || rule.confidence || 0)}
                          />
                        </Box>

                        {/* Rule Condition */}
                        <Typography variant="body2" sx={{ mb: 1 }}>
                          <strong style={{ color: '#1976d2' }}>Condition:</strong> {rule.conditionDescription}
                        </Typography>

                        {/* Rule Effect */}
                        <Typography variant="body2" sx={{ mb: 1 }}>
                          <strong style={{ color: '#2e7d32' }}>Effect:</strong> {rule.effectDescription}
                        </Typography>

                        {/* Evaluation Results */}
                        {rule.evaluationResult && (
                          <Box sx={{ bgcolor: 'action.hover', p: 1, borderRadius: 1, mt: 1 }}>
                            <Typography variant="body2" sx={{ mb: 1 }}>
                              <strong>Specific Findings:</strong> {rule.evaluationResult.specificFindings}
                            </Typography>
                            <Typography variant="body2" sx={{ mb: 1 }}>
                              <strong>Result:</strong> {rule.evaluationResult.result}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              Processing time: {rule.evaluationResult.processingTime} | 
                              Contribution: {rule.evaluationResult.contributionToFinalAnswer}
                            </Typography>
                          </Box>
                        )}

                        {/* Astrological Context */}
                        <Box display="flex" gap={1} flexWrap="wrap" mt={1}>
                          {rule.housesInvolved?.map((house, idx) => (
                            <Chip key={idx} label={house} size="small" variant="outlined" color="info" />
                          ))}
                          {rule.planetsInvolved?.map((planet, idx) => (
                            <Chip key={idx} label={planet} size="small" variant="outlined" color="secondary" />
                          ))}
                          {rule.yogasInvolved?.map((yoga, idx) => (
                            <Chip key={idx} label={yoga} size="small" variant="outlined" color="warning" />
                          ))}
                        </Box>
                      </Box>
                    </Box>
                  </Paper>
                ))}
              </AccordionDetails>
            </Accordion>
          </CardContent>
        </Card>
      ))}

      {/* Analysis Summary */}
      {thinkingProcess.analysisSummary && (
        <Paper elevation={2} sx={{ p: 3, mt: 3, bgcolor: 'primary.light', color: 'primary.contrastText' }}>
          <Typography variant="h6" gutterBottom>
            Analysis Summary
          </Typography>
          
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Typography variant="subtitle2" gutterBottom>Key Strengths:</Typography>
              <List dense>
                {thinkingProcess.analysisSummary.keyStrengths?.map((strength, idx) => (
                  <ListItem key={idx}>
                    <ListItemIcon><CheckCircle color="success" fontSize="small" /></ListItemIcon>
                    <ListItemText primary={strength} />
                  </ListItem>
                ))}
              </List>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Typography variant="subtitle2" gutterBottom>Recommendations:</Typography>
              <List dense>
                {thinkingProcess.analysisSummary.recommendations?.map((rec, idx) => (
                  <ListItem key={idx}>
                    <ListItemIcon><Star color="warning" fontSize="small" /></ListItemIcon>
                    <ListItemText primary={rec} />
                  </ListItem>
                ))}
              </List>
            </Grid>
          </Grid>
        </Paper>
      )}

      {/* System Metadata */}
      <Accordion expanded={expandedPanels.metadata} onChange={() => togglePanel('metadata')}>
        <AccordionSummary expandIcon={<ExpandMore />}>
          <Typography variant="h6">System Analysis Metadata</Typography>
        </AccordionSummary>
        <AccordionDetails>
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <Typography variant="subtitle2" gutterBottom>Quality Metrics:</Typography>
              {thinkingProcess.metadata?.qualityMetrics && Object.entries(thinkingProcess.metadata.qualityMetrics).map(([key, value]) => (
                <Box key={key} sx={{ mb: 1 }}>
                  <Typography variant="body2" gutterBottom>
                    {key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1')}:
                  </Typography>
                  <LinearProgress 
                    variant="determinate" 
                    value={value * 100} 
                    sx={{ height: 8, borderRadius: 4 }}
                    color={value >= 0.8 ? 'success' : value >= 0.6 ? 'warning' : 'error'}
                  />
                  <Typography variant="caption" color="text.secondary">
                    {Math.round(value * 100)}%
                  </Typography>
                </Box>
              ))}
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Typography variant="subtitle2" gutterBottom>System Information:</Typography>
              {thinkingProcess.metadata?.systemInfo && Object.entries(thinkingProcess.metadata.systemInfo).map(([key, value]) => (
                <Typography key={key} variant="body2" sx={{ mb: 0.5 }}>
                  <strong>{key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1')}:</strong> {value}
                </Typography>
              ))}
            </Grid>
          </Grid>
        </AccordionDetails>
      </Accordion>
    </Box>
  );
};

export default ComprehensiveAnalysisDisplay;