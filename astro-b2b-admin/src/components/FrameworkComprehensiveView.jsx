// FrameworkComprehensiveView.jsx - Comprehensive view showing all framework details including rules, conditions, and effects
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Paper,
  Typography,
  Button,
  Chip,
  Alert,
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
  Divider,
  Collapse,
  Badge,
  Avatar
} from '@mui/material';
import {
  ArrowBack,
  Edit,
  ExpandMore,
  Visibility,
  Rule,
  Psychology,
  AutoAwesome,
  StarBorder,
  CheckCircle,
  Info,
  Timeline,
  School,
  Business,
  Gavel,
  TrendingUp,
  Science
} from '@mui/icons-material';
import PlanBadge from '../components/PlanBadge';
import api from '../services/api';

const FrameworkComprehensiveView = ({ framework, planInfo, ruleConfiguration }) => {
  const navigate = useNavigate();
  const [detailedSteps, setDetailedSteps] = useState([]);
  const [loadingRules, setLoadingRules] = useState(false);
  const [expandedSteps, setExpandedSteps] = useState({});

  useEffect(() => {
    if (framework?.analysisSteps) {
      loadDetailedStepsWithRules();
    }
  }, [framework]);

  const loadDetailedStepsWithRules = async () => {
    try {
      setLoadingRules(true);
      const stepsWithRules = [];

      for (const step of framework.analysisSteps) {
        const stepData = { ...step, rules: [] };

        if (step.rulesToApplyRef && step.rulesToApplyRef.length > 0) {
          try {
            const rulePromises = step.rulesToApplyRef.map(ruleId =>
              api.get(`/api/rules/${ruleId}`).catch(error => {
                console.warn(`Failed to fetch rule ${ruleId}:`, error);
                return null;
              })
            );
            const ruleResponses = await Promise.all(rulePromises);
            stepData.rules = ruleResponses
              .filter(response => response !== null)
              .map(response => response.data);

            
          } catch (error) {
            console.error('Error loading rules for step:', step.stepNumber, error);
          }
        }

        // If framework already has pre-loaded rules (like in Plan B), use those
        if (step.rules && Array.isArray(step.rules)) {
          stepData.rules = step.rules;
        }

        stepsWithRules.push(stepData);
      }

      setDetailedSteps(stepsWithRules);
    } catch (error) {
      console.error('Error loading detailed steps:', error);
    } finally {
      setLoadingRules(false);
    }
  };

  const toggleStepExpansion = (stepIndex) => {
    setExpandedSteps(prev => ({
      ...prev,
      [stepIndex]: !prev[stepIndex]
    }));
  };

  const getRuleTypeIcon = (rule) => {
    if (rule.metadata?.isCustomRule) {
      return <Psychology color="primary" />;
    }
    return <AutoAwesome color="secondary" />;
  };

  const getRuleComplexityColor = (rule) => {
    const complexity = rule.complexity || rule.probabilityOrStrength || 'Medium';
    switch (complexity.toLowerCase()) {
      case 'high':
      case 'certain':
        return 'error';
      case 'medium':
        return 'warning';
      case 'low':
      case 'contributory':
        return 'info';
      default:
        return 'default';
    }
  };

  const getCategoryIcon = (category) => {
    const icons = {
      'Marriage Timing': <Gavel />,
      'Career Analysis': <Business />,
      'Health Indicators': <Science />,
      'Financial Prospects': <TrendingUp />,
      'Education': <School />,
      'Spiritual Growth': <StarBorder />,
      'Relationship Compatibility': <Psychology />,
      'General Life Events': <Timeline />
    };
    return icons[category] || <Rule />;
  };

  if (loadingRules) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="40vh">
        <CircularProgress />
        <Typography variant="body1" sx={{ ml: 2 }}>
          Loading comprehensive framework details...
        </Typography>
      </Box>
    );
  }

  

  return (
    <Box>
      {/* Framework Overview */}
      <Paper elevation={2} sx={{ p: 3, mb: 3, background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)' }}>
        <Box display="flex" justify="space-between" alignItems="start" mb={2}>
          <Box flex={1}>
            <Typography variant="h5" gutterBottom sx={{ fontWeight: 'bold', color: 'primary.main' }}>
              Comprehensive Framework Analysis
            </Typography>
            <Typography variant="h6" color="primary" gutterBottom sx={{ fontWeight: 600 }}>
              {framework.title}
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              {framework.description}
            </Typography>
            {framework.mainQuestionAddressed && (
              <Typography variant="subtitle2" gutterBottom sx={{ fontStyle: 'italic' }}>
                <strong>Main Question:</strong> {framework.mainQuestionAddressed}
              </Typography>
            )}
          </Box>
          
          <Button
            variant="contained"
            onClick={() => navigate(`/frameworks/${framework._id}/edit`)}
            startIcon={<Edit />}
            sx={{ ml: 2 }}
          >
            Edit Framework
          </Button>
        </Box>
        
        <Box display="flex" gap={1} flexWrap="wrap" mb={2}>
          <Chip 
            label={framework.category} 
            color="primary" 
            icon={getCategoryIcon(framework.category)}
            size="small" 
          />
          <Chip label={framework.complexityLevel} color="secondary" size="small" />
          {framework.tags?.map((tag, index) => (
            <Chip key={index} label={tag} variant="outlined" size="small" />
          ))}
        </Box>

        {/* Key Astrological Factors */}
        {framework.keyAstrologicalFactorsSummary?.length > 0 && (
          <Box mt={2}>
            <Typography variant="subtitle2" gutterBottom>
              Key Astrological Factors:
            </Typography>
            <Box display="flex" gap={1} flexWrap="wrap">
              {framework.keyAstrologicalFactorsSummary.map((factor, index) => (
                <Chip 
                  key={index} 
                  label={factor} 
                  size="small" 
                  variant="outlined"
                  color="info"
                />
              ))}
            </Box>
          </Box>
        )}

        {/* Rule Configuration Summary */}
        {ruleConfiguration && (
          <Alert severity="success" sx={{ mt: 2 }}>
            <Typography variant="body2">
              <strong>Active Rule Configuration:</strong> {ruleConfiguration.mode} mode
              {ruleConfiguration.mode === 'hybrid' && 
                ` (Custom priority: ${ruleConfiguration.prioritizeCustom ? 'Yes' : 'No'}, ` +
                `System fallback: ${ruleConfiguration.fallbackToSystem ? 'Yes' : 'No'})`
              }
            </Typography>
          </Alert>
        )}
      </Paper>

      {/* Detailed Analysis Steps */}
      <Typography variant="h5" gutterBottom sx={{ 
        display: 'flex', 
        alignItems: 'center', 
        gap: 1, 
        fontWeight: 'bold',
        color: 'primary.main',
        mb: 3
      }}>
        <Visibility />
        Framework Steps & Associated Rules ({detailedSteps.length})
      </Typography>

      {detailedSteps.map((step, stepIndex) => (
        <Card key={stepIndex} sx={{ 
          mb: 3, 
          overflow: 'visible',
          border: '1px solid',
          borderColor: step.rules?.length > 0 ? 'success.light' : 'warning.light',
          '&:hover': {
            boxShadow: 4,
            transform: 'translateY(-2px)',
            transition: 'all 0.2s ease-in-out'
          }
        }}>
          <CardContent>
            <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
              <Box display="flex" alignItems="center" gap={2}>
                <Avatar sx={{ 
                  bgcolor: step.rules?.length > 0 ? 'success.main' : 'warning.main',
                  width: 48,
                  height: 48,
                  fontSize: '1.2rem',
                  fontWeight: 'bold'
                }}>
                  {step.stepNumber || stepIndex + 1}
                </Avatar>
                <Box flex={1}>
                  <Typography variant="h6" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                    {step.stepTitle}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                    {step.description}
                  </Typography>
                </Box>
              </Box>
              <Badge 
                badgeContent={step.rules?.length || 0} 
                color="primary"
                sx={{ mr: 2 }}
              >
                <IconButton
                  onClick={() => toggleStepExpansion(stepIndex)}
                  sx={{ 
                    transform: expandedSteps[stepIndex] ? 'rotate(180deg)' : 'rotate(0deg)',
                    transition: 'transform 0.2s',
                    bgcolor: 'action.hover',
                    '&:hover': { bgcolor: 'primary.light', color: 'white' }
                  }}
                >
                  <ExpandMore />
                </IconButton>
              </Badge>
            </Box>

            {/* Step Rules Summary */}
            <Box display="flex" gap={1} mb={2} flexWrap="wrap">
              {step.rules?.length > 0 ? (
                <>
                  <Chip 
                    label={`${step.rules.length} Rules Applied`} 
                    color="success" 
                    size="small"
                    icon={<CheckCircle />}
                  />
                  {step.rules.some(rule => rule.metadata?.isCustomRule) && (
                    <Chip 
                      label="Has Custom Rules" 
                      color="primary" 
                      size="small"
                      icon={<Psychology />}
                    />
                  )}
                  {step.rules.some(rule => !rule.metadata?.isCustomRule) && (
                    <Chip 
                      label="Has System Rules" 
                      color="secondary" 
                      size="small"
                      icon={<AutoAwesome />}
                    />
                  )}
                </>
              ) : (
                <Chip 
                  label="No Rules Assigned" 
                  color="warning" 
                  size="small"
                />
              )}
            </Box>

            {/* Expanded Rule Details */}
            <Collapse in={expandedSteps[stepIndex]} timeout="auto" unmountOnExit>
              {step.rules?.length > 0 ? (
                <Box mt={2}>
                  <Typography variant="subtitle1" gutterBottom>
                    Rule Details:
                  </Typography>
                  {step.rules.map((rule, ruleIndex) => (
                    <Paper 
                      key={ruleIndex} 
                      variant="outlined" 
                      sx={{ 
                        p: 3, 
                        mb: 2, 
                        bgcolor: rule.metadata?.isCustomRule ? 'rgba(25, 118, 210, 0.04)' : 'rgba(156, 39, 176, 0.04)',
                        border: '1px solid',
                        borderColor: rule.metadata?.isCustomRule ? 'primary.light' : 'secondary.light',
                        borderRadius: 2,
                        '&:hover': {
                          boxShadow: 2,
                          borderColor: rule.metadata?.isCustomRule ? 'primary.main' : 'secondary.main'
                        }
                      }}
                    >
                      <Box display="flex" alignItems="start" gap={2}>
                        <Box>
                          {getRuleTypeIcon(rule)}
                        </Box>
                        <Box flex={1}>
                          {/* Rule Header */}
                          <Box display="flex" alignItems="center" gap={1} mb={1}>
                            <Typography variant="subtitle2" fontWeight="bold">
                              Rule {ruleIndex + 1}: {rule.category}
                            </Typography>
                            {rule.subCategory && (
                              <Chip 
                                label={rule.subCategory} 
                                size="small" 
                                variant="outlined"
                              />
                            )}
                            <Chip 
                              label={rule.probabilityOrStrength || 'Medium'}
                              size="small"
                              color={getRuleComplexityColor(rule)}
                            />
                            {rule.metadata?.isCustomRule && (
                              <Chip 
                                label="Custom" 
                                size="small" 
                                color="primary"
                              />
                            )}
                          </Box>

                          {/* Condition */}
                          <Box mb={2}>
                            <Typography variant="subtitle2" color="info.main" gutterBottom>
                              Condition:
                            </Typography>
                            <Typography  sx={{ fontStyle: 'italic', pl: 2 }}>
                              {console.log('Rule Condition Debug:', {
                                conditionDescription: rule.conditionDescription,
                                fullRule: rule,
                                ruleIndex: ruleIndex
                              })}
                              {rule.conditionDescription || rule.description || 'No condition description available'}
                            </Typography>
                          </Box>

                          {/* Effect */}
                          <Box mb={2}>
                            <Typography variant="subtitle2" color="success.main" gutterBottom>
                              Effect:
                            </Typography>
                            <Typography variant="body2" sx={{ fontStyle: 'italic', pl: 2 }}>
                              {rule.effectDescription || rule.effect}
                            </Typography>
                          </Box>

                          {/* Astrological Details */}
                          <Grid container spacing={2}>
                            {rule.housesInvolved?.length > 0 && (
                              <Grid item xs={12} sm={6} md={4}>
                                <Typography variant="caption" display="block" color="text.secondary">
                                  Houses:
                                </Typography>
                                <Box display="flex" gap={0.5} flexWrap="wrap">
                                  {rule.housesInvolved.map((house, idx) => (
                                    <Chip 
                                      key={idx} 
                                      label={house} 
                                      size="small" 
                                      variant="outlined"
                                      color="default"
                                    />
                                  ))}
                                </Box>
                              </Grid>
                            )}

                            {rule.planetsInvolved?.length > 0 && (
                              <Grid item xs={12} sm={6} md={4}>
                                <Typography variant="caption" display="block" color="text.secondary">
                                  Planets:
                                </Typography>
                                <Box display="flex" gap={0.5} flexWrap="wrap">
                                  {rule.planetsInvolved.map((planet, idx) => (
                                    <Chip 
                                      key={idx} 
                                      label={planet} 
                                      size="small" 
                                      variant="outlined"
                                      color="secondary"
                                    />
                                  ))}
                                </Box>
                              </Grid>
                            )}

                            {rule.yogasInvolved?.length > 0 && (
                              <Grid item xs={12} sm={6} md={4}>
                                <Typography variant="caption" display="block" color="text.secondary">
                                  Yogas:
                                </Typography>
                                <Box display="flex" gap={0.5} flexWrap="wrap">
                                  {rule.yogasInvolved.map((yoga, idx) => (
                                    <Chip 
                                      key={idx} 
                                      label={yoga} 
                                      size="small" 
                                      variant="outlined"
                                      color="warning"
                                    />
                                  ))}
                                </Box>
                              </Grid>
                            )}

                            {rule.dashaContext?.length > 0 && (
                              <Grid item xs={12}>
                                <Typography variant="caption" display="block" color="text.secondary">
                                  Dasha Context:
                                </Typography>
                                <Typography variant="body2" color="text.primary">
                                  {rule.dashaContext.join(', ')}
                                </Typography>
                              </Grid>
                            )}

                            {rule.transitContext?.length > 0 && (
                              <Grid item xs={12}>
                                <Typography variant="caption" display="block" color="text.secondary">
                                  Transit Context:
                                </Typography>
                                <Typography variant="body2" color="text.primary">
                                  {rule.transitContext.join(', ')}
                                </Typography>
                              </Grid>
                            )}
                          </Grid>

                          {/* Tags */}
                          {rule.tags?.length > 0 && (
                            <Box mt={2}>
                              <Typography variant="caption" display="block" color="text.secondary" gutterBottom>
                                Tags:
                              </Typography>
                              <Box display="flex" gap={0.5} flexWrap="wrap">
                                {rule.tags.map((tag, idx) => (
                                  <Chip 
                                    key={idx} 
                                    label={tag} 
                                    size="small" 
                                    variant="outlined"
                                  />
                                ))}
                              </Box>
                            </Box>
                          )}
                        </Box>
                      </Box>
                    </Paper>
                  ))}
                </Box>
              ) : (
                <Alert severity="info" sx={{ mt: 2 }}>
                  No rules are currently assigned to this step. You can add rules by editing the framework.
                </Alert>
              )}
            </Collapse>
          </CardContent>
        </Card>
      ))}

      {detailedSteps.length === 0 && (
        <Alert severity="warning">
          This framework has no analysis steps defined. Please edit the framework to add steps.
        </Alert>
      )}
    </Box>
  );
};

export default FrameworkComprehensiveView;