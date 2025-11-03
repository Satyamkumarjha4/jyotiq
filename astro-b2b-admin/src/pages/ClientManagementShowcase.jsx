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
  LinearProgress,
  Avatar,
  Divider
} from '@mui/material';
import {
  People,
  Event,
  AttachMoney,
  TrendingUp,
  Chat,
  Notifications,
  CheckCircle,
  ArrowForward,
  Assessment,
  Schedule,
  Phone,
  Email,
  WhatsApp
} from '@mui/icons-material';
import Navigation from '../components/shared/Navigation';

const ClientManagementShowcasePage = () => {
  const features = [
    {
      icon: <People />,
      title: "Centralized Client Database",
      description: "Store all client information, birth details, and consultation history in one secure location",
      color: '#1976d2'
    },
    {
      icon: <Event />,
      title: "Smart Scheduling",
      description: "Automated appointment booking, reminders, and calendar integration",
      color: '#2e7d32'
    },
    {
      icon: <AttachMoney />,
      title: "Payment Processing",
      description: "Integrated payment gateway with invoice generation and payment tracking",
      color: '#f57c00'
    },
    {
      icon: <Chat />,
      title: "Communication Hub",
      description: "WhatsApp, email, and SMS integration for seamless client communication",
      color: '#7b1fa2'
    },
    {
      icon: <TrendingUp />,
      title: "Business Analytics",
      description: "Track revenue, client retention, and consultation metrics in real-time",
      color: '#c62828'
    },
    {
      icon: <Notifications />,
      title: "Automated Follow-ups",
      description: "Send transit alerts, birthday wishes, and consultation reminders automatically",
      color: '#0288d1'
    }
  ];

  const capabilities = [
    "Complete client lifecycle management",
    "Birth chart storage and quick access",
    "Consultation notes and history tracking",
    "Automated birthday and anniversary reminders",
    "Family relationship mapping",
    "Custom client tags and categorization",
    "Multi-location practice management",
    "Staff and practitioner access controls"
  ];

  const metrics = [
    { label: "Client Retention Rate", value: 92 },
    { label: "Appointment Show-up Rate", value: 87 },
    { label: "Revenue Growth", value: 156 },
    { label: "Client Satisfaction", value: 95 }
  ];

  const workflows = [
    {
      title: "New Client Onboarding",
      steps: [
        "Client fills online booking form",
        "Birth details captured automatically",
        "Payment processed securely",
        "Welcome email with chart sent",
        "Appointment scheduled"
      ]
    },
    {
      title: "Consultation Management",
      steps: [
        "Automated reminder 24 hours before",
        "Quick access to client history",
        "Add consultation notes in real-time",
        "Generate and send report",
        "Schedule follow-up automatically"
      ]
    },
    {
      title: "Client Engagement",
      steps: [
        "Track important transits for clients",
        "Send automated transit alerts",
        "Birthday/anniversary greetings",
        "Seasonal service promotions",
        "Collect feedback and reviews"
      ]
    }
  ];

  return (
    <Box>
      <Navigation />

      {/* Hero Section */}
      <Box
        sx={{
          background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
          color: 'white',
          py: { xs: 8, md: 12 }
        }}
      >
        <Container maxWidth="lg">
          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} md={7}>
              <Chip
                label="Complete CRM Solution"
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
                Professional Client Management System
              </Typography>
              <Typography
                variant="h5"
                sx={{
                  mb: 4,
                  opacity: 0.95,
                  lineHeight: 1.6
                }}
              >
                Streamline your astrology practice with powerful tools to manage clients,
                appointments, payments, and communications - all in one platform.
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <Button
                  variant="contained"
                  size="large"
                  endIcon={<ArrowForward />}
                  sx={{
                    bgcolor: 'white',
                    color: '#43e97b',
                    px: 4,
                    py: 1.5,
                    '&:hover': { bgcolor: '#f8fafc' }
                  }}
                >
                  Start Free Trial
                </Button>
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
                  Watch Demo
                </Button>
              </Box>
            </Grid>
            <Grid item xs={12} md={5}>
              <Box sx={{ textAlign: 'center' }}>
                <People sx={{ fontSize: { xs: '8rem', md: '12rem' }, opacity: 0.3 }} />
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Core Features */}
      <Container maxWidth="lg" sx={{ py: { xs: 8, md: 12 } }}>
        <Typography variant="h3" align="center" sx={{ fontWeight: 700, mb: 2 }}>
          Everything You Need to Manage Your Practice
        </Typography>
        <Typography variant="h6" align="center" color="text.secondary" sx={{ mb: 6, maxWidth: '800px', mx: 'auto' }}>
          From client acquisition to retention, our comprehensive CRM handles every aspect
          of your astrology business operations.
        </Typography>

        <div style={{ maxWidth: '90%', margin: '0 auto', display: 'flex', gap: '40px', flexWrap: 'wrap', justifyContent: 'center' }}>
          {features.map((feature, index) => (
            <Grid item xs={12} md={4} key={index}>
              <Card sx={{ height: '100%', p: 2, '&:hover': { boxShadow: 6 } }}>
                <CardContent>
                  <Avatar sx={{ bgcolor: feature.color, width: 56, height: 56, mb: 2 }}>
                    {React.cloneElement(feature.icon, { sx: { fontSize: '2rem' } })}
                  </Avatar>
                  <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
                    {feature.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {feature.description}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </  div>
      </Container>

      {/* Performance Metrics */}
      <Box sx={{ bgcolor: '#f8fafc', py: { xs: 8, md: 12 } }}>
        <Container maxWidth="lg">
          <Typography variant="h4" align="center" sx={{ fontWeight: 700, mb: 6 }}>
            Proven Results for Astrology Practices
          </Typography>

          <div style={{ maxWidth: '90%', margin: '0 auto', display: 'flex', gap: '40px', flexWrap: 'wrap', justifyContent: 'center' }}>
            {metrics.map((metric, index) => (
              <Grid item xs={12} md={6} key={index}>
                <Paper sx={{ p: 4 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                      {metric.label}
                    </Typography>
                    <Typography variant="h4" sx={{ fontWeight: 700, color: '#43e97b' }}>
                      {metric.value}%
                    </Typography>
                  </Box>
                  <LinearProgress
                    variant="determinate"
                    value={metric.value}
                    sx={{
                      height: 8,
                      borderRadius: 4,
                      bgcolor: '#e0e0e0',
                      '& .MuiLinearProgress-bar': { bgcolor: '#43e97b' }
                    }}
                  />
                </Paper>
              </Grid>
            ))}
          </div>
        </Container>
      </Box>

      {/* Workflow Automation */}
      <Container maxWidth="lg" sx={{ py: { xs: 8, md: 12 } }}>
        <Typography variant="h4" align="center" sx={{ fontWeight: 700, mb: 2 }}>
          Automated Workflows That Save Time
        </Typography>
        <Typography variant="body1" align="center" color="text.secondary" sx={{ mb: 6, maxWidth: '700px', mx: 'auto' }}>
          Set up intelligent automation workflows that handle routine tasks, letting you focus on what matters most - your clients.
        </Typography>

        <div style={{ maxWidth: '90%', margin: '0 auto', display: 'flex', gap: '40px', flexWrap: 'wrap', justifyContent: 'center' }}>
          {workflows.map((workflow, index) => (
            <Grid item xs={12} md={4} key={index}>
              <Paper sx={{ p: 3, height: '100%' }}>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 3, color: '#43e97b' }}>
                  {workflow.title}
                </Typography>
                <List dense>
                  {workflow.steps.map((step, stepIndex) => (
                    <ListItem key={stepIndex} sx={{ px: 0, py: 0.5 }}>
                      <ListItemIcon sx={{ minWidth: 32 }}>
                        <Avatar sx={{ width: 24, height: 24, bgcolor: '#43e97b', fontSize: '0.75rem' }}>
                          {stepIndex + 1}
                        </Avatar>
                      </ListItemIcon>
                      <ListItemText
                        primary={step}
                        primaryTypographyProps={{ variant: 'body2' }}
                      />
                    </ListItem>
                  ))}
                </List>
              </Paper>
            </Grid>
          ))}
        </  div>
      </Container>

      {/* Integration Features */}
      <Box sx={{ bgcolor: '#1e293b', color: 'white', py: { xs: 8, md: 12 } }}>
        <Container maxWidth="lg">
          <div style={{ maxWidth: '90%', margin: '0 auto', display: 'flex', gap: '40px', flexWrap: 'wrap', justifyContent: 'center' }}>
            <Grid item xs={12} md={6}>
              <Typography variant="h4" sx={{ fontWeight: 700, mb: 3 }}>
                Seamless Communication Channels
              </Typography>
              <Typography variant="body1" sx={{ mb: 4, opacity: 0.9 }}>
                Connect with your clients through their preferred channels. Our platform integrates
                with WhatsApp, email, SMS, and phone systems for unified communication.
              </Typography>

              <Grid container spacing={2}>
                {[
                  { icon: <WhatsApp />, label: 'WhatsApp Business', color: '#25D366' },
                  { icon: <Email />, label: 'Email Integration', color: '#EA4335' },
                  { icon: <Phone />, label: 'Phone System', color: '#4285F4' },
                  { icon: <Chat />, label: 'Live Chat Widget', color: '#7b1fa2' }
                ].map((channel, index) => (
                  <Grid item xs={6} key={index}>
                    <Paper sx={{ p: 2, textAlign: 'center', bgcolor: 'rgba(255,255,255,0.05)' }}>
                      <Avatar sx={{ bgcolor: channel.color, mx: 'auto', mb: 1 }}>
                        {channel.icon}
                      </Avatar>
                      <Typography variant="body2" sx={{ color: 'white' }}>
                        {channel.label}
                      </Typography>
                    </Paper>
                  </Grid>
                ))}
              </Grid>
            </Grid>

            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 4 }}>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
                  Advanced Capabilities
                </Typography>
                <List>
                  {capabilities.map((capability, index) => (
                    <ListItem key={index} sx={{ px: 0, py: 0.5 }}>
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        <CheckCircle sx={{ color: '#43e97b' }} />
                      </ListItemIcon>
                      <ListItemText
                        primary={capability}
                        primaryTypographyProps={{ variant: 'body2' }}
                      />
                    </ListItem>
                  ))}
                </List>
              </Paper>
            </Grid>
          </  div>
        </Container>
      </Box>

      {/* CTA Section */}
      <Container maxWidth="md" sx={{ py: { xs: 8, md: 12 }, textAlign: 'center' }}>
        <Typography variant="h4" sx={{ fontWeight: 700, mb: 3 }}>
          Transform Your Client Management Today
        </Typography>
        <Typography variant="h6" color="text.secondary" sx={{ mb: 4 }}>
          Join professional astrologers who have streamlined their practice operations and improved client satisfaction.
        </Typography>

        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Button
            variant="contained"
            size="large"
            endIcon={<ArrowForward />}
            sx={{
              bgcolor: '#43e97b',
              color: 'white',
              px: 4,
              py: 1.5,
              '&:hover': { bgcolor: '#38d66f' }
            }}
          >
            Start 14-Day Free Trial
          </Button>
          <Button
            variant="outlined"
            size="large"
            sx={{
              borderColor: '#43e97b',
              color: '#43e97b',
              px: 4,
              py: 1.5,
              '&:hover': { borderColor: '#43e97b', bgcolor: 'rgba(67, 233, 123, 0.04)' }
            }}
          >
            Schedule Demo
          </Button>
        </Box>

        <Typography variant="body2" color="text.secondary" sx={{ mt: 3 }}>
          No credit card required • Full access to all features • Cancel anytime
        </Typography>
      </Container>
    </Box>
  );
};

export default ClientManagementShowcasePage;