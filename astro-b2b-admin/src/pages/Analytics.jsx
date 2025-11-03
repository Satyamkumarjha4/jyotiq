import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  CardHeader,
  CircularProgress,
  Alert,
  Paper,
  useTheme,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Divider,
} from '@mui/material';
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
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import {
  TrendingUp as TrendingUpIcon,
  People as PeopleIcon,
  Api as ApiIcon,
  AttachMoney as RevenueIcon,
  Analytics as AnalyticsIcon,
  Download as DownloadIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';
import { adminAuthService } from '../services/adminAuthService';
import { API_BASE_URL, API_ENDPOINTS } from '../config';

const Analytics = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dateRange, setDateRange] = useState('30d');
  const [analytics, setAnalytics] = useState({
    summary: {
      totalUsers: 0,
      activeUsers: 0,
      totalRevenue: 0,
      totalApiRequests: 0,
      growthRate: 0,
    },
    userGrowth: [],
    tokenUsage: [],
    revenueByPackage: [],
    endpointUsage: [],
    topUsers: [],
    monthlyRevenue: [],
    userActivity: [],
  });

  const theme = useTheme();

  useEffect(() => {
    fetchAnalytics();
  }, [dateRange]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await adminAuthService.makeAuthenticatedRequest(
        `${API_BASE_URL}${API_ENDPOINTS.ANALYTICS.DASHBOARD}?range=${dateRange}`
      );

      if (response.ok) {
        const data = await response.json();

        const stats = data.stats || {};
        const transformed = {
          summary: {
            totalUsers: stats.totalUsers || 0,
            activeUsers: stats.activeUsers || 0,
            totalRevenue: stats.totalRevenue || 0,
            totalApiRequests: stats.today?.requests || 0,
            growthRate: 0
          },
          userGrowth: [],
          tokenUsage: [
            {
              date: new Date().toISOString().split('T')[0],
              tokensUsed: stats.today?.tokensUsed || 0,
              requests: stats.today?.requests || 0
            }
          ],
          revenueByPackage: (stats.popularPackages || []).map(pkg => ({
            name: pkg.name,
            revenue: pkg.sold
          })),
          endpointUsage: [],
          topUsers: [],
          monthlyRevenue: stats.monthlyChart || [],
          userActivity: []
        };

        setAnalytics(transformed);
      } else {
        throw new Error('Failed to fetch analytics');
      }
    } catch (err) {
      console.error('Error fetching analytics:', err);
      setError('Failed to load analytics. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const handleDateRangeChange = (event) => {
    setDateRange(event.target.value);
  };

  const handleExportData = async () => {
    try {
      const dataStr = JSON.stringify(analytics, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `analytics-${dateRange}-${new Date().toISOString().split('T')[0]}.json`;
      link.click();
    } catch (err) {
      console.error('Error exporting data:', err);
    }
  };

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <CircularProgress size={60} />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3, display: 'flex', flexDirection: 'column', gap: 3 }}>
      {/* Header */}
      <Box sx={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 2
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <AnalyticsIcon sx={{ fontSize: 32, color: 'primary.main' }} />
          <Box>
            <Typography variant="h4" component="h1" fontWeight={600}>
              Analytics Dashboard
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Monitor user activity, API usage, token consumption, and revenue metrics
            </Typography>
          </Box>
        </Box>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Date Range</InputLabel>
            <Select
              value={dateRange}
              label="Date Range"
              onChange={handleDateRangeChange}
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
            onClick={fetchAnalytics}
          >
            Refresh
          </Button>
          <Button
            variant="contained"
            startIcon={<DownloadIcon />}
            onClick={handleExportData}
          >
            Export
          </Button>
        </Box>
      </Box>

      {/* Error Alert */}
      {error && (
        <Alert severity="error" onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* Summary Cards */}
      <Box sx={{ 
        display: 'flex', 
        gap: 2,
        flexWrap: 'wrap'
      }}>
        <Card sx={{ flex: '1 1 calc(25% - 12px)', minWidth: '240px' }}>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Box>
                <Typography variant="subtitle2" color="text.secondary">
                  Total Users
                </Typography>
                <Typography variant="h4" component="div">
                  {analytics.summary.totalUsers.toLocaleString()}
                </Typography>
                <Typography variant="body2" color="success.main">
                  +{analytics.summary.growthRate}% from last period
                </Typography>
              </Box>
              <PeopleIcon sx={{ fontSize: 40, color: 'primary.main', opacity: 0.7 }} />
            </Box>
          </CardContent>
        </Card>

        <Card sx={{ flex: '1 1 calc(25% - 12px)', minWidth: '240px' }}>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Box>
                <Typography variant="subtitle2" color="text.secondary">
                  Active Users
                </Typography>
                <Typography variant="h4" component="div">
                  {analytics.summary.activeUsers.toLocaleString()}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {analytics.summary.totalUsers > 0
                    ? ((analytics.summary.activeUsers / analytics.summary.totalUsers) * 100).toFixed(1)
                    : 0}% active rate
                </Typography>
              </Box>
              <TrendingUpIcon sx={{ fontSize: 40, color: 'success.main', opacity: 0.7 }} />
            </Box>
          </CardContent>
        </Card>

        <Card sx={{ flex: '1 1 calc(25% - 12px)', minWidth: '240px' }}>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Box>
                <Typography variant="subtitle2" color="text.secondary">
                  API Requests
                </Typography>
                <Typography variant="h4" component="div">
                  {analytics.summary.totalApiRequests.toLocaleString()}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  in selected period
                </Typography>
              </Box>
              <ApiIcon sx={{ fontSize: 40, color: 'secondary.main', opacity: 0.7 }} />
            </Box>
          </CardContent>
        </Card>

        <Card sx={{ flex: '1 1 calc(25% - 12px)', minWidth: '240px' }}>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Box>
                <Typography variant="subtitle2" color="text.secondary">
                  Total Revenue
                </Typography>
                <Typography variant="h4" component="div">
                  ₹{analytics.summary.totalRevenue.toLocaleString()}
                </Typography>
                <Typography variant="body2" color="success.main">
                  From token packages
                </Typography>
              </Box>
              <RevenueIcon sx={{ fontSize: 40, color: 'warning.main', opacity: 0.7 }} />
            </Box>
          </CardContent>
        </Card>
      </Box>

      {/* Charts Row 1 */}
      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
        <Card sx={{ flex: '1 1 calc(66.666% - 8px)', minWidth: '320px' }}>
          <CardHeader title="User Growth" subheader="Daily user registration trends" />
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={analytics.userGrowth}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="newUsers"
                  stackId="1"
                  stroke={theme.palette.primary.main}
                  fill={theme.palette.primary.light}
                  name="New Users"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card sx={{ flex: '1 1 calc(33.333% - 8px)', minWidth: '280px' }}>
          <CardHeader title="Revenue by Package" subheader="Package performance distribution" />
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={analytics.revenueByPackage}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="revenue"
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                >
                  {analytics.revenueByPackage.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => [`$${value}`, 'Revenue']} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </Box>

      {/* Charts Row 2 */}
      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
        <Card sx={{ flex: '1 1 calc(66.666% - 8px)', minWidth: '320px' }}>
          <CardHeader title="Token Usage Trends" subheader="Daily token consumption and API requests" />
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={analytics.tokenUsage}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="tokensUsed"
                  stroke={theme.palette.success.main}
                  strokeWidth={3}
                  name="Tokens Used"
                />
                <Line
                  type="monotone"
                  dataKey="requests"
                  stroke={theme.palette.info.main}
                  strokeWidth={2}
                  name="API Requests"
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card sx={{ flex: '1 1 calc(33.333% - 8px)', minWidth: '280px' }}>
          <CardHeader title="User Activity" subheader="Sessions by hour of day" />
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={analytics.userActivity}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="hour" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="sessions" fill={theme.palette.primary.main} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </Box>

      {/* API Endpoint Usage */}
      {analytics.endpointUsage.length > 0 && (
        <Card>
          <CardHeader title="API Endpoint Usage" subheader="Most popular endpoints and their performance" />
          <CardContent>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {analytics.endpointUsage.map((endpoint, index) => (
                <Box key={index}>
                  <Paper sx={{ p: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Typography variant="h6" color="primary.main">
                        #{index + 1}
                      </Typography>
                      <Box>
                        <Typography variant="subtitle1" fontWeight={500}>
                          {endpoint.name}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {endpoint.usage} requests • {endpoint.uniqueUsers} unique users
                        </Typography>
                      </Box>
                    </Box>
                    <Box sx={{ textAlign: 'right' }}>
                      <Typography variant="h6" color="success.main">
                        {endpoint.tokensUsed.toLocaleString()}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Tokens Used
                      </Typography>
                    </Box>
                  </Paper>
                  {index < analytics.endpointUsage.length - 1 && <Divider sx={{ my: 1 }} />}
                </Box>
              ))}
            </Box>
          </CardContent>
        </Card>
      )}

      {/* Top Users */}
      {analytics.topUsers.length > 0 && (
        <Card>
          <CardHeader title="Top Users by Token Usage" subheader="Users consuming the most tokens in the selected period" />
          <CardContent>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {analytics.topUsers.map((user, index) => (
                <Box key={index}>
                  <Paper sx={{ p: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Typography variant="h6" color="primary.main">
                        #{index + 1}
                      </Typography>
                      <Box>
                        <Typography variant="subtitle1" fontWeight={500}>
                          {user.userName || user.email}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {user.requests} requests
                        </Typography>
                      </Box>
                    </Box>
                    <Box sx={{ textAlign: 'right' }}>
                      <Typography variant="h6" color="warning.main">
                        {user.tokensUsed.toLocaleString()}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Tokens Used
                      </Typography>
                    </Box>
                  </Paper>
                  {index < analytics.topUsers.length - 1 && <Divider sx={{ my: 1 }} />}
                </Box>
              ))}
            </Box>
          </CardContent>
        </Card>
      )}

      {/* Monthly Revenue Trend */}
      {analytics.monthlyRevenue.length > 0 && (
        <Card>
          <CardHeader title="Monthly Revenue Trend" subheader="Revenue growth over time" />
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={analytics.monthlyRevenue}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(value, name) => [
                  name === 'revenue' ? `$${value}` : value,
                  name === 'revenue' ? 'Revenue' : 'Transactions'
                ]} />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  stroke={theme.palette.success.main}
                  strokeWidth={3}
                  name="Revenue ($)"
                />
                <Line
                  type="monotone"
                  dataKey="transactions"
                  stroke={theme.palette.info.main}
                  strokeWidth={2}
                  name="Transactions"
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}
    </Box>
  );
};

export default Analytics;