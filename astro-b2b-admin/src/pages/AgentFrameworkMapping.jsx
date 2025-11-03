import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  CardHeader,
  Button,
  Chip,
  Avatar,
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  ListItemAvatar,
  IconButton,
  Tooltip,
  Badge,
  Alert,
  Snackbar,
  CircularProgress,
  useTheme,
  alpha,
  Divider,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  InputAdornment,
  Tabs,
  Tab,
  Accordion,
  AccordionSummary,
  AccordionDetails
} from '@mui/material';
import {
  Psychology as PsychologyIcon,
  Assignment as FrameworkIcon,
  Rule as RuleIcon,
  Timeline as TimelineIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  ExpandMore as ExpandMoreIcon,
  Visibility as ViewIcon,
  Edit as EditIcon,
  Link as LinkIcon,
  Analytics as AnalyticsIcon,
  TrendingUp as TrendingUpIcon,
  CheckCircle as CheckIcon,
  Warning as WarningIcon,
  Info as InfoIcon,
  Refresh as RefreshIcon
} from '@mui/icons-material';
import {
  Sankey,
  ResponsiveContainer,
  Tooltip as RechartsTooltip
} from 'recharts';
import { adminApiService } from '../services/adminApiService';

const AgentFrameworkMapping = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [agents, setAgents] = useState([]);
  const [frameworks, setFrameworks] = useState([]);
  const [rules, setRules] = useState([]);
  const [mappingData, setMappingData] = useState({
    agentFrameworkMap: {},
    frameworkRuleMap: {},
    ruleUsageStats: {},
    coverageStats: {
      totalAgents: 0,
      totalFrameworks: 0,
      totalRules: 0,
      mappedRules: 0,
      unmappedRules: 0,
      multiFrameworkRules: 0,
      averageRulesPerFramework: 0,
      averageFrameworksPerAgent: 0
    }
  });
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });
  const theme = useTheme();

  useEffect(() => {
    fetchMappingData();
  }, []);

  const fetchMappingData = async () => {
    try {
      setLoading(true);
      
      // Fetch both comprehensive mapping and rule usage analysis
      const [mappingResponse, ruleUsageResponse] = await Promise.all([
        adminApiService.getComprehensiveMapping(),
        adminApiService.getRuleUsageAnalysis()
      ]);

      if (mappingResponse.success) {
        const agentsData = mappingResponse.agents || [];
        const frameworksData = mappingResponse.frameworks || [];
        const rulesData = mappingResponse.rules || [];

        setAgents(agentsData);
        setFrameworks(frameworksData);
        setRules(rulesData);

        // Process mapping data with the comprehensive response
        const processedData = processMappingData(agentsData, frameworksData, rulesData, mappingResponse.stats);
        
        // If rule usage analysis is available, use it for the rules tab
        if (ruleUsageResponse.success && ruleUsageResponse.rules) {
          processedData.ruleUsageStats = {};
          ruleUsageResponse.rules.forEach(rule => {
            processedData.ruleUsageStats[rule.ruleId] = rule;
          });
        }
        
        setMappingData(processedData);
      }

    } catch (err) {
      console.error('Error fetching mapping data:', err);
      setError('Failed to load mapping data');
      showSnackbar('Failed to load mapping data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const processMappingData = (agents, frameworks, rules, backendStats = null) => {
    const agentFrameworkMap = {};
    const frameworkRuleMap = {};
    const ruleUsageStats = {};
    const ruleFrameworkCount = {};

    // Initialize rule usage tracking
    rules.forEach(rule => {
      ruleUsageStats[rule._id] = {
        ruleId: rule._id,
        ruleText: rule.ruleText,
        category: rule.category,
        frameworkCount: 0,
        agentCount: 0,
        frameworks: [],
        agents: []
      };
    });

    // Process agent-framework mappings
    agents.forEach(agent => {
      agentFrameworkMap[agent._id] = {
        agentId: agent._id,
        agentName: agent.displayName,
        agentCategory: agent.category,
        frameworks: agent.assignedFrameworks || [],
        frameworkCount: (agent.assignedFrameworks || []).length
      };

      // Track which agents use which frameworks
      (agent.assignedFrameworks || []).forEach(framework => {
        if (!frameworkRuleMap[framework._id]) {
          frameworkRuleMap[framework._id] = {
            frameworkId: framework._id,
            frameworkName: framework.title,
            frameworkCategory: framework.category,
            rules: [],
            ruleCount: 0,
            agents: []
          };
        }
        frameworkRuleMap[framework._id].agents.push(agent._id);
      });
    });

    // Process framework-rule mappings
    frameworks.forEach(framework => {
      if (!frameworkRuleMap[framework._id]) {
        frameworkRuleMap[framework._id] = {
          frameworkId: framework._id,
          frameworkName: framework.title,
          frameworkCategory: framework.category,
          rules: [],
          ruleCount: 0,
          agents: []
        };
      }

      let frameworkRuleCount = 0;
      framework.analysisSteps?.forEach(step => {
        step.rulesToApplyRef?.forEach(ruleId => {
          frameworkRuleCount++;
          ruleFrameworkCount[ruleId] = (ruleFrameworkCount[ruleId] || 0) + 1;
          
          frameworkRuleMap[framework._id].rules.push(ruleId);
          
          if (ruleUsageStats[ruleId]) {
            ruleUsageStats[ruleId].frameworkCount++;
            ruleUsageStats[ruleId].frameworks.push(framework._id);
            
            // Count agents using this rule through frameworks
            const agentsUsingFramework = agentFrameworkMap[framework._id]?.agents || [];
            agentsUsingFramework.forEach(agentId => {
              if (!ruleUsageStats[ruleId].agents.includes(agentId)) {
                ruleUsageStats[ruleId].agents.push(agentId);
                ruleUsageStats[ruleId].agentCount++;
              }
            });
          }
        });
      });

      frameworkRuleMap[framework._id].ruleCount = frameworkRuleCount;
    });

    // Use backend stats if available, otherwise calculate
    const coverageStats = backendStats || {
      totalAgents: agents.length,
      totalFrameworks: frameworks.length,
      totalRules: rules.length,
      mappedRules: Object.values(ruleUsageStats).filter(rule => rule.frameworkCount > 0).length,
      unmappedRules: rules.length - Object.values(ruleUsageStats).filter(rule => rule.frameworkCount > 0).length,
      multiFrameworkRules: Object.values(ruleUsageStats).filter(rule => rule.frameworkCount > 1).length,
      averageRulesPerFramework: frameworks.length > 0 ? 
        Object.values(frameworkRuleMap).reduce((sum, fw) => sum + fw.ruleCount, 0) / frameworks.length : 0,
      averageFrameworksPerAgent: agents.length > 0 ?
        Object.values(agentFrameworkMap).reduce((sum, agent) => sum + agent.frameworkCount, 0) / agents.length : 0
    };

    return {
      agentFrameworkMap,
      frameworkRuleMap,
      ruleUsageStats,
      coverageStats: {
        ...coverageStats,
        averageRulesPerFramework: Math.round(coverageStats.averageRulesPerFramework * 100) / 100,
        averageFrameworksPerAgent: Math.round(coverageStats.averageFrameworksPerAgent * 100) / 100
      }
    };
  };

  const showSnackbar = (message, severity = 'info') => {
    setSnackbar({ open: true, message, severity });
  };

  const StatCard = ({ title, value, subtitle, icon, color = 'primary', trend }) => (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box>
            <Typography variant="h4" component="div" sx={{ fontWeight: 600 }}>
              {value}
            </Typography>
            <Typography variant="subtitle1" color="text.secondary" gutterBottom>
              {title}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {subtitle}
            </Typography>
            {trend && (
              <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                <TrendingUpIcon sx={{ fontSize: 16, color: 'success.main', mr: 0.5 }} />
                <Typography variant="caption" color="success.main">
                  {trend}
                </Typography>
              </Box>
            )}
          </Box>
          <Avatar sx={{ bgcolor: `${color}.main`, width: 56, height: 56 }}>
            {icon}
          </Avatar>
        </Box>
      </CardContent>
    </Card>
  );

  const AgentCard = ({ agent }) => (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <Avatar sx={{ bgcolor: 'primary.main', mr: 2 }}>
            <PsychologyIcon />
          </Avatar>
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="h6" gutterBottom >
              {/* {console.log(agent)} */}
              {agent.agentName}
            </Typography>
            <Chip label={agent.agentCategory} size="small" variant="outlined" />
          </Box>
          <Badge badgeContent={agent.frameworkCount} color="primary">
            <FrameworkIcon />
          </Badge>
        </Box>
        
        {/* <Typography variant="body2" color="text.secondary" paragraph>
          {agent.description}
        </Typography> */}

        <Box sx={{ mb: 2 }}>
          <Typography variant="subtitle2" gutterBottom>
            Assigned Frameworks ({agent.frameworkCount})
          </Typography>
          {agent.frameworks.length > 0 ? (
            <List dense>
              {agent.frameworks.slice(0, 3).map((framework, index) => (
                <ListItem key={index} sx={{ py: 0 }}>
                  <ListItemIcon>
                    <FrameworkIcon fontSize="small" />
                  </ListItemIcon>
                  <ListItemText 
                    primary={framework.title}
                    secondary={framework.category}
                  />
                </ListItem>
              ))}
              {agent.frameworks.length > 3 && (
                <ListItem sx={{ py: 0 }}>
                  <ListItemText 
                    primary={`+${agent.frameworks.length - 3} more frameworks`}
                    sx={{ fontStyle: 'italic', color: 'text.secondary' }}
                  />
                </ListItem>
              )}
            </List>
          ) : (
            <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
              No frameworks assigned
            </Typography>
          )}
        </Box>

        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button size="small" startIcon={<ViewIcon />} href={`/agents/${agent._id}`}>
            View Details
          </Button>
          <Button size="small" startIcon={<EditIcon />} href={`/agents/${agent._id}/edit`}>
            Edit
          </Button>
        </Box>
      </CardContent>
    </Card>
  );

  const FrameworkCard = ({ framework }) => (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <Avatar sx={{ bgcolor: 'secondary.main', mr: 2 }}>
            <FrameworkIcon />
          </Avatar>
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="h6" gutterBottom>
              {console.log(framework.frameworkCategory)}
              {framework.frameworkName}
            </Typography>
            {/* <Chip label={framework.frameworkCategory} size="small" variant="outlined" /> */}
          </Box>
          <Badge badgeContent={framework.ruleCount} color="secondary">
            <RuleIcon />
          </Badge>
        </Box>
        
        {/* <Typography variant="body2" color="text.secondary" paragraph>
          {framework.frameworkDescription}
        </Typography> */}

        <Box sx={{ mb: 2 }}>
          <Typography variant="subtitle2" gutterBottom>
            Rules ({framework.ruleCount})
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {framework.ruleCount} rules across {framework.analysisSteps?.length || 0} analysis steps
          </Typography>
        </Box>

        <Box sx={{ mb: 2 }}>
          <Typography variant="subtitle2" gutterBottom>
            Assigned Agents ({framework.agents.length})
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Used by {framework.agents.length} AI agents
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button size="small" startIcon={<ViewIcon />} href={`/frameworks/${framework._id}`}>
            View Details
          </Button>
          <Button size="small" startIcon={<EditIcon />} href={`/frameworks/${framework._id}/edit`}>
            Edit
          </Button>
        </Box>
      </CardContent>
    </Card>
  );

  const RuleUsageCard = ({ rule }) => (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <Avatar sx={{ bgcolor: 'success.main', mr: 2 }}>
            <RuleIcon />
          </Avatar>
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="subtitle1" gutterBottom>
              {rule.ruleText && rule.ruleText.length > 100 ? `${rule.ruleText.substring(0, 100)}...` : (rule.ruleText || 'No rule text available')}
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              <Chip label={rule.category} size="small" variant="outlined" />
              {rule.subCategory && (
                <Chip label={rule.subCategory} size="small" variant="outlined" color="secondary" />
              )}
              {rule.probabilityOrStrength && (
                <Chip label={rule.probabilityOrStrength} size="small" variant="outlined" color="primary" />
              )}
            </Box>
          </Box>
          <Badge badgeContent={rule.frameworkCount} color="success">
            <FrameworkIcon />
          </Badge>
        </Box>
        
        <Box sx={{ mb: 2 }}>
          <Typography variant="body2" color="text.secondary">
            Used in {rule.frameworkCount} framework{rule.frameworkCount !== 1 ? 's' : ''} by {rule.agentCount} agent{rule.agentCount !== 1 ? 's' : ''}
          </Typography>
          {(rule.housesInvolved?.length > 0 || rule.planetsInvolved?.length > 0) && (
            <Box sx={{ mt: 1 }}>
              {rule.housesInvolved?.length > 0 && (
                <Typography variant="caption" color="text.secondary" display="block">
                  Houses: {rule.housesInvolved.join(', ')}
                </Typography>
              )}
              {rule.planetsInvolved?.length > 0 && (
                <Typography variant="caption" color="text.secondary" display="block">
                  Planets: {rule.planetsInvolved.join(', ')}
                </Typography>
              )}
            </Box>
          )}
        </Box>

        {rule.frameworkCount > 1 && (
          <Alert severity="info" sx={{ mb: 2 }}>
            <Typography variant="caption">
              This rule is used across multiple frameworks, indicating high reusability.
            </Typography>
          </Alert>
        )}

        <Button size="small" startIcon={<ViewIcon />} href={`/rules/${rule.ruleId}`}>
          View Rule Details
        </Button>
      </CardContent>
    </Card>
  );

  const renderOverviewTab = () => (
    <Box>
      {/* Coverage Statistics */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Agents"
            value={mappingData.coverageStats.totalAgents}
            subtitle="AI consultants"
            icon={<PsychologyIcon />}
            color="primary"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Frameworks"
            value={mappingData.coverageStats.totalFrameworks}
            subtitle="Analysis frameworks"
            icon={<FrameworkIcon />}
            color="secondary"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Rules"
            value={mappingData.coverageStats.totalRules}
            subtitle="Astrological rules"
            icon={<RuleIcon />}
            color="success"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Mapped Rules"
            value={`${mappingData.coverageStats.mappedRules}/${mappingData.coverageStats.totalRules}`}
            subtitle={`${Math.round((mappingData.coverageStats.mappedRules / mappingData.coverageStats.totalRules) * 100)}% coverage`}
            icon={<CheckIcon />}
            color="info"
          />
        </Grid>
      </Grid>

      {/* Additional Statistics */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard
            title="Multi-Framework Rules"
            value={mappingData.coverageStats.multiFrameworkRules}
            subtitle="Highly reusable rules"
            icon={<LinkIcon />}
            color="warning"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard
            title="Avg Rules/Framework"
            value={mappingData.coverageStats.averageRulesPerFramework}
            subtitle="Rules per framework"
            icon={<AnalyticsIcon />}
            color="error"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard
            title="Avg Frameworks/Agent"
            value={mappingData.coverageStats.averageFrameworksPerAgent}
            subtitle="Frameworks per agent"
            icon={<TimelineIcon />}
            color="info"
          />
        </Grid>
      </Grid>

      {/* Coverage Gaps */}
      <Card sx={{ mb: 4 }}>
        <CardHeader title="Coverage Analysis" />
        <CardContent>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Alert severity="warning" sx={{ mb: 2 }}>
                <Typography variant="subtitle2" gutterBottom>
                  Unmapped Rules
                </Typography>
                <Typography variant="body2">
                  {mappingData.coverageStats.unmappedRules} rules are not assigned to any framework. 
                  Consider reviewing and assigning these rules to improve coverage.
                </Typography>
              </Alert>
            </Grid>
            <Grid item xs={12} md={6}>
              <Alert severity="info" sx={{ mb: 2 }}>
                <Typography variant="subtitle2" gutterBottom>
                  Multi-Framework Rules
                </Typography>
                <Typography variant="body2">
                  {mappingData.coverageStats.multiFrameworkRules} rules are used across multiple frameworks, 
                  indicating good reusability and consistency.
                </Typography>
              </Alert>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </Box>
  );

  const renderAgentsTab = () => (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h6">
          Agent-Framework Mappings ({Object.keys(mappingData.agentFrameworkMap).length} agents)
        </Typography>
        <Button startIcon={<RefreshIcon />} onClick={fetchMappingData}>
          Refresh
        </Button>
      </Box>
      
      <Grid container spacing={3}>
        {Object.values(mappingData.agentFrameworkMap).map((agent) => (
          <Grid item xs={12} sm={6} md={4} key={agent.agentId}>
            <AgentCard agent={agent} />
          </Grid>
        ))}
      </Grid>
    </Box>
  );

  const renderFrameworksTab = () => (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h6">
          Framework-Rule Mappings ({Object.keys(mappingData.frameworkRuleMap).length} frameworks)
        </Typography>
        <Button startIcon={<RefreshIcon />} onClick={fetchMappingData}>
          Refresh
        </Button>
      </Box>
      
      <Grid container spacing={3}>
        {Object.values(mappingData.frameworkRuleMap).map((framework) => (
          <Grid item xs={12} sm={6} md={4} key={framework.frameworkId}>
            <FrameworkCard framework={framework} />
          </Grid>
        ))}
      </Grid>
    </Box>
  );

  const renderRulesTab = () => (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h6">
          Rule Usage Analysis ({Object.keys(mappingData.ruleUsageStats).length} rules)
        </Typography>
        <Button startIcon={<RefreshIcon />} onClick={fetchMappingData}>
          Refresh
        </Button>
      </Box>

      {/* Filter and Search */}
      <Box sx={{ mb: 3 }}>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              placeholder="Search rules..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                )
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <FormControl fullWidth>
              <InputLabel>Filter by Usage</InputLabel>
              <Select
                value={filterCategory}
                label="Filter by Usage"
                onChange={(e) => setFilterCategory(e.target.value)}
              >
                <MenuItem value="all">All Rules</MenuItem>
                <MenuItem value="unmapped">Unmapped Rules</MenuItem>
                <MenuItem value="single">Single Framework</MenuItem>
                <MenuItem value="multi">Multi-Framework</MenuItem>
                <MenuItem value="high-usage">High Usage (3+ frameworks)</MenuItem>
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </Box>
      
      <Grid container spacing={3}>
        {Object.values(mappingData.ruleUsageStats)
          .filter(rule => {
            if (searchQuery && !rule.ruleText.toLowerCase().includes(searchQuery.toLowerCase())) {
              return false;
            }
            switch (filterCategory) {
              case 'unmapped': return rule.frameworkCount === 0;
              case 'single': return rule.frameworkCount === 1;
              case 'multi': return rule.frameworkCount > 1;
              case 'high-usage': return rule.frameworkCount >= 3;
              default: return true;
            }
          })
          .sort((a, b) => b.frameworkCount - a.frameworkCount)
          .map((rule) => (
            <Grid item xs={12} sm={6} md={4} key={rule.ruleId}>
              <RuleUsageCard rule={rule} />
            </Grid>
          ))}
      </Grid>
    </Box>
  );

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <CircularProgress size={60} />
      </Box>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h3" component="h1" gutterBottom sx={{ fontWeight: 700 }}>
          Agent-Framework-Rule Mapping
        </Typography>
        <Typography variant="h6" color="text.secondary">
          Comprehensive visualization of relationships between AI agents, analysis frameworks, and astrological rules
        </Typography>
      </Box>

      {/* Tabs */}
      <Paper sx={{ mb: 4 }}>
        <Tabs value={activeTab} onChange={(e, newValue) => setActiveTab(newValue)}>
          <Tab label="Overview" />
          <Tab label="Agents" />
          <Tab label="Frameworks" />
          <Tab label="Rules" />
        </Tabs>
      </Paper>

      {/* Tab Content */}
      {activeTab === 0 && renderOverviewTab()}
      {activeTab === 1 && renderAgentsTab()}
      {activeTab === 2 && renderFrameworksTab()}
      {activeTab === 3 && renderRulesTab()}

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default AgentFrameworkMapping;
