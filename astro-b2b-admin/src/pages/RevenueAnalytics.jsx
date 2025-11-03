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
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  LinearProgress
} from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  AttachMoney as RevenueIcon,
  People as PeopleIcon,
  Business as BusinessIcon,
  Psychology as PsychologyIcon,
  Assignment as FrameworkIcon,
  Rule as RuleIcon,
  Api as ApiIcon,
  Assessment as AssessmentIcon,
  Download as DownloadIcon,
  Refresh as RefreshIcon,
  Visibility as ViewIcon,
  MonetizationOn as MonetizationIcon,
  AccountBalance as AccountBalanceIcon,
  CreditCard as CreditCardIcon,
  Receipt as ReceiptIcon,
  Timeline as TimelineIcon,
  BarChart as BarChartIcon,
  PieChart as PieChartIcon,
  ShowChart as ShowChartIcon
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
  Legend,
  ResponsiveContainer,
  ComposedChart
} from 'recharts';
import { adminApiService } from '../services/adminApiService';

const RevenueAnalytics = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState(0);
  const [dateRange, setDateRange] = useState('30d');
  const [analytics, setAnalytics] = useState({
    summary: {
      totalRevenue: 0,
      monthlyRecurringRevenue: 0,
      totalUsers: 0,
      activeUsers: 0,
      conversionRate: 0,
      averageRevenuePerUser: 0,
      churnRate: 0,
      growthRate: 0
    },
    revenue: {
      monthly: [],
      daily: [],
      byPlan: [],
      bySource: [],
      trends: []
    },
    users: {
      growth: [],
      activity: [],
      demographics: [],
      retention: []
    },
    business: {
      clients: [],
      subscriptions: [],
      usage: [],
      performance: []
    }
  });
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });
  const theme = useTheme();

  useEffect(() => {
    fetchAnalyticsData();
    const interval = setInterval(fetchAnalyticsData, 300000); // Refresh every 5 minutes
    return () => clearInterval(interval);
  }, [dateRange]);

  const fetchAnalyticsData = async () => {
    try {
      setLoading(true);
      
      // Fetch analytics data from backend
      const response = await adminApiService.getAnalytics({ range: dateRange });
      
      // Process and enhance the data
      const processedData = {
        summary: {
          totalRevenue: response.summary?.totalRevenue || 0,
          monthlyRecurringRevenue: response.summary?.totalRevenue * 0.8 || 0, // Estimate MRR
          totalUsers: response.summary?.totalUsers || 0,
          activeUsers: response.summary?.activeUsers || 0,
          conversionRate: 12.3, // Mock data
          averageRevenuePerUser: response.summary?.totalRevenue / (response.summary?.totalUsers || 1) || 0,
          churnRate: 2.1, // Mock data
          growthRate: response.summary?.growthRate || 0
        },
        revenue: {
          monthly: response.monthlyRevenue || generateMockMonthlyRevenue(),
          daily: response.userGrowth || generateMockDailyRevenue(),
          byPlan: response.revenueByPackage || generateMockPlanRevenue(),
          bySource: generateMockSourceRevenue(),
          trends: generateMockTrends()
        },
        users: {
          growth: response.userGrowth || generateMockUserGrowth(),
          activity: response.userActivity || generateMockUserActivity(),
          demographics: generateMockDemographics(),
          retention: generateMockRetention()
        },
        business: {
          clients: generateMockClients(),
          subscriptions: generateMockSubscriptions(),
          usage: response.endpointUsage || generateMockUsage(),
          performance: generateMockPerformance()
        }
      };
      
      setAnalytics(processedData);
    } catch (err) {
      console.error('Error fetching analytics data:', err);
      setError('Failed to load analytics data');
      showSnackbar('Failed to load analytics data', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Mock data generators
  const generateMockMonthlyRevenue = () => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return months.map((month, index) => ({
      month,
      revenue: Math.floor(Math.random() * 50000) + 20000,
      users: Math.floor(Math.random() * 200) + 100,
      growth: Math.floor(Math.random() * 20) - 5
    }));
  };

  const generateMockDailyRevenue = () => {
    const days = [];
    for (let i = 29; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      days.push({
        date: date.toISOString().split('T')[0],
        revenue: Math.floor(Math.random() * 2000) + 500,
        users: Math.floor(Math.random() * 50) + 10
      });
    }
    return days;
  };

  const generateMockPlanRevenue = () => [
    { name: 'Plan A (Free)', revenue: 0, users: 150, percentage: 60 },
    { name: 'Plan B (Managed)', revenue: 24500, users: 80, percentage: 32 },
    { name: 'Plan C (Enterprise)', revenue: 22350, users: 15, percentage: 8 }
  ];

  const generateMockSourceRevenue = () => [
    { name: 'Direct Sales', revenue: 25000, percentage: 45 },
    { name: 'Website', revenue: 18000, percentage: 32 },
    { name: 'Referrals', revenue: 8000, percentage: 14 },
    { name: 'Partnerships', revenue: 5000, percentage: 9 }
  ];

  const generateMockTrends = () => {
    const trends = [];
    for (let i = 11; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      trends.push({
        month: date.toISOString().substring(0, 7),
        revenue: Math.floor(Math.random() * 10000) + 30000,
        mrr: Math.floor(Math.random() * 8000) + 25000,
        churn: Math.random() * 5 + 1,
        growth: Math.random() * 20 + 5
      });
    }
    return trends;
  };

  const generateMockUserGrowth = () => {
    const growth = [];
    for (let i = 29; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      growth.push({
        date: date.toISOString().split('T')[0],
        newUsers: Math.floor(Math.random() * 20) + 5,
        totalUsers: 200 + Math.floor(Math.random() * 50)
      });
    }
    return growth;
  };

  const generateMockUserActivity = () => {
    const hours = [];
    for (let i = 0; i < 24; i++) {
      hours.push({
        hour: i.toString().padStart(2, '0'),
        sessions: Math.floor(Math.random() * 100) + 20,
        uniqueUsers: Math.floor(Math.random() * 50) + 10
      });
    }
    return hours;
  };

  const generateMockDemographics = () => [
    { category: 'Astrology Services', count: 120, percentage: 48 },
    { category: 'Wellness Centers', count: 60, percentage: 24 },
    { category: 'Consultants', count: 45, percentage: 18 },
    { category: 'Platforms', count: 25, percentage: 10 }
  ];

  const generateMockRetention = () => [
    { period: 'Week 1', retention: 95 },
    { period: 'Week 2', retention: 88 },
    { period: 'Month 1', retention: 75 },
    { period: 'Month 3', retention: 60 },
    { period: 'Month 6', retention: 45 },
    { period: 'Year 1', retention: 35 }
  ];

  const generateMockClients = () => [
    { name: 'AstroConsult Pro', plan: 'Plan C', revenue: 149, status: 'Active', joinDate: '2024-01-15' },
    { name: 'Vedic Wisdom Center', plan: 'Plan B', revenue: 49, status: 'Active', joinDate: '2024-02-20' },
    { name: 'Cosmic Insights', plan: 'Plan B', revenue: 49, status: 'Active', joinDate: '2024-03-10' },
    { name: 'Star Guidance LLC', plan: 'Plan C', revenue: 149, status: 'Active', joinDate: '2024-01-30' },
    { name: 'Lunar Consulting', plan: 'Plan A', revenue: 0, status: 'Trial', joinDate: '2024-04-05' }
  ];

  const generateMockSubscriptions = () => [
    { plan: 'Plan A', count: 150, revenue: 0, growth: 5.2 },
    { plan: 'Plan B', count: 80, revenue: 3920, growth: 12.8 },
    { plan: 'Plan C', count: 15, revenue: 2235, growth: 8.5 }
  ];

  const generateMockUsage = () => [
    { endpoint: '/api/chat', requests: 15420, tokensUsed: 125000, avgResponseTime: 1200, uniqueUsers: 45 },
    { endpoint: '/api/frameworks', requests: 8200, tokensUsed: 45000, avgResponseTime: 800, uniqueUsers: 32 },
    { endpoint: '/api/agents', requests: 5600, tokensUsed: 32000, avgResponseTime: 950, uniqueUsers: 28 },
    { endpoint: '/api/rules', requests: 3200, tokensUsed: 18000, avgResponseTime: 600, uniqueUsers: 25 }
  ];

  const generateMockPerformance = () => [
    { metric: 'API Uptime', value: 99.9, target: 99.5, status: 'excellent' },
    { metric: 'Response Time', value: 1200, target: 2000, status: 'good' },
    { metric: 'Error Rate', value: 0.1, target: 1.0, status: 'excellent' },
    { metric: 'Customer Satisfaction', value: 4.8, target: 4.5, status: 'excellent' }
  ];

  const showSnackbar = (message, severity = 'info') => {
    setSnackbar({ open: true, message, severity });
  };

  const StatCard = ({ title, value, subtitle, icon, color = 'primary', trend, trendValue }) => (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box>
            <Typography variant="h4" component="div" sx={{ fontWeight: 600 }}>
              {typeof value === 'number' && value > 1000 ? 
                `$${value.toLocaleString()}` : 
                typeof value === 'number' ? 
                value.toLocaleString() : 
                value
              }
            </Typography>
            <Typography variant="subtitle1" color="text.secondary" gutterBottom>
              {title}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {subtitle}
            </Typography>
            {trend && (
              <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                {trend === 'up' ? (
                  <TrendingUpIcon sx={{ fontSize: 16, color: 'success.main', mr: 0.5 }} />
                ) : (
                  <TrendingDownIcon sx={{ fontSize: 16, color: 'error.main', mr: 0.5 }} />
                )}
                <Typography variant="caption" color={trend === 'up' ? 'success.main' : 'error.main'}>
                  {trendValue}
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

  const renderOverviewTab = () => (
    <Box>
      {/* Key Metrics */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Revenue"
            value={analytics.summary.totalRevenue}
            subtitle="All-time revenue"
            icon={<RevenueIcon />}
            color="success"
            trend="up"
            trendValue="+12.5% this month"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Monthly Recurring Revenue"
            value={analytics.summary.monthlyRecurringRevenue}
            subtitle="Predictable monthly revenue"
            icon={<MonetizationIcon />}
            color="primary"
            trend="up"
            trendValue="+8.3% this month"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Active Users"
            value={analytics.summary.activeUsers}
            subtitle={`${analytics.summary.totalUsers} total users`}
            icon={<PeopleIcon />}
            color="info"
            trend="up"
            trendValue="+15.2% this month"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="ARPU"
            value={analytics.summary.averageRevenuePerUser}
            subtitle="Average revenue per user"
            icon={<AccountBalanceIcon />}
            color="warning"
            trend="up"
            trendValue="+5.7% this month"
          />
        </Grid>
      </Grid>

      {/* Revenue Trends */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={8}>
          <Card>
            <CardHeader title="Revenue Trends" />
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <ComposedChart data={analytics.revenue.trends}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <RechartsTooltip />
                  <Legend />
                  <Bar yAxisId="left" dataKey="revenue" fill="#1976d2" name="Revenue" />
                  <Line yAxisId="right" type="monotone" dataKey="mrr" stroke="#dc004e" name="MRR" />
                </ComposedChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card>
            <CardHeader title="Revenue by Plan" />
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={analytics.revenue.byPlan}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percentage }) => `${name}: ${percentage}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="revenue"
                  >
                    {analytics.revenue.byPlan.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={['#1976d2', '#dc004e', '#2e7d32'][index]} />
                    ))}
                  </Pie>
                  <RechartsTooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Business Performance */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardHeader title="Business Metrics" />
            <CardContent>
              <List>
                {analytics.business.performance.map((metric, index) => (
                  <ListItem key={index}>
                    <ListItemText
                      primary={metric.metric}
                      secondary={
                        <Box>
                          <Typography variant="body2" color="text.secondary">
                            {metric.value} {metric.metric === 'Response Time' ? 'ms' : 
                             metric.metric === 'Error Rate' ? '%' : 
                             metric.metric === 'Customer Satisfaction' ? '/5' : '%'}
                          </Typography>
                          <LinearProgress 
                            variant="determinate" 
                            value={metric.value / metric.target * 100} 
                            color={metric.status === 'excellent' ? 'success' : 'primary'}
                            sx={{ mt: 1 }}
                          />
                        </Box>
                      }
                    />
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card>
            <CardHeader title="Top Clients" />
            <CardContent>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Client</TableCell>
                      <TableCell>Plan</TableCell>
                      <TableCell align="right">Revenue</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {analytics.business.clients.slice(0, 5).map((client, index) => (
                      <TableRow key={index}>
                        <TableCell>{client.name}</TableCell>
                        <TableCell>
                          <Chip label={client.plan} size="small" />
                        </TableCell>
                        <TableCell align="right">${client.revenue}/mo</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );

  const renderRevenueTab = () => (
    <Box>
      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Card>
            <CardHeader title="Daily Revenue" />
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={analytics.revenue.daily}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <RechartsTooltip />
                  <Area type="monotone" dataKey="revenue" stroke="#1976d2" fill="#1976d2" fillOpacity={0.3} />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card>
            <CardHeader title="Revenue Sources" />
            <CardContent>
              <List>
                {analytics.revenue.bySource.map((source, index) => (
                  <ListItem key={index}>
                    <ListItemText
                      primary={source.name}
                      secondary={`$${source.revenue.toLocaleString()} (${source.percentage}%)`}
                    />
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );

  const renderUsersTab = () => (
    <Box>
      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Card>
            <CardHeader title="User Growth" />
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={analytics.users.growth}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <RechartsTooltip />
                  <Legend />
                  <Line type="monotone" dataKey="newUsers" stroke="#1976d2" name="New Users" />
                  <Line type="monotone" dataKey="totalUsers" stroke="#dc004e" name="Total Users" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card>
            <CardHeader title="User Demographics" />
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={analytics.users.demographics}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percentage }) => `${name}: ${percentage}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="count"
                  >
                    {analytics.users.demographics.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={['#1976d2', '#dc004e', '#2e7d32', '#ed6c02'][index]} />
                    ))}
                  </Pie>
                  <RechartsTooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );

  const renderBusinessTab = () => (
    <Box>
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardHeader title="Subscription Breakdown" />
            <CardContent>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Plan</TableCell>
                      <TableCell align="right">Subscribers</TableCell>
                      <TableCell align="right">Revenue</TableCell>
                      <TableCell align="right">Growth</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {analytics.business.subscriptions.map((sub, index) => (
                      <TableRow key={index}>
                        <TableCell>{sub.plan}</TableCell>
                        <TableCell align="right">{sub.count}</TableCell>
                        <TableCell align="right">${sub.revenue}/mo</TableCell>
                        <TableCell align="right">
                          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                            <TrendingUpIcon sx={{ fontSize: 16, color: 'success.main', mr: 0.5 }} />
                            {sub.growth}%
                          </Box>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card>
            <CardHeader title="API Usage" />
            <CardContent>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Endpoint</TableCell>
                      <TableCell align="right">Requests</TableCell>
                      <TableCell align="right">Avg Response</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {analytics.business.usage.map((usage, index) => (
                      <TableRow key={index}>
                        <TableCell>{usage.endpoint}</TableCell>
                        <TableCell align="right">{usage.requests.toLocaleString()}</TableCell>
                        <TableCell align="right">{usage.avgResponseTime}ms</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>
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
          Revenue & Business Analytics
        </Typography>
        <Typography variant="h6" color="text.secondary">
          Comprehensive business intelligence and revenue tracking for your astrology platform
        </Typography>
        <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Date Range</InputLabel>
            <Select
              value={dateRange}
              label="Date Range"
              onChange={(e) => setDateRange(e.target.value)}
            >
              <MenuItem value="7d">Last 7 days</MenuItem>
              <MenuItem value="30d">Last 30 days</MenuItem>
              <MenuItem value="90d">Last 90 days</MenuItem>
              <MenuItem value="1y">Last year</MenuItem>
            </Select>
          </FormControl>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={fetchAnalyticsData}
            disabled={loading}
          >
            Refresh
          </Button>
          <Button
            variant="contained"
            startIcon={<DownloadIcon />}
          >
            Export Report
          </Button>
        </Box>
      </Box>

      {/* Tabs */}
      <Paper sx={{ mb: 4 }}>
        <Tabs value={activeTab} onChange={(e, newValue) => setActiveTab(newValue)}>
          <Tab label="Overview" />
          <Tab label="Revenue" />
          <Tab label="Users" />
          <Tab label="Business" />
        </Tabs>
      </Paper>

      {/* Tab Content */}
      {activeTab === 0 && renderOverviewTab()}
      {activeTab === 1 && renderRevenueTab()}
      {activeTab === 2 && renderUsersTab()}
      {activeTab === 3 && renderBusinessTab()}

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

export default RevenueAnalytics;
