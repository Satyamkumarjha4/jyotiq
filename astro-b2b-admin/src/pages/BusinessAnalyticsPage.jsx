import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navigation from '../components/shared/Navigation';
import TopBannerComponent from '../components/shared/TopBanner';
import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  Avatar,
  Chip,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Paper,
  Divider,
  useTheme,
  alpha
} from '@mui/material';
import {
  Analytics as AnalyticsIcon,
  TrendingUp as TrendingUpIcon,
  Assessment as AssessmentIcon,
  Speed as SpeedIcon,
  Security as SecurityIcon,
  CloudUpload as CloudIcon,
  CheckCircle as CheckIcon,
  Support as SupportIcon,
  School as SchoolIcon,
  Timeline as TimelineIcon,
  Dashboard as DashboardIcon,
  Phone as PhoneIcon,
  IntegrationInstructions,
  Email,
  LocationOn,
  Star,
  BarChart as BarChartIcon,
  PieChart as PieChartIcon,
  ShowChart as ShowChartIcon
} from '@mui/icons-material';
import { styled } from '@mui/material/styles';

const ServiceCard = styled(Card)(({ theme }) => ({
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  transition: 'all 0.3s ease',
  '&:hover': {
    transform: 'translateY(-4px)',
    boxShadow: '0 8px 25px rgba(0,0,0,0.15)'
  }
}));

const FeatureIcon = styled(Box)(({ theme, bgcolor }) => ({
  width: 64,
  height: 64,
  borderRadius: '50%',
  backgroundColor: bgcolor || theme.palette.primary.light,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  marginBottom: theme.spacing(2)
}));

const BusinessAnalyticsPage = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const [contactDialogOpen, setContactDialogOpen] = useState(false);

  return (
    <Box sx={{ width: '100%', minHeight: '100vh', backgroundColor: '#f8f9fa' }}>
      <TopBannerComponent onPricingClick={() => navigate('/pricing')} />
      <Navigation onContactOpen={() => setContactDialogOpen(true)} />

      {/* Hero Section */}
      <Box
        sx={{
          background: `linear-gradient(135deg, ${alpha(theme.palette.success.main, 0.1)} 0%, ${alpha(theme.palette.info.main, 0.1)} 100%)`,
          py: { xs: 6, md: 12 },
          position: 'relative'
        }}
      >
        <Container maxWidth="lg">
          <Box sx={{ textAlign: 'center', mb: 6 }}>
            <Typography
              variant="h2"
              component="h1"
              gutterBottom
              sx={{
                fontWeight: 700,
                lineHeight: 1.2,
                fontSize: { xs: '2rem', sm: '2.5rem', md: '3rem' },
                color: '#2c3e50',
                mb: 3
              }}
            >
              Business Analytics & Insights
            </Typography>
            <Typography
              variant="h6"
              color="text.secondary"
              paragraph
              sx={{
                mb: 4,
                fontSize: { xs: '1rem', sm: '1.1rem', md: '1.25rem' },
                lineHeight: 1.4,
                maxWidth: 800,
                mx: 'auto'
              }}
            >
              Comprehensive analytics and reporting for business insights, client behavior,
              and platform performance monitoring for astrology professionals.
            </Typography>
            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Button
                variant="contained"
                size="large"
                startIcon={<DashboardIcon />}
                sx={{ px: 4, py: 1.5 }}
              >
                Get Started
              </Button>
              <Button
                variant="outlined"
                size="large"
                startIcon={<PhoneIcon />}
                sx={{ px: 4, py: 1.5 }}
              >
                Contact Sales
              </Button>
            </Box>
          </Box>
        </Container>
      </Box>

      {/* Features Section */}
      <Box sx={{ py: { xs: 6, md: 8 }, bgcolor: 'background.default' }}>
        <Container maxWidth="lg">
          <Box sx={{ textAlign: 'center', mb: { xs: 4, md: 6 } }}>
            <Typography
              variant="h3"
              component="h2"
              gutterBottom
              sx={{
                fontWeight: 600,
                fontSize: { xs: '1.75rem', sm: '2.25rem', md: '3rem' },
                lineHeight: 1.2,
                mb: 2
              }}
            >
              Comprehensive Analytics Features
            </Typography>
            <Typography
              variant="h6"
              color="text.secondary"
              sx={{
                maxWidth: 600,
                mx: 'auto',
                fontSize: { xs: '1rem', md: '1.25rem' },
                lineHeight: 1.4
              }}
            >
              Everything you need to track, analyze, and optimize your astrology business
            </Typography>
          </Box>

          <div style={{ maxWidth: '90%', margin: '0 auto', display: 'flex', gap: '40px', flexWrap: 'wrap', justifyContent: 'center' }}>
            {[
              {
                icon: <TrendingUpIcon sx={{ fontSize: 40 }} />,
                bgColor: 'success.main',
                title: 'Revenue Tracking',
                description: 'Monitor your business revenue with detailed tracking of consultations, subscriptions, and service sales.',
                features: ['Revenue dashboards', 'Payment tracking', 'Subscription analytics', 'Profit margins']
              },
              {
                icon: <BarChartIcon sx={{ fontSize: 40 }} />,
                bgColor: 'info.main',
                title: 'Usage Analytics',
                description: 'Track how clients interact with your services and identify opportunities for improvement.',
                features: ['Client behavior', 'Service usage', 'Engagement metrics', 'Retention analysis']
              },
              {
                icon: <AssessmentIcon sx={{ fontSize: 40 }} />,
                bgColor: 'warning.main',
                title: 'Performance Metrics',
                description: 'Monitor key performance indicators and business metrics to optimize your operations.',
                features: ['KPI tracking', 'Performance dashboards', 'Benchmarking', 'Goal setting']
              },
              {
                icon: <PieChartIcon sx={{ fontSize: 40 }} />,
                bgColor: 'error.main',
                title: 'Client Insights',
                description: 'Understand your client base with detailed demographic and behavioral analytics.',
                features: ['Client segmentation', 'Demographic analysis', 'Satisfaction tracking', 'Lifetime value']
              },
              {
                icon: <ShowChartIcon sx={{ fontSize: 40 }} />,
                bgColor: 'primary.main',
                title: 'Predictive Analytics',
                description: 'Leverage AI-powered insights to predict trends and optimize your business strategy.',
                features: ['Trend forecasting', 'Predictive modeling', 'Risk assessment', 'Opportunity identification']
              },
              {
                icon: <SecurityIcon sx={{ fontSize: 40 }} />,
                bgColor: 'secondary.main',
                title: 'Secure & Compliant',
                description: 'Enterprise-grade security with compliance features to protect your business data.',
                features: ['Data encryption', 'Access controls', 'Audit trails', 'Compliance reporting']
              }
            ].map((feature, index) => (
              <Grid item xs={12} md={6} lg={4} key={index}>
                <ServiceCard>
                  <CardContent sx={{ p: 3, flex: 1, display: 'flex', flexDirection: 'column' }}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 2 }}>
                      <Avatar sx={{ width: 80, height: 80, bgcolor: feature.bgColor, mb: 2 }}>
                        {feature.icon}
                      </Avatar>
                      <Typography
                        variant="h5"
                        gutterBottom
                        sx={{
                          fontSize: { xs: '1.25rem', md: '1.5rem' },
                          fontWeight: 600,
                          lineHeight: 1.2,
                          textAlign: 'center'
                        }}
                      >
                        {feature.title}
                      </Typography>
                    </Box>
                    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                      <Typography
                        variant="body1"
                        color="text.secondary"
                        paragraph
                        sx={{
                          fontSize: { xs: '0.9rem', md: '1rem' },
                          lineHeight: 1.5,
                          mb: 2,
                          flex: 1
                        }}
                      >
                        {feature.description}
                      </Typography>
                      <Box sx={{ mt: 'auto' }}>
                        {feature.features.map((item, idx) => (
                          <Box
                            key={idx}
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              mb: 1,
                              justifyContent: 'flex-start'
                            }}
                          >
                            <CheckIcon color="success" sx={{ mr: 1, fontSize: 20 }} />
                            <Typography
                              variant="body2"
                              sx={{
                                fontSize: { xs: '0.85rem', md: '0.9rem' },
                                textAlign: 'left',
                                flex: 1
                              }}
                            >
                              {item}
                            </Typography>
                          </Box>
                        ))}
                      </Box>
                    </Box>
                  </CardContent>
                </ServiceCard>
              </Grid>
            ))}
          </div>
        </Container>
      </Box>

      {/* Dashboard Preview Section */}
      <Box sx={{ py: { xs: 6, md: 8 }, bgcolor: 'background.paper' }}>
        <Container maxWidth="md">
          <Box sx={{ textAlign: 'center', mb: 4 }}>
            <Typography
              variant="h4"
              component="h2"
              gutterBottom
              sx={{
                fontWeight: 700,
                fontSize: { xs: '1.5rem', md: '2rem' },
                color: 'primary.main',
                mb: 2
              }}
            >
              Astrology Knowledge System Dashboard
            </Typography>
            <Typography
              variant="body1"
              color="text.secondary"
              sx={{
                maxWidth: 600,
                mx: 'auto',
                mb: 3,
                fontSize: { xs: '1rem', md: '1.15rem' }
              }}
            >
              See how our Astrology Knowledge System empowers you with actionable insights, personalized recommendations, and data-driven strategies to grow your astrology business.
            </Typography>
          </Box>
          <Paper
            elevation={6}
            sx={{
              borderRadius: 4,
              overflow: 'hidden',
              boxShadow: 8,
              p: { xs: 1, md: 2 },
              background: `linear-gradient(135deg, ${alpha('#8e44ad', 0.08)} 0%, ${alpha('#16a085', 0.08)} 100%)`
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 320 }}>
              <img
                src="aks.png"
                alt="Astrology Knowledge System Dashboard Preview"
                style={{
                  maxWidth: '100%',
                  maxHeight: 400,
                  borderRadius: 16,
                  boxShadow: '0 4px 24px rgba(44, 62, 80, 0.12)'
                }}
              />
            </Box>
          </Paper>
          <Box sx={{ textAlign: 'center', mt: 3 }}>
            <Chip
              label="AI-powered Insights • Personalized Recommendations • Real-time Analytics"
              color="success"
              sx={{ fontWeight: 600, fontSize: { xs: '0.9rem', md: '1rem' }, px: 2, py: 1 }}
            />
          </Box>
        </Container>
      </Box>
      <Box
        sx={{
          py: { xs: 6, md: 8 },
          bgcolor: 'success.main',
          color: 'white'
        }}
      >
        <Container maxWidth="lg">
          <Box sx={{ textAlign: 'center' }}>
            <Typography
              variant="h3"
              component="h2"
              gutterBottom
              sx={{
                fontWeight: 600,
                fontSize: { xs: '1.75rem', sm: '2.25rem', md: '3rem' },
                lineHeight: 1.2,
                mb: 3
              }}
            >
              Ready to Optimize Your Business?
            </Typography>
            <Typography
              variant="h6"
              paragraph
              sx={{
                opacity: 0.9,
                mb: 4,
                fontSize: { xs: '1rem', md: '1.25rem' },
                lineHeight: 1.4,
                maxWidth: 600,
                mx: 'auto'
              }}
            >
              Join hundreds of astrology professionals who trust our analytics platform to
              make data-driven decisions and grow their business.
            </Typography>
            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Button
                variant="contained"
                size="large"
                startIcon={<DashboardIcon />}
                sx={{
                  bgcolor: 'white',
                  color: 'success.main',
                  px: 4,
                  py: 1.5,
                  fontWeight: 600,
                  '&:hover': { bgcolor: 'grey.100' }
                }}
              >
                Start Free Trial
              </Button>
              <Button
                variant="outlined"
                size="large"
                startIcon={<PhoneIcon />}
                sx={{
                  borderColor: 'white',
                  color: 'white',
                  px: 4,
                  py: 1.5,
                  fontWeight: 600,
                  '&:hover': { borderColor: 'white', bgcolor: 'rgba(255,255,255,0.1)' }
                }}
              >
                Schedule Demo
              </Button>
            </Box>
          </Box>
        </Container>
      </Box>
    </Box >
  );
};

export default BusinessAnalyticsPage;
