// Dashboard.js - Home page with overview and quick actions (Material UI version)
import React, { useState, useEffect } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Button,
  Stack,
  Grid,
  Card,
  CardContent,
  CardHeader,
  CardActions,
  TextField,
  CircularProgress,
  Alert,
  Divider,
  Paper,
  InputAdornment,
  Chip,
  useTheme,
  Snackbar
} from '@mui/material';
import {
  Search as SearchIcon,
  Add as AddIcon,
  Star as StarIcon,
  Settings as SettingsIcon,
  PushPin
} from '@mui/icons-material';
import {
  Book as BookIcon,
  BarChart as ChartIcon,
  Storage as DatabaseIcon,
  History as HistoryIcon
} from '@mui/icons-material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload'; // Add this import at the top
import { styled } from '@mui/material/styles';
import axios from 'axios';
import { API_BASE_URL } from '../config';

// Import the new ProcessingHistory component
import ProcessingHistory from './ProcessingHistory';

// Custom styled components
const StatCard = styled(Card)(({ theme }) => ({
  height: '100%',
  display: 'flex',
  flexDirection: 'column'
}));

const StatIconContainer = styled(Box)(({ theme, color = 'primary.main' }) => ({
  backgroundColor: theme.palette[color.split('.')[0]].light,
  width: 64,
  height: 64,
  borderRadius: '50%',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  opacity: 0.8,
}));

const ActionButton = styled(Button)(({ theme }) => ({
  height: 100,
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  padding: theme.spacing(2),
  textAlign: 'center',
  '& .MuiButton-startIcon': {
    marginRight: 0,
    marginBottom: theme.spacing(1),
    '& .MuiSvgIcon-root': {
      fontSize: 28
    }
  }
}));

const SearchForm = styled('form')(({ theme }) => ({
  width: '100%',
  maxWidth: 600,
  margin: '0 auto',
  marginTop: theme.spacing(4)
}));

const AstrologyKnowledgeBase = () => {
  const [stats, setStats] = useState({
    totalRules: 0,
    totalFrameworks: 0,
    totalProcessedTexts: 0,
    categoriesCount: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'info'
  });

  const navigate = useNavigate();
  const theme = useTheme();

  // Fetch dashboard data
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);

        // Fetch statistics
        const statsResponse = await axios.get(`${API_BASE_URL}/api/search/metadata`);

        // Calculate stats
        const totalRules = await axios.get(`${API_BASE_URL}/api/rules?limit=1`);
        const totalFrameworks = await axios.get(`${API_BASE_URL}/api/frameworks?limit=1`);
        const totalProcessedTexts = await axios.get(`${API_BASE_URL}/api/raw-input/history?limit=1`);

        setStats({
          totalRules: totalRules.data.total || 0,
          totalFrameworks: totalFrameworks.data.total || 0,
          totalProcessedTexts: totalProcessedTexts.data.pagination?.total || 0,
          categoriesCount: (
            (statsResponse.data.rules?.categories?.length || 0) +
            (statsResponse.data.frameworks?.categories?.length || 0)
          )
        });

      } catch (err) {
        console.error('Error fetching dashboard data:', err);
        setError('Failed to load dashboard data. Please try again later.');

        setSnackbar({
          open: true,
          message: "Failed to load dashboard data.",
          severity: "error"
        });

      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // Handle search submit
  const handleSearchSubmit = (e) => {
    e.preventDefault();

    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  // Handle closing snackbar
  const handleCloseSnackbar = (event, reason) => {
    if (reason === 'clickaway') {
      return;
    }
    setSnackbar({ ...snackbar, open: false });
  };

  return (
    <Box sx={{ width: '100%', p: { xs: 2, sm: 3, md: 4 } }}>
      <Stack spacing={4}>
        {/* Hero section with search */}
        <Paper
          elevation={1}
          sx={{
            p: 4,
            textAlign: 'center',
            backgroundColor: theme.palette.primary.light,
            color: theme.palette.primary.contrastText
          }}
        >
          <Typography variant="h3" component="h1" gutterBottom>
            Astrological Knowledge Database
          </Typography>
          <Typography variant="h6" gutterBottom sx={{ maxWidth: 800, mx: 'auto' }}>
            Organize, search, and discover astrological principles, rules, and consultation frameworks for professional astrologers.
          </Typography>

          <SearchForm onSubmit={handleSearchSubmit}>
            <TextField
              fullWidth
              placeholder="Search for houses, planets, rules, or questions..."
              variant="outlined"
              size="large"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <Button
                      variant="contained"
                      color="secondary"
                      type="submit"
                    >
                      Search
                    </Button>
                  </InputAdornment>
                ),
                sx: {
                  bgcolor: 'background.paper',
                  pr: 1
                }
              }}
            />
          </SearchForm>
        </Paper>

        {/* Statistics cards */}
        {loading ? (
          <Box display="flex" justifyContent="center" sx={{ py: 5 }}>
            <CircularProgress size={60} />
          </Box>
        ) : error ? (
          <Alert severity="error">{error}</Alert>
        ) : (
          <>
            <Grid container spacing={3}>
              {/* Total Rules */}
              <Grid item xs={12} sm={6} md={3}>
                <StatCard>
                  <CardContent sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Box>
                      <Typography variant="subtitle1" color="text.secondary">
                        Total Rules
                      </Typography>
                      <Typography variant="h3" component="div">
                        {stats.totalRules}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Astrological principles
                      </Typography>
                    </Box>
                    <StatIconContainer color="primary.main">
                      <BookIcon sx={{ fontSize: 32, color: 'primary.main' }} />
                    </StatIconContainer>
                  </CardContent>
                  <CardActions>
                    <Button
                      component={RouterLink}
                      to="/rules"
                      color="primary"
                      size="small"
                    >
                      View all rules →
                    </Button>
                  </CardActions>
                </StatCard>
              </Grid>

              {/* Analysis Frameworks */}
              <Grid item xs={12} sm={6} md={3}>
                <StatCard>
                  <CardContent sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Box>
                      <Typography variant="subtitle1" color="text.secondary">
                        Analysis Frameworks
                      </Typography>
                      <Typography variant="h3" component="div">
                        {stats.totalFrameworks}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Consultation guides
                      </Typography>
                    </Box>
                    <StatIconContainer color="secondary.main">
                      <ChartIcon sx={{ fontSize: 32, color: 'secondary.main' }} />
                    </StatIconContainer>
                  </CardContent>
                  <CardActions>
                    <Button
                      component={RouterLink}
                      to="/frameworks"
                      color="secondary"
                      size="small"
                    >
                      View all frameworks →
                    </Button>
                  </CardActions>
                </StatCard>
              </Grid>

              {/* Categories */}
              <Grid item xs={12} sm={6} md={3}>
                <StatCard>
                  <CardContent sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Box>
                      <Typography variant="subtitle1" color="text.secondary">
                        Categories
                      </Typography>
                      <Typography variant="h3" component="div">
                        {stats.categoriesCount}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Organizational topics
                      </Typography>
                    </Box>
                    <StatIconContainer color="success.main">
                      <DatabaseIcon sx={{ fontSize: 32, color: 'success.main' }} />
                    </StatIconContainer>
                  </CardContent>
                  <CardActions>
                    <Button
                      component={RouterLink}
                      to="/search"
                      color="success"
                      size="small"
                    >
                      Browse categories →
                    </Button>
                  </CardActions>
                </StatCard>
              </Grid>

              {/* Processed Texts */}
              <Grid item xs={12} sm={6} md={3}>
                <StatCard>
                  <CardContent sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Box>
                      <Typography variant="subtitle1" color="text.secondary">
                        Processed Texts
                      </Typography>
                      <Typography variant="h3" component="div">
                        {stats.totalProcessedTexts}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Input processing sessions
                      </Typography>
                    </Box>
                    <StatIconContainer color="warning.main">
                      <HistoryIcon sx={{ fontSize: 32, color: 'warning.main' }} />
                    </StatIconContainer>
                  </CardContent>
                  <CardActions>
                    <Button
                      component={RouterLink}
                      to="/input"
                      color="warning"
                      size="small"
                    >
                      Process new text →
                    </Button>
                  </CardActions>
                </StatCard>
              </Grid>
            </Grid>

            {/* Quick actions */}
            <Card>
              <CardHeader title="Quick Actions" />
              <CardContent>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6} md={3}>
                    <ActionButton
                      component={RouterLink}
                      to="/input"
                      variant="outlined"
                      color="primary"
                      startIcon={<AddIcon />}
                      fullWidth
                    >
                      Add New Data
                    </ActionButton>
                  </Grid>

                  <Grid item xs={12} sm={6} md={3}>
                    <ActionButton
                      component={RouterLink}
                      to="/migrate-frameworks"
                      variant="outlined"
                      color="primary"
                      startIcon={<CloudUploadIcon />} // Changed icon here
                      fullWidth
                    >
                      Migrate Frameworks
                    </ActionButton>
                  </Grid>

                  <Grid item xs={12} sm={6} md={3}>
                    <ActionButton
                      component={RouterLink}
                      to="/search"
                      variant="outlined"
                      color="secondary"
                      startIcon={<SearchIcon />}
                      fullWidth
                    >
                      Advanced Search
                    </ActionButton>
                  </Grid>

                  <Grid item xs={12} sm={6} md={3}>
                    <ActionButton
                      component={RouterLink}
                      to="/rules?category=General+Principles"
                      variant="outlined"
                      color="success"
                      startIcon={<StarIcon />}
                      fullWidth
                    >
                      Core Principles
                    </ActionButton>
                  </Grid>
                  
                  <Grid item xs={12} sm={6} md={3}>
                    <ActionButton
                      component={RouterLink}
                      to="/pptx-processor"
                      variant="outlined"
                      color="success"
                      startIcon={<PushPin />}
                      fullWidth
                    >
                      PowerPoint Processor
                    </ActionButton>
                  </Grid>

                  <Grid item xs={12} sm={6} md={3}>
                    <ActionButton
                      component={RouterLink}
                      to="/frameworks"
                      variant="outlined"
                      color="warning"
                      startIcon={<SettingsIcon />}
                      fullWidth
                    >
                      Consultation Guides
                    </ActionButton>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>

            {/* Processing History */}
            <Card>
              <CardHeader 
                title="Processing History" 
                subheader="View previously processed astrological texts and their extracted rules/frameworks"
              />
              <CardContent>
                <ProcessingHistory />
              </CardContent>
              <CardActions sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Button
                  component={RouterLink}
                  to="/rules"
                  color="primary"
                  size="small"
                >
                  All Rules
                </Button>
                <Button
                  component={RouterLink}
                  to="/frameworks"
                  color="secondary"
                  size="small"
                >
                  All Frameworks
                </Button>
              </CardActions>
            </Card>
          </>
        )}
      </Stack>

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={5000}
        onClose={handleCloseSnackbar}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default AstrologyKnowledgeBase;