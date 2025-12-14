import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  Chip,
  Avatar,
  Alert,
  Snackbar,
  CircularProgress,
  useTheme,
  Menu,
  MenuItem,
  Fab,
  useMediaQuery,
  IconButton
} from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  People as PeopleIcon,
  Psychology as PsychologyIcon,
  Assignment as FrameworkIcon,
  Rule as RuleIcon,
  Business as BusinessIcon,
  Refresh as RefreshIcon,
  Visibility as ViewIcon,
  Analytics as AnalyticsIcon,
  MonetizationOn as MonetizationIcon,
  CloudUpload as CloudIcon,
  Assessment as AssessmentIcon,
  Add as AddIcon,
  ExpandMore as ExpandMoreIcon,
  Layers as LayersIcon,
  CloudSync as CloudSyncIcon,
  SmartToy as SmartToyIcon,
  AutoAwesome as AutoAwesomeIcon,
  CheckCircle as CheckIcon,
  Reviews,
  ShoppingBag as PackageIcon,
  Timeline as TimelineIcon
} from '@mui/icons-material';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer
} from 'recharts';
import { adminApiService } from '../services/adminApiService';
import { BookOpen } from 'lucide-react';
import { ADMIN_CONFIG } from '../config';
import { getRealtimeSocket } from '../services/realtimeService';

const AdminDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [featuresMenuAnchor, setFeaturesMenuAnchor] = useState(null);
  const [planInfo, setPlanInfo] = useState(null);
  const [analytics, setAnalytics] = useState({
    summary: {
      totalUsers: 0,
      activeUsers: 0,
      totalRevenue: 0,
      totalAgents: 0,
      totalFrameworks: 0,
      totalRules: 0,
      totalPackages: 0,
      growthRate: 0
    },
    userGrowth: [],
    tokenUsage: [],
    revenueByPackage: [],
    monthlyRevenue: [],
    topUsers: []
  });
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const refreshTimerRef = useRef(null);
  const socketRef = useRef(null);

  useEffect(() => {
    fetchDashboardData();

    // Poll fallback (production safe even if sockets drop)
    const interval = setInterval(
      fetchDashboardData,
      ADMIN_CONFIG.REALTIME?.FALLBACK_POLL_MS || ADMIN_CONFIG.DASHBOARD_REFRESH_INTERVAL
    );

    // Realtime updates via Socket.IO (debounced refresh)
    if (ADMIN_CONFIG.REALTIME?.ENABLED) {
      const socket = getRealtimeSocket();
      socketRef.current = socket;

      const debounceMs = ADMIN_CONFIG.REALTIME?.REFRESH_DEBOUNCE_MS || 1200;
      const scheduleRefresh = () => {
        if (refreshTimerRef.current) clearTimeout(refreshTimerRef.current);
        refreshTimerRef.current = setTimeout(() => {
          fetchDashboardData();
        }, debounceMs);
      };

      const onOpLog = (payload) => {
        // Refresh dashboard only for relevant events to avoid thrash
        const evt = payload?.event;
        if (!evt) return;
        if (
          evt === 'token_deduct' ||
          evt === 'credit_tokens' ||
          evt === 'debit_tokens' ||
          evt === 'session_created' ||
          evt === 'user_message' ||
          evt === 'assistant_message_saved' ||
          evt === 'framework_created' ||
          evt === 'rule_created'
        ) {
          scheduleRefresh();
        }
      };

      socket.on('operation_log', onOpLog);

      // Also refresh once on reconnect to catch up
      socket.on('connect', scheduleRefresh);
      socket.on('reconnect', scheduleRefresh);

      return () => {
        clearInterval(interval);
        try {
          socket.off('operation_log', onOpLog);
          socket.off('connect', scheduleRefresh);
          socket.off('reconnect', scheduleRefresh);
        } catch (e) {
          // ignore
        }
        if (refreshTimerRef.current) clearTimeout(refreshTimerRef.current);
      };
    }

    return () => {
      clearInterval(interval);
      if (refreshTimerRef.current) clearTimeout(refreshTimerRef.current);
    };
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      // Fetch real analytics data from multiple sources
      const [
        analyticsResponse,
        agentsResponse,
        frameworksResponse,
        rulesResponse,
        packagesResponse,
        planInfoResponse
      ] = await Promise.all([
        adminApiService.getAnalyticsData('30d'),
        adminApiService.getAgents().catch(() => ({ agents: [] })),
        adminApiService.getFrameworks().catch(() => ({ frameworks: [] })),
        adminApiService.getRules().catch(() => ({ rules: [] })),
        adminApiService.getTokenPackages().catch(() => ({ packages: [] })),
        adminApiService.getCurrentUserPlanInfo().catch(() => null)
      ]);

      // Set plan info
      if (planInfoResponse) {
        setPlanInfo(planInfoResponse);
      }

      console.log('Analytics Response:', analyticsResponse);

      // Process and combine real data
      const processedData = {
        summary: {
          totalUsers: analyticsResponse.summary?.totalUsers || 0,
          activeUsers: analyticsResponse.summary?.activeUsers || 0,
          totalRevenue: analyticsResponse.summary?.totalRevenue || 0,
          totalAgents: (agentsResponse?.agents || agentsResponse?.data?.agents || []).length,
          totalFrameworks: (frameworksResponse?.frameworks || frameworksResponse?.data?.frameworks || []).length,
          totalRules: (rulesResponse?.rules || rulesResponse?.data?.rules || []).length,
          totalPackages: (packagesResponse?.packages || packagesResponse?.data?.packages || []).length,
          growthRate: analyticsResponse.summary?.growthRate || 0
        },
        userGrowth: analyticsResponse.userGrowth || [],
        tokenUsage: analyticsResponse.tokenUsage || [],
        revenueByPackage: analyticsResponse.revenueByPackage || [],
        monthlyRevenue: analyticsResponse.monthlyRevenue || [],
        topUsers: analyticsResponse.topUsers || []
      };

      console.log('Processed Data:', processedData);

      setAnalytics(processedData);
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError('Failed to load dashboard data');
      showSnackbar('Failed to load dashboard data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const showSnackbar = (message, severity = 'info') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleFeaturesMenuOpen = (event) => {
    setFeaturesMenuAnchor(event.currentTarget);
  };

  const handleFeaturesMenuClose = () => {
    setFeaturesMenuAnchor(null);
  };

  const quickActions = [
    {
      title: 'Create Agent',
      icon: <SmartToyIcon />,
      href: '/agents/create',
      color: 'primary',
      description: 'Create new AI agent'
    },
    {
      title: 'Astrology Knowledge Base',
      icon: <BookOpen />,
      href: '/astrology-knowledge-base',
      color: 'primary',
      description: 'View astrology knowledge base'
    },
    {
      title: 'Agent-Framework Mapping',
      icon: <TimelineIcon />,
      href: '/agent-framework-mapping',
      color: 'default',
      description: 'View agent-framework mapping'
    },
    {
      title: 'New Framework',
      icon: <LayersIcon />,
      href: '/input',
      color: 'secondary',
      description: 'Build analysis framework'
    },
    {
      title: 'Token Management',
      icon: <MonetizationIcon />,
      href: '/token-purchase',
      color: 'success',
      description: 'Manage user tokens'
    },
    {
      title: 'Analytics',
      icon: <AnalyticsIcon />,
      href: '/analytics',
      color: 'info',
      description: 'View detailed analytics'
    },
    {
      title: 'Validation',
      icon: <CheckIcon />,
      href: '/validation-dashboard',
      color: 'warning',
      description: 'System validation'
    },
  ];

  const platformFeatures = [
    {
      title: 'Admin Review Tools',
      description: 'Advanced AI agent Response Review and management',
      icon: <Reviews />,
      status: 'Active',
      href: '/admin-review'
    },
    {
      title: 'Search Engine',
      description: 'Advanced semantic search capabilities',
      icon: <ViewIcon />,
      status: 'Active',
      href: '/search'
    },
    {
      title: 'Framework Evaluation',
      description: 'Comprehensive framework testing and validation',
      icon: <AssessmentIcon />,
      status: 'Beta',
      href: '/framework-evaluation'
    },
    {
      title: 'PPTX Processor',
      description: 'Automated PowerPoint content processing',
      icon: <CloudIcon />,
      status: 'Beta',
      href: '/pptx-processor'
    },
    {
      title: 'Framework Migration',
      description: 'Seamless data migration tools',
      icon: <CloudSyncIcon />,
      status: 'Beta',
      href: '/migrate-frameworks'
    },
    {
      title: 'Prescriptive Predictions',
      description: 'AI-powered prescriptive predictions system',
      icon: <AutoAwesomeIcon />,
      status: 'Coming Soon',
      href: '#'
    }
  ];

  const StatCard = ({ title, value, subtitle, icon, color = 'primary', trend, onClick }) => (
    <Card
      sx={{
        height: '100%',
        cursor: onClick ? 'pointer' : 'default',
        transition: 'all 0.2s ease',
        background: `linear-gradient(135deg, ${theme.palette[color].main}08 0%, ${theme.palette[color].main}03 100%)`,
        border: `1px solid ${theme.palette[color].main}15`,
        '&:hover': onClick ? {
          transform: 'translateY(-2px)',
          boxShadow: `0 4px 15px ${theme.palette[color].main}20`,
        } : {}
      }}
      onClick={onClick}
    >
      <CardContent sx={{ p: 1.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ flexGrow: 1, minWidth: 0 }}>
            <div style={{ display: 'flex',  alignItems: 'center' }}>
              <Typography variant="h5" component="div" sx={{ fontWeight: 600, color: theme.palette[color].main, fontSize: { xs: '1.1rem', sm: '1.3rem' } }}>
                {value}
              </Typography>
              <Avatar
                sx={{
                  bgcolor: `${color}.main`,
                  width: { xs: 24, sm: 24 },
                  height: { xs: 24, sm: 24 },
                  ml: 1
                }}
              >
                {React.cloneElement(icon, { sx: { fontSize: { xs: '0.9rem', sm: '0.9rem' } } })}
              </Avatar>
            </div>

            <Typography variant="subtitle2" sx={{ fontWeight: 500, mb: 0.2, fontSize: { xs: '0.75rem', sm: '0.85rem' } }}>
              {title}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', fontSize: { xs: '0.65rem', sm: '0.7rem' } }}>
              {subtitle}
            </Typography>
            {trend !== undefined && (
              <Box sx={{ display: 'flex', alignItems: 'center', mt: 0.3 }}>
                <TrendingUpIcon sx={{ fontSize: 12, color: trend >= 0 ? 'success.main' : 'error.main', mr: 0.3 }} />
                <Typography variant="caption" color={trend >= 0 ? 'success.main' : 'error.main'} sx={{ fontWeight: 500, fontSize: '0.65rem' }}>
                  {trend >= 0 ? '+' : ''}{trend}%
                </Typography>
              </Box>
            )}
          </Box>

        </Box>
      </CardContent>
    </Card>
  );

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <CircularProgress size={60} />
      </Box>
    );
  }

  return (
    <Box sx={{ width: '100%', minHeight: '100vh', bgcolor: '#f8f9fa' }}>
      {/* Compact Header */}
      <Box
        sx={{
          bgcolor: 'white',
          borderBottom: '1px solid #e0e0e0',
          px: { xs: 2, sm: 3 },
          py: 1.5,
          mb: 2
        }}
      >
        <Container maxWidth="xl">
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
            <Box>
              <Typography variant="h6" component="h1" sx={{ fontWeight: 600, color: '#2d3748', fontSize: { xs: '1rem', sm: '1rem' } }}>
                Jyotiq AI Dashboard
              </Typography>
              <Typography variant="caption" sx={{ color: '#718096', display: { xs: 'none', sm: 'block' } }}>
                Platform performance overview
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <IconButton
                onClick={fetchDashboardData}
                disabled={loading}
                size="small"
                sx={{ color: '#4a5568' }}
              >
                <RefreshIcon fontSize="small" />
              </IconButton>
              <Button
                variant="outlined"
                startIcon={<ExpandMoreIcon />}
                onClick={handleFeaturesMenuOpen}
                size="small"
                sx={{
                  borderColor: '#e2e8f0',
                  color: '#4a5568',
                  fontSize: '0.75rem',
                  px: 1.5,
                  '&:hover': {
                    borderColor: '#cbd5e0',
                    bgcolor: '#f7fafc'
                  }
                }}
              >
                Features
              </Button>
            </Box>
          </Box>
        </Container>
      </Box>

      {/* Features Dropdown Menu */}
      <Menu
        anchorEl={featuresMenuAnchor}
        open={Boolean(featuresMenuAnchor)}
        onClose={handleFeaturesMenuClose}
        PaperProps={{
          sx: { minWidth: 300, maxHeight: 400 }
        }}
      >
        {platformFeatures.map((feature, index) => (
          <MenuItem
            key={index}
            onClick={() => {
              handleFeaturesMenuClose();
              if (feature.href !== '#') window.location.href = feature.href;
            }}
            disabled={feature.status === 'Coming Soon'}
          >
            <Avatar sx={{ bgcolor: 'primary.main', mr: 2, width: 32, height: 32 }}>
              {feature.icon}
            </Avatar>
            <Box sx={{ flexGrow: 1 }}>
              <Typography variant="subtitle2">{feature.title}</Typography>
              <Typography variant="caption" color="text.secondary">
                {feature.description}
              </Typography>
              <Box sx={{ mt: 0.5 }}>
                <Chip
                  label={feature.status}
                  size="small"
                  color={
                    feature.status === 'Active' ? 'success' :
                      feature.status === 'Beta' ? 'warning' : 'default'
                  }
                />
              </Box>
            </Box>
          </MenuItem>
        ))}
      </Menu>

      <Container maxWidth="xl" sx={{ px: { xs: 1, sm: 2, md: 3 } }}>
        {/* Compact Plan Info */}
        {planInfo && (
          <Box sx={{ mb: 2 }}>
            <Card
              sx={{
                background: planInfo.currentPlan === 'C'
                  ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                  : planInfo.currentPlan === 'B'
                    ? 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'
                    : 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
                color: 'white',
                p: { xs: 2, sm: 2.5 },
                border: 'none',
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Avatar
                    sx={{
                      bgcolor: 'rgba(255,255,255,0.3)',
                      width: { xs: 36, sm: 44 },
                      height: { xs: 36, sm: 44 }
                    }}
                  >
                    <BusinessIcon sx={{ fontSize: { xs: '1.2rem', sm: '1.5rem' } }} />
                  </Avatar>
                  <Box>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600, fontSize: { xs: '0.95rem', sm: '1.1rem' } }}>
                      {planInfo.planName || `Plan ${planInfo.currentPlan}`}
                    </Typography>
                    <Chip
                      label={`Plan ${planInfo.currentPlan}`}
                      size="small"
                      sx={{
                        bgcolor: 'rgba(255,255,255,0.2)',
                        color: 'white',
                        fontWeight: 500,
                        height: 20,
                        fontSize: '0.7rem'
                      }}
                    />
                  </Box>
                </Box>

                <Box sx={{ mt: { xs: 1, sm: 0 } }}>
                  {planInfo.currentPlan !== 'C' ? (
                    <Button
                      variant="contained"
                      size="small"
                      endIcon={<TrendingUpIcon />}
                      href="/plan-management"
                      sx={{
                        bgcolor: 'rgba(255,255,255,0.2)',
                        color: 'white',
                        border: '1px solid rgba(255,255,255,0.5)',
                        fontWeight: 500,
                        fontSize: '0.75rem',
                        '&:hover': {
                          bgcolor: 'rgba(255,255,255,0.3)',
                        }
                      }}
                    >
                      Upgrade
                    </Button>
                  ) : (
                    <Typography variant="caption" sx={{ opacity: 0.9, fontWeight: 500 }}>
                      Premium Active
                    </Typography>
                  )}
                </Box>
              </Box>
            </Card>
          </Box>
        )}
        {/* Compact Quick Actions */}
        <Box sx={{ mb: 2 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#2d3748', mb: 1, fontSize: { xs: '0.95rem', sm: '1.1rem' } }}>
            Quick Actions
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {quickActions.map((action, index) => (
              <Card
                key={index}
                sx={{
                  p: 1,
                  textAlign: 'center',
                  cursor: 'pointer',
                  border: '1px solid #e2e8f0',
                  boxShadow: 'none',
                  minWidth: { xs: '80px', sm: '100px' },
                  flex: { xs: '1 1 calc(25% - 8px)', sm: '1 1 calc(14.28% - 8px)' },
                  height: { xs: '70px', sm: '80px' },
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'all 0.2s',
                  '&:hover': {
                    borderColor: '#cbd5e0',
                    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                    transform: 'translateY(-1px)'
                  }
                }}
                onClick={() => window.location.href = action.href}
              >
                <Box sx={{ color: action.color === 'primary' ? '#3182ce' : '#48bb78', mb: 0.5 }}>
                  {React.cloneElement(action.icon, { sx: { fontSize: { xs: '1rem', sm: '1.2rem' } } })}
                </Box>
                <Typography variant="caption" sx={{
                  color: '#4a5568',
                  fontWeight: 500,
                  fontSize: { xs: '0.6rem', sm: '0.6rem' },
                  lineHeight: 1.2,
                  textAlign: 'center'
                }}>
                  {action.title}
                </Typography>
              </Card>
            ))}
          </Box>
        </Box>
        {/* Compact Key Metrics */}
        <Box sx={{ mb: 2 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#2d3748', mb: 1, fontSize: { xs: '0.95rem', sm: '1.1rem' } }}>
            Platform Overview
          </Typography>
          <div style={{ 
            display: 'flex', 
            flexWrap: 'wrap', 
            gap: '12px', 
            alignItems: 'stretch'
          }}>
            <div style={{ flex: '1 1 auto', minWidth: '160px', maxWidth: '200px' }}>
              <StatCard
                title="Users"
                value={analytics.summary.totalUsers}
                subtitle={`${analytics.summary.activeUsers} active`}
                icon={<PeopleIcon />}
                color="primary"
                trend={analytics.summary.growthRate}
              />
            </div>
            <div style={{ flex: '1 1 auto', minWidth: '160px', maxWidth: '200px' }}>
              <StatCard
                title="Revenue"
                value={`₹${analytics.summary.totalRevenue.toLocaleString()}`}
                subtitle="All-time"
                icon={<MonetizationIcon />}
                color="success"
              />
            </div>
            <div style={{ flex: '1 1 auto', minWidth: '160px', maxWidth: '200px' }}>
              <StatCard
                title="Agents"
                value={analytics.summary.totalAgents}
                subtitle="Active"
                icon={<SmartToyIcon />}
                color="secondary"
              />
            </div>
            <div style={{ flex: '1 1 auto', minWidth: '160px', maxWidth: '200px' }}>
              <StatCard
                title="Frameworks"
                value={analytics.summary.totalFrameworks}
                subtitle={`${analytics.summary.totalRules} rules`}
                icon={<FrameworkIcon />}
                color="warning"
              />
            </div>
            <div style={{ flex: '1 1 auto', minWidth: '160px', maxWidth: '200px' }}>
              <StatCard
                title="Rules"
                value={analytics.summary.totalRules}
                subtitle="Configured"
                icon={<RuleIcon />}
                color="info"
              />
            </div>
            <div style={{ flex: '1 1 auto', minWidth: '160px', maxWidth: '200px' }}>
              <StatCard
                title="Packages"
                value={analytics.summary.totalPackages}
                subtitle="Available"
                icon={<PackageIcon />}
                color="error"
              />
            </div>
          </div>
        </Box>

        {/* Compact Analytics Charts */}
        <Box sx={{ mb: 2 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#2d3748', mb: 1, fontSize: { xs: '0.95rem', sm: '1.1rem' } }}>
            Analytics Overview
          </Typography>
          <div style={{ 
            display: 'flex', 
            flexWrap: 'wrap', 
            gap: '16px', 
            // justifyContent: 'center',
            alignItems: 'stretch'
          }}>
            {/* User Growth */}
            <div style={{ flex: '1 1 auto', minWidth: '300px', maxWidth: '400px' }}>
              <Card sx={{ p: 2, height: '280px' }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1, fontSize: { xs: '0.85rem', sm: '0.95rem' } }}>
                  User Growth
                </Typography>
                <ResponsiveContainer width="100%" height="85%">
                  <AreaChart data={analytics.userGrowth}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="date" stroke="#718096" fontSize={10} />
                    <YAxis stroke="#718096" fontSize={10} />
                    <RechartsTooltip />
                    <Area
                      type="monotone"
                      dataKey="newUsers"
                      stroke="#4299e1"
                      fill="#4299e1"
                      fillOpacity={0.3}
                      name="New Users"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </Card>
            </div>

            {/* Revenue by Package */}
            <div style={{ flex: '1 1 auto', minWidth: '300px', maxWidth: '400px' }}>
              <Card sx={{ p: 2, height: '280px' }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1, fontSize: { xs: '0.85rem', sm: '0.95rem' } }}>
                  Revenue by Package
                </Typography>
                {analytics.revenueByPackage.length > 0 ? (
                  <ResponsiveContainer width="100%" height="85%">
                    <PieChart>
                      <Pie
                        data={analytics.revenueByPackage}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="revenue"
                      >
                        {analytics.revenueByPackage.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={['#4299e1', '#48bb78', '#ed8936', '#9f7aea'][index % 4]} />
                        ))}
                      </Pie>
                      <RechartsTooltip />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '85%' }}>
                    <Typography variant="caption" color="text.secondary">
                      No revenue data
                    </Typography>
                  </Box>
                )}
              </Card>
            </div>

            {/* Monthly Revenue */}
            <div style={{ flex: '1 1 auto', minWidth: '300px', maxWidth: '400px' }}>
              <Card sx={{ p: 2, height: '280px' }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1, fontSize: { xs: '0.85rem', sm: '0.95rem' } }}>
                  Monthly Revenue
                </Typography>
                <ResponsiveContainer width="100%" height="85%">
                  <BarChart data={analytics.monthlyRevenue}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="month" stroke="#718096" fontSize={10} />
                    <YAxis stroke="#718096" fontSize={10} />
                    <RechartsTooltip />
                    <Bar dataKey="revenue" fill="#48bb78" name="Revenue (₹)" />
                  </BarChart>
                </ResponsiveContainer>
              </Card>
            </div>

            {/* Token Usage */}
            <div style={{ flex: '1 1 auto', minWidth: '300px', maxWidth: '400px' }}>
              <Card sx={{ p: 2, height: '280px' }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1, fontSize: { xs: '0.85rem', sm: '0.95rem' } }}>
                  Token Usage
                </Typography>
                <ResponsiveContainer width="100%" height="85%">
                  <LineChart data={analytics.tokenUsage}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="date" stroke="#718096" fontSize={10} />
                    <YAxis stroke="#718096" fontSize={10} />
                    <RechartsTooltip />
                    <Line
                      type="monotone"
                      dataKey="tokensUsed"
                      stroke="#9f7aea"
                      strokeWidth={2}
                      name="Tokens Used"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </Card>
            </div>
          </div>
        </Box>

        {/* Compact Top Users */}
        {analytics.topUsers.length > 0 && (
          <Box sx={{ mt: 2 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#2d3748', mb: 1, fontSize: { xs: '0.95rem', sm: '1.1rem' } }}>
              Top Users by Token Usage
            </Typography>
            <Card sx={{ maxHeight: '200px', overflow: 'auto' }}>
              <Box sx={{ p: 1 }}>
                {analytics.topUsers.slice(0, 5).map((user, index) => (
                  <Box
                    key={user._id}
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      p: 1,
                      borderBottom: index < Math.min(analytics.topUsers.length, 5) - 1 ? '1px solid #e2e8f0' : 'none'
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0, flex: 1 }}>
                      <Avatar sx={{ bgcolor: 'primary.main', width: 28, height: 28, fontSize: '0.8rem' }}>
                        {index + 1}
                      </Avatar>
                      <Box sx={{ minWidth: 0, flex: 1 }}>
                        <Typography variant="caption" sx={{ fontWeight: 500, display: 'block', fontSize: { xs: '0.7rem', sm: '0.75rem' } }}>
                          {user.email.length > 20 ? `${user.email.substring(0, 20)}...` : user.email}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" sx={{ fontSize: { xs: '0.65rem', sm: '0.7rem' } }}>
                          {user.requests} requests
                        </Typography>
                      </Box>
                    </Box>
                    <Chip
                      label={`${Math.abs(user.tokensUsed)}`}
                      color="primary"
                      size="small"
                      sx={{
                        height: 20,
                        fontSize: '0.65rem',
                        '& .MuiChip-label': { px: 1 }
                      }}
                    />
                  </Box>
                ))}
              </Box>
            </Card>
          </Box>
        )}


      </Container>

      {/* Compact Floating Action Button */}
      <Fab
        color="primary"
        size="medium"
        aria-label="add"
        sx={{
          position: 'fixed',
          bottom: { xs: 16, sm: 20 },
          right: { xs: 16, sm: 20 },
          zIndex: 1000,
          width: { xs: 48, sm: 56 },
          height: { xs: 48, sm: 56 }
        }}
        onClick={() => window.location.href = '/agents/create'}
      >
        <AddIcon sx={{ fontSize: { xs: '1.2rem', sm: '1.5rem' } }} />
      </Fab>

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
    </Box>
  );
};

export default AdminDashboard;
