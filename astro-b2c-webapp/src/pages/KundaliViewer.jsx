// B2C KundaliViewer - Simplified version for consumers
import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Paper,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  LinearProgress,
  Button,
  IconButton,
  Tooltip,
  Alert,
  Container,
  Avatar,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider
} from '@mui/material';
import {
  Refresh as RefreshIcon,
  Star as StarIcon,
  Visibility as ViewIcon,
  AutoAwesome as KundaliIcon,
  Chat as ChatIcon,
  Info as InfoIcon,
  Schedule as ScheduleIcon
} from '@mui/icons-material';
import { useUser } from '../contexts/UserContext';
import { astrologyService } from '../services/astrologyService';
import { useNavigate } from 'react-router-dom';

const KundaliViewer = () => {
  const { user, showNotification } = useUser();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [chartData, setChartData] = useState({
    birthChart: null,
    navamsa: null,
    dashaData: null,
    transitData: null
  });

  const loadChartData = useCallback(async () => {
    if (!user?.id) {
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const [birthChartResult, dashaResult, navamsaResult] = await Promise.all([
        astrologyService.getBirthChart(user.id),
        astrologyService.getDashaData(user.id),
        astrologyService.getDivisionalChart('navamsa', user.id)
      ]);

      setChartData({
        birthChart: birthChartResult.success ? birthChartResult.data : null,
        dashaData: dashaResult.success ? dashaResult.data : null,
        navamsa: navamsaResult.success ? navamsaResult.data : null,
        transitData: null
      });
      console.log('Loaded chart data:', { birthChartResult, dashaResult, navamsaResult });
      if (!birthChartResult.success && !dashaResult.success) {
        showNotification('Unable to load chart data. Please check your profile details.', 'warning');
      }
    } catch (error) {
      console.error('Error loading chart data:', error);
      showNotification('Error loading chart data', 'error');
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    loadChartData();
  }, [loadChartData]);



  const getPlanetColor = (planetName) => {
    const colors = {
      'Sun': '#FF9800',
      'Moon': '#2196F3', 
      'Mars': '#F44336',
      'Mercury': '#4CAF50',
      'Jupiter': '#FF9800',
      'Venus': '#E91E63',
      'Saturn': '#9C27B0',
      'Rahu': '#795548',
      'Ketu': '#607D8B'
    };
    return colors[planetName] || '#757575';
  };

  const renderBasicChart = (chart) => {
    if (!chart) {
      return (
        <Alert severity="info" sx={{ textAlign: 'center' }}>
          <Typography variant="h6" gutterBottom>
            Chart Data Not Available
          </Typography>
          <Typography variant="body2" gutterBottom>
            Complete your profile with accurate birth details to generate your Kundali
          </Typography>
          <Button variant="contained" onClick={() => navigate('/profile')} sx={{ mt: 2 }}>
            Complete Profile
          </Button>
        </Alert>
      );
    }

    return (
      <Box>
        {/* Ascendant Information */}
        {chart.ascendant && (
          <Card sx={{ mb: 3, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <StarIcon sx={{ fontSize: 40 }} />
                <Box>
                  <Typography variant="h5" fontWeight="bold">
                    {chart.ascendant.sign}
                  </Typography>
                  <Typography variant="subtitle1">
                    Ascendant (Rising Sign)
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>
                    Position: {chart.ascendant.position?.toFixed(2)}°
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        )}

        {/* Planetary Positions */}
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <KundaliIcon color="primary" />
              Planetary Positions
            </Typography>
            
            {chart.planets && chart.planets.length > 0 ? (
              <TableContainer component={Paper} variant="outlined" sx={{ mt: 2 }}>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell><strong>Planet</strong></TableCell>
                      <TableCell><strong>Sign</strong></TableCell>
                      <TableCell><strong>House</strong></TableCell>
                      <TableCell><strong>Degree</strong></TableCell>
                      <TableCell><strong>Status</strong></TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {chart.planets.map((planet, index) => (
                      <TableRow key={index} sx={{ '&:hover': { bgcolor: 'action.hover' } }}>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Box
                              sx={{
                                width: 12,
                                height: 12,
                                borderRadius: '50%',
                                bgcolor: getPlanetColor(planet.name)
                              }}
                            />
                            <Typography variant="body2" fontWeight="medium">
                              {planet.name}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell>{planet.sign}</TableCell>
                        <TableCell>{planet.house}</TableCell>
                        <TableCell>{planet.position?.toFixed(2)}°</TableCell>
                        <TableCell>
                          <Chip
                            label={planet.isRetro ? 'Retrograde' : 'Direct'}
                            size="small"
                            color={planet.isRetro ? 'warning' : 'success'}
                            variant="outlined"
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            ) : (
              <Alert severity="info">
                Planetary position data is not available
              </Alert>
            )}
          </CardContent>
        </Card>
      </Box>
    );
  };

  const renderDashaInfo = () => {
    if (!chartData.dashaData) {
      return (
        <Alert severity="info">
          <Typography variant="body2">
            Dasha period information is not available. Complete your profile to see your current planetary periods.
          </Typography>
        </Alert>
      );
    }

    const { current_dasha: currentDasha, dasha_list: upcomingDashas } = chartData.dashaData;

    return (
      <Box>
        {/* Current Dasha Card */}
        <Card sx={{ mb: 3, bgcolor: '' }}>
          <CardContent>
            <Typography variant="h6" gutterBottom sx={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: 1,
              color: 'primary.dark' 
            }}>
              <ScheduleIcon />
              Currently Running Period
            </Typography>
            
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                <Chip
                  label={`Mahadasha: ${currentDasha.mahadasha}`}
                  color="primary"
                  variant="outlined"
                />
                <Chip
                  label={`Antardasha: ${currentDasha.antardasha}`}
                  color="primary"
                  variant="outlined"
                />
                <Chip
                  label={`Pratyantar: ${currentDasha.pratyantardasha}`}
                  color="primary"
                  variant="outlined"
                />
              </Box>
              <Typography variant="body2" color="primary.dark">
                Period: {currentDasha.start_date} - {currentDasha.end_date}
              </Typography>
            </Box>
          </CardContent>
        </Card>

        {/* Upcoming Dashas */}
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Upcoming Dasha Periods
            </Typography>
            <List sx={{ bgcolor: 'background.paper' }}>
              {upcomingDashas.map((dasha, index) => (
                <React.Fragment key={index}>
                  <ListItem 
                    alignItems="flex-start"
                    sx={{
                      '&:hover': {
                        bgcolor: 'action.hover',
                        borderRadius: 1
                      }
                    }}
                  >
                    <ListItemIcon>
                      <Avatar 
                        sx={{ 
                          width: 32, 
                          height: 32, 
                          bgcolor: `${index === 0 ? 'secondary.main' : 'secondary.light'}`
                        }}
                      >
                        {index + 1}
                      </Avatar>
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        <Typography variant="subtitle1" color="primary.main">
                          {dasha.maha_dasha_planet} Mahadasha
                        </Typography>
                      }
                      secondary={
                        <Box sx={{ mt: 1 }}>
                          {dasha.antar_dashas?.slice(0, 9).map((antar, idx) => (
                            <Chip
                              key={idx}
                              size="small"
                              label={`${antar.antar_dasha_planet}: ${antar.antar_start_date.split('-')[2]} - ${antar.antar_end_date.split('-')[2]}`}
                              sx={{ mr: 1, mb: 1 }}
                              variant="outlined"
                            />
                          ))}
                          {/* {dasha.antar_dashas?.length > 3 && (
                            <Chip
                              size="small"
                              label={`+${dasha.antar_dashas.length - 3} more`}
                              variant="outlined"
                              color="secondary"
                            />
                          )} */}
                        </Box>
                      }
                    />
                  </ListItem>
                  {index < upcomingDashas.length - 1 && <Divider />}
                </React.Fragment>
              ))}
            </List>
          </CardContent>
        </Card>
      </Box>
    );
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Box sx={{ textAlign: 'center' }}>
          <LinearProgress sx={{ mb: 2 }} />
          <Typography variant="h6">Loading your Kundali...</Typography>
          <Typography variant="body2" color="text.secondary">
            Please wait while we fetch your astrological data
          </Typography>
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Header */}
      <Paper sx={{ p: 3, mb: 3, background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', color: 'white' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
          <Box>
            <Typography variant="h4" fontWeight="bold" gutterBottom>
              {user?.userName || 'Your'}'s Kundali
            </Typography>
            <Typography variant="body1" sx={{ opacity: 0.9 }}>
              Your complete astrological birth chart and planetary analysis
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Tooltip title="Refresh Data">
              <IconButton 
                onClick={loadChartData}
                sx={{ 
                  bgcolor: 'rgba(255,255,255,0.2)',
                  color: 'white',
                  '&:hover': { bgcolor: 'rgba(255,255,255,0.3)' }
                }}
              >
                <RefreshIcon />
              </IconButton>
            </Tooltip>
            <Button
              variant="contained"
              startIcon={<ChatIcon />}
              onClick={() => navigate('/chat?topic=kundali')}
              sx={{
                bgcolor: 'rgba(255,255,255,0.2)',
                color: 'white',
                '&:hover': { bgcolor: 'rgba(255,255,255,0.3)' }
              }}
            >
              Ask About My Chart
            </Button>
          </Box>
        </Box>
      </Paper>

      <Grid container spacing={3}>
        {/* Birth Chart */}
        <Grid sx={{width: '100%'}} item>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <StarIcon color="primary" />
              Birth Chart Analysis
            </Typography>
            {renderBasicChart(chartData.birthChart)}
          </Paper>
        </Grid>

        {/* Dasha Information */}
        <Grid >
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <ScheduleIcon color="secondary" />
              Planetary Periods
            </Typography>
            {renderDashaInfo()}
          </Paper>
        </Grid>

        {/* Quick Insights */}
        <Grid sx={{width: '100%'}} item>
          <Card sx={{ bgcolor: 'grey.50' }}>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <InfoIcon color="info" />
                Quick Insights
              </Typography>
              
              <Grid sx={{display:'flex', justifyContent:'space-around'}} spacing={2}>
                <Grid >
                  <Paper sx={{ p: 2, textAlign: 'center', height: '100%' }}>
                    <Typography variant="subtitle2" color="primary.main" fontWeight="bold">
                      Ascendant
                    </Typography>
                    <Typography variant="h6">
                      {chartData.birthChart?.ascendant?.sign || 'N/A'}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Your Rising Sign
                    </Typography>
                  </Paper>
                </Grid>
                
                <Grid >
                  <Paper sx={{ p: 2, textAlign: 'center', height: '100%' }}>
                    <Typography variant="subtitle2" color="secondary.main" fontWeight="bold">
                      Current Period
                    </Typography>
                    <Typography variant="h6">
                      {chartData.dashaData?.current_dasha?.mahadasha || 'N/A'}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Mahadasha
                    </Typography>
                  </Paper>
                </Grid>
                
                <Grid >
                  <Paper sx={{ p: 2, textAlign: 'center', height: '100%' }}>
                    <Typography variant="subtitle2" color="success.main" fontWeight="bold">
                      Total Planets
                    </Typography>
                    <Typography variant="h6">
                      {chartData.birthChart?.planets?.length || 0}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      In Your Chart
                    </Typography>
                  </Paper>
                </Grid>
                
                <Grid >
                  <Paper sx={{ p: 2, textAlign: 'center', height: '100%' }}>
                    <Typography variant="subtitle2" color="warning.main" fontWeight="bold">
                      Retrograde
                    </Typography>
                    <Typography variant="h6">
                      {chartData.birthChart?.planets?.filter(p => p.isRetro).length || 0}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Planets
                    </Typography>
                  </Paper>
                </Grid>
              </Grid>

              <Box sx={{ mt: 3, textAlign: 'center' }}>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Want detailed analysis of your chart? Chat with our AI astrologers!
                </Typography>
                <Button
                  variant="contained"
                  startIcon={<ChatIcon />}
                  onClick={() => navigate('/chat')}
                  color="primary"
                >
                  Get Detailed Reading
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Footer Info */}
      <Box sx={{ mt: 4, p: 2, textAlign: 'center' }}>
        <Typography variant="caption" color="text.secondary">
          Kundali generated based on Vedic astrology principles. 
          For personalized guidance, chat with our AI astrologers using your tokens.
        </Typography>
      </Box>
    </Container>
  );
};

export default KundaliViewer;
