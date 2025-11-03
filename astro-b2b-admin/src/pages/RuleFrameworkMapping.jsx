// RuleFrameworkMapping.jsx - Backward mapping view showing rules to frameworks relationships
import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  TextField,
  InputAdornment,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Chip,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Card,
  CardContent,
  Grid,
  IconButton,
  Tooltip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider,
  CircularProgress,
  Alert,
  Badge,
  Avatar
} from '@mui/material';
import {
  Search,
  ExpandMore,
  Visibility,
  Edit,
  Link,
  Psychology,
  AccountTree,
  FilterList,
  Clear,
  ArrowRight,
  Star,
  CheckCircle
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const RuleFrameworkMapping = () => {
  const navigate = useNavigate();
  
  const [rules, setRules] = useState([]);
  const [frameworks, setFrameworks] = useState([]);
  const [mappingData, setMappingData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [selectedRuleDetail, setSelectedRuleDetail] = useState(null);
  const [expandedRules, setExpandedRules] = useState(new Set());

  // Filter options
  const [categories, setCategories] = useState([]);
  const [stats, setStats] = useState({
    totalRules: 0,
    totalFrameworks: 0,
    mappedRules: 0,
    unmappedRules: 0
  });

  useEffect(() => {
    loadMappingData();
  }, []);

  const loadMappingData = async () => {
    try {
      setLoading(true);
      
      // Load rules and frameworks in parallel
      const [rulesResponse, frameworksResponse] = await Promise.all([
        api.get('/api/rules?limit=1000'),
        api.get('/api/frameworks')
      ]);

      // Fix: Handle the different response structures
      const rulesData = rulesResponse.data.rules || rulesResponse.data.data || rulesResponse.data;
      const frameworksData = frameworksResponse.data.frameworks || frameworksResponse.data.data || frameworksResponse.data;
      
      console.log('Raw API Responses:', {
        rulesResponse: rulesResponse.data,
        frameworksResponse: frameworksResponse.data,
        extractedRulesData: rulesData,
        extractedFrameworksData: frameworksData
      });
      
      // Sample framework steps to see structure
      if (frameworksData.length > 0 && frameworksData[0].analysisSteps?.length > 0) {
        console.log('Sample Framework Step Structure:', {
          framework: frameworksData[0].title,
          firstStep: frameworksData[0].analysisSteps[0],
          rulesToApplyRef: frameworksData[0].analysisSteps[0].rulesToApplyRef,
          rulesToApplyRefType: typeof frameworksData[0].analysisSteps[0].rulesToApplyRef
        });
      }
      
      // Sample rule to see structure
      if (rulesData.length > 0) {
        console.log('Sample Rule Structure:', {
          ruleId: rulesData[0]._id,
          ruleIdType: typeof rulesData[0]._id,
          fullRule: rulesData[0]
        });
      }
      
      setRules(rulesData);
      setFrameworks(frameworksData);
      
      // Process mapping data
      const mapping = processRuleFrameworkMapping(rulesData, frameworksData);
      setMappingData(mapping);
      console.log('Final Mapping Data:', mapping);
      
      // Extract categories
      const uniqueCategories = [...new Set(rulesData.map(rule => rule.category).filter(Boolean))];
      setCategories(uniqueCategories);
      
      // Calculate stats
      calculateStats(mapping, rulesData, frameworksData);
      
    } catch (error) {
      console.error('Error loading mapping data:', error);
    } finally {
      setLoading(false);
    }
  };

  const processRuleFrameworkMapping = (rulesData, frameworksData) => {
    const mapping = [];
    
    console.log('Processing Rule-Framework Mapping:', {
      totalRules: rulesData.length,
      totalFrameworks: frameworksData.length
    });
    
    rulesData.forEach(rule => {
      const ruleMapping = {
        rule,
        frameworks: [],
        steps: []
      };
      
      console.log(`\n--- Processing Rule: ${rule.ruleId || rule._id} ---`);
      console.log('Rule ID:', rule._id);
      console.log('Rule Category:', rule.category);
      
      // Find all frameworks and steps that use this rule
      frameworksData.forEach(framework => {
        console.log(`  Checking Framework: ${framework.title}`);
        console.log('  Total Steps:', framework.analysisSteps?.length || 0);
        
        framework.analysisSteps?.forEach((step, stepIndex) => {
          console.log(`    Step ${stepIndex + 1}:`, {
            stepTitle: step.stepTitle,
            rulesToApplyRef: step.rulesToApplyRef,
            hasRulesToApplyRef: !!step.rulesToApplyRef,
            isArray: Array.isArray(step.rulesToApplyRef),
            length: step.rulesToApplyRef?.length || 0
          });
          
          // Check multiple possible fields for rule references
          const ruleRefs = step.rulesToApplyRef || step.rulesToApply || step.rules || [];
          
          // Convert rule._id to string for comparison
          const ruleIdStr = String(rule._id);
          
          // Check if rule is referenced in different formats
          const isReferenced = ruleRefs.some(ref => {
            // Handle both ObjectId and string references
            const refStr = typeof ref === 'object' ? String(ref._id || ref) : String(ref);
            const match = refStr === ruleIdStr;
            
            if (match) {
              console.log(`      ✓ MATCH FOUND: ${refStr} === ${ruleIdStr}`);
            }
            
            return match;
          });
          
          if (isReferenced) {
            console.log(`    ✓ Rule matched in step ${stepIndex + 1}`);
            ruleMapping.frameworks.push({
              framework,
              step: {
                ...step,
                stepIndex,
                stepNumber: step.stepNumber || stepIndex + 1
              }
            });
          }
        });
      });
      
      console.log(`Total frameworks using this rule: ${ruleMapping.frameworks.length}`);
      mapping.push(ruleMapping);
    });
    
    // Summary stats
    const mappedCount = mapping.filter(m => m.frameworks.length > 0).length;
    const unmappedCount = mapping.length - mappedCount;
    
    console.log('\n=== MAPPING SUMMARY ===');
    console.log('Total Rules Processed:', mapping.length);
    console.log('Rules with Mappings:', mappedCount);
    console.log('Rules without Mappings:', unmappedCount);
    console.log('Detailed Mapping:', mapping);
    
    return mapping;
  };

  const calculateStats = (mapping, rulesData, frameworksData) => {
    const mappedRules = mapping.filter(item => item.frameworks.length > 0).length;
    
    setStats({
      totalRules: rulesData.length,
      totalFrameworks: frameworksData.length,
      mappedRules,
      unmappedRules: rulesData.length - mappedRules
    });
  };

  const filteredMapping = mappingData.filter(item => {
    const matchesSearch = !searchQuery || 
      item.rule.ruleId?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.rule.conditionDescription?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.rule.effectDescription?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = selectedCategory === 'all' || item.rule.category === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  const handleRuleExpand = (ruleId) => {
    const newExpanded = new Set(expandedRules);
    if (newExpanded.has(ruleId)) {
      newExpanded.delete(ruleId);
    } else {
      newExpanded.add(ruleId);
    }
    setExpandedRules(newExpanded);
  };

  const openRuleDetail = (rule) => {
    setSelectedRuleDetail(rule);
    setDetailDialogOpen(true);
  };

  const closeRuleDetail = () => {
    setDetailDialogOpen(false);
    setSelectedRuleDetail(null);
  };

  const navigateToFramework = (frameworkId) => {
    navigate(`/frameworks/${frameworkId}`);
  };

  const navigateToRule = (ruleId) => {
    navigate(`/rules/${ruleId}`);
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box p={3}>
      {/* Header */}
      <Typography variant="h4" component="h1" gutterBottom>
        Rule-Framework Mapping
      </Typography>
      <Typography variant="body1" color="text.secondary" paragraph>
        Explore the relationships between astrological rules and analysis frameworks. 
        See which rules are used in which framework steps and identify coverage gaps.
      </Typography>

      {/* Stats Cards */}
      <Grid container spacing={2} mb={3}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Psychology color="primary" sx={{ fontSize: 40, mb: 1 }} />
              <Typography variant="h4" color="primary">
                {stats.totalRules}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Total Rules
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <AccountTree color="secondary" sx={{ fontSize: 40, mb: 1 }} />
              <Typography variant="h4" color="secondary">
                {stats.totalFrameworks}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Total Frameworks
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Link color="success" sx={{ fontSize: 40, mb: 1 }} />
              <Typography variant="h4" color="success">
                {stats.mappedRules}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Mapped Rules
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Clear color="warning" sx={{ fontSize: 40, mb: 1 }} />
              <Typography variant="h4" color="warning">
                {stats.unmappedRules}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Unmapped Rules
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Filters */}
      <Paper elevation={2} sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              placeholder="Search rules by ID, condition, or effect..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>
          
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              select
              label="Category"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              SelectProps={{ native: true }}
            >
              <option value="all">All Categories</option>
              {categories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </TextField>
          </Grid>
          
          <Grid item xs={12} md={2}>
            <Button
              fullWidth
              variant="outlined"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
              }}
              startIcon={<Clear />}
            >
              Clear
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {/* Mapping Results */}
      <Paper elevation={2} sx={{ p: 0 }}>
        <Box sx={{ maxHeight: '70vh', overflow: 'auto' }}>
          {filteredMapping.length === 0 ? (
            <Box p={3} textAlign="center">
              <Typography variant="h6" color="text.secondary">
                No rules found matching your criteria
              </Typography>
            </Box>
          ) : (
            filteredMapping.map((item, index) => (
              <Accordion 
                key={item.rule._id} 
                expanded={expandedRules.has(item.rule._id)}
                onChange={() => handleRuleExpand(item.rule._id)}
              >
                <AccordionSummary 
                  expandIcon={<ExpandMore />}
                  sx={{ 
                    backgroundColor: item.frameworks.length === 0 ? 'warning.light' : 'inherit',
                    '&:hover': { backgroundColor: 'action.hover' }
                  }}
                >
                  <Box display="flex" alignItems="center" width="100%" gap={2}>
                    <Avatar sx={{ bgcolor: item.frameworks.length > 0 ? 'success.main' : 'warning.main' }}>
                      {item.frameworks.length > 0 ? <CheckCircle /> : <Clear />}
                    </Avatar>
                    
                    <Box flexGrow={1}>
                      <Typography variant="h6">
                        {item.rule.ruleId || 'Untitled Rule'}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {item.rule.conditionDescription?.substring(0, 100) || 'No description'}
                        {item.rule.conditionDescription?.length > 100 ? '...' : ''}
                      </Typography>
                    </Box>
                    
                    <Box display="flex" alignItems="center" gap={1}>
                      <Chip 
                        label={item.rule.category || 'Uncategorized'} 
                        color="primary" 
                        size="small" 
                      />
                      
                      <Badge 
                        badgeContent={item.frameworks.length} 
                        color={item.frameworks.length > 0 ? 'success' : 'error'}
                      >
                        <AccountTree />
                      </Badge>
                    </Box>
                  </Box>
                </AccordionSummary>
                
                <AccordionDetails>
                  <Box>
                    {/* Rule Details */}
                    <Box mb={3}>
                      <Typography variant="subtitle1" gutterBottom>
                        Rule Details
                      </Typography>
                      <Paper variant="outlined" sx={{ p: 2, mb: 2 }}>
                        <Typography variant="body2" paragraph>
                          <strong>Rule ID:</strong> {item.rule.ruleId || 'N/A'}
                        </Typography>
                        <Typography variant="body2" paragraph>
                          <strong>Condition:</strong> {item.rule.conditionDescription || 'No condition specified'}
                        </Typography>
                        <Typography variant="body2" paragraph>
                          <strong>Effect:</strong> {item.rule.effectDescription || 'No effect specified'}
                        </Typography>
                        <Typography variant="body2" paragraph>
                          <strong>Sub-Category:</strong> {item.rule.subCategory || 'None'}
                        </Typography>
                        <Typography variant="body2" paragraph>
                          <strong>Strength:</strong> {item.rule.probabilityOrStrength || 'Not specified'}
                        </Typography>
                        <Box display="flex" gap={1} flexWrap="wrap" mt={1}>
                          {item.rule.tags?.map((tag, tagIndex) => (
                            <Chip key={tagIndex} label={tag} size="small" variant="outlined" />
                          ))}
                        </Box>
                      </Paper>
                      
                      <Box display="flex" gap={1}>
                        <Button
                          size="small"
                          onClick={() => openRuleDetail(item.rule)}
                          startIcon={<Visibility />}
                        >
                          View Details
                        </Button>
                        <Button
                          size="small"
                          onClick={() => navigateToRule(item.rule._id)}
                          startIcon={<Edit />}
                        >
                          Edit Rule
                        </Button>
                      </Box>
                    </Box>

                    <Divider sx={{ my: 2 }} />

                    {/* Framework Mappings */}
                    <Typography variant="subtitle1" gutterBottom>
                      Used in Frameworks ({item.frameworks.length})
                    </Typography>
                    
                    {item.frameworks.length === 0 ? (
                      <Alert severity="warning" sx={{ mt: 1 }}>
                        This rule is not currently used in any framework steps. 
                        Consider adding it to relevant frameworks or removing it if no longer needed.
                      </Alert>
                    ) : (
                      <List>
                        {item.frameworks.map((frameworkStep, fIndex) => (
                          <ListItem 
                            key={`${frameworkStep.framework._id}-${fIndex}`}
                            sx={{ 
                              border: 1, 
                              borderColor: 'divider', 
                              borderRadius: 1, 
                              mb: 1 
                            }}
                          >
                            <ListItemIcon>
                              <ArrowRight color="primary" />
                            </ListItemIcon>
                            
                            <ListItemText
                              primary={
                                <Box display="flex" alignItems="center" gap={2}>
                                  <Typography variant="subtitle2">
                                    {frameworkStep.framework.title}
                                  </Typography>
                                  <Chip 
                                    label={frameworkStep.framework.category} 
                                    size="small" 
                                    color="secondary"
                                  />
                                </Box>
                              }
                              secondary={
                                <Box>
                                  <Typography variant="body2" color="text.secondary">
                                    Step {frameworkStep.step.stepNumber}: {frameworkStep.step.stepTitle}
                                  </Typography>
                                  <Typography variant="caption" color="text.secondary">
                                    {frameworkStep.step.description?.substring(0, 80)}
                                    {frameworkStep.step.description?.length > 80 ? '...' : ''}
                                  </Typography>
                                </Box>
                              }
                            />
                            
                            <Button
                              size="small"
                              onClick={() => navigateToFramework(frameworkStep.framework._id)}
                              startIcon={<Visibility />}
                            >
                              View Framework
                            </Button>
                          </ListItem>
                        ))}
                      </List>
                    )}
                  </Box>
                </AccordionDetails>
              </Accordion>
            ))
          )}
        </Box>
      </Paper>

      {/* Rule Detail Dialog */}
      <Dialog 
        open={detailDialogOpen} 
        onClose={closeRuleDetail}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          Rule Details
        </DialogTitle>
        
        <DialogContent>
          {selectedRuleDetail && (
            <Box>
              <Typography variant="h6" gutterBottom>
                {selectedRuleDetail.ruleId || 'Untitled Rule'}
              </Typography>
              
              <Typography variant="body2" paragraph>
                <strong>Condition:</strong> {selectedRuleDetail.conditionDescription}
              </Typography>
              
              <Typography variant="body2" paragraph>
                <strong>Effect:</strong> {selectedRuleDetail.effectDescription}
              </Typography>
              
              <Typography variant="body2" paragraph>
                <strong>Category:</strong> {selectedRuleDetail.category}
              </Typography>
              
              <Typography variant="body2" paragraph>
                <strong>Sub-Category:</strong> {selectedRuleDetail.subCategory}
              </Typography>

              <Typography variant="body2" paragraph>
                <strong>Strength/Probability:</strong> {selectedRuleDetail.probabilityOrStrength}
              </Typography>
              
              {selectedRuleDetail.sourceRef && (
                <Typography variant="body2" paragraph>
                  <strong>Source:</strong> {selectedRuleDetail.sourceRef.title} ({selectedRuleDetail.sourceRef.sourceType})
                </Typography>
              )}
              
              {selectedRuleDetail.tags && selectedRuleDetail.tags.length > 0 && (
                <Box>
                  <Typography variant="body2" gutterBottom>
                    <strong>Tags:</strong>
                  </Typography>
                  <Box display="flex" gap={1} flexWrap="wrap">
                    {selectedRuleDetail.tags.map((tag, index) => (
                      <Chip key={index} label={tag} size="small" />
                    ))}
                  </Box>
                </Box>
              )}
            </Box>
          )}
        </DialogContent>
        
        <DialogActions>
          <Button onClick={closeRuleDetail}>Close</Button>
          {selectedRuleDetail && (
            <Button 
              variant="contained"
              onClick={() => {
                navigateToRule(selectedRuleDetail._id);
                closeRuleDetail();
              }}
              startIcon={<Edit />}
            >
              Edit Rule
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default RuleFrameworkMapping;