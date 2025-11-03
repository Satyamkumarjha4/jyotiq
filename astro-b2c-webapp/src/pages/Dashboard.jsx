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
import Footer from '../components/Footer';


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
  const navigate = useNavigate();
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
      description: 'Chat with our Astrologers',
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
    // {
    //   title: 'Daily Horoscope',
    //   icon: <StarIcon />,
    //   type: 'general',
    //   description: 'Know what stars have in store for you today',
    //   gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
    // },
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
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        background: 'linear-gradient(135deg, #FFF9E6 0%, #FFEFD5 25%, #FFF5E1 50%, #FFFACD 75%, #FFF9E6 100%)',
        position: 'relative',
        mt: 0,
        pt: 0,
      }}
    >
      {/* Rotating Astro Background Image */}
      <Box
        sx={{
          position: 'absolute',
          top: '10%',
          right: '5%',
          opacity: 0.05,
          zIndex: 0,
          animation: 'rotate 20s linear infinite',
          '@keyframes rotate': {
            '0%': { transform: 'rotate(0deg)' },
            '100%': { transform: 'rotate(360deg)' },
          },
        }}
      >
        <img src="astrosigns.png" alt="Astro Signs" style={{ width: 300, height: 300 }} />
      </Box>
      
      {/* Additional subtle decorative elements */}
      <Box
        sx={{
          position: 'absolute',
          bottom: '10%',
          left: '5%',
          opacity: 0.03,
          zIndex: 0,
        }}
      >
        <img src="omastro.png" alt="OM Astro" style={{ width: 150 }} />
      </Box>

      <Container 
        maxWidth="xl" 
        sx={{ 
          pt: 2,
          pb: { xs: 2, sm: 2.5, md: 3 },
          position: 'relative', 
          zIndex: 2,
          flex: 1,
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        {/* Compact Welcome Section */}
        <Fade in timeout={800}>
          {/* Compact Header with User Info and Token Balance */}
          <Box sx={{
            mt: 0,
            mb: 4,
            p: { xs: 2, sm: 2.5 },
            borderRadius: 3,
            background: '#ffffff',
            border: '1px solid #e2e8f0',
            boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px 0 rgb(0 0 0 / 0.06)',
            position: 'relative',
            maxWidth: { xs: '100%', lg: '2400px' },
            mx: 'auto',
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, justifyContent: 'space-between', flexWrap: 'wrap' }}>
              {/* User Info */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar
                  sx={{
                    width: 50,
                    height: 50,
                    bgcolor: '#6366f1',
                    fontSize: '1.2rem',
                    fontWeight: 'bold',
                    color: 'white',
                  }}
                >
                  {user?.userName?.charAt(0) || 'U'}
                </Avatar>
                <Box>
                  <Typography
                    variant="h5"
                    fontWeight="bold"
                    sx={{
                      color: '#1e293b',
                      fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
                    }}
                  >
                    Welcome, {user?.userName || 'Seeker'}! ✨
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{
                      color: '#64748b',
                      fontStyle: 'italic',
                    }}
                  >
                    Your cosmic journey continues
                  </Typography>
                </Box>
              </Box>

              {/* Token Balance */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Card sx={{
                  background: tokenStatus.color === 'success' ? '#10b981' :
                            tokenStatus.color === 'warning' ? '#f59e0b' : '#ef4444',
                  border: '1px solid #e2e8f0',
                  boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px 0 rgb(0 0 0 / 0.06)',
                }}>
                  <CardContent sx={{ color: 'white', p: 1.5, '&:last-child': { pb: 1.5 } }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, justifyContent: 'center' }}>
                      <Typography variant="body2" fontWeight="bold">
                        Tokens:
                      </Typography>
                      <Typography
                        variant="h6"
                        fontWeight="bold"
                        sx={{
                          display: 'flex', 
                          alignItems: 'center',
                          gap: 0.5,
                        }}
                      >
                        {tokenBalance} 
                        <img src="yellow_token.png" alt="Token" style={{ width: 16, verticalAlign: 'middle' }} />
                      </Typography>
                    </Box>
                  </CardContent>
                </Card>
                
                <Tooltip title="Refresh Dashboard" arrow>
                  <IconButton
                    onClick={handleRefresh}
                    disabled={loadingStates.dasha || loadingStates.panchang}
                    size="small"
                    sx={{
                      bgcolor: '#6366f1',
                      color: 'white',
                      width: 40,
                      height: 40,
                      '&:hover': {
                        bgcolor: '#4f46e5',
                      },
                    }}
                  >
                    <RefreshIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              </Box>
            </Box>

            {/* Profile Completion Alert - Compact */}
            {dashboardData.profileCompletion < 100 && (
              <Box sx={{ display: 'flex', justifyContent: 'center', mt: 1 }}>
                <Alert
                  severity="info"
                  action={
                    <Button color="inherit" size="small" onClick={() => navigate('/profile')}>
                      Complete
                    </Button>
                  }
                  sx={{
                    py: 0.5,
                    backgroundColor: '#e0e7ff',
                    border: '1px solid #c7d2fe',
                    borderRadius: 2,
                    fontSize: '0.875rem',
                    '& .MuiAlert-icon': {
                      color: '#6366f1',
                    },
                  }}
                >
                  Profile {dashboardData.profileCompletion}% complete. Complete for better readings!
                </Alert>
              </Box>
            )}
          </Box>
        </Fade>

        {/* Main Content Grid - Optimized for Single Page */}
        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: { xs: 3, sm: 3.5 }, mb: 4 }}>
          {/* Quick Actions Section */}
          <Box>
            <Typography
              variant="h2"
              fontWeight="bold"
              sx={{
                mb: 1.5,
                color: '#1e293b',
                fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 1,
              }}
            >
              ✨ Begin Your Cosmic Journey
            </Typography>
            
            <Grid container spacing={3} sx={{ mb: 2, justifyContent: 'center' }}>
              {quickActions.map((action, index) => (
                <Grid item xs={12} sm={6} md={3} key={index}>
                  <Card
                    sx={{
                      height: { xs: '140px', sm: '160px' },
                      cursor: 'pointer',
                      transition: 'all 0.3s ease',
                      background: '#ffffff',
                      border: '1px solid #e2e8f0',
                      borderRadius: 3,
                      position: 'relative',
                      overflow: 'hidden',
                      boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px 0 rgb(0 0 0 / 0.06)',
                      '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
                        borderColor: '#6366f1',
                      },
                      '&::before': {
                        content: '""',
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        height: 4,
                        background: action.gradient,
                      },
                    }}
                  >
                    <CardActionArea
                      onClick={() => handleQuickAction(action)}
                      sx={{
                        p: 2.5,
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center',
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Avatar
                          sx={{
                            background: action.gradient,
                            width: { xs: 44, sm: 48 },
                            height: { xs: 44, sm: 48 },
                            border: '2px solid #e2e8f0',
                          }}
                        >
                          {action.needsTokens && tokenBalance <= 0 ? (
                            <Badge badgeContent="!" color="error">
                              {React.cloneElement(action.icon, {
                                sx: { fontSize: { xs: 22, sm: 24 }, color: 'white' }
                              })}
                            </Badge>
                          ) : (
                            React.cloneElement(action.icon, {
                              sx: { fontSize: { xs: 22, sm: 24 }, color: 'white' }
                            })
                          )}
                        </Avatar>
                        <Box sx={{ flexGrow: 1 }}>
                          <Typography
                            variant="subtitle1"
                            fontWeight="bold"
                            sx={{ 
                              mb: 0.5, 
                              color: '#1e293b', 
                              fontSize: { xs: '0.95rem', sm: '1rem' } 
                            }}
                          >
                            {action.title}
                          </Typography>
                          <Typography
                            variant="caption"
                            sx={{ 
                              color: '#64748b', 
                              fontSize: { xs: '0.75rem', sm: '0.8rem' },
                              lineHeight: 1.3,
                            }}
                          >
                            {action.description}
                          </Typography>
                        </Box>
                      </Box>
                    </CardActionArea>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Box>

          {/* Astrology Services Section */}
          <Box>
            <Typography
              variant="h2"
              fontWeight="bold"
              sx={{
                mb: 1.5,
                color: '#1e293b',
                fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 1,
              }}
            >
              🔮 Chat with Our Astrologers
            </Typography>
            
            <Grid container spacing={3} sx={{ justifyContent: 'center' }}>
              {astroServices.map((service, index) => (
                <Grid item xs={12} sm={6} md={6} lg={3} key={index} >
                  <Card
                    href='/chat'
                    onClick={() => navigate('/chat')}
                    sx={{
                      height: { xs: '160px', sm: '180px' },
                      cursor: 'pointer',
                      transition: 'all 0.3s ease',
                      background: '#ffffff',
                      border: '1px solid #e2e8f0',
                      borderRadius: 3,
                      position: 'relative',
                      overflow: 'hidden',
                      boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px 0 rgb(0 0 0 / 0.06)',
                      '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
                        borderColor: '#6366f1',
                      },
                      '&::before': {
                        content: '""',
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        height: 4,
                        background: service.gradient,
                        opacity: 1,
                      },
                    }}
                    
                    
                  >
                    <CardActionArea
                      onClick={() => handleServiceClick(service)}
                      sx={{
                        p: 2.5,
                        position: 'relative',
                        zIndex: 1,
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Avatar
                          sx={{
                            background: service.gradient,
                            width: { xs: 44, sm: 48 },
                            height: { xs: 44, sm: 48 },
                            border: '2px solid #e2e8f0',
                          }}
                        >
                          {React.cloneElement(service.icon, { sx: { fontSize: { xs: 22, sm: 24 }, color: 'white' } })}
                        </Avatar>
                        <Box sx={{ flexGrow: 1 }}>
                          <Typography
                            variant="subtitle1"
                            fontWeight="bold"
                            sx={{
                              color: '#1e293b',
                              mb: 0.5,
                              fontSize: { xs: '0.95rem', sm: '1rem' },
                            }}
                          >
                            {service.title}
                          </Typography>
                          <Typography
                            variant="caption"
                            sx={{
                              color: '#64748b',
                              fontSize: { xs: '0.75rem', sm: '0.8rem' },
                              lineHeight: 1.3,
                            }}
                          >
                            {service.description}
                          </Typography>
                        </Box>
                      </Box>

                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mt: 1.5 }}>
                        <Chip
                          label="1 Token ✨"
                          size="small"
                          sx={{
                            bgcolor: tokenBalance > 0 ? '#10b981' : '#ef4444',
                            color: 'white',
                            fontWeight: 'bold',
                            fontSize: { xs: '0.7rem', sm: '0.75rem' },
                            border: 'none',
                            height: { xs: '24px', sm: '26px' },
                          }}
                        />
                        <ArrowForwardIcon
                          sx={{
                            color: '#64748b',
                            fontSize: { xs: 18, sm: 20 },
                          }}
                        />
                      </Box>
                    </CardActionArea>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Box>
        </Box>
      </Container>

      {/* Footer */}
      <Footer />
    </Box>
  );
};

export default Dashboard;