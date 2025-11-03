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
  Message as MessageIcon,
  WhatsApp as WhatsAppIcon,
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
  Storage as DatabaseIcon,
  Campaign as CampaignIcon,
  People as PeopleIcon,
  Schedule as ScheduleIcon
} from '@mui/icons-material';

const PromotoShowcase = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: <WhatsAppIcon />,
      title: 'WhatsApp Integration',
      description: 'Seamlessly connect with your clients through WhatsApp messaging.',
      benefits: ['Direct messaging', 'Bulk campaigns', 'Automated responses']
    },
    {
      icon: <MessageIcon />,
      title: 'Smart Messaging',
      description: 'AI-powered messaging that personalizes communication for each client.',
      benefits: ['Personalized content', 'Smart scheduling', 'Engagement tracking']
    },
    {
      icon: <CampaignIcon />,
      title: 'Campaign Management',
      description: 'Create and manage targeted campaigns to reach your clients effectively.',
      benefits: ['Campaign templates', 'A/B testing', 'Performance analytics']
    },
    {
      icon: <PeopleIcon />,
      title: 'Client Segmentation',
      description: 'Segment your clients based on preferences, behavior, and demographics.',
      benefits: ['Smart segmentation', 'Targeted messaging', 'Behavioral insights']
    },
    {
      icon: <ScheduleIcon />,
      title: 'Automated Scheduling',
      description: 'Automatically schedule messages and follow-ups based on client behavior.',
      benefits: ['Smart scheduling', 'Follow-up automation', 'Optimal timing']
    },
    {
      icon: <AnalyticsIcon />,
      title: 'Engagement Analytics',
      description: 'Track and analyze client engagement to optimize your outreach strategy.',
      benefits: ['Real-time analytics', 'Engagement metrics', 'ROI tracking']
    }
  ];

  const useCases = [
    {
      title: 'Appointment Reminders',
      description: 'Automatically remind clients about their upcoming astrology consultations.',
      features: ['Automated reminders', 'Customizable messages', 'Delivery confirmation']
    },
    {
      title: 'Follow-up Messages',
      description: 'Send personalized follow-up messages after consultations to maintain engagement.',
      features: ['Personalized content', 'Timing optimization', 'Engagement tracking']
    },
    {
      title: 'Promotional Campaigns',
      description: 'Launch targeted promotional campaigns to promote your services and special offers.',
      features: ['Campaign templates', 'Target segmentation', 'Performance tracking']
    },
    {
      title: 'Client Onboarding',
      description: 'Welcome new clients with automated onboarding sequences and information.',
      features: ['Welcome sequences', 'Information delivery', 'Engagement optimization']
    }
  ];

  const testimonials = [
    {
      name: 'Dr. Meera Patel',
      role: 'Professional Astrologer',
      content: 'Promoto has revolutionized how I communicate with my clients. My engagement rates have increased by 250%.',
      rating: 5
    },
    {
      name: 'Ravi Sharma',
      role: 'Astrology Business Owner',
      content: 'The automated messaging and campaign features have saved me hours of work while improving client satisfaction.',
      rating: 5
    },
    {
      name: 'Sunita Gupta',
      role: 'Consultation Center Owner',
      content: 'The analytics and segmentation features help me understand my clients better and serve them more effectively.',
      rating: 5
    }
  ];

  const handleWhatsAppClick = () => {
    const phoneNumber = '+17321234567';
    const message = 'Hello! I am interested in learning more about Promoto client outreach platform.';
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
        background: 'linear-gradient(135deg, #25D366 0%, #128C7E 100%)',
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
              <WhatsAppIcon sx={{ fontSize: 60 }} />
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
            Promoto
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
            The Ultimate Client Outreach Platform for Astrologers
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
            Connect with your clients through WhatsApp messaging, automated campaigns, and intelligent engagement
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
                color: '#25D366',
                px: 4,
                py: 1.5,
                fontWeight: 600,
                '&:hover': { bgcolor: 'grey.100' }
              }}
            >
              Try Promoto Now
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
              Everything you need to effectively reach and engage with your astrology clients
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
                    bgcolor: '#25D366', 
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
              Perfect for Every Need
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
              From appointment reminders to promotional campaigns, Promoto handles it all
            </Typography>
          </Box>

          <Grid container spacing={4}>
            {useCases.map((useCase, index) => (
              <Grid item xs={12} md={6} key={index}>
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
        bgcolor: '#25D366',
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
            Ready to Boost Your Client Engagement?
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
            Join hundreds of astrologers who use Promoto to connect with their clients effectively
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
                color: '#25D366',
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

export default PromotoShowcase;
