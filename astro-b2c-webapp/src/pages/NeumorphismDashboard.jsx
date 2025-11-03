import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Box,
  Container,
  Grid,
  Card,
  CardContent,
  CardActionArea,
  Typography,
  Avatar,
  Button,
  Chip,
  LinearProgress,
  Paper,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
  Alert,
  CircularProgress,
  IconButton,
  Tooltip,
  Badge,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Skeleton,
  Fade,
  Zoom
} from '@mui/material';
import {
  Chat as ChatIcon,
  Person as PersonIcon,
  AutoAwesome as KundaliIcon,
  Token as TokenIcon,
  Star as StarIcon,
  TrendingUp as TrendingUpIcon,
  Favorite as LoveIcon,
  Work as CareerIcon,
  HealthAndSafety as HealthIcon,
  Schedule as ScheduleIcon,
  Notifications as NotificationIcon,
  ArrowForward as ArrowForwardIcon,
  Refresh as RefreshIcon,
  ExpandMore as ExpandMoreIcon,
  Timelapse,
  Spa as SpaIcon,
  Brightness1 as PlanetIcon,
  FlareRounded as SunIcon,
  NightsStay as MoonIcon,
  Brightness7 as GoldenIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../contexts/UserContext';
import { astrologyService } from '../services/astrologyService';
import SpiritualLoader, { LoadingStates } from '../components/SpiritualLoader';


// Move static data outside component to prevent recreating on each render
const getRecentChats = () => [
  { id: 1, title: 'Career Guidance', agent: 'Career Expert', time: '2 hours ago', type: 'career' },
  { id: 2, title: 'Love Life Reading', agent: 'Love Guru', time: '1 day ago', type: 'love' },
  { id: 3, title: 'Health Concerns', agent: 'Health Advisor', time: '3 days ago', type: 'health' }
];

// Zodiac signs with their Sanskrit names and colors
const zodiacSigns = {
  'Sun': { sanskrit: 'सूर्य', color: '#FF6B35', icon: '☉' },
  'Moon': { sanskrit: 'चन्द्र', color: '#C0C0C0', icon: '☽' },
  'Mars': { sanskrit: 'मंगल', color: '#FF4500', icon: '♂' },
  'Mercury': { sanskrit: 'बुध', color: '#32CD32', icon: '☿' },
  'Jupiter': { sanskrit: 'गुरु', color: '#FFD700', icon: '♃' },
  'Venus': { sanskrit: 'शुक्र', color: '#FF69B4', icon: '♀' },
  'Saturn': { sanskrit: 'शनि', color: '#4B0082', icon: '♄' },
  'Rahu': { sanskrit: 'राहु', color: '#8B4513', icon: '☊' },
  'Ketu': { sanskrit: 'केतु', color: '#696969', icon: '☋' }
};

// Cache keys for localStorage
const CACHE_KEYS = {
  DASHA_DATA: 'astro_dasha_data',
  DASHA_TIMESTAMP: 'astro_dasha_timestamp'
};

// Cache expiry time (7 days in milliseconds)
const CACHE_EXPIRY = 7 * 24 * 60 * 60 * 1000;

const Dashboard = () => {
  const { user, showNotification } = useUser();
  const tokensString = localStorage.getItem('user_tokens');

  // Parse into an object
  const tokens = JSON.parse(tokensString);
  const tokenBalance = tokens?.balance || 0;
  const [loading, setLoading] = useState(false); // Only for initial check
  const [loadingStates, setLoadingStates] = useState({
    dasha: false,
    panchang: false
  });
  const [error, setError] = useState(null);
  const [dashboardData, setDashboardData] = useState({
    profileCompletion: 0,
    currentDasha: null,
    recentChats: getRecentChats(),
    todaysPanchang: null,
    dasha_list: []
  });
  const [selectedMaha, setSelectedMaha] = useState(null);
  const [selectedAntar, setSelectedAntar] = useState(null);
  const [selectedAntarDasha, setSelectedAntarDasha] = useState(null);

  // Add these computed values
  const selectedMahaDasha = useMemo(() =>
    dashboardData.dasha_list?.find(d => d.maha_dasha_planet === selectedMaha),
    [dashboardData.dasha_list, selectedMaha]
  );

  const selectedAntarDashaDetails = useMemo(() =>
    selectedMahaDasha?.antar_dashas?.find(a => a.antar_dasha_planet === selectedAntar),
    [selectedMahaDasha, selectedAntar]
  );

  // Update the selected antar dasha when selections change
  useEffect(() => {
    if (selectedMaha && selectedAntar) {
      const antarDasha = selectedMahaDasha?.antar_dashas?.find(
        a => a.antar_dasha_planet === selectedAntar
      );
      setSelectedAntarDasha(antarDasha);
    } else {
      setSelectedAntarDasha(null);
    }
  }, [selectedMaha, selectedAntar, selectedMahaDasha]);


  // Helper functions for localStorage
  const getCachedDashaData = (userId) => {
    try {
      const cached = localStorage.getItem(`${CACHE_KEYS.DASHA_DATA}_${userId}`);
      const timestamp = localStorage.getItem(`${CACHE_KEYS.DASHA_TIMESTAMP}_${userId}`);

      if (cached && timestamp) {
        const age = Date.now() - parseInt(timestamp);
        if (age < CACHE_EXPIRY) {
          let parsed;
          try {
            parsed = JSON.parse(cached);
          } catch (e) {
            // Invalid JSON, clear and return null
            localStorage.removeItem(`${CACHE_KEYS.DASHA_DATA}_${userId}`);
            localStorage.removeItem(`${CACHE_KEYS.DASHA_TIMESTAMP}_${userId}`);
            return null;
          }
          // Validate structure: must have current_dasha.mahadasha
          if (
            !parsed ||
            typeof parsed !== 'object' ||
            !parsed.current_dasha ||
            typeof parsed.current_dasha !== 'object' ||
            !parsed.current_dasha.mahadasha
          ) {
            // Invalid or incomplete data, clear and return null
            localStorage.removeItem(`${CACHE_KEYS.DASHA_DATA}_${userId}`);
            localStorage.removeItem(`${CACHE_KEYS.DASHA_TIMESTAMP}_${userId}`);
            return null;
          }
          return parsed;
        }
      }
    } catch (error) {
      console.error('Error reading cached dasha data:', error);
    }
    return null;
  };

  const setCachedDashaData = (userId, data) => {
    try {
      localStorage.setItem(`${CACHE_KEYS.DASHA_DATA}_${userId}`, JSON.stringify(data));
      localStorage.setItem(`${CACHE_KEYS.DASHA_TIMESTAMP}_${userId}`, Date.now().toString());
    } catch (error) {
      console.error('Error caching dasha data:', error);
    }
  };

  // Load Dasha Data with caching
  const loadDashaData = useCallback(async (forceRefresh = false) => {
    if (!user?.id) return;

    // Check cache first
    if (!forceRefresh) {
      const cachedData = getCachedDashaData(user.id);
      if (cachedData) {
        setDashboardData(prev => ({
          ...prev,
          currentDasha: cachedData.current_dasha,
          dasha_list: cachedData.dasha_list || []
        }));
        return;
      }
    }

    setLoadingStates(prev => ({ ...prev, dasha: true }));

    try {
      const dashaResult = await astrologyService.getDashaData(user.id);
      if (dashaResult.success && dashaResult.data) {
        // Cache the data
        setCachedDashaData(user.id, dashaResult.data);

        setDashboardData(prev => ({
          ...prev,
          currentDasha: dashaResult.data.current_dasha,
          dasha_list: dashaResult.data.dasha_list || []
        }));
      }
    } catch (error) {
      console.error('Error loading dasha data:', error);
    } finally {
      setLoadingStates(prev => ({ ...prev, dasha: false }));
    }
  }, [user?.id]);

  // Load Panchang Data
  const loadPanchangData = useCallback(async () => {
    setLoadingStates(prev => ({ ...prev, panchang: true }));

    try {
      const location = await astrologyService.getUserLocation();
      const panchangResult = await astrologyService.getPanchangData(location.latitude, location.longitude);

      if (panchangResult.success) {
        setDashboardData(prev => ({
          ...prev,
          todaysPanchang: panchangResult.data
        }));
      }
    } catch (error) {
      console.error('Error loading panchang data:', error);
    } finally {
      setLoadingStates(prev => ({ ...prev, panchang: false }));
    }
  }, []);

  console.log('Dashboard render', { user, tokenBalance, dashboardData });
  const loadDashboardData = useCallback(async (forceRefresh = false) => {
    if (!user?.id) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const profileCompletion = calculateProfileCompletion();
      setDashboardData(prev => ({
        ...prev,
        profileCompletion
      }));

      // Load data in parallel
      await Promise.all([
        loadDashaData(forceRefresh),
        loadPanchangData()
      ]);

    } catch (error) {
      console.error('Error loading dashboard data:', error);
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  }, [user?.id, loadDashaData, loadPanchangData]);

  // Save data to localStorage (if not already saved)
  localStorage.setItem("astroai_birth_details", JSON.stringify({
    birth_date: "14-01-2004",
    birth_time: "00:01:10",
    birth_place: "Pataudi, Haryana",
    gender: "Male"
  }));

  // Function to calculate profile completion
  const calculateProfileCompletion = () => {
    // Get user data from localStorage
    const user = JSON.parse(localStorage.getItem("astroai_birth_details"));

    if (!user) return 0;

    const requiredFields = ['birth_date', 'birth_time', 'birth_place', 'gender'];
    const filledFields = requiredFields.filter(
      field => user[field] && user[field].trim() !== ''
    );

    return Math.round((filledFields.length / requiredFields.length) * 100);
  };

  const handleRefresh = () => {
    loadDashaData(true);
    loadPanchangData();
  };

  const handleQuickAction = (action) => {
    if (action.needsTokens && tokenBalance <= 0) {
      showNotification('You need tokens to use this feature', 'warning');
      navigate('/tokens');
      return;
    }
    navigate(action.path);
  };

  const handleServiceClick = (service) => {
    if (tokenBalance <= 0) {
      showNotification('You need tokens to chat with astrologers', 'warning');
      navigate('/tokens');
      return;
    }
    navigate(`/chat?agent=${service.type}`);
  };

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);


  // Memoize token status to prevent recalculation
  const tokenStatus = useMemo(() => {
    if (tokenBalance > 10) return { color: 'success', message: 'Good balance' };
    if (tokenBalance > 5) return { color: 'warning', message: 'Running low' };
    return { color: 'error', message: 'Recharge needed' };
  }, [tokenBalance]);



  // Memoize quick actions to prevent recreation
  const quickActions = useMemo(() => [
    {
      title: 'Start Chat',
      description: 'Chat with AI astrologers',
      icon: <ChatIcon sx={{ fontSize: 40, color: 'primary.main' }} />,
      path: '/chat',
      color: 'primary',
      needsTokens: true,
      gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
    },
    {
      title: 'View Kundali',
      description: 'Your detailed birth chart',
      icon: <KundaliIcon sx={{ fontSize: 40, color: 'secondary.main' }} />,
      path: '/kundali',
      color: 'secondary',
      needsTokens: false,
      gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'
    },
    {
      title: 'Buy Tokens',
      description: 'Recharge your account',
      icon: <TokenIcon sx={{ fontSize: 40, color: 'success.main' }} />,
      path: '/tokens',
      color: 'success',
      needsTokens: false,
      gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)'
    },
    {
      title: 'Profile',
      description: 'Manage your details',
      icon: <PersonIcon sx={{ fontSize: 40, color: 'info.main' }} />,
      path: '/profile',
      color: 'info',
      needsTokens: false,
      gradient: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)'
    }
  ], []);

  const astroServices = useMemo(() => [
    {
      title: 'Daily Horoscope',
      icon: <StarIcon />,
      type: 'general',
      description: 'Know what stars have in store for you today',
      gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
    },
    {
      title: 'Love & Relationships',
      icon: <LoveIcon />,
      type: 'love',
      description: 'Insights about your romantic life',
      gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'
    },
    {
      title: 'Career & Finance',
      icon: <CareerIcon />,
      type: 'career',
      description: 'Professional and financial guidance',
      gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)'
    },
    {
      title: 'Health & Wellness',
      icon: <HealthIcon />,
      type: 'health',
      description: 'Astrological health insights',
      gradient: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)'
    },
    {
      title: 'Timing & Muhurat',
      icon: <ScheduleIcon />,
      type: 'timing',
      description: 'Auspicious times for important events',
      gradient: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)'
    }
  ], []);



  if (loading && !user) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
          <SpiritualLoader {...LoadingStates.GENERAL} size={60} />
        </Box>
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Alert severity="error" sx={{ mb: 4 }}>
          {error}
          <Button
            onClick={() => loadDashboardData(true)}
            sx={{ ml: 2 }}
            variant="outlined"
            size="small"
          >
            Retry
          </Button>
        </Alert>
      </Container>
    );
  }
  console.log('Rendering dashboard', { user, dashboardData, tokenBalance, tokenStatus });
  return (
    <Box sx={{
      minHeight: '100vh',
      background: '#e0e5ec',
      py: { xs: 2, sm: 4 },
      px: { xs: 2, sm: 3 }
    }}>
      <Container maxWidth="lg" sx={{ 
        background: 'transparent',
        py: 0
      }}>
        {/* Welcome Section */}
        <Fade in timeout={800}>
        <Box sx={{ mb: 4 }}>
          <Box sx={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: 2, 
            mb: 2,
            p: 3,
            borderRadius: 3,
            background: '#e0e5ec',
            boxShadow: `
              inset 9px 9px 16px #a3b9cc,
              inset -9px -9px 16px #ffffff
            `
          }}>
            <Avatar
              sx={{
                width: 60,
                height: 60,
                background: '#e0e5ec',
                color: '#667eea',
                fontSize: '1.5rem',
                boxShadow: `
                  9px 9px 16px #a3b9cc,
                  -9px -9px 16px #ffffff
                `,
                border: 'none'
              }}
            >
              {user?.userName?.charAt(0) || 'U'}
            </Avatar>
            <Box sx={{ flexGrow: 1 }}>
              <Typography
                variant="h4"
                fontWeight="bold"
                gutterBottom
                sx={{
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  backgroundClip: 'text',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                🙏 Namaste, {user?.userName || 'Devotee'}!
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                ॐ Your cosmic journey continues. What would you like to explore today? ॐ
              </Typography>
            </Box>
            <Tooltip title="Refresh Dashboard">
              <IconButton
                onClick={handleRefresh}
                color="primary"
                disabled={loadingStates.dasha || loadingStates.panchang}
                sx={{
                  background: '#e0e5ec',
                  color: '#667eea',
                  boxShadow: `
                    5px 5px 10px #a3b9cc,
                    -5px -5px 10px #ffffff
                  `,
                  border: 'none',
                  '&:hover': {
                    boxShadow: `
                      inset 5px 5px 10px #a3b9cc,
                      inset -5px -5px 10px #ffffff
                    `,
                  },
                  '&:active': {
                    boxShadow: `
                      inset 8px 8px 16px #a3b9cc,
                      inset -8px -8px 16px #ffffff
                    `,
                  }
                }}
              >
                <RefreshIcon />
              </IconButton>
            </Tooltip>
          </Box>

          {/* Profile Completion Alert */}
          {dashboardData.profileCompletion < 100 && (
            <Zoom in timeout={1000}>
              <Alert
                severity="info"
                action={
                  <Button 
                    color="inherit" 
                    size="small" 
                    onClick={() => navigate('/profile')}
                    sx={{
                      background: '#e0e5ec',
                      color: '#667eea',
                      boxShadow: `
                        3px 3px 6px #a3b9cc,
                        -3px -3px 6px #ffffff
                      `,
                      border: 'none',
                      '&:hover': {
                        boxShadow: `
                          inset 3px 3px 6px #a3b9cc,
                          inset -3px -3px 6px #ffffff
                        `,
                      }
                    }}
                  >
                    Complete
                  </Button>
                }
                sx={{
                  mb: 3,
                  background: '#e0e5ec',
                  color: '#667eea',
                  borderRadius: 3,
                  boxShadow: `
                    inset 6px 6px 12px #a3b9cc,
                    inset -6px -6px 12px #ffffff
                  `,
                  border: 'none',
                  '& .MuiAlert-icon': {
                    color: '#667eea'
                  }
                }}
              >
                🌟 Your profile is {dashboardData.profileCompletion}% complete.
                Complete it for more accurate cosmic readings! 🌟
              </Alert>
            </Zoom>
          )}

          {/* Token Balance */}
          {/* <Zoom in timeout={1200}>
            <Card sx={{
              mb: 3,
              background: `linear-gradient(135deg, ${tokenStatus.color === 'success' ? '#10b981' :
                tokenStatus.color === 'warning' ? '#f59e0b' : '#ef4444'
                } 0%, ${tokenStatus.color === 'success' ? '#059669' :
                  tokenStatus.color === 'warning' ? '#d97706' : '#dc2626'
                } 100%)`,
              boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
              position: 'relative',
              overflow: 'hidden'
            }}>
              <Box
                sx={{
                  position: 'absolute',
                  top: 0,
                  right: 0,
                  width: '100px',
                  height: '100px',
                  opacity: 0.1,
                  fontSize: '80px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                🕉️
              </Box>
              <CardContent sx={{ color: 'white', position: 'relative', zIndex: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography variant="h6" fontWeight="bold">
                      Current Tokens
                    </Typography>
                    <Typography variant="h3" fontWeight="bold">
                      {tokenBalance} 🪙
                    </Typography>
                    <Typography variant="body2" sx={{ opacity: 0.9 }}>
                      {tokenStatus.message}
                    </Typography>
                  </Box>
                  <GoldenIcon sx={{ fontSize: 60, opacity: 0.8 }} />
                </Box>
              </CardContent>
            </Card>
          </Zoom> */}
        </Box>
      </Fade>

      <Grid container spacing={3}>
        {/* Quick Actions */}
        <Grid item xs={12} lg={8}>
          <Fade in timeout={1400}>
            <Typography
              variant="h5"
              fontWeight="bold"
              gutterBottom
              sx={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                mb: 3
              }}
            >
              Start your journey now !!
            </Typography>
          </Fade>
          <Grid container spacing={2} sx={{ mb: 4 }}>
            {quickActions.map((action, index) => (
              <Grid item xs={6} sm={3} key={index}>
                <Zoom in timeout={1400 + (index * 200)}>
                  <Card
                    sx={{
                      height: '100%',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease-in-out',
                      background: '#e0e5ec',
                      color: '#667eea',
                      position: 'relative',
                      overflow: 'hidden',
                      borderRadius: 3,
                      border: 'none',
                      boxShadow: `
                        9px 9px 16px #a3b9cc,
                        -9px -9px 16px #ffffff
                      `,
                      '&:hover': {
                        transform: 'translateY(-2px)',
                        boxShadow: `
                          12px 12px 20px #a3b9cc,
                          -12px -12px 20px #ffffff
                        `
                      },
                      '&:active': {
                        transform: 'translateY(0px)',
                        boxShadow: `
                          inset 6px 6px 12px #a3b9cc,
                          inset -6px -6px 12px #ffffff
                        `
                      }
                    }}
                  >
                    <CardActionArea
                      onClick={() => handleQuickAction(action)}
                      sx={{ p: 2, textAlign: 'center', height: '100%', position: 'relative', zIndex: 1 }}
                    >
                      <Box sx={{ mb: 1 }}>
                        {action.needsTokens && tokenBalance <= 0 ? (
                          <Badge badgeContent="!" color="error">
                            {React.cloneElement(action.icon, { sx: { fontSize: 40, color: '#667eea' } })}
                          </Badge>
                        ) : (
                          React.cloneElement(action.icon, { sx: { fontSize: 40, color: '#667eea' } })
                        )}
                      </Box>
                      <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
                        {action.title}
                      </Typography>
                      <Typography variant="caption" sx={{ opacity: 0.9 }}>
                        {action.description}
                      </Typography>
                    </CardActionArea>
                  </Card>
                </Zoom>
              </Grid>
            ))}
          </Grid>

          {/* Astrology Services */}
          <Fade in timeout={1800}>
            <Typography
              variant="h5"
              fontWeight="bold"
              gutterBottom
              sx={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                mb: 3
              }}
            >
              🔮 Astrology Services
            </Typography>
          </Fade>
          <Grid sx={{ display: 'flex', justifyContent: 'start', alignItems: 'start', mb: 2, flexWrap: 'wrap', gap: 2, flexGrow: 1 }}>
            {astroServices.map((service, index) => (
              <Grid width={'260px'} item xs={12} sm={6} key={index}>
                <Zoom in timeout={1800 + (index * 150)}>
                  <Card
                    sx={{
                      cursor: 'pointer',
                      transition: 'all 0.3s ease-in-out',
                      background: '#e0e5ec',
                      position: 'relative',
                      overflow: 'hidden',
                      borderRadius: 3,
                      border: 'none',
                      boxShadow: `
                        9px 9px 16px #a3b9cc,
                        -9px -9px 16px #ffffff
                      `,
                      '&:hover': {
                        transform: 'translateY(-2px)',
                        boxShadow: `
                          12px 12px 20px #a3b9cc,
                          -12px -12px 20px #ffffff
                        `
                      },
                      '&:active': {
                        transform: 'translateY(0px)',
                        boxShadow: `
                          inset 6px 6px 12px #a3b9cc,
                          inset -6px -6px 12px #ffffff
                        `
                      }
                    }}
                  >
                    <CardActionArea
                      onClick={() => handleServiceClick(service)}
                      sx={{ p: 3, position: 'relative', zIndex: 1 }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Avatar
                          sx={{
                            background: '#e0e5ec',
                            color: '#667eea',
                            boxShadow: `
                              6px 6px 12px #a3b9cc,
                              -6px -6px 12px #ffffff
                            `
                          }}
                        >
                          {service.icon}
                        </Avatar>
                        <Box sx={{ flexGrow: 1 }}>
                          <Typography variant="subtitle1" fontWeight="medium" gutterBottom>
                            {service.title}
                          </Typography>
                          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                            {service.description}
                          </Typography>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Chip
                              label="1 Token 🪙"
                              size="small"
                              sx={{
                                background: '#e0e5ec',
                                color: tokenBalance > 0 ? '#10b981' : '#ef4444',
                                fontWeight: 'bold',
                                boxShadow: `
                                  3px 3px 6px #a3b9cc,
                                  -3px -3px 6px #ffffff
                                `,
                                border: 'none'
                              }}
                            />
                            <ArrowForwardIcon fontSize="small" color="action" />
                          </Box>
                        </Box>
                      </Box>
                    </CardActionArea>
                  </Card>
                </Zoom>
              </Grid>
            ))}
          </Grid>
        </Grid>

        {/* Sidebar */}
        <Grid item sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 3 }} >
          {/* Current Dasha */}
          <Fade in timeout={2000}>
            <Card sx={{
              mb: 3,
              background: '#e0e5ec',
              position: 'relative',
              overflow: 'hidden',
              borderRadius: 3,
              border: 'none',
              boxShadow: `
                9px 9px 16px #a3b9cc,
                -9px -9px 16px #ffffff
              `
            }}>
              <Box
                sx={{
                  position: 'absolute',
                  top: -20,
                  right: -20,
                  width: '80px',
                  height: '80px',
                  opacity: 0.1,
                  fontSize: '60px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                🕉️
              </Box>
              <CardContent sx={{ position: 'relative', zIndex: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                  <Timelapse sx={{ color: '#667eea' }} />
                  <Typography
                    variant="h6"
                    fontWeight="bold"
                    sx={{
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      backgroundClip: 'text',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                    }}
                  >
                    🪐 Current Planetary Period
                  </Typography>
                </Box>

                {loadingStates.dasha ? (
                  <Box sx={{ py: 4 }}>
                    <SpiritualLoader {...LoadingStates.DASHA} />
                  </Box>
                ) : dashboardData.currentDasha ? (
                  <>
                    {/* Current Period Summary */}
                    <Box sx={{
                      mb: 2,
                      p: 2,
                      background: '#e0e5ec',
                      borderRadius: 2,
                      boxShadow: `
                        inset 6px 6px 12px #a3b9cc,
                        inset -6px -6px 12px #ffffff
                      `
                    }}>
                      <Typography variant="subtitle2" sx={{ color: '#667eea', fontWeight: 'bold' }} gutterBottom>
                        ✨ Currently Running Period
                      </Typography>
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
                        <Chip
                          label={`${zodiacSigns[dashboardData.currentDasha.mahadasha]?.icon || '🪐'} Maha: ${dashboardData.currentDasha.mahadasha}`}
                          sx={{
                            background: '#e0e5ec',
                            color: '#667eea',
                            fontWeight: 'bold',
                            boxShadow: `
                              3px 3px 6px #a3b9cc,
                              -3px -3px 6px #ffffff
                            `,
                            border: 'none'
                          }}
                        />
                        <Chip
                          label={`${zodiacSigns[dashboardData.currentDasha.antardasha]?.icon || '🌟'} Antar: ${dashboardData.currentDasha.antardasha}`}
                          sx={{
                            background: '#e0e5ec',
                            color: '#f093fb',
                            fontWeight: 'bold',
                            boxShadow: `
                              3px 3px 6px #a3b9cc,
                              -3px -3px 6px #ffffff
                            `,
                            border: 'none'
                          }}
                        />
                        <Chip
                          label={`${zodiacSigns[dashboardData.currentDasha.pratyantardasha]?.icon || '⭐'} Pratyantar: ${dashboardData.currentDasha.pratyantardasha}`}
                          sx={{
                            background: '#e0e5ec',
                            color: '#4facfe',
                            fontWeight: 'bold',
                            boxShadow: `
                              3px 3px 6px #a3b9cc,
                              -3px -3px 6px #ffffff
                            `,
                            border: 'none'
                          }}
                        />
                      </Box>
                      <Typography variant="caption" display="block" sx={{ mt: 1.5, fontStyle: 'italic' }}>
                        📅 {dashboardData.currentDasha.start_date} to {dashboardData.currentDasha.end_date}
                      </Typography>
                    </Box>

                    {/* Detailed Dasha Explorer */}
                    <Accordion sx={{
                      background: '#e0e5ec',
                      borderRadius: 2,
                      boxShadow: `
                        6px 6px 12px #a3b9cc,
                        -6px -6px 12px #ffffff
                      `,
                      '&:before': { display: 'none' }
                    }}>
                      <AccordionSummary
                        expandIcon={<ExpandMoreIcon sx={{ color: '#667eea' }} />}
                        sx={{
                          background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.05) 0%, rgba(118, 75, 162, 0.05) 100%)',
                          borderRadius: 1,
                          '&:hover': {
                            background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%)',
                          }
                        }}
                      >
                        <Typography variant="subtitle1" sx={{ color: '#667eea', fontWeight: 'bold' }}>
                          View Dasha Timeline
                        </Typography>
                      </AccordionSummary>
                      <AccordionDetails>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                          {/* Mahadasha Selection */}
                          <FormControl size="small" fullWidth>
                            <InputLabel>Select Mahadasha</InputLabel>
                            <Select
                              value={selectedMaha || ''}
                              onChange={(e) => setSelectedMaha(e.target.value)}
                              label="Select Mahadasha"
                            >
                              {dashboardData.dasha_list?.map((maha) => (
                                <MenuItem key={maha.maha_dasha_planet} value={maha.maha_dasha_planet}>
                                  {zodiacSigns[maha.maha_dasha_planet]?.icon || '🪐'} {maha.maha_dasha_planet} Mahadasha
                                </MenuItem>
                              ))}
                            </Select>
                          </FormControl>

                          {/* Antardasha Selection - Show only if Mahadasha is selected */}
                          {selectedMaha && (
                            <FormControl size="small" fullWidth>
                              <InputLabel>Select Antardasha</InputLabel>
                              <Select
                                value={selectedAntar || ''}
                                onChange={(e) => setSelectedAntar(e.target.value)}
                                label="Select Antardasha"
                              >
                                {selectedMahaDasha?.antar_dashas?.map((antar) => (
                                  <MenuItem
                                    key={antar.antar_dasha_planet}
                                    value={antar.antar_dasha_planet}
                                  >
                                    {zodiacSigns[antar.antar_dasha_planet]?.icon || '🌟'} {antar.antar_dasha_planet} ({antar.antar_start_date} - {antar.antar_end_date})
                                  </MenuItem>
                                ))}
                              </Select>
                            </FormControl>
                          )}

                          {/* Show Pratyantar Details if both Maha and Antar are selected */}
                          {selectedMaha && selectedAntar && selectedAntarDasha && (
                            <Box sx={{ mt: 2 }}>
                              <Typography variant="subtitle2" sx={{ color: '#667eea', fontWeight: 'bold' }} gutterBottom>
                                ⭐ Pratyantar Periods
                              </Typography>
                              <List dense>
                                {selectedAntarDasha.pratyantar_dashas?.map((pratyantar, index) => (
                                  <ListItem
                                    key={index}
                                    sx={{
                                      bgcolor: pratyantar.pratyantar_dasha_planet ===
                                        dashboardData.currentDasha?.pratyantardasha ?
                                        'rgba(102, 126, 234, 0.1)' : 'transparent',
                                      borderRadius: 1,
                                      border: pratyantar.pratyantar_dasha_planet ===
                                        dashboardData.currentDasha?.pratyantardasha ?
                                        '1px solid rgba(102, 126, 234, 0.3)' : 'none'
                                    }}
                                  >
                                    <ListItemText
                                      primary={
                                        <Typography sx={{ fontWeight: 'medium' }}>
                                          {zodiacSigns[pratyantar.pratyantar_dasha_planet]?.icon || '⭐'} {pratyantar.pratyantar_dasha_planet}
                                        </Typography>
                                      }
                                      secondary={`📅 ${pratyantar.pratyantar_start_date} - ${pratyantar.pratyantar_end_date}`}
                                    />
                                  </ListItem>
                                )) || (
                                    <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 2 }}>
                                      No pratyantar data available
                                    </Typography>
                                  )}
                              </List>
                            </Box>
                          )}
                        </Box>
                      </AccordionDetails>
                    </Accordion>
                  </>
                ) : (
                  <Box sx={{ textAlign: 'center', py: 3 }}>
                    <SpaIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 1 }} />
                    <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                      Complete your profile to see your planetary periods
                    </Typography>
                    <Button
                      size="small"
                      onClick={() => navigate('/profile')}
                      sx={{
                        mt: 1,
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        color: 'white'
                      }}
                    >
                      Complete Profile
                    </Button>
                  </Box>
                )}
              </CardContent>
            </Card>
          </Fade>

          {/* Recent Chats */}
          <Fade in timeout={2200}>
            <Card sx={{
              mb: 3,
              background: 'rgba(255,255,255,0.9)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255,255,255,0.2)',
              position: 'relative',
              overflow: 'hidden'
            }}>
              <Box
                sx={{
                  position: 'absolute',
                  top: -10,
                  right: -10,
                  width: '60px',
                  height: '60px',
                  opacity: 0.1,
                  fontSize: '40px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                💫
              </Box>
              <CardContent sx={{ position: 'relative', zIndex: 1 }}>
                <Typography
                  variant="h6"
                  fontWeight="bold"
                  gutterBottom
                  sx={{
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    backgroundClip: 'text',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                  }}
                >
                  💬 Recent Consultations
                </Typography>
                {dashboardData.recentChats.length > 0 ? (
                  <List dense>
                    {dashboardData.recentChats.map((chat, index) => (
                      <React.Fragment key={chat.id}>
                        <Zoom in timeout={2200 + (index * 100)}>
                          <ListItem sx={{ px: 0 }}>
                            <ListItemIcon>
                              <Avatar
                                sx={{
                                  width: 32,
                                  height: 32,
                                  background: chat.type === 'love' ?
                                    'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' :
                                    chat.type === 'career' ?
                                      'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' :
                                      'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)'
                                }}
                              >
                                {chat.type === 'love' ? <LoveIcon fontSize="small" /> :
                                  chat.type === 'career' ? <CareerIcon fontSize="small" /> :
                                    <HealthIcon fontSize="small" />}
                              </Avatar>
                            </ListItemIcon>
                            <ListItemText
                              primary={
                                <Typography variant="body2" fontWeight="medium">
                                  {chat.title}
                                </Typography>
                              }
                              secondary={
                                <Typography variant="caption" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                                  🧙‍♂️ {chat.agent} • {chat.time}
                                </Typography>
                              }
                            />
                          </ListItem>
                        </Zoom>
                        {index < dashboardData.recentChats.length - 1 && <Divider />}
                      </React.Fragment>
                    ))}
                  </List>
                ) : (
                  <Box sx={{ textAlign: 'center', py: 2 }}>
                    <ChatIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 1 }} />
                    <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                      No conversations yet
                    </Typography>
                    <Button
                      size="small"
                      onClick={() => navigate('/chat')}
                      sx={{
                        mt: 1,
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        color: 'white'
                      }}
                    >
                      Start Your First Chat
                    </Button>
                  </Box>
                )}
              </CardContent>
            </Card>
          </Fade>

          {/* Today's Panchang */}
          <Fade in timeout={2400}>
            <Card sx={{
              width: '100%',
              background: 'rgba(255,255,255,0.9)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255,255,255,0.2)',
              position: 'relative',
              overflow: 'hidden'
            }}>
              <Box
                sx={{
                  position: 'absolute',
                  top: -15,
                  right: -15,
                  width: '70px',
                  height: '70px',
                  opacity: 0.1,
                  fontSize: '50px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                🌕
              </Box>
              <CardContent sx={{ position: 'relative', zIndex: 1 }}>
                <Typography
                  variant="h6"
                  fontWeight="bold"
                  gutterBottom
                  sx={{
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    backgroundClip: 'text',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                  }}
                >
                  📅 Today's Sacred Panchang
                </Typography>

                {loadingStates.panchang ? (
                  <Box sx={{ py: 4 }}>
                    <SpiritualLoader {...LoadingStates.PANCHANG} />
                  </Box>
                ) : dashboardData.todaysPanchang ? (
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    {/* Tithi Section */}
                    <Box sx={{
                      p: 2,
                      background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%)',
                      borderRadius: 2,
                      border: '1px solid rgba(102, 126, 234, 0.2)'
                    }}>
                      <Typography variant="subtitle2" sx={{ color: '#667eea', fontWeight: 'bold' }} gutterBottom>
                        🌙 Tithi
                      </Typography>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                        <Typography variant="body2">Name:</Typography>
                        <Typography variant="body2" fontWeight="medium">
                          {dashboardData.todaysPanchang.tithi_durations?.tithi_name || 'N/A'}
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Typography variant="body2">Paksha:</Typography>
                        <Typography variant="body2" fontWeight="medium">
                          {dashboardData.todaysPanchang.tithi_durations?.paksha || 'N/A'}
                        </Typography>
                      </Box>
                    </Box>

                    {/* Nakshatra Section */}
                    <Box sx={{
                      p: 2,
                      background: 'linear-gradient(135deg, rgba(240, 147, 251, 0.1) 0%, rgba(245, 87, 108, 0.1) 100%)',
                      borderRadius: 2,
                      border: '1px solid rgba(240, 147, 251, 0.2)'
                    }}>
                      <Typography variant="subtitle2" sx={{ color: '#f093fb', fontWeight: 'bold' }} gutterBottom>
                        ⭐ Nakshatra
                      </Typography>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Typography variant="body2">Name:</Typography>
                        <Typography variant="body2" fontWeight="medium">
                          {dashboardData.todaysPanchang.nakshatra_durations?.nakshatra || 'N/A'}
                        </Typography>
                      </Box>
                    </Box>

                    {/* Yoga Section */}
                    <Box sx={{
                      p: 2,
                      background: 'linear-gradient(135deg, rgba(79, 172, 254, 0.1) 0%, rgba(0, 242, 254, 0.1) 100%)',
                      borderRadius: 2,
                      border: '1px solid rgba(79, 172, 254, 0.2)'
                    }}>
                      <Typography variant="subtitle2" sx={{ color: '#4facfe', fontWeight: 'bold' }} gutterBottom>
                        🧘‍♂️ Yoga
                      </Typography>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Typography variant="body2">Name:</Typography>
                        <Typography variant="body2" fontWeight="medium">
                          {dashboardData.todaysPanchang.yoga_durations?.yoga_name || 'N/A'}
                        </Typography>
                      </Box>
                    </Box>

                    {/* Additional Info */}
                    <Box sx={{
                      p: 2,
                      background: 'linear-gradient(135deg, rgba(67, 233, 123, 0.1) 0%, rgba(56, 249, 215, 0.1) 100%)',
                      borderRadius: 2,
                      border: '1px solid rgba(67, 233, 123, 0.2)'
                    }}>
                      <Typography variant="subtitle2" sx={{ color: '#43e97b', fontWeight: 'bold' }} gutterBottom>
                        📋 Additional Details
                      </Typography>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                        <Typography variant="body2">Day:</Typography>
                        <Typography variant="body2" fontWeight="medium">
                          {dashboardData.todaysPanchang.vedicweekday?.name || 'N/A'}
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Typography variant="body2">Month:</Typography>
                        <Typography variant="body2" fontWeight="medium">
                          {dashboardData.todaysPanchang.lunar_month_info?.lunar_month_name || 'N/A'}
                        </Typography>
                      </Box>
                    </Box>
                  </Box>
                ) : (
                  <Box sx={{ textAlign: 'center', py: 3 }}>
                    <MoonIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 1 }} />
                    <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                      Unable to load today's panchang
                    </Typography>
                    <Button
                      size="small"
                      onClick={loadPanchangData}
                      sx={{
                        mt: 1,
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        color: 'white'
                      }}
                    >
                      Retry
                    </Button>
                  </Box>
                )}
              </CardContent>
            </Card>
          </Fade>
        </Grid>
      </Grid>
      </Container>
    </Box>
  );
};

export default Dashboard;