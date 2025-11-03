import React from 'react';
import {
  Box,
  Container,
  Typography,
  Grid,
  Paper,
  Button,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Chip,
  Card,
  CardContent,
  Avatar,
  Stepper,
  Step,
  StepLabel,
  StepContent
} from '@mui/material';
import {
  AccountTree,
  AutoAwesome,
  Analytics,
  TrendingUp,
  Psychology,
  Assessment,
  Timeline,
  DataUsage,
  CheckCircle,
  ArrowForward,
  Settings,
  Star,
  Speed,
  Visibility,
} from '@mui/icons-material';
import Navigation from '../components/shared/Navigation';
import { BadgeIcon } from 'lucide-react';

const AnalysisFrameworksPage = () => {
  const frameworkFeatures = [
    {
      icon: <AccountTree />,
      title: "Structured Analysis Workflows",
      description: "Pre-built frameworks for consistent astrological analysis, ensuring standardized consultation quality across all readings."
    },
    {
      icon: <Psychology />,
      title: "Cognitive Analysis Patterns",
      description: "Advanced pattern recognition for birth chart interpretation, planetary combinations, and predictive analytics."
    },
    {
      icon: <Assessment />,
      title: "Comprehensive Evaluation Models",
      description: "Multi-dimensional assessment frameworks covering career, health, relationships, and spiritual development."
    },
    {
      icon: <Timeline />,
      title: "Predictive Modeling",
      description: "Time-series analysis for accurate predictions, transit interpretations, and life cycle planning."
    },
    {
      icon: <DataUsage />,
      title: "Data-Driven Insights",
      description: "Statistical analysis of astrological patterns for enhanced accuracy and client-specific recommendations."
    },
    {
      icon: <BadgeIcon />,
      title: "Custom Framework Builder",
      description: "Build and deploy custom analysis frameworks tailored to your unique consultation methodology."
    }
  ];

  const frameworkTypes = [
    {
      title: "Birth Chart Analysis Framework",
      description: "Comprehensive natal chart interpretation with personality analysis, life themes, and karmic patterns.",
      features: ["Planetary positions analysis", "House interpretations", "Aspect calculations", "Yogas identification"]
    },
    {
      title: "Compatibility Assessment Framework",
      description: "Relationship compatibility analysis using synastry, composite charts, and compatibility scoring.",
      features: ["Synastry analysis", "Composite chart interpretation", "Compatibility scoring", "Relationship timing"]
    },
    {
      title: "Career Guidance Framework",
      description: "Professional guidance based on 10th house analysis, planetary influences, and timing predictions.",
      features: ["Career aptitude analysis", "Business timing", "Professional challenges", "Growth opportunities"]
    },
    {
      title: "Health & Wellness Framework",
      description: "Health predictions and wellness guidance based on 6th house analysis and planetary influences.",
      features: ["Health pattern analysis", "Preventive measures", "Recovery timing", "Lifestyle recommendations"]
    }
  ];

  const implementationSteps = [
    {
      label: 'Framework Selection',
      description: 'Choose from our library of pre-built frameworks or create custom analysis models.'
    },
    {
      label: 'Configuration & Customization',
      description: 'Customize parameters, weightings, and interpretation rules to match your methodology.'
    },
    {
      label: 'Integration & Testing',
      description: 'Integrate frameworks with your platform and conduct thorough testing with sample cases.'
    },
    {
      label: 'Deployment & Monitoring',
      description: 'Deploy frameworks to production and monitor performance with built-in analytics.'
    }
  ];

  const benefits = [
    "Standardize consultation quality across your practice",
    "Reduce analysis time by 60-80%",
    "Ensure comprehensive coverage of all chart factors",
    "Maintain consistency in interpretations",
    "Scale your practice efficiently",
    "Enhance client satisfaction with detailed reports",
    "Support multiple astrological systems",
    "Generate professional consultation reports"
  ];

  return (
    <Box>
      <Navigation />

      {/* Hero Section */}
      <Box
        sx={{
          background: 'linear-gradient(135deg, #2e7d32 0%, #4caf50 100%)',
          color: 'white',
          py: { xs: 8, md: 12 },
          position: 'relative'
        }}
      >
        <Container maxWidth="lg">
          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} md={8}>
              <Typography
                variant="h2"
                sx={{
                  fontWeight: 700,
                  mb: 3,
                  fontSize: { xs: '2.5rem', md: '3.5rem' }
                }}
              >
                Analysis Frameworks
              </Typography>
              <Typography
                variant="h5"
                sx={{
                  mb: 4,
                  opacity: 0.9,
                  fontWeight: 400
                }}
              >
                Advanced analytical frameworks for structured astrological consultations,
                ensuring consistent quality and comprehensive insights for every client
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mb: 4 }}>
                <Chip
                  icon={<Speed />}
                  label="80% Faster Analysis"
                  sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: 'white', fontWeight: 600 }}
                />
                <Chip
                  icon={<Assessment />}
                  label="15+ Framework Types"
                  sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: 'white', fontWeight: 600 }}
                />
                <Chip
                  icon={<Star />}
                  label="Professional Reports"
                  sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: 'white', fontWeight: 600 }}
                />
              </Box>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <a href="/">
                  <Button
                    variant="contained"
                    size="large"
                    endIcon={<ArrowForward />}
                    sx={{
                      bgcolor: 'white',
                      color: '#2e7d32',
                      px: 4,
                      py: 1.5,
                      '&:hover': { bgcolor: '#f8fafc' }
                    }}
                  >
                    Explore Frameworks
                  </Button>
                </a>
                

              </Box>
            </Grid>
            <Grid item xs={12} md={4}>
              <Box sx={{ textAlign: 'center' }}>
                <AccountTree sx={{ fontSize: '12rem', opacity: 0.3 }} />
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Framework Features */}
      <Container maxWidth="lg" sx={{ py: { xs: 8, md: 12 } }}>
        <Typography
          variant="h3"
          align="center"
          sx={{
            fontWeight: 700,
            mb: 2,
            color: '#1e293b'
          }}
        >
          Comprehensive Analysis Capabilities
        </Typography>
        <Typography
          variant="h6"
          align="center"
          color="text.secondary"
          sx={{ mb: 6, maxWidth: '800px', mx: 'auto' }}
        >
          Our frameworks combine traditional astrological wisdom with modern analytical methods,
          providing structured approaches to chart interpretation and client consultation.
        </Typography>

        <Grid container spacing={4}>
          {frameworkFeatures.map((feature, index) => (
            <Grid item xs={12} md={6} lg={4} key={index}>
              <Paper
                sx={{
                  p: 3,
                  height: '100%',
                  borderRadius: 3,
                  border: '1px solid rgba(0,0,0,0.08)',
                  '&:hover': {
                    boxShadow: '0 8px 30px rgba(0,0,0,0.12)',
                    transform: 'translateY(-4px)'
                  },
                  transition: 'all 0.3s ease'
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Box
                    sx={{
                      width: 48,
                      height: 48,
                      borderRadius: '12px',
                      backgroundColor: '#2e7d32',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mr: 2
                    }}
                  >
                    {React.cloneElement(feature.icon, {
                      sx: { color: 'white', fontSize: '1.5rem' }
                    })}
                  </Box>
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    {feature.title}
                  </Typography>
                </Box>
                <Typography variant="body2" color="text.secondary">
                  {feature.description}
                </Typography>
              </Paper>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* Framework Types */}
      <Box sx={{ bgcolor: '#f8fafc', py: { xs: 8, md: 12 } }}>
        <Container maxWidth="lg">
          <Typography
            variant="h4"
            align="center"
            sx={{
              fontWeight: 700,
              mb: 6,
              color: '#1e293b'
            }}
          >
            Pre-Built Framework Library
          </Typography>

          <Grid container spacing={4}>
            {frameworkTypes.map((framework, index) => (
              <Grid item xs={12} md={6} key={index}>
                <Card
                  sx={{
                    height: '100%',
                    borderRadius: 3,
                    border: '1px solid rgba(0,0,0,0.08)',
                    '&:hover': {
                      boxShadow: '0 8px 30px rgba(0,0,0,0.12)'
                    },
                    transition: 'all 0.3s ease'
                  }}
                >
                  <CardContent sx={{ p: 3 }}>
                    <Typography variant="h6" sx={{ fontWeight: 600, mb: 2, color: '#2e7d32' }}>
                      {framework.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                      {framework.description}
                    </Typography>

                    <Box>
                      <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1.5 }}>
                        Key Features:
                      </Typography>
                      {framework.features.map((feature, idx) => (
                        <Box key={idx} sx={{ display: 'flex', alignItems: 'center', mb: 0.5 }}>
                          <CheckCircle sx={{ color: '#2e7d32', fontSize: '1rem', mr: 1 }} />
                          <Typography variant="body2">{feature}</Typography>
                        </Box>
                      ))}
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* Implementation Process */}
      <Container maxWidth="lg" sx={{ py: { xs: 8, md: 12 } }}>
        <Grid container spacing={6} alignItems="center">
          <Grid item xs={12} md={6}>
            <Typography
              variant="h4"
              sx={{
                fontWeight: 700,
                mb: 3,
                color: '#1e293b'
              }}
            >
              Simple Implementation Process
            </Typography>
            <Typography
              variant="body1"
              color="text.secondary"
              sx={{ mb: 4 }}
            >
              Deploy analysis frameworks in your practice with our streamlined
              implementation process, ensuring minimal disruption and maximum efficiency.
            </Typography>

            <Stepper orientation="vertical">
              {implementationSteps.map((step, index) => (
                <Step key={index} active={true}>
                  <StepLabel>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                      {step.label}
                    </Typography>
                  </StepLabel>
                  <StepContent>
                    <Typography variant="body2" color="text.secondary">
                      {step.description}
                    </Typography>
                  </StepContent>
                </Step>
              ))}
            </Stepper>
          </Grid>

          <Grid item xs={12} md={6}>
            <Typography
              variant="h5"
              sx={{
                fontWeight: 700,
                mb: 3,
                color: '#1e293b'
              }}
            >
              Framework Benefits
            </Typography>

            <List>
              {benefits.map((benefit, index) => (
                <ListItem key={index} sx={{ px: 0, py: 0.5 }}>
                  <ListItemIcon sx={{ minWidth: 36 }}>
                    <CheckCircle sx={{ color: '#2e7d32', fontSize: '1.25rem' }} />
                  </ListItemIcon>
                  <ListItemText
                    primary={benefit}
                    primaryTypographyProps={{ variant: 'body2', fontWeight: 500 }}
                  />
                </ListItem>
              ))}
            </List>

            <Box sx={{ mt: 4 }}>
              <Button
                variant="contained"
                size="large"
                endIcon={<Visibility />}
                sx={{
                  bgcolor: '#2e7d32',
                  px: 4,
                  py: 1.5,
                  mr: 2,
                  '&:hover': { bgcolor: '#1b5e20' }
                }}
              >
                View Framework Demo
              </Button>
            </Box>
          </Grid>
        </Grid>
      </Container>

      {/* CTA Section */}
      <Box sx={{ bgcolor: '#1e293b', color: 'white', py: { xs: 8, md: 12 } }}>
        <Container maxWidth="lg">
          <Box sx={{ textAlign: 'center' }}>
            <Typography
              variant="h4"
              sx={{
                fontWeight: 700,
                mb: 3
              }}
            >
              Transform Your Analysis Process
            </Typography>
            <Typography
              variant="h6"
              sx={{
                mb: 4,
                opacity: 0.9,
                maxWidth: '600px',
                mx: 'auto'
              }}
            >
              Join astrology professionals who have revolutionized their practice
              with structured analysis frameworks and consistent consultation quality.
            </Typography>

            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Button
                variant="contained"
                size="large"
                endIcon={<ArrowForward />}
                sx={{
                  bgcolor: '#2e7d32',
                  px: 4,
                  py: 1.5,
                  '&:hover': { bgcolor: '#1b5e20' }
                }}
              >
                Start Implementation
              </Button>
              <Button
                variant="outlined"
                size="large"
                startIcon={<Settings />}
                sx={{
                  borderColor: 'white',
                  color: 'white',
                  px: 4,
                  py: 1.5,
                  '&:hover': {
                    borderColor: 'white',
                    bgcolor: 'rgba(255,255,255,0.1)'
                  }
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

export default AnalysisFrameworksPage;