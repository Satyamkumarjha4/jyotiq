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
  LinearProgress,
  Divider
} from '@mui/material';
import {
  Groups,
  PersonAdd,
  Schedule,
  Payment,
  Analytics,
  Notifications,
  FileDownload,
  AutoAwesome,
  CheckCircle,
  ArrowForward,
  Dashboard,
  Star,
  TrendingUp,
  Security,
  PhoneCallback
} from '@mui/icons-material';
import Navigation from '../components/shared/Navigation';
import { BadgeIcon } from 'lucide-react';

const ClientManagementPage = () => {
  const managementFeatures = [
    {
      icon: <Groups />,
      title: "Comprehensive Client Database",
      description: "Centralized client profiles with complete consultation history, preferences, and birth chart data for personalized service."
    },
    {
      icon: <Schedule />,
      title: "Appointment Scheduling System",
      description: "Advanced scheduling with automated reminders, time zone management, and calendar integration for seamless bookings."
    },
    {
      icon: <Payment />,
      title: "Payment & Billing Management",
      description: "Integrated payment processing, automated invoicing, subscription management, and financial tracking capabilities."
    },
    {
      icon: <Analytics />,
      title: "Client Analytics & Insights",
      description: "Detailed analytics on client behavior, consultation patterns, and satisfaction metrics to optimize your services."
    },
    {
      icon: <Notifications />,
      title: "Automated Communication",
      description: "Smart notification system for appointment reminders, follow-ups, and personalized client engagement campaigns."
    },
    {
      icon: <FileDownload />,
      title: "Report Generation & Delivery",
      description: "Professional consultation reports with automated generation, customization, and secure client delivery systems."
    }
  ];

  const systemCapabilities = [
    {
      title: "Client Lifecycle Management",
      description: "Track complete client journey from initial consultation to ongoing relationship management",
      metrics: ["99.2% uptime", "Real-time updates", "Secure data handling"]
    },
    {
      title: "Consultation History Tracking", 
      description: "Detailed records of all interactions, predictions, and outcomes for continuous service improvement",
      metrics: ["Unlimited history", "Searchable records", "Export capabilities"]
    },
    {
      title: "Automated Follow-up Systems",
      description: "Intelligent follow-up scheduling based on consultation type and client preferences",
      metrics: ["Smart scheduling", "Custom templates", "Multi-channel delivery"]
    },
    {
      title: "Revenue Optimization Tools",
      description: "Advanced analytics for pricing optimization and revenue maximization strategies",
      metrics: ["Revenue tracking", "Performance insights", "Growth recommendations"]
    }
  ];

  const clientFeatures = [
    "Complete client profile management with birth details and preferences",
    "Consultation history with detailed notes and outcomes",
    "Automated appointment scheduling and reminder system", 
    "Secure payment processing and subscription management",
    "Professional report generation and delivery",
    "Client satisfaction tracking and feedback collection",
    "Multi-channel communication (email, SMS, WhatsApp)",
    "Advanced search and filtering capabilities",
    "Data export and backup functionality",
    "Integration with popular CRM platforms"
  ];

  const performanceStats = [
    { label: "Client Retention Rate", value: 94, unit: "%" },
    { label: "Average Response Time", value: 15, unit: "min" },
    { label: "Consultation Booking Rate", value: 87, unit: "%" },
    { label: "Payment Success Rate", value: 99.5, unit: "%" }
  ];

  const testimonials = [
    {
      name: "Meera Sharma",
      role: "Professional Astrologer",
      content: "The client management system has transformed how I run my practice. I can now handle 3x more clients with better service quality.",
      rating: 5
    },
    {
      name: "Dr. Vikram Patel", 
      role: "Vedic Astrology Consultant",
      content: "Automated scheduling and follow-ups have saved me hours every week. My clients love the professional experience.",
      rating: 5
    }
  ];

  return (
    <Box>
      <Navigation />
      
      {/* Hero Section */}
      <Box 
        sx={{ 
          background: 'linear-gradient(135deg, #f57c00 0%, #ff9800 100%)',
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
                Client Management System
              </Typography>
              <Typography 
                variant="h5" 
                sx={{ 
                  mb: 4,
                  opacity: 0.9,
                  fontWeight: 400
                }}
              >
                Comprehensive client relationship management platform designed specifically 
                for astrology professionals to streamline operations and enhance client experiences
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mb: 4 }}>
                <Chip 
                  icon={<TrendingUp />}
                  label="300% Efficiency Gain"
                  sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: 'white', fontWeight: 600 }}
                />
                <Chip 
                  icon={<Security />}
                  label="Bank-Level Security"
                  sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: 'white', fontWeight: 600 }}
                />
                <Chip 
                  icon={<BadgeIcon />}
                  label="Easy Integration"
                  sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: 'white', fontWeight: 600 }}
                />
              </Box>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <Button
                  variant="contained"
                  size="large"
                  endIcon={<ArrowForward />}
                  sx={{
                    bgcolor: 'white',
                    color: '#f57c00',
                    px: 4,
                    py: 1.5,
                    '&:hover': { bgcolor: '#f8fafc' }
                  }}
                >
                  Start Managing Clients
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
            <Grid item xs={12} md={4}>
              <Box sx={{ textAlign: 'center' }}>
                <Groups sx={{ fontSize: '12rem', opacity: 0.3 }} />
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Management Features */}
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
          Complete Client Management Solution
        </Typography>
        <Typography 
          variant="h6" 
          align="center" 
          color="text.secondary" 
          sx={{ mb: 6, maxWidth: '800px', mx: 'auto' }}
        >
          Everything you need to manage client relationships, streamline operations, 
          and grow your astrology practice with professional-grade tools and automation.
        </Typography>

        <Grid container spacing={4}>
          {managementFeatures.map((feature, index) => (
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
                      backgroundColor: '#f57c00',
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

      {/* Performance Stats */}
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
            Platform Performance Metrics
          </Typography>
          
          <Grid container spacing={4}>
            {performanceStats.map((stat, index) => (
              <Grid item xs={6} md={3} key={index}>
                <Paper
                  sx={{
                    p: 3,
                    textAlign: 'center',
                    borderRadius: 3,
                    border: '1px solid rgba(0,0,0,0.08)'
                  }}
                >
                  <Typography 
                    variant="h3" 
                    sx={{ 
                      fontWeight: 700, 
                      color: '#f57c00', 
                      mb: 1 
                    }}
                  >
                    {stat.value}{stat.unit}
                  </Typography>
                  <Typography 
                    variant="body1" 
                    sx={{ 
                      fontWeight: 600,
                      color: '#1e293b'
                    }}
                  >
                    {stat.label}
                  </Typography>
                  <LinearProgress 
                    variant="determinate" 
                    value={stat.unit === '%' ? stat.value : (stat.value / 100) * 100} 
                    sx={{ 
                      mt: 2, 
                      height: 6, 
                      borderRadius: 3,
                      '& .MuiLinearProgress-bar': {
                        backgroundColor: '#f57c00'
                      }
                    }} 
                  />
                </Paper>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* System Capabilities */}
      <Container maxWidth="lg" sx={{ py: { xs: 8, md: 12 } }}>
        <Typography 
          variant="h4" 
          align="center" 
          sx={{ 
            fontWeight: 700, 
            mb: 6,
            color: '#1e293b'
          }}
        >
          Advanced System Capabilities
        </Typography>
        
        <Grid container spacing={4}>
          {systemCapabilities.map((capability, index) => (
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
                  <Typography variant="h6" sx={{ fontWeight: 600, mb: 2, color: '#f57c00' }}>
                    {capability.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                    {capability.description}
                  </Typography>
                  
                  <Divider sx={{ mb: 2 }} />
                  
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                    {capability.metrics.map((metric, idx) => (
                      <Chip 
                        key={idx}
                        label={metric}
                        size="small"
                        sx={{ 
                          bgcolor: '#fff3e0', 
                          color: '#f57c00',
                          fontWeight: 500
                        }}
                      />
                    ))}
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* Feature List */}
      <Box sx={{ bgcolor: '#1e293b', color: 'white', py: { xs: 8, md: 12 } }}>
        <Container maxWidth="lg">
          <Grid container spacing={6} alignItems="center">
            <Grid item xs={12} md={6}>
              <Typography 
                variant="h4" 
                sx={{ 
                  fontWeight: 700, 
                  mb: 3
                }}
              >
                Everything You Need to Manage Clients
              </Typography>
              <Typography 
                variant="body1" 
                sx={{ 
                  mb: 4,
                  opacity: 0.9
                }}
              >
                Our comprehensive client management system provides all the tools and features 
                you need to build, manage, and grow your astrology practice professionally.
              </Typography>
              
              <List>
                {clientFeatures.slice(0, 6).map((feature, index) => (
                  <ListItem key={index} sx={{ px: 0, py: 0.5 }}>
                    <ListItemIcon sx={{ minWidth: 36 }}>
                      <CheckCircle sx={{ color: '#f57c00', fontSize: '1.25rem' }} />
                    </ListItemIcon>
                    <ListItemText 
                      primary={feature}
                      primaryTypographyProps={{ variant: 'body2', fontWeight: 500 }}
                    />
                  </ListItem>
                ))}
              </List>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <List>
                {clientFeatures.slice(6).map((feature, index) => (
                  <ListItem key={index} sx={{ px: 0, py: 0.5 }}>
                    <ListItemIcon sx={{ minWidth: 36 }}>
                      <CheckCircle sx={{ color: '#f57c00', fontSize: '1.25rem' }} />
                    </ListItemIcon>
                    <ListItemText 
                      primary={feature}
                      primaryTypographyProps={{ variant: 'body2', fontWeight: 500 }}
                    />
                  </ListItem>
                ))}
              </List>
              
              <Box sx={{ mt: 4 }}>
                <Button
                  variant="contained"
                  size="large"
                  endIcon={<Dashboard />}
                  sx={{
                    bgcolor: '#f57c00',
                    px: 4,
                    py: 1.5,
                    '&:hover': { bgcolor: '#e65100' }
                  }}
                >
                  View Dashboard Demo
                </Button>
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Testimonials */}
      <Container maxWidth="lg" sx={{ py: { xs: 8, md: 12 } }}>
        <Typography 
          variant="h4" 
          align="center" 
          sx={{ 
            fontWeight: 700, 
            mb: 6,
            color: '#1e293b'
          }}
        >
          What Astrology Professionals Say
        </Typography>
        
        <Grid container spacing={4}>
          {testimonials.map((testimonial, index) => (
            <Grid item xs={12} md={6} key={index}>
              <Card
                sx={{
                  p: 3,
                  height: '100%',
                  borderRadius: 3,
                  border: '1px solid rgba(0,0,0,0.08)'
                }}
              >
                <CardContent sx={{ p: 0 }}>
                  <Box sx={{ display: 'flex', mb: 2 }}>
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} sx={{ color: '#f57c00', fontSize: '1.25rem' }} />
                    ))}
                  </Box>
                  <Typography 
                    variant="body1" 
                    sx={{ 
                      mb: 3,
                      fontStyle: 'italic',
                      lineHeight: 1.6
                    }}
                  >
                    "{testimonial.content}"
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Avatar sx={{ bgcolor: '#f57c00', mr: 2 }}>
                      {testimonial.name.split(' ').map(n => n[0]).join('')}
                    </Avatar>
                    <Box>
                      <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                        {testimonial.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {testimonial.role}
                      </Typography>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* CTA Section */}
      <Box sx={{ bgcolor: '#f57c00', color: 'white', py: { xs: 8, md: 12 } }}>
        <Container maxWidth="lg">
          <Box sx={{ textAlign: 'center' }}>
            <Typography 
              variant="h4" 
              sx={{ 
                fontWeight: 700, 
                mb: 3
              }}
            >
              Ready to Transform Your Client Management?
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
              Join thousands of astrology professionals who have revolutionized their practice 
              with our comprehensive client management system.
            </Typography>
            
            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Button
                variant="contained"
                size="large"
                endIcon={<ArrowForward />}
                sx={{
                  bgcolor: 'white',
                  color: '#f57c00',
                  px: 4,
                  py: 1.5,
                  '&:hover': { bgcolor: '#f8fafc' }
                }}
              >
                Get Started Now
              </Button>
              <Button
                variant="outlined"
                size="large"
                startIcon={<PhoneCallback />}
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
                Schedule Consultation
              </Button>
            </Box>
          </Box>
        </Container>
      </Box>
    </Box>
  );
};

export default ClientManagementPage;