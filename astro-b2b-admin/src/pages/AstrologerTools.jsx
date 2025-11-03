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
  Avatar,
  Tab,
  Tabs
} from '@mui/material';
import {
  Calculate,
  CalendarToday,
  AutoAwesome,
  Assessment,
  LocationOn,
  Language,
  CheckCircle,
  ArrowForward,
  CloudDownload,
  Smartphone,
  Computer,
  Timeline,
  Stars
} from '@mui/icons-material';
import Navigation from '../components/shared/Navigation';

const AstrologerToolsPage = () => {
  const [selectedTab, setSelectedTab] = React.useState(0);

  const tools = [
    {
      icon: <Calculate />,
      title: "Advanced Chart Calculator",
      description: "Precise calculations for birth charts, divisional charts (D1-D60), and various house systems",
      features: [
        "Support for Vedic and Western systems",
        "Automatic location-based timezone",
        "Retrograde planet detection",
        "Ayanamsa customization"
      ],
      color: '#1976d2'
    },
    {
      icon: <Timeline />,
      title: "Dasha & Transit Analyzer",
      description: "Comprehensive analysis of planetary periods and current transit effects",
      features: [
        "Multiple dasha systems (Vimshottari, Yogini, Ashtottari)",
        "Real-time transit tracking",
        "Dasha-transit correlation",
        "Predictive alerts"
      ],
      color: '#7b1fa2'
    },
    {
      icon: <Stars />,
      title: "Muhurat & Panchang",
      description: "Find auspicious timings and daily panchang details for any location",
      features: [
        "Marriage muhurat selection",
        "Business launch timing",
        "Daily panchang (Tithi, Nakshatra, Yoga, Karana)",
        "Rahu Kaal & other inauspicious times"
      ],
      color: '#f57c00'
    },
    {
      icon: <Assessment />,
      title: "Compatibility Calculator",
      description: "Multi-dimensional relationship compatibility analysis tools",
      features: [
        "Ashtakoot Guna Milan",
        "Manglik dosha analysis",
        "Synastry chart comparison",
        "Relationship timing predictions"
      ],
      color: '#2e7d32'
    },
    {
      icon: <AutoAwesome />,
      title: "Remedial Measures Generator",
      description: "AI-powered recommendations for gemstones, mantras, and rituals",
      features: [
        "Personalized gemstone suggestions",
        "Mantra recommendations",
        "Yantra prescriptions",
        "Charity and ritual guidance"
      ],
      color: '#c62828'
    },
    {
      icon: <CalendarToday />,
      title: "Personal Calendar",
      description: "Track important dates, transits, and client appointments",
      features: [
        "Client appointment scheduling",
        "Transit reminder notifications",
        "Festival and auspicious day alerts",
        "Recurring event management"
      ],
      color: '#0288d1'
    }
  ];

  const platforms = [
    {
      icon: <Computer />,
      name: "Web Platform",
      description: "Full-featured desktop experience with all professional tools"
    },
    {
      icon: <Smartphone />,
      name: "Mobile Apps",
      description: "iOS and Android apps for consultations on the go"
    },
    {
      icon: <CloudDownload />,
      name: "Offline Mode",
      description: "Download and use tools without internet connection"
    }
  ];

  const integrations = [
    "Google Calendar sync",
    "WhatsApp Business integration",
    "Email automation",
    "Payment gateway (Razorpay, PayPal)",
    "Video conferencing (Zoom, Google Meet)",
    "Cloud storage (Google Drive, Dropbox)",
    "SMS notifications",
    "Social media scheduling"
  ];

  const calculations = [
    {
      category: "Chart Types",
      items: ["Natal Chart", "Navamsa (D9)", "Dashamsa (D10)", "All divisional charts up to D60", "Chalit Chart", "KP Chart"]
    },
    {
      category: "Calculation Methods",
      items: ["Lahiri Ayanamsa", "Raman Ayanamsa", "KP Ayanamsa", "Krishnamurti Ayanamsa", "True Lahiri", "Custom Ayanamsa"]
    },
    {
      category: "House Systems",
      items: ["Placidus", "Equal House", "Whole Sign", "KP", "Bhava Chalit", "Koch"]
    }
  ];

  return (
    <Box>
      <Navigation />

      {/* Hero Section */}
      <Box
        sx={{
          background: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
          color: 'white',
          py: { xs: 8, md: 12 }
        }}
      >
        <Container maxWidth="lg">
          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} md={7}>
              <Chip
                label="Professional Toolkit"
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
                Professional Astrology Tools
              </Typography>
              <Typography
                variant="h5"
                sx={{
                  mb: 4,
                  opacity: 0.95,
                  lineHeight: 1.6
                }}
              >
                Everything you need for professional astrological practice - from chart calculations
                to client management, all in one powerful platform.
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <Button
                  variant="contained"
                  size="large"
                  endIcon={<ArrowForward />}
                  sx={{
                    bgcolor: 'white',
                    color: '#fa709a',
                    px: 4,
                    py: 1.5,
                    '&:hover': { bgcolor: '#f8fafc' }
                  }}
                >
                  Try Tools Free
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
                <AutoAwesome sx={{ fontSize: { xs: '8rem', md: '12rem' }, opacity: 0.3 }} />
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Core Tools */}
      <Container maxWidth="lg" sx={{ py: { xs: 8, md: 12 } }}>
        <Typography variant="h3" align="center" sx={{ fontWeight: 700, mb: 2 }}>
          Comprehensive Astrology Tools
        </Typography>
        <Typography variant="h6" align="center" color="text.secondary" sx={{ mb: 6, maxWidth: '800px', mx: 'auto' }}>
          Professional-grade tools designed by astrologers, for astrologers. Everything you need
          for accurate calculations and insightful consultations.
        </Typography>

        <div style={{ maxWidth: '90%', margin: '0 auto', display: 'flex', gap: '40px', flexWrap: 'wrap', justifyContent: 'center' }}>
          {tools.map((tool, index) => (
            <Grid item xs={12} md={4} key={index}>
              <Card sx={{ height: '100%', '&:hover': { boxShadow: 8 } }}>
                <CardContent sx={{ p: 3 }}>
                  <Avatar sx={{ bgcolor: tool.color, width: 56, height: 56, mb: 2 }}>
                    {React.cloneElement(tool.icon, { sx: { fontSize: '2rem' } })}
                  </Avatar>

                  <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
                    {tool.title}
                  </Typography>

                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    {tool.description}
                  </Typography>

                  <List dense>
                    {tool.features.map((feature, idx) => (
                      <ListItem key={idx} sx={{ px: 0, py: 0.25 }}>
                        <ListItemIcon sx={{ minWidth: 28 }}>
                          <CheckCircle sx={{ fontSize: '1rem', color: tool.color }} />
                        </ListItemIcon>
                        <ListItemText
                          primary={feature}
                          primaryTypographyProps={{ variant: 'body2' }}
                        />
                      </ListItem>
                    ))}
                  </List>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </div>
      </Container>

      {/* Calculation Capabilities */}
      <Box sx={{ bgcolor: '#f8fafc', py: { xs: 8, md: 12 } }}>
        <Container maxWidth="lg">
          <Typography variant="h4" align="center" sx={{ fontWeight: 700, mb: 6 }}>
            Accurate Astrological Calculations
          </Typography>

          <div style={{ maxWidth: '90%', margin: '0 auto', display: 'flex', gap: '40px', flexWrap: 'wrap', justifyContent: 'center' }}>
            {calculations.map((calc, index) => (
              <Grid item xs={12} md={4} key={index}>
                <Paper sx={{ p: 3, height: '100%' }}>
                  <Typography variant="h6" sx={{ fontWeight: 600, mb: 2, color: '#fa709a' }}>
                    {calc.category}
                  </Typography>
                  <List dense>
                    {calc.items.map((item, idx) => (
                      <ListItem key={idx} sx={{ px: 0, py: 0.5 }}>
                        <ListItemIcon sx={{ minWidth: 32 }}>
                          <CheckCircle sx={{ fontSize: '1.25rem', color: '#fa709a' }} />
                        </ListItemIcon>
                        <ListItemText
                          primary={item}
                          primaryTypographyProps={{ variant: 'body2' }}
                        />
                      </ListItem>
                    ))}
                  </List>
                </Paper>
              </Grid>
            ))}
          </div>
          <div style={{ display: 'flex', justifyContent: 'center' }}>

            <Paper sx={{ mt: 4, p: 4, bgcolor: '#fff4e6', border: '2px solid #fa709a' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                <Calculate sx={{ color: '#fa709a', fontSize: '2rem' }} />
                <Typography variant="h6" sx={{ fontWeight: 600, color: '#fa709a' }}>
                  Swiss Ephemeris Precision
                </Typography>
              </Box>
              <Typography variant="body2" color="text.secondary">
                All calculations use the industry-standard Swiss Ephemeris for maximum accuracy.
                Supports dates from 3000 BCE to 3000 CE with precision to the second.
              </Typography>
            </Paper>
          </div>
        </Container>
      </Box>

      {/* Platform Access */}
      <Container maxWidth="lg" sx={{ py: { xs: 8, md: 12 } }}>
        <Typography variant="h4" align="center" sx={{ fontWeight: 700, mb: 2 }}>
          Access Your Tools Anywhere
        </Typography>
        <Typography variant="body1" align="center" color="text.secondary" sx={{ mb: 6, maxWidth: '700px', mx: 'auto' }}>
          Use our professional tools on any device, anywhere. Your data syncs seamlessly across all platforms.
        </Typography>

        <div style={{ maxWidth: '90%', margin: '0 auto', display: 'flex', gap: '40px', flexWrap: 'wrap', justifyContent: 'center' }}>
          {platforms.map((platform, index) => (
            <Grid item xs={12} md={4} key={index}>
              <Paper sx={{ p: 4, textAlign: 'center', height: '100%' }}>
                <Avatar sx={{ bgcolor: '#fa709a', width: 64, height: 64, mx: 'auto', mb: 2 }}>
                  {React.cloneElement(platform.icon, { sx: { fontSize: '2rem' } })}
                </Avatar>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
                  {platform.name}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {platform.description}
                </Typography>
              </Paper>
            </Grid>
          ))}
        </div>
        <br />
        <div style={{ display: 'flex', justifyContent: 'center' }}>

          <Paper sx={{ p: 4 }}>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
              Integrated with Your Favorite Services
            </Typography>
            <Grid container spacing={2}>
              {integrations.map((integration, index) => (
                <Grid item xs={12} sm={6} md={3} key={index}>
                  <Chip
                    label={integration}
                    sx={{ width: '100%', justifyContent: 'flex-start' }}
                    icon={<CheckCircle />}
                  />
                </Grid>
              ))}
            </Grid>
          </Paper>
        </div>
      </Container>

      {/* Features Comparison */}
      <Box sx={{ bgcolor: '#1e293b', color: 'white', py: { xs: 8, md: 12 } }}>
        <Container maxWidth="lg">
          <Typography variant="h4" align="center" sx={{ fontWeight: 700, mb: 6 }}>
            Why Professional Astrologers Choose Our Tools
          </Typography>

          <div style={{ maxWidth: '90%', margin: '0 auto', display: 'flex', gap: '40px', flexWrap: 'wrap', justifyContent: 'center' }}>
            {[
              { metric: "99.9%", label: "Calculation Accuracy", desc: "Swiss Ephemeris standard" },
              { metric: "50+", label: "Chart Types", desc: "Divisional & specialty charts" },
              { metric: "15+", label: "Languages", desc: "Multi-language support" },
              { metric: "24/7", label: "Availability", desc: "Cloud-based access" }
            ].map((stat, index) => (
              <Grid item xs={12} sm={6} md={3} key={index}>
                <Paper sx={{ p: 3, textAlign: 'center', height: '100%' }}>
                  <Typography variant="h3" sx={{ fontWeight: 700, color: '#fa709a', mb: 1 }}>
                    {stat.metric}
                  </Typography>
                  <Typography variant="h6" sx={{ fontWeight: 600, mb: 0.5 }}>
                    {stat.label}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {stat.desc}
                  </Typography>
                </Paper>
              </Grid>
            ))}
          </  div>
        </Container>
      </Box>

      {/* CTA Section */}
      <Container maxWidth="md" sx={{ py: { xs: 8, md: 12 }, textAlign: 'center' }}>
        <Typography variant="h4" sx={{ fontWeight: 700, mb: 3 }}>
          Ready to Elevate Your Practice?
        </Typography>
        <Typography variant="h6" color="text.secondary" sx={{ mb: 4 }}>
          Join thousands of professional astrologers using our tools daily.
        </Typography>

        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Button
            variant="contained"
            size="large"
            endIcon={<ArrowForward />}
            sx={{
              bgcolor: '#fa709a',
              px: 4,
              py: 1.5,
              '&:hover': { bgcolor: '#f9598c' }
            }}
          >
            Start Free Trial
          </Button>
          <Button
            variant="outlined"
            size="large"
            sx={{
              borderColor: '#fa709a',
              color: '#fa709a',
              px: 4,
              py: 1.5,
              '&:hover': { borderColor: '#fa709a', bgcolor: 'rgba(250, 112, 154, 0.04)' }
            }}
          >
            See Pricing
          </Button>
        </Box>

        <Typography variant="body2" color="text.secondary" sx={{ mt: 3 }}>
          No credit card required • 14-day free trial • Cancel anytime
        </Typography>
      </Container>
    </Box>
  );
};

export default AstrologerToolsPage;