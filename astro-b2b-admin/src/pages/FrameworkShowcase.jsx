import React from 'react';
import {
  Box,
  Container,
  Typography,
  Grid,
  Paper,
  Button,
  Card,
  CardContent,
  Chip,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Stepper,
  Step,
  StepLabel,
  Avatar
} from '@mui/material';
import {
  AccountTree,
  FavoriteBorder,
  Work,
  LocalHospital,
  Home,
  Psychology,
  Timeline,
  CheckCircle,
  ArrowForward,
  Code,
  Build,
  Speed
} from '@mui/icons-material';
import Navigation from '../components/shared/Navigation';

const FrameworkShowcasePage = () => {
  const frameworks = [
    {
      icon: <Psychology />,
      title: "Birth Chart Analysis",
      description: "Comprehensive natal chart interpretation with planetary positions, houses, and aspects",
      analyses: "15+ analyses"
    },
    {
      icon: <FavoriteBorder />,
      title: "Compatibility Framework",
      description: "Multi-layered relationship analysis including Guna Milan, synastry, and composite charts",
      analyses: "12+ analyses"
    },
    {
      icon: <Work />,
      title: "Career & Business",
      description: "Professional path analysis, business timing, and entrepreneurial potential assessment",
      analyses: "10+ analyses"
    },
    {
      icon: <LocalHospital />,
      title: "Health & Wellness",
      description: "Ayurvedic constitution, health vulnerabilities, and preventive measures",
      analyses: "8+ analyses"
    },
    {
      icon: <Timeline />,
      title: "Dasha Predictions",
      description: "Vimshottari, Yogini, and other dasha systems for life period analysis",
      analyses: "6+ systems"
    },
    {
      icon: <Home />,
      title: "Muhurat Selection",
      description: "Auspicious timing for marriages, business launches, and important events",
      analyses: "20+ event types"
    }
  ];

  const features = [
    "Pre-built templates for all major astrological analyses",
    "Customizable frameworks to match your consultation style",
    "Automatic chart calculations and interpretations",
    "Multi-system support (Vedic, Western, KP)",
    "Divisional chart analysis (D1 to D60)",
    "Transit and progression tracking",
    "Remedial measures integration",
    "PDF report generation with branded templates"
  ];

  const steps = [
    "Select framework template",
    "Customize analysis parameters",
    "Input client birth data",
    "Generate comprehensive report"
  ];

  const benefits = [
    {
      title: "Save Time",
      description: "Reduce analysis time from 2 hours to 15 minutes",
      metric: "87% faster"
    },
    {
      title: "Consistency",
      description: "Ensure every client receives thorough analysis",
      metric: "100% coverage"
    },
    {
      title: "Professional",
      description: "Generate polished, branded reports automatically",
      metric: "Premium quality"
    }
  ];

  return (
    <Box>
      <Navigation />

      {/* Hero Section */}
      <Box
        sx={{
          background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
          color: 'white',
          py: { xs: 8, md: 12 }
        }}
      >
        <Container maxWidth="lg">
          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} md={7}>
              <Chip
                label="Professional Analysis Tools"
                sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: 'white', mb: 2 }}
              />
              <Typography
                variant="h2"
                sx={{
                  fontWeight: 700,
                  mb: 3,
                  fontSize: { xs: '2rem', md: '3.5rem' }
                }}
              >
                Pre-Built Analysis Frameworks
              </Typography>
              <Typography
                variant="h5"
                sx={{
                  mb: 4,
                  opacity: 0.95,
                  lineHeight: 1.6
                }}
              >
                Professional astrological analysis frameworks covering birth charts, compatibility,
                career guidance, and more - all ready to use out of the box.
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <a href="/">
                  <Button
                    variant="contained"
                    size="large"
                    endIcon={<ArrowForward />}
                    sx={{
                      bgcolor: 'white',
                      color: '#f5576c',
                      px: 4,
                      py: 1.5,
                      '&:hover': { bgcolor: '#f8fafc' }
                    }}
                  >
                    Explore Frameworks
                  </Button>
                </a>
                <a href="/">
                  <Button
                    variant="outlined"
                    size="large"
                    sx={{
                      borderColor: 'white',
                      color: 'white',
                      px: 4,
                      py: 1.5,
                      '&:hover': { borderColor: 'white', bgcolor: 'rgba(255,255,255,0.1)' }
                    }}
                  >
                    View Sample Reports
                  </Button>
                </a>
              </Box>
            </Grid>
            <Grid item xs={12} md={5}>
              <Box sx={{ textAlign: 'center' }}>
                <AccountTree sx={{ fontSize: { xs: '8rem', md: '12rem' }, opacity: 0.3 }} />
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Framework Types */}
      <Container maxWidth="lg" sx={{ py: { xs: 8, md: 12 } }}>
        <Typography variant="h3" align="center" sx={{ fontWeight: 700, mb: 2 }}>
          Comprehensive Framework Library
        </Typography>
        <Typography variant="h6" align="center" color="text.secondary" sx={{ mb: 6, maxWidth: '800px', mx: 'auto' }}>
          Access professional-grade analysis frameworks designed by experienced astrologers,
          covering all major consultation areas.
        </Typography>

        <Grid container spacing={3} sx={{ display: 'flex', justifyContent: 'center' }}>
          {frameworks.map((framework, index) => (
            <Grid item xs={12} md={4} key={index}>
              <Card sx={{ height: '100%', p: 2, '&:hover': { boxShadow: 6 }, maxWidth: '300px' }}>
                <CardContent>
                  <Avatar sx={{ bgcolor: '#f5576c', width: 56, height: 56, mb: 2 }}>
                    {React.cloneElement(framework.icon, { sx: { fontSize: '2rem' } })}
                  </Avatar>
                  <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
                    {framework.title}
                  </Typography>
                  <Chip
                    label={framework.analyses}
                    size="small"
                    sx={{ mb: 2, bgcolor: '#fef2f2', color: '#f5576c' }}
                  />
                  <Typography variant="body2" color="text.secondary">
                    {framework.description}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* How It Works */}
      <Box sx={{ bgcolor: '#f8fafc', py: { xs: 8, md: 12 } }}>
        <Container maxWidth="md">
          <Typography variant="h4" align="center" sx={{ fontWeight: 700, mb: 6 }}>
            Simple 4-Step Process
          </Typography>
          <div style={{ display: 'flex', justifyContent: 'center' }}>

            <Stepper activeStep={-1} orientation="vertical">
              {steps.map((step, index) => (
                <Step key={index} active>
                  <StepLabel
                    StepIconComponent={() => (
                      <Avatar sx={{ bgcolor: '#f5576c', width: 40, height: 40 }}>
                        {index + 1}
                      </Avatar>
                    )}
                  >
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                      {step}
                    </Typography>
                  </StepLabel>
                </Step>
              ))}
            </Stepper>
          </div>

          <Paper sx={{ mt: 4, p: 4, bgcolor: '#fef2f2', border: '2px solid #f5576c', display: 'flex', flexDirection: 'column', alignItems: 'center', maxWidth: 'fit-content', mx: 'auto' }}>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 2, color: '#f5576c' }}>
              💡 Pro Tip
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Create custom framework variations and save them for recurring client types.
              This allows you to maintain your unique analytical approach while benefiting from automation.
            </Typography>
          </Paper>
        </Container>
      </Box>

      {/* Features & Benefits */}
      <Container maxWidth="lg" sx={{ py: { xs: 8, md: 12 } }}>
        <div style={{ maxWidth: '90%', margin: '0 auto', display: 'flex', gap: '40px', flexWrap: 'wrap', justifyContent: 'center' }}>
          <Grid item xs={12} md={6}>
            <Typography variant="h4" sx={{ fontWeight: 700, mb: 3 }}>
              Everything You Need for Professional Analysis
            </Typography>

            <List>
              {features.map((feature, index) => (
                <ListItem key={index} sx={{ px: 0, py: 0.5 }}>
                  <ListItemIcon sx={{ minWidth: 36 }}>
                    <CheckCircle sx={{ color: '#f5576c' }} />
                  </ListItemIcon>
                  <ListItemText primary={feature} />
                </ListItem>
              ))}
            </List>
          </Grid>

          <Grid item xs={12} md={6}>
            <Grid container spacing={3}>
              {benefits.map((benefit, index) => (
                <Grid item xs={12} key={index}>
                  <Paper sx={{ p: 3, bgcolor: '#fef2f2' }}>
                    <Typography variant="h6" sx={{ fontWeight: 600, mb: 1, color: '#f5576c' }}>
                      {benefit.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                      {benefit.description}
                    </Typography>
                    <Chip label={benefit.metric} size="small" color="error" />
                  </Paper>
                </Grid>
              ))}
            </Grid>
          </Grid>
        </div>
      </Container>

      {/* Customization Section */}
      <Box sx={{ bgcolor: '#1e293b', color: 'white', py: { xs: 8, md: 12 } }}>
        <Container maxWidth="lg">
          <div style={{ maxWidth: '90%', margin: '0 auto', display: 'flex', gap: '40px', flexWrap: 'wrap', justifyContent: 'center' }}>
            <Grid item xs={12} md={6}>
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                <Build sx={{ fontSize: '6rem', opacity: 0.3, mb: 2 }} />
                <Typography variant="h4" sx={{ fontWeight: 700, mb: 3 }}>
                  Fully Customizable
                </Typography>
              </div>
              <Typography variant="body1" sx={{ mb: 3, opacity: 0.9, textWrap: 'wrap', maxWidth: '600px' }}>
                Every framework can be tailored to your unique approach. Add your own
                interpretation templates, adjust calculation methods, and create variations
                that reflect your expertise.
              </Typography>
              <Button
                variant="contained"
                endIcon={<Code />}
                sx={{
                  bgcolor: '#f5576c',
                  '&:hover': { bgcolor: '#e04d62' }
                }}
              >
                Learn About Customization
              </Button>
            </Grid>
            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 4 }}>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                  Framework Editor Features
                </Typography>
                <List dense>
                  {[
                    "Visual workflow designer",
                    "Custom calculation rules",
                    "Interpretation template editor",
                    "Conditional logic builder",
                    "Multi-language support",
                    "Version control & history"
                  ].map((feature, index) => (
                    <ListItem key={index} sx={{ px: 0 }}>
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        <CheckCircle color="error" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary={feature} />
                    </ListItem>
                  ))}
                </List>
              </Paper>
            </Grid>
          </div>
        </Container>
      </Box>

      {/* CTA Section */}
      <Container maxWidth="md" sx={{ py: { xs: 8, md: 12 }, textAlign: 'center' }}>
        <Typography variant="h4" sx={{ fontWeight: 700, mb: 3 }}>
          Start Using Professional Frameworks Today
        </Typography>
        <Typography variant="h6" color="text.secondary" sx={{ mb: 4 }}>
          Join thousands of astrologers delivering consistent, high-quality analyses with our framework library.
        </Typography>

        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Button
            variant="contained"
            size="large"
            endIcon={<ArrowForward />}
            sx={{
              bgcolor: '#f5576c',
              px: 4,
              py: 1.5,
              '&:hover': { bgcolor: '#e04d62' }
            }}
          >
            Get Started Free
          </Button>
          <Button
            variant="outlined"
            size="large"
            sx={{
              borderColor: '#f5576c',
              color: '#f5576c',
              px: 4,
              py: 1.5,
              '&:hover': { borderColor: '#f5576c', bgcolor: '#fef2f2' }
            }}
          >
            View Pricing
          </Button>
        </Box>
      </Container>
    </Box>
  );
};

export default FrameworkShowcasePage;