import React, { useState, useEffect } from 'react';
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  Avatar,
  LinearProgress,
  Button,
  Paper,
  Divider,
  IconButton,
  Tooltip
} from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  Schedule as ScheduleIcon,
  Stars as StarsIcon,
  ChatBubble as ChatIcon,
  Refresh as RefreshIcon,
  Psychology as PsychologyIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import ReportDownloadButton from '../components/ReportDownloadButton';
import { useUser } from '../contexts/UserContext';
import { cacheService } from '../services/cacheService';

const AuthDashboard = () => {
  const { user } = useUser();
  const navigate = useNavigate();
  const [dashboardData, setDashboardData] = useState({
    currentDasha: null,
    transitData: null,
    horaData: null,
    panchangData: null,
    loading: true
  });

  const [quickStats, setQuickStats] = useState({
    totalChats: 0,
    favoriteAgent: 'Marriage Timing Expert',
    lastPrediction: null
  });

  useEffect(() => {
    loadDashboardData();
  }, [user]);

  const loadDashboardData = async () => {
    try {
      setDashboardData(prev => ({ ...prev, loading: true }));
      
      const userId = user?.id;
      const latitude = 28.6139; // Default Delhi coordinates
      const longitude = 77.2090;

      // Load multiple data sources
      const [dashaData, transitData, horaData, panchangData] = await Promise.all([
        cacheService.getDashaData(userId),
        cacheService.getTransitData(userId, latitude, longitude),
        cacheService.getCurrentHoraPrediction(latitude, longitude),
        cacheService.getPanchangData(latitude, longitude)
      ]);

      setDashboardData({
        currentDasha: dashaData?.current_dasha,
        transitData: transitData?.transit_table,
        horaData: horaData?.data || horaData,
        panchangData: panchangData?.data || panchangData,
        loading: false
      });

    } catch (error) {
      console.error('Error loading dashboard data:', error);
      setDashboardData(prev => ({ ...prev, loading: false }));
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-IN');
  };

  const getTransitStrength = (planetTara) => {
    const strengthMap = {
      'Janma (Birth)': { color: 'success', strength: 80 },
      'Sampat (Wealth)': { color: 'primary', strength: 90 },
      'Vipat (Danger)': { color: 'error', strength: 30 },
      'Kshema (Well-being)': { color: 'success', strength: 85 },
      'Pratyak (Obstacles)': { color: 'warning', strength: 40 },
      'Saadhana (Achievement)': { color: 'primary', strength: 95 },
      'Naidhana (Death)': { color: 'error', strength: 20 },
      'Mitra (Friend)': { color: 'info', strength: 75 },
      'Parama Mitra (Good friend)': { color: 'success', strength: 100 }
    };
    
    return strengthMap[planetTara] || { color: 'default', strength: 50 };
  };

  if (dashboardData.loading) {
    return (
      <Box sx={{ width: '100%', mt: 2 }}>
        <LinearProgress />
        <Typography sx={{ mt: 2, textAlign: 'center' }}>
          Loading your astrological dashboard...
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ flexGrow: 1, p: 3 }}>
      {/* Welcome Section */}
      <Paper sx={{ p: 3, mb: 3, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
        <Grid container alignItems="center" spacing={2}>
          <Grid item>
            <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)', width: 60, height: 60 }}>
              {user?.userName?.charAt(0) || 'U'}
            </Avatar>
          </Grid>
          <Grid item xs>
            <Typography variant="h4" gutterBottom>
              Welcome back, {user?.userName || 'User'}!
            </Typography>
            <Typography variant="body1" sx={{ opacity: 0.9 }}>
              Your personalized astrological insights are ready. Today's cosmic energies are aligned for new beginnings.
            </Typography>
          </Grid>
          <Grid item>
            <Button
              variant="contained"
              sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: 'white' }}
              startIcon={<ChatIcon />}
              onClick={() => navigate('/chat')}
            >
              Ask about your life
            </Button>
          </Grid>
        </Grid>
      </Paper>

      <Grid container spacing={3}>
        {/* Current Dasha */}
        <Grid item xs={12} md={6} lg={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <ScheduleIcon color="primary" sx={{ mr: 1 }} />
                <Typography variant="h6">Current Dasha</Typography>
                <Tooltip title="Refresh Data">
                  <IconButton size="small" onClick={loadDashboardData} sx={{ ml: 'auto' }}>
                    <RefreshIcon />
                  </IconButton>
                </Tooltip>
              </Box>
              
              {dashboardData.currentDasha ? (
                <Box>
                  <Typography variant="h5" color="primary.main" gutterBottom>
                    {dashboardData.currentDasha.mahadasha}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Antardasha: {dashboardData.currentDasha.antardasha}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Pratyantardasha: {dashboardData.currentDasha.pratyantardasha}
                  </Typography>
                  <Divider sx={{ my: 2 }} />
                  <Typography variant="caption" display="block">
                    Period: {formatDate(dashboardData.currentDasha.start_date)} - {formatDate(dashboardData.currentDasha.end_date)}
                  </Typography>
                  <Button
                    size="small"
                    sx={{ mt: 2 }}
                    onClick={() => navigate('/agents')}
                  >
                    Get Dasha Analysis
                  </Button>
                </Box>
              ) : (
                <Typography color="text.secondary">Dasha data not available</Typography>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Current Hora */}
        <Grid item xs={12} md={6} lg={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <StarsIcon color="secondary" sx={{ mr: 1 }} />
                <Typography variant="h6">Current Hora</Typography>
              </Box>
              
              {dashboardData.horaData?.current_hora ? (
                <Box>
                  <Typography variant="h5" color="secondary.main" gutterBottom>
                    {dashboardData.horaData.current_hora.lord_planet}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Active until: {dashboardData.horaData.current_hora.ends_at}
                  </Typography>
                  
                  {dashboardData.horaData.predictions && (
                    <Box sx={{ mt: 2 }}>
                      <Typography variant="caption" color="primary.main">Best for:</Typography>
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 1 }}>
                        {dashboardData.horaData.predictions.best_for?.slice(0, 2).map((activity, index) => (
                          <Chip key={index} label={activity} size="small" color="primary" variant="outlined" />
                        ))}
                      </Box>
                    </Box>
                  )}
                </Box>
              ) : (
                <Typography color="text.secondary">Hora data not available</Typography>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Today's Panchang */}
        <Grid item xs={12} md={6} lg={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <TrendingUpIcon color="info" sx={{ mr: 1 }} />
                <Typography variant="h6">Today's Panchang</Typography>
              </Box>
              
              {dashboardData.panchangData ? (
                <Box>
                  <Typography variant="body1" gutterBottom>
                    <strong>Tithi:</strong> {dashboardData.panchangData.tithi_durations?.tithi_name}
                  </Typography>
                  <Typography variant="body1" gutterBottom>
                    <strong>Nakshatra:</strong> {dashboardData.panchangData.nakshatra_durations?.nakshatra}
                  </Typography>
                  <Typography variant="body1" gutterBottom>
                    <strong>Yoga:</strong> {dashboardData.panchangData.yoga_durations?.yoga_name}
                  </Typography>
                  <Typography variant="body1" gutterBottom>
                    <strong>Karana:</strong> {dashboardData.panchangData.karana_durations?.karana_name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {dashboardData.panchangData.lunar_month_info?.lunar_month_name} - {dashboardData.panchangData.lunar_month_info?.paksha}
                  </Typography>
                </Box>
              ) : (
                <Typography color="text.secondary">Panchang data not available</Typography>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Planetary Transits */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Current Planetary Transits
              </Typography>
              
              {dashboardData.transitData && dashboardData.transitData.length > 0 ? (
                <Grid container spacing={2}>
                  {dashboardData.transitData.slice(0, 9).map((planet, index) => {
                    const strength = getTransitStrength(planet.Planet_Tara);
                    return (
                      <Grid item xs={12} sm={6} md={4} key={index}>
                        <Paper variant="outlined" sx={{ p: 2 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                            <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                              {planet.Planet}
                            </Typography>
                            <Chip
                              size="small"
                              label={strength.strength + '%'}
                              color={strength.color}
                              sx={{ ml: 'auto' }}
                            />
                          </Box>
                          <Typography variant="body2" color="text.secondary">
                            {planet.Zodiac_Sign} - {planet.Nakshatra}
                          </Typography>
                          <Typography variant="caption" display="block" sx={{ mt: 1 }}>
                            {planet.Planet_Tara}
                          </Typography>
                        </Paper>
                      </Grid>
                    );
                  })}
                </Grid>
              ) : (
                <Typography color="text.secondary">Transit data not available</Typography>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Quick Actions */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Quick Actions
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6} md={3}>
                  <Button
                    fullWidth
                    variant="outlined"
                    startIcon={<ChatIcon />}
                    onClick={() => navigate('/chat')}
                    sx={{ py: 2 }}
                  >
                    Ask AI Agent
                  </Button>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <Button
                    fullWidth
                    variant="outlined"
                    startIcon={<PsychologyIcon />}
                    onClick={() => navigate('/agents')}
                    sx={{ py: 2 }}
                  >
                    Browse Agents
                  </Button>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <Button
                    fullWidth
                    variant="outlined"
                    startIcon={<StarsIcon />}
                    onClick={() => navigate('/kundali')}
                    sx={{ py: 2 }}
                  >
                    View Kundali
                  </Button>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <Button
                    fullWidth
                    variant="outlined"
                    startIcon={<TrendingUpIcon />}
                    onClick={() => navigate('/profile')}
                    sx={{ py: 2 }}
                  >
                    Update Profile
                  </Button>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default AuthDashboard;