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
  CheckCircle as CheckIcon,
  Star as StarIcon,
  TrendingUp as TrendingUpIcon,
  Support as SupportIcon,
  School as SchoolIcon,
  Timeline as TimelineIcon,
  Dashboard as DashboardIcon,
  Analytics as AnalyticsIcon,
  Phone as PhoneIcon,
  Email,
  LocationOn,
  Psychology as PsychologyIcon,
  Assignment as FrameworkIcon,
  Rule as RuleIcon,
  Business as BusinessIcon,
  Api as ApiIcon,
  Security as SecurityIcon,
  Speed as SpeedIcon,
  CloudUpload as CloudIcon,
  Assessment as AssessmentIcon,
  Group as GroupIcon,
  MonetizationOn as MonetizationIcon
} from '@mui/icons-material';
import { styled } from '@mui/material/styles';

const PricingCard = styled(Card)(({ theme }) => ({
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  transition: 'all 0.3s ease',
  '&:hover': {
    transform: 'translateY(-4px)',
    boxShadow: '0 8px 25px rgba(0,0,0,0.15)'
  }
}));

const PricingPage = () => {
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
          background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.1)} 0%, ${alpha(theme.palette.secondary.main, 0.1)} 100%)`,
          py: { xs: 6, md: 6 },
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
              AI-Powered Astrology Business Solutions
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
              Complete astrology platform with AI agents, analysis frameworks, client management,
              and WhatsApp marketing to scale your practice professionally.
            </Typography>
          </Box>
        </Container>
      </Box>

      {/* Main Pricing Section */}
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
              Jyotiq Solutions Business Plans
            </Typography>
            <Typography
              variant="h6"
              color="text.secondary"
              sx={{
                maxWidth: 700,
                mx: 'auto',
                fontSize: { xs: '1rem', md: '1.25rem' },
                lineHeight: 1.4
              }}
            >
              AI agents, frameworks, client management, WhatsApp marketing, and pooja booking - all in one platform
            </Typography>
          </Box>

          <Grid container spacing={4} justifyContent="center">
            {[
              {
                title: "Starter Pack",
                subtitle: "Perfect for individual astrologers",
                originalPrice: "₹8,000",
                price: "₹4,000",
                period: "/month",
                savings: "Save ₹4,000/month - Limited time offer",
                features: [
                  "2 AI Astrology Agents with custom personalities",
                  "5 Pre-built Analysis Frameworks (Birth Chart, Career, Health)",
                  "100+ Astrology Rules Library",
                  "Basic Client Management System",
                  "Email & Chat Support",
                  "WhatsApp Integration for client communication",
                  "Basic Analytics Dashboard",
                  "Mobile App Access (Jyotiq)",
                  "Monthly Consultation Reports"
                ],
                buttonText: "Get Started",
                buttonVariant: "outlined",
                isPopular: false
              },
              {
                title: "Professional",
                subtitle: "For growing astrology practices",
                originalPrice: "₹12,000",
                price: "₹6,000",
                period: "/month",
                savings: "Save ₹6,000/month - Most Popular",
                features: [
                  "5 AI Astrology Agents with advanced customization",
                  "15 Premium Analysis Frameworks (All categories)",
                  "500+ Advanced Astrology Rules",
                  "Complete Client Management with scheduling",
                  "Promoto WhatsApp Marketing & Client Outreach",
                  "Pooja & Hawan Booking System",
                  "Business Analytics & Revenue Tracking",
                  "Priority Support & Training Sessions",
                  "Custom Framework Builder",
                  "Astroraag Platform Integration",
                  "Advanced Report Generation"
                ],
                buttonText: "Choose Professional",
                buttonVariant: "contained",
                isPopular: true
              },
              {
                title: "Enterprise",
                subtitle: "For established astrology businesses",
                originalPrice: "₹16,000",
                price: "₹8,000",
                period: "/month",
                savings: "Save ₹8,000/month - Full Suite",
                features: [
                  "Unlimited AI Agents with white-label branding",
                  "Complete Framework Library (30+ frameworks)",
                  "1000+ Premium Rules & Custom Rule Builder",
                  "Advanced Client CRM with automation",
                  "Full Promoto Marketing Suite",
                  "Complete Pooja/Hawan Management System",
                  "Advanced Business Intelligence & Predictive Analytics",
                  "Dedicated Account Manager & Phone Support",
                  "API Access for custom integrations",
                  "Multi-location business management",
                  "Revenue optimization tools",
                  "Custom mobile app branding"
                ],
                buttonText: "Contact Sales",
                buttonVariant: "outlined",
                isPopular: false
              }
            ].map((plan, index) => (
              <Grid item xs={12} sm={6} lg={3} key={index}>
                <PricingCard
                  sx={{
                    position: 'relative',
                    border: plan.isPopular ? '2px solid #1976d2' : '1px solid #e0e0e0',
                    borderRadius: 2,
                    boxShadow: plan.isPopular ? '0 4px 20px rgba(25, 118, 210, 0.15)' : '0 2px 8px rgba(0,0,0,0.1)',
                    transform: plan.isPopular ? 'scale(1.02)' : 'none',
                    zIndex: plan.isPopular ? 2 : 1
                  }}
                >
                  {plan.isPopular && (
                    <Box
                      sx={{
                        position: 'absolute',
                        top: 0,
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
                        color: '#2c3e50',
                        mt: plan.isPopular ? 2 : 0
                      }}
                    >
                      {plan.title}
                    </Typography>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{
                        mb: 3,
                        fontSize: '0.9rem'
                      }}
                    >
                      {plan.subtitle}
                    </Typography>

                    <Divider sx={{ mb: 3 }} />

                    <Box sx={{ display: 'flex', alignItems: 'baseline', mb: 2 }}>
                      <Typography
                        variant="body2"
                        sx={{
                          textDecoration: 'line-through',
                          color: 'text.secondary',
                          mr: 1
                        }}
                      >
                        {plan.originalPrice}
                      </Typography>
                      <Typography
                        variant="h3"
                        component="div"
                        sx={{
                          fontWeight: 600,
                          fontSize: '2.5rem',
                          lineHeight: 1,
                          color: '#2c3e50'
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

                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ mb: 3, fontSize: '0.85rem' }}
                    >
                      {plan.savings}
                    </Typography>

                    <Box sx={{ flex: 1, mb: 3 }}>
                      {plan.features.map((feature, idx) => (
                        <Box
                          key={idx}
                          sx={{
                            display: 'flex',
                            alignItems: 'flex-start',
                            mb: 1.5,
                            minHeight: 24
                          }}
                        >
                          <CheckIcon
                            color="success"
                            sx={{ mr: 1.5, fontSize: 20, mt: 0.25, flexShrink: 0 }}
                          />
                          <Typography
                            variant="body2"
                            sx={{
                              fontSize: '0.85rem',
                              lineHeight: 1.4,
                              flex: 1
                            }}
                          >
                            {feature}
                          </Typography>
                        </Box>
                      ))}
                    </Box>
                    <a href="/contact">

                      <Button
                        fullWidth
                        variant={plan.buttonVariant}
                        size="large"
                        sx={{
                          mt: 'auto',
                          py: 1.5,
                          fontSize: '1rem',
                          fontWeight: 600,
                          backgroundColor: plan.isPopular ? '#1976d2' : '#2e7d32',
                          color: plan.isPopular ? 'white' : 'white',
                          '&:hover': {
                            backgroundColor: plan.isPopular ? '#1565c0' : '#1b5e20'
                          }
                        }}
                      >
                        {plan.buttonText}
                      </Button>
                    </a>
                    <a href="/contact">
                      <Typography
                        variant="body2"
                        sx={{
                          textAlign: 'center',
                          mt: 2,
                          color: '#1976d2',
                          textDecoration: 'underline',
                          cursor: 'pointer'
                        }}
                      >
                        Start a free 30-day trial
                      </Typography>
                    </a>

                  </CardContent>
                </PricingCard>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* Add-on Services Section */}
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
              Premium Add-on Modules
            </Typography>
            <Typography
              variant="h6"
              color="text.secondary"
              sx={{
                fontSize: { xs: '1rem', md: '1.25rem' },
                lineHeight: 1.4
              }}
            >
              Specialized modules for advanced astrology services and business growth
            </Typography>
          </Box>

          <Grid sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', justifyContent: 'center' }}>
            {[
              {
                icon: <PsychologyIcon sx={{ fontSize: 40 }} />,
                bgColor: 'primary.main',
                title: 'Premium AI Agent Suite',
                price: '₹2,500',
                period: '/month',
                description: 'Advanced AI agents with specialized knowledge in Vedic astrology, numerology, and predictive analysis for enhanced consultation quality.',
                features: ['Vedic & Western astrology experts', 'Numerology & Tarot integration', 'Predictive analysis capabilities', 'Multi-language consultation support']
              },
              {
                icon: <FrameworkIcon sx={{ fontSize: 40 }} />,
                bgColor: 'secondary.main',
                title: 'Advanced Framework Library',
                price: '₹1,500',
                period: '/month',
                description: 'Comprehensive collection of specialized analysis frameworks including marriage compatibility, career guidance, and health predictions.',
                features: ['Marriage compatibility analysis', 'Career & business timing', 'Health prediction frameworks', 'Muhurat selection systems']
              },
              {
                icon: <MonetizationIcon sx={{ fontSize: 40 }} />,
                bgColor: 'success.main',
                title: 'Promoto Marketing Suite',
                price: '₹2,000',
                period: '/month',
                description: 'Complete WhatsApp marketing automation for client outreach, pooja bookings, and festival promotions to grow your astrology business.',
                features: ['WhatsApp bulk messaging', 'Pooja booking automation', 'Festival marketing campaigns', 'Client retention workflows']
              }
            ].map((service, index) => (
              <div>
                <Card sx={{ height: '100%', p: 3, width: 600 }}>
                  <Box sx={{ textAlign: 'center', mb: 3 }}>
                    <Avatar sx={{
                      width: 80,
                      height: 80,
                      bgcolor: service.bgColor,
                      mx: 'auto',
                      mb: 2
                    }}>
                      {service.icon}
                    </Avatar>
                    <Typography
                      variant="h5"
                      gutterBottom
                      sx={{ fontWeight: 600, mb: 1 }}
                    >
                      {service.title}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'center', mb: 2 }}>
                      <Typography
                        variant="h4"
                        component="div"
                        sx={{
                          fontWeight: 600,
                          fontSize: '2rem',
                          lineHeight: 1
                        }}
                      >
                        {service.price}
                      </Typography>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ ml: 0.5, fontSize: '1rem' }}
                      >
                        {service.period}
                      </Typography>
                    </Box>
                    <Typography
                      variant="body1"
                      color="text.secondary"
                      sx={{ mb: 3, lineHeight: 1.5 }}
                    >
                      {service.description}
                    </Typography>
                  </Box>

                  <Box sx={{ mb: 3 }}>
                    {service.features.map((feature, idx) => (
                      <Box
                        key={idx}
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          mb: 1.5
                        }}
                      >
                        <CheckIcon
                          color="success"
                          sx={{ mr: 1.5, fontSize: 20, flexShrink: 0 }}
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
                  <a href="/contact">

                    <Button
                      fullWidth
                      variant="outlined"
                      size="large"
                      sx={{
                        py: 1.5,
                        fontSize: '1rem',
                        fontWeight: 600
                      }}
                    >
                      Add to Plan
                    </Button>
                  </a>

                </Card>
              </div>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* FAQ Section */}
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
              Frequently Asked Questions
            </Typography>
          </Box>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "24px", justifyContent: "center" }}>
            {[
              {
                question: "Can I upgrade my plan as my astrology practice grows?",
                answer: "Yes, you can upgrade or change your plan anytime. All your AI agents, frameworks, and client data will be preserved during the transition."
              },
              {
                question: "Do you provide training for the AI astrology system?",
                answer: "Yes! We provide comprehensive training sessions, video tutorials, and documentation to help you master the platform. Professional and Enterprise plans include dedicated training sessions."
              },
              {
                question: "How accurate are the AI astrology predictions?",
                answer: "Our AI agents are trained on vast datasets of Vedic and Western astrology principles with 95%+ accuracy. The system continuously learns and improves from expert astrologer feedback."
              },
              {
                question: "Can I customize the AI agents to match my consultation style?",
                answer: "Absolutely! You can train AI agents with your specific consultation approach, preferred terminology, and unique insights to maintain your personal brand and style."
              },
              {
                question: "What support is included for Promoto WhatsApp marketing?",
                answer: "Promoto includes setup assistance, template creation, campaign optimization, and ongoing support to help you effectively reach and engage your astrology clients through WhatsApp."
              },
              {
                question: "Is my client data secure and private?",
                answer: "Yes, we use enterprise-grade security with end-to-end encryption. All birth charts, consultation history, and personal data are protected with bank-level security standards."
              }
            ].map((faq, index) => (
              <div key={index}>
                <Card sx={{ p: 3, height: '100%', width: 400 }}>
                  <Typography
                    variant="h6"
                    gutterBottom
                    sx={{ fontWeight: 600, mb: 2 }}
                  >
                    {faq.question}
                  </Typography>
                  <Typography
                    variant="body1"
                    color="text.secondary"
                    sx={{ lineHeight: 1.6 }}
                  >
                    {faq.answer}
                  </Typography>
                </Card>
              </div>
            ))}
          </div>
        </Container>
      </Box>

      {/* Contact Section */}
      <Box
        sx={{
          py: { xs: 6, md: 8 },
          bgcolor: 'primary.main',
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
              Transform Your Astrology Practice Today
            </Typography>
            <Typography
              variant="h6"
              paragraph
              sx={{
                opacity: 0.9,
                mb: 4,
                fontSize: { xs: '1rem', md: '1.25rem' },
                lineHeight: 1.4,
                maxWidth: 700,
                mx: 'auto'
              }}
            >
              Join hundreds of professional astrologers using AI agents, automated frameworks,
              and WhatsApp marketing to scale their practice and deliver exceptional client experiences.
            </Typography>
            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Button
                variant="contained"
                size="large"
                startIcon={<DashboardIcon />}
                sx={{
                  bgcolor: 'white',
                  color: 'primary.main',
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
                Contact Sales
              </Button>
            </Box>
          </Box>
        </Container>
      </Box>
    </Box>
  );
};

export default PricingPage;
