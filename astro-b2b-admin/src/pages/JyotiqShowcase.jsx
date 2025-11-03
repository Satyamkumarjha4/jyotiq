import React from 'react';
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
  Paper,
  Divider,
  useTheme,
  Stack,
  Chip,
  Avatar,
  List,
  ListItem,
  ListItemIcon,
  ListItemText
} from '@mui/material';
import {
  Psychology as PsychologyIcon,
  AutoAwesome as AutoAwesomeIcon,
  Speed as SpeedIcon,
  Security as SecurityIcon,
  CloudUpload as CloudIcon,
  Assessment as AssessmentIcon,
  Group as GroupIcon,
  CheckCircle as CheckIcon,
  Star as StarIcon,
  TrendingUp as TrendingUpIcon,
  Support as SupportIcon,
  School as SchoolIcon,
  Timeline as TimelineIcon,
  Dashboard as DashboardIcon,
  Analytics as AnalyticsIcon,
  Business as BusinessIcon,
  Phone as PhoneIcon,
  Email,
  LocationOn,
  WhatsApp,
  ArrowForward as ArrowForwardIcon
} from '@mui/icons-material';

const JyotiqShowcase = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: <PsychologyIcon />,
      title: 'AI-Powered Astrology',
      description: 'Advanced AI algorithms provide accurate and personalized astrological insights for your clients.',
      benefits: ['Personalized readings', 'Real-time analysis', 'Consistent accuracy']
    },
    {
      icon: <AutoAwesomeIcon />,
      title: 'Smart Predictions',
      description: 'Get intelligent predictions based on traditional Vedic astrology combined with modern AI technology.',
      benefits: ['Future predictions', 'Trend analysis', 'Risk assessment']
    },
    {
      icon: <SpeedIcon />,
      title: 'Lightning Fast',
      description: 'Generate comprehensive astrological reports in seconds, not hours.',
      benefits: ['Instant results', 'Batch processing', 'Real-time updates']
    },
    {
      icon: <SecurityIcon />,
      title: 'Secure & Private',
      description: 'Enterprise-grade security ensures your clients\' data is always protected.',
      benefits: ['Data encryption', 'Privacy compliance', 'Secure storage']
    },
    {
      icon: <CloudIcon />,
      title: 'Cloud-Based',
      description: 'Access Jyotiq from anywhere, anytime with our cloud-based platform.',
      benefits: ['24/7 availability', 'Automatic backups', 'Scalable infrastructure']
    },
    {
      icon: <AssessmentIcon />,
      title: 'Comprehensive Reports',
      description: 'Generate detailed astrological reports with charts, predictions, and recommendations.',
      benefits: ['Detailed analysis', 'Visual charts', 'Actionable insights']
    }
  ];

  const useCases = [
    {
      title: 'For Astrologers',
      description: 'Professional astrologers can use Jyotiq to enhance their practice with AI-powered insights.',
      features: ['Client management', 'Report generation', 'Prediction accuracy']
    },
    {
      title: 'For Businesses',
      description: 'Businesses can integrate Jyotiq to offer astrological services to their customers.',
      features: ['API integration', 'White-label solutions', 'Custom branding']
    },
    {
      title: 'For Individuals',
      description: 'Individuals can get personalized astrological insights and guidance.',
      features: ['Personal readings', 'Life guidance', 'Decision support']
    }
  ];

  const testimonials = [
    {
      name: 'Dr. Rajesh Kumar',
      role: 'Professional Astrologer',
      content: 'Jyotiq has revolutionized my practice. The AI-powered insights are incredibly accurate and help me serve my clients better.',
      rating: 5
    },
    {
      name: 'Priya Sharma',
      role: 'Business Owner',
      content: 'Integrating Jyotiq into our wellness app was seamless. Our customers love the personalized astrological insights.',
      rating: 5
    },
    {
      name: 'Amit Patel',
      role: 'Individual User',
      content: 'The predictions and insights from Jyotiq have been spot-on. It has helped me make better life decisions.',
      rating: 5
    }
  ];

  const handleWhatsAppClick = () => {
    const phoneNumber = '+17321234567';
    const message = 'Hello! I am interested in learning more about Jyotiq application.';
    const whatsappUrl = `https://wa.me/${phoneNumber.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: '#f8f9fa' }}>
      <TopBannerComponent onPricingClick={() => navigate('/pricing')} />
      <Navigation onContactOpen={() => {}} />
      
      {/* Hero Section */}
      <Box sx={{ 
        py: { xs: 6, md: 8 }, 
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: 'white',
        textAlign: 'center'
      }}>
        <Container maxWidth="lg">
          <Box sx={{ mb: 4 }}>
            {/* Logo placeholder */}
            <Box sx={{ 
              width: 120, 
              height: 120, 
              borderRadius: '50%',
              backgroundColor: 'rgba(255,255,255,0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mx: 'auto',
              mb: 3,
              border: '3px solid rgba(255,255,255,0.3)'
            }}>
              <Typography variant="h3" sx={{ fontWeight: 'bold' }}>
                J
              </Typography>
            </Box>
          </Box>
          
          <Typography 
            variant="h2" 
            component="h1" 
            gutterBottom 
            sx={{ 
              fontWeight: 600, 
              fontSize: { xs: '2rem', sm: '2.5rem', md: '3.5rem' },
              mb: 3
            }}
          >
            Jyotiq
          </Typography>
          <Typography 
            variant="h5" 
            sx={{ 
              opacity: 0.9,
              maxWidth: 800,
              mx: 'auto',
              mb: 4,
              fontSize: { xs: '1.1rem', md: '1.5rem' }
            }}
          >
            The Future of Astrology is Here
          </Typography>
          <Typography 
            variant="h6" 
            sx={{ 
              opacity: 0.8,
              maxWidth: 600,
              mx: 'auto',
              mb: 4,
              fontSize: { xs: '1rem', md: '1.25rem' }
            }}
          >
            Experience AI-powered astrological insights that combine traditional wisdom with cutting-edge technology
          </Typography>
          
          <Stack 
            direction={{ xs: 'column', sm: 'row' }} 
            spacing={2} 
            justifyContent="center"
            sx={{ mb: 4 }}
          >
            <Button
              variant="contained"
              size="large"
              endIcon={<ArrowForwardIcon />}
              sx={{ 
                bgcolor: 'white',
                color: 'primary.main',
                px: 4,
                py: 1.5,
                fontWeight: 600,
                '&:hover': { bgcolor: 'grey.100' }
              }}
            >
              Try Jyotiq Now
            </Button>
            <Button
              variant="outlined"
              size="large"
              startIcon={<WhatsApp />}
              onClick={handleWhatsAppClick}
              sx={{ 
                borderColor: 'white',
                color: 'white',
                px: 4,
                py: 1.5,
                fontWeight: 600,
                '&:hover': { 
                  borderColor: 'white',
                  bgcolor: 'rgba(255,255,255,0.1)'
                }
              }}
            >
              Contact Us
            </Button>
          </Stack>
        </Container>
      </Box>

      {/* Features Section */}
      <Box sx={{ py: { xs: 6, md: 8 } }}>
        <Container maxWidth="lg">
          <Box sx={{ textAlign: 'center', mb: { xs: 4, md: 6 } }}>
            <Typography 
              variant="h3" 
              component="h2" 
              gutterBottom 
              sx={{ 
                fontWeight: 600,
                fontSize: { xs: '1.75rem', sm: '2.25rem', md: '3rem' },
                mb: 2
              }}
            >
              Powerful Features
            </Typography>
            <Typography 
              variant="h6" 
              color="text.secondary"
              sx={{ 
                maxWidth: 600, 
                mx: 'auto',
                fontSize: { xs: '1rem', md: '1.25rem' }
              }}
            >
              Discover what makes Jyotiq the most advanced astrology application
            </Typography>
          </Box>

          <Grid container spacing={4}>
            {features.map((feature, index) => (
              <Grid item xs={12} md={6} lg={4} key={index}>
                <Card sx={{ 
                  height: '100%',
                  p: 3,
                  textAlign: 'center',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: '0 8px 25px rgba(0,0,0,0.15)'
                  }
                }}>
                  <Avatar sx={{ 
                    width: 80, 
                    height: 80, 
                    bgcolor: 'primary.main', 
                    mx: 'auto', 
                    mb: 2 
                  }}>
                    {feature.icon}
                  </Avatar>
                  <Typography variant="h5" sx={{ fontWeight: 600, mb: 2 }}>
                    {feature.title}
                  </Typography>
                  <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                    {feature.description}
                  </Typography>
                  <List dense>
                    {feature.benefits.map((benefit, idx) => (
                      <ListItem key={idx} sx={{ px: 0 }}>
                        <ListItemIcon sx={{ minWidth: 32 }}>
                          <CheckIcon color="success" fontSize="small" />
                        </ListItemIcon>
                        <ListItemText 
                          primary={benefit}
                          primaryTypographyProps={{ variant: 'body2' }}
                        />
                      </ListItem>
                    ))}
                  </List>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* Use Cases Section */}
      <Box sx={{ py: { xs: 6, md: 8 }, bgcolor: 'background.paper' }}>
        <Container maxWidth="lg">
          <Box sx={{ textAlign: 'center', mb: { xs: 4, md: 6 } }}>
            <Typography 
              variant="h3" 
              component="h2" 
              gutterBottom 
              sx={{ 
                fontWeight: 600,
                fontSize: { xs: '1.75rem', sm: '2.25rem', md: '3rem' },
                mb: 2
              }}
            >
              Perfect for Everyone
            </Typography>
            <Typography 
              variant="h6" 
              color="text.secondary"
              sx={{ 
                maxWidth: 600, 
                mx: 'auto',
                fontSize: { xs: '1rem', md: '1.25rem' }
              }}
            >
              Whether you're a professional astrologer, business owner, or individual seeking guidance
            </Typography>
          </Box>

          <Grid container spacing={4}>
            {useCases.map((useCase, index) => (
              <Grid item xs={12} md={4} key={index}>
                <Paper sx={{ 
                  p: 4,
                  height: '100%',
                  textAlign: 'center',
                  position: 'relative',
                  overflow: 'hidden'
                }}>
                  <Typography variant="h5" sx={{ fontWeight: 600, mb: 2 }}>
                    {useCase.title}
                  </Typography>
                  <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                    {useCase.description}
                  </Typography>
                  <List dense>
                    {useCase.features.map((feature, idx) => (
                      <ListItem key={idx} sx={{ px: 0 }}>
                        <ListItemIcon sx={{ minWidth: 32 }}>
                          <CheckIcon color="primary" fontSize="small" />
                        </ListItemIcon>
                        <ListItemText 
                          primary={feature}
                          primaryTypographyProps={{ variant: 'body2' }}
                        />
                      </ListItem>
                    ))}
                  </List>
                </Paper>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* Testimonials Section */}
      <Box sx={{ py: { xs: 6, md: 8 } }}>
        <Container maxWidth="lg">
          <Box sx={{ textAlign: 'center', mb: { xs: 4, md: 6 } }}>
            <Typography 
              variant="h3" 
              component="h2" 
              gutterBottom 
              sx={{ 
                fontWeight: 600,
                fontSize: { xs: '1.75rem', sm: '2.25rem', md: '3rem' },
                mb: 2
              }}
            >
              What Our Users Say
            </Typography>
          </Box>

          <Grid container spacing={4}>
            {testimonials.map((testimonial, index) => (
              <Grid item xs={12} md={4} key={index}>
                <Card sx={{ p: 3, height: '100%' }}>
                  <Box sx={{ display: 'flex', mb: 2 }}>
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <StarIcon key={i} sx={{ color: '#ffc107', fontSize: 20 }} />
                    ))}
                  </Box>
                  <Typography variant="body1" sx={{ mb: 3, fontStyle: 'italic' }}>
                    "{testimonial.content}"
                  </Typography>
                  <Box>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                      {testimonial.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {testimonial.role}
                    </Typography>
                  </Box>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* CTA Section */}
      <Box sx={{ 
        py: { xs: 6, md: 8 }, 
        bgcolor: 'primary.main',
        color: 'white',
        textAlign: 'center'
      }}>
        <Container maxWidth="lg">
          <Typography 
            variant="h3" 
            component="h2" 
            gutterBottom 
            sx={{ 
              fontWeight: 600,
              fontSize: { xs: '1.75rem', sm: '2.25rem', md: '3rem' },
              mb: 3
            }}
          >
            Ready to Experience Jyotiq?
          </Typography>
          <Typography 
            variant="h6" 
            sx={{ 
              opacity: 0.9,
              maxWidth: 600,
              mx: 'auto',
              mb: 4,
              fontSize: { xs: '1rem', md: '1.25rem' }
            }}
          >
            Join thousands of users who have transformed their lives with AI-powered astrology
          </Typography>
          
          <Stack 
            direction={{ xs: 'column', sm: 'row' }} 
            spacing={2} 
            justifyContent="center"
          >
            <Button
              variant="contained"
              size="large"
              sx={{ 
                bgcolor: 'white',
                color: 'primary.main',
                px: 4,
                py: 1.5,
                fontWeight: 600,
                '&:hover': { bgcolor: 'grey.100' }
              }}
            >
              Get Started Free
            </Button>
            <Button
              variant="outlined"
              size="large"
              startIcon={<WhatsApp />}
              onClick={handleWhatsAppClick}
              sx={{ 
                borderColor: 'white',
                color: 'white',
                px: 4,
                py: 1.5,
                fontWeight: 600,
                '&:hover': { 
                  borderColor: 'white',
                  bgcolor: 'rgba(255,255,255,0.1)'
                }
              }}
            >
              Contact Sales
            </Button>
          </Stack>
        </Container>
      </Box>

      {/* Contact Info */}
      <Box sx={{ py: 4, bgcolor: '#2c3e50', color: 'white' }}>
        <Container maxWidth="lg">
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
              Astroraag AI Solutions Pvt. Ltd.
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.8, mb: 1 }}>
              411, BHA, Millenium tower, Sec 62, Noida
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.8, mb: 1 }}>
              Email: info@astroraag.com | Phone: +1 (732) 123-4567
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.8 }}>
              © 2025 Astroraag AI Solutions Pvt. Ltd. All rights reserved.
            </Typography>
          </Box>
        </Container>
      </Box>
    </Box>
  );
};

export default JyotiqShowcase;
