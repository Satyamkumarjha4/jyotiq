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
  ArrowForward as ArrowForwardIcon,
  IntegrationInstructions,
  Api as ApiIcon,
  Storage as DatabaseIcon
} from '@mui/icons-material';

const AstroraagShowcase = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: <PsychologyIcon />,
      title: 'AI Astrology Platform',
      description: 'Comprehensive AI-powered astrology platform for businesses and professionals.',
      benefits: ['Advanced AI algorithms', 'Real-time analysis', 'Scalable infrastructure']
    },
    {
      icon: <IntegrationInstructions />,
      title: 'API Integration',
      description: 'Seamlessly integrate astrology services into your existing applications.',
      benefits: ['RESTful APIs', 'SDK libraries', 'Webhook support']
    },
    {
      icon: <BusinessIcon />,
      title: 'B2B Solutions',
      description: 'Complete business solutions for astrology professionals and companies.',
      benefits: ['Client management', 'Billing systems', 'Analytics dashboard']
    },
    {
      icon: <DatabaseIcon />,
      title: 'Data Management',
      description: 'Secure and efficient management of astrological data and client information.',
      benefits: ['Data encryption', 'Backup systems', 'Compliance ready']
    },
    {
      icon: <AnalyticsIcon />,
      title: 'Business Analytics',
      description: 'Comprehensive analytics and insights for business growth and optimization.',
      benefits: ['Revenue tracking', 'User analytics', 'Performance metrics']
    },
    {
      icon: <SupportIcon />,
      title: '24/7 Support',
      description: 'Round-the-clock technical support and customer service.',
      benefits: ['Expert support', 'Quick response', 'Documentation']
    }
  ];

  const services = [
    {
      title: 'AI Agent Development',
      description: 'Custom AI agents for astrology consultations and predictions.',
      features: ['Custom personalities', 'Framework integration', 'Performance optimization']
    },
    {
      title: 'Platform Integration',
      description: 'Integrate our astrology services into your existing platform.',
      features: ['API development', 'White-label solutions', 'Custom branding']
    },
    {
      title: 'Data Analytics',
      description: 'Advanced analytics and reporting for your astrology business.',
      features: ['Business insights', 'User behavior analysis', 'Revenue optimization']
    },
    {
      title: 'Consulting Services',
      description: 'Expert consulting to help you grow your astrology business.',
      features: ['Business strategy', 'Technology guidance', 'Market analysis']
    }
  ];

  const testimonials = [
    {
      name: 'Dr. Sunita Verma',
      role: 'Astrology Business Owner',
      content: 'Astroraag has transformed our business. The AI integration has increased our efficiency by 300%.',
      rating: 5
    },
    {
      name: 'Rajesh Kumar',
      role: 'Tech Entrepreneur',
      content: 'The API integration was seamless. We were able to launch our astrology app in just 2 weeks.',
      rating: 5
    },
    {
      name: 'Priya Singh',
      role: 'Professional Astrologer',
      content: 'The analytics dashboard gives me insights I never had before. My business has grown significantly.',
      rating: 5
    }
  ];

  const handleWhatsAppClick = () => {
    const phoneNumber = '+17321234567';
    const message = 'Hello! I am interested in learning more about Astroraag AI Solutions.';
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
                A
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
            Astroraag AI Solutions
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
            Leading Provider of AI-Powered Astrology Solutions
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
            Empowering businesses and professionals with cutting-edge AI technology for astrology services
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
              Explore Solutions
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
              Our Core Features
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
              Comprehensive AI-powered solutions for the astrology industry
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

      {/* Services Section */}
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
              Our Services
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
              Comprehensive services to help you succeed in the astrology business
            </Typography>
          </Box>

          <Grid container spacing={4}>
            {services.map((service, index) => (
              <Grid item xs={12} md={6} key={index}>
                <Paper sx={{ 
                  p: 4,
                  height: '100%',
                  textAlign: 'center',
                  position: 'relative',
                  overflow: 'hidden'
                }}>
                  <Typography variant="h5" sx={{ fontWeight: 600, mb: 2 }}>
                    {service.title}
                  </Typography>
                  <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                    {service.description}
                  </Typography>
                  <List dense>
                    {service.features.map((feature, idx) => (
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
              Client Success Stories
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
            Ready to Transform Your Business?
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
            Join hundreds of businesses that trust Astroraag for their AI astrology solutions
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
              Get Started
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

export default AstroraagShowcase;
