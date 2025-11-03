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
  Avatar
} from '@mui/material';
import {
  Psychology,
  AutoAwesome,
  TrendingUp,
  ChatBubble,
  Schedule,
  CheckCircle,
  ArrowForward,
  Star,
  Speed,
  Language,
  Science
} from '@mui/icons-material';
import Navigation from '../components/shared/Navigation';

const AIAgentShowcasePage = () => {
  const agentTypes = [
    {
      icon: <Psychology />,
      title: "Vedic Astrology Expert",
      description: "Deep knowledge of Vedic principles, dashas, nakshatras, and traditional remedies",
      accuracy: "98%"
    },
    {
      icon: <AutoAwesome />,
      title: "Western Astrology Specialist",
      description: "Comprehensive understanding of houses, aspects, and modern astrological methods",
      accuracy: "96%"
    },
    {
      icon: <Science />,
      title: "Predictive Analysis Agent",
      description: "Advanced forecasting for life events, career transitions, and relationship patterns",
      accuracy: "95%"
    },
    {
      icon: <ChatBubble />,
      title: "Consultation Assistant",
      description: "Natural language processing for client queries and personalized responses",
      accuracy: "97%"
    }
  ];

  const features = [
    "Train agents on your unique consultation methodology",
    "24/7 availability for client consultations",
    "Multi-language support (Hindi, English, Tamil, Telugu)",
    "Personalized responses based on client history",
    "Instant birth chart analysis and interpretation",
    "Real-time dasha and transit calculations",
    "Integration with your existing client database",
    "Custom branding and white-label options"
  ];

  const useCases = [
    {
      title: "Initial Consultations",
      description: "Handle first-time client queries, gather birth details, and provide basic chart readings"
    },
    {
      title: "Follow-up Sessions",
      description: "Track client progress, answer specific questions, and provide ongoing guidance"
    },
    {
      title: "Transit Updates",
      description: "Automatically notify clients about important planetary transits affecting their charts"
    },
    {
      title: "Remedial Suggestions",
      description: "Recommend gemstones, mantras, and rituals based on astrological analysis"
    }
  ];

  return (
    <Box>
      <Navigation />
      
      {/* Hero Section */}
      <Box 
        sx={{ 
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
          py: { xs: 8, md: 12 }
        }}
      >
        <Container maxWidth="lg">
          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} md={7}>
              <Chip 
                label="AI-Powered Technology"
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
                Intelligent AI Astrology Agents
              </Typography>
              <Typography 
                variant="h5" 
                sx={{ 
                  mb: 4,
                  opacity: 0.95,
                  lineHeight: 1.6
                }}
              >
                Scale your astrology practice with AI agents trained in Vedic and Western astrology, 
                delivering accurate consultations 24/7 while maintaining your personal touch.
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <Button
                  variant="contained"
                  size="large"
                  endIcon={<ArrowForward />}
                  sx={{
                    bgcolor: 'white',
                    color: '#667eea',
                    px: 4,
                    py: 1.5,
                    '&:hover': { bgcolor: '#f8fafc' }
                  }}
                >
                  Try Live Demo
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
                  View Pricing
                </Button>
              </Box>
            </Grid>
            <Grid item xs={12} md={5}>
              <Box sx={{ textAlign: 'center' }}>
                <Psychology sx={{ fontSize: { xs: '8rem', md: '12rem' }, opacity: 0.3 }} />
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* AI Agent Types */}
      <Container maxWidth="lg" sx={{ py: { xs: 8, md: 12 } }}>
        <Typography variant="h3" align="center" sx={{ fontWeight: 700, mb: 2 }}>
          Specialized AI Astrology Agents
        </Typography>
        <Typography variant="h6" align="center" color="text.secondary" sx={{ mb: 6, maxWidth: '800px', mx: 'auto' }}>
          Each AI agent is trained on thousands of consultations and astrological principles 
          to provide accurate, personalized guidance to your clients.
        </Typography>

        <Grid container spacing={4}>
          {agentTypes.map((agent, index) => (
            <Grid item xs={12} md={6} key={index}>
              <Card sx={{ height: '100%', p: 2, '&:hover': { boxShadow: 6 } }}>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Avatar sx={{ bgcolor: '#667eea', width: 56, height: 56, mr: 2 }}>
                      {React.cloneElement(agent.icon, { sx: { fontSize: '2rem' } })}
                    </Avatar>
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="h6" sx={{ fontWeight: 600 }}>
                        {agent.title}
                      </Typography>
                      <Chip 
                        label={`${agent.accuracy} Accuracy`}
                        size="small"
                        color="success"
                        sx={{ mt: 0.5 }}
                      />
                    </Box>
                  </Box>
                  <Typography variant="body2" color="text.secondary">
                    {agent.description}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* Features & Benefits */}
      <Box sx={{ bgcolor: '#f8fafc', py: { xs: 8, md: 12 } }}>
        <Container maxWidth="lg">
          <Grid container spacing={6} alignItems="center">
            <Grid item xs={12} md={6}>
              <Typography variant="h4" sx={{ fontWeight: 700, mb: 3 }}>
                Powerful Features for Professional Astrologers
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
                Our AI agents combine traditional astrological wisdom with modern technology, 
                enabling you to serve more clients without compromising on quality.
              </Typography>
              
              <List>
                {features.map((feature, index) => (
                  <ListItem key={index} sx={{ px: 0, py: 0.5 }}>
                    <ListItemIcon sx={{ minWidth: 36 }}>
                      <CheckCircle sx={{ color: '#667eea' }} />
                    </ListItemIcon>
                    <ListItemText primary={feature} />
                  </ListItem>
                ))}
              </List>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Box sx={{ 
                bgcolor: '#667eea', 
                borderRadius: 3, 
                p: 4, 
                color: 'white',
                textAlign: 'center'
              }}>
                <Speed sx={{ fontSize: '4rem', mb: 2, opacity: 0.9 }} />
                <Typography variant="h3" sx={{ fontWeight: 700, mb: 1 }}>
                  5x
                </Typography>
                <Typography variant="h6" sx={{ mb: 3, opacity: 0.9 }}>
                  Increase in Client Capacity
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.85 }}>
                  Serve 5x more clients while maintaining the quality and personal touch 
                  that makes your consultations unique.
                </Typography>
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Use Cases */}
      <Container maxWidth="lg" sx={{ py: { xs: 8, md: 12 } }}>
        <Typography variant="h4" align="center" sx={{ fontWeight: 700, mb: 6 }}>
          Real-World Applications
        </Typography>
        
        <Grid container spacing={3}>
          {useCases.map((useCase, index) => (
            <Grid item xs={12} md={6} key={index}>
              <Paper sx={{ p: 3, height: '100%' }}>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 2, color: '#667eea' }}>
                  {useCase.title}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {useCase.description}
                </Typography>
              </Paper>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* CTA Section */}
      <Box sx={{ bgcolor: '#1e293b', color: 'white', py: { xs: 8, md: 12 } }}>
        <Container maxWidth="md" sx={{ textAlign: 'center' }}>
          <Typography variant="h4" sx={{ fontWeight: 700, mb: 3 }}>
            Ready to Scale Your Astrology Practice?
          </Typography>
          <Typography variant="h6" sx={{ mb: 4, opacity: 0.9 }}>
            Join professional astrologers using AI agents to deliver exceptional consultations.
          </Typography>
          
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Button
              variant="contained"
              size="large"
              endIcon={<ArrowForward />}
              sx={{
                bgcolor: '#667eea',
                px: 4,
                py: 1.5,
                '&:hover': { bgcolor: '#5a67d8' }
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
              Schedule Demo
            </Button>
          </Box>
        </Container>
      </Box>
    </Box>
  );
};

export default AIAgentShowcasePage;