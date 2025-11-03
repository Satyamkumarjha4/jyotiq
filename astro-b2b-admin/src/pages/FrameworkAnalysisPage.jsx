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
  Assignment as FrameworkIcon,
  Rule as RuleIcon,
  AutoAwesome as AutoAwesomeIcon,
  Speed as SpeedIcon,
  Security as SecurityIcon,
  CloudUpload as CloudIcon,
  Assessment as AssessmentIcon,
  CheckCircle as CheckIcon,
  Star as StarIcon,
  TrendingUp as TrendingUpIcon,
  Support as SupportIcon,
  School as SchoolIcon,
  Timeline as TimelineIcon,
  Dashboard as DashboardIcon,
  Analytics as AnalyticsIcon,
  Phone as PhoneIcon,
  IntegrationInstructions,
  Email,
  LocationOn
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

const FrameworkAnalysisPage = () => {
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
          background: `linear-gradient(135deg, ${alpha(theme.palette.secondary.main, 0.1)} 0%, ${alpha(theme.palette.primary.main, 0.1)} 100%)`,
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
              Advanced Analysis Frameworks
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
              Build comprehensive analysis frameworks with step-by-step rule applications, 
              custom logic, and structured consultation processes for professional astrologers.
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
              Comprehensive Framework Features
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
              Everything you need to create, manage, and deploy analysis frameworks
            </Typography>
          </Box>

          <Grid container spacing={4}>
            {[
              {
                icon: <FrameworkIcon sx={{ fontSize: 40 }} />,
                bgColor: 'secondary.main',
                title: 'Step-by-Step Analysis',
                description: 'Create structured analysis workflows with logical progression through astrological principles and rule applications.',
                features: ['Workflow builder', 'Rule sequencing', 'Conditional logic', 'Progress tracking']
              },
              {
                icon: <RuleIcon sx={{ fontSize: 40 }} />,
                bgColor: 'success.main',
                title: 'Custom Rule Integration',
                description: 'Integrate custom astrological rules and principles into your frameworks for personalized consultation approaches.',
                features: ['Rule management', 'Custom logic', 'Validation checks', 'Rule libraries']
              },
              {
                icon: <AssessmentIcon sx={{ fontSize: 40 }} />,
                bgColor: 'info.main',
                title: 'Template Library',
                description: 'Access a comprehensive library of pre-built framework templates for common astrological consultations.',
                features: ['Template gallery', 'Custom templates', 'Version control', 'Sharing options']
              },
              {
                icon: <AnalyticsIcon sx={{ fontSize: 40 }} />,
                bgColor: 'warning.main',
                title: 'Performance Analytics',
                description: 'Monitor framework effectiveness with detailed analytics on usage, outcomes, and client satisfaction.',
                features: ['Usage tracking', 'Success metrics', 'Client feedback', 'Optimization insights']
              },
              {
                icon: <SecurityIcon sx={{ fontSize: 40 }} />,
                bgColor: 'error.main',
                title: 'Secure & Compliant',
                description: 'Enterprise-grade security with compliance features to protect framework data and ensure regulatory adherence.',
                features: ['Data encryption', 'Access controls', 'Audit trails', 'Compliance reporting']
              },
              {
                icon: <CloudIcon sx={{ fontSize: 40 }} />,
                bgColor: 'primary.main',
                title: 'Cloud Integration',
                description: 'Seamlessly integrate frameworks with your existing systems and deploy across multiple platforms.',
                features: ['API integration', 'Multi-platform deployment', 'Real-time sync', 'Scalable infrastructure']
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
          </Grid>
        </Container>
      </Box>

      {/* Process Section */}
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
                lineHeight: 1.2,
                mb: 2
              }}
            >
              How Framework Analysis Works
            </Typography>
            <Typography 
              variant="h6" 
              color="text.secondary"
              sx={{ 
                fontSize: { xs: '1rem', md: '1.25rem' },
                lineHeight: 1.4
              }}
            >
              A simple 4-step process to create and deploy analysis frameworks
            </Typography>
          </Box>

          <Grid container spacing={4}>
            {[
              {
                step: "1",
                title: "Design Framework",
                description: "Create your analysis framework using our intuitive builder with drag-and-drop functionality.",
                icon: <FrameworkIcon sx={{ fontSize: 40 }} />
              },
              {
                step: "2",
                title: "Add Rules & Logic",
                description: "Integrate astrological rules and custom logic to create comprehensive analysis workflows.",
                icon: <RuleIcon sx={{ fontSize: 40 }} />
              },
              {
                step: "3",
                title: "Test & Validate",
                description: "Test your framework with sample data and validate results before deployment.",
                icon: <AssessmentIcon sx={{ fontSize: 40 }} />
              },
              {
                step: "4",
                title: "Deploy & Monitor",
                description: "Deploy your framework and monitor performance with real-time analytics.",
                icon: <AnalyticsIcon sx={{ fontSize: 40 }} />
              }
            ].map((step, index) => (
              <Grid item xs={12} md={6} lg={3} key={index}>
                <Card sx={{ height: '100%', textAlign: 'center', p: 3 }}>
                  <Box sx={{ 
                    width: 80, 
                    height: 80, 
                    borderRadius: '50%', 
                    backgroundColor: 'primary.main',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '2rem',
                    fontWeight: 'bold',
                    mx: 'auto',
                    mb: 2
                  }}>
                    {step.step}
                  </Box>
                  <Avatar sx={{ 
                    width: 64, 
                    height: 64, 
                    bgcolor: 'secondary.main', 
                    mx: 'auto', 
                    mb: 2 
                  }}>
                    {step.icon}
                  </Avatar>
                  <Typography 
                    variant="h5" 
                    gutterBottom
                    sx={{ fontWeight: 600, mb: 2 }}
                  >
                    {step.title}
                  </Typography>
                  <Typography 
                    variant="body1" 
                    color="text.secondary"
                    sx={{ lineHeight: 1.5 }}
                  >
                    {step.description}
                  </Typography>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* Pricing Section */}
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
              Framework Analysis Pricing
            </Typography>
            <Typography 
              variant="h6" 
              color="text.secondary"
              sx={{ 
                fontSize: { xs: '1rem', md: '1.25rem' },
                lineHeight: 1.4
              }}
            >
              Choose the plan that fits your framework needs
            </Typography>
          </Box>

          <Grid container spacing={4} justifyContent="center">
            {[
              {
                title: "Basic",
                subtitle: "Perfect for individual astrologers",
                price: "$19",
                period: "/month",
                features: [
                  "Up to 5 frameworks",
                  "Basic rule integration",
                  "Standard templates",
                  "Email support",
                  "Basic analytics"
                ],
                buttonText: "Start Free Trial",
                buttonVariant: "outlined",
                isPopular: false
              },
              {
                title: "Professional",
                subtitle: "For growing practices",
                price: "$49",
                period: "/month",
                features: [
                  "Up to 25 frameworks",
                  "Advanced rule logic",
                  "Custom templates",
                  "Priority support",
                  "Advanced analytics",
                  "API access"
                ],
                buttonText: "Start Free Trial",
                buttonVariant: "contained",
                isPopular: true
              },
              {
                title: "Enterprise",
                subtitle: "For large organizations",
                price: "$99",
                period: "/month",
                features: [
                  "Unlimited frameworks",
                  "Full customization",
                  "White-label options",
                  "24/7 support",
                  "Enterprise analytics",
                  "Custom integrations"
                ],
                buttonText: "Contact Sales",
                buttonVariant: "outlined",
                isPopular: false
              }
            ].map((plan, index) => (
              <Grid item xs={12} md={4} key={index}>
                <Card 
                  sx={{ 
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    position: 'relative',
                    border: plan.isPopular ? '2px solid #1976d2' : '1px solid #e0e0e0',
                    transform: plan.isPopular ? 'scale(1.05)' : 'none',
                    zIndex: plan.isPopular ? 2 : 1
                  }}
                >
                  {plan.isPopular && (
                    <Box 
                      sx={{ 
                        position: 'absolute', 
                        top: -12, 
                        left: '50%', 
                        transform: 'translateX(-50%)',
                        zIndex: 3
                      }}
                    >
                      <Chip 
                        label="Most Popular" 
                        color="primary" 
                        size="medium"
                      />
                    </Box>
                  )}
                  
                  <CardContent sx={{ p: 3, flex: 1, display: 'flex', flexDirection: 'column' }}>
                    <Typography 
                      variant="h5" 
                      component="h3"
                      gutterBottom
                      sx={{ 
                        fontWeight: 600,
                        fontSize: '1.25rem',
                        lineHeight: 1.2,
                        mt: plan.isPopular ? 2 : 0
                      }}
                    >
                      {plan.title}
                    </Typography>
                    <Typography 
                      variant="body2" 
                      color="text.secondary" 
                      sx={{ mb: 3 }}
                    >
                      {plan.subtitle}
                    </Typography>
                    
                    <Box sx={{ display: 'flex', alignItems: 'baseline', mb: 3 }}>
                      <Typography 
                        variant="h3" 
                        component="div"
                        sx={{ 
                          fontWeight: 600,
                          fontSize: '2.5rem',
                          lineHeight: 1
                        }}
                      >
                        {plan.price}
                      </Typography>
                      <Typography 
                        variant="body2" 
                        color="text.secondary"
                        sx={{ ml: 0.5, fontSize: '1rem' }}
                      >
                        {plan.period}
                      </Typography>
                    </Box>
                    
                    <Box sx={{ flex: 1, mb: 3 }}>
                      {plan.features.map((feature, idx) => (
                        <Box
                          key={idx}
                          sx={{
                            display: 'flex',
                            alignItems: 'flex-start',
                            mb: 1.5
                          }}
                        >
                          <CheckIcon 
                            color="success" 
                            sx={{ mr: 1.5, fontSize: 20, mt: 0.25, flexShrink: 0 }} 
                          />
                          <Typography 
                            variant="body2" 
                            sx={{ 
                              fontSize: '0.9rem',
                              lineHeight: 1.4,
                              flex: 1
                            }}
                          >
                            {feature}
                          </Typography>
                        </Box>
                      ))}
                    </Box>
                    
                    <Button 
                      fullWidth 
                      variant={plan.buttonVariant}
                      size="large"
                      sx={{ 
                        mt: 'auto',
                        py: 1.5,
                        fontSize: '1rem',
                        fontWeight: 600
                      }}
                    >
                      {plan.buttonText}
                    </Button>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* Contact Section */}
      <Box 
        sx={{ 
          py: { xs: 6, md: 8 }, 
          bgcolor: 'secondary.main', 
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
              Ready to Build Your Analysis Frameworks?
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
              Join hundreds of astrology professionals who trust our framework system to deliver 
              structured and comprehensive consultations.
            </Typography>
            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Button
                variant="contained"
                size="large"
                startIcon={<DashboardIcon />}
                sx={{ 
                  bgcolor: 'white', 
                  color: 'secondary.main',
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
    </Box>
  );
};

export default FrameworkAnalysisPage;
