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
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Chip,
  Divider,
  Tab,
  Tabs
} from '@mui/material';
import {
  MenuBook,
  Code,
  School,
  VideoLibrary,
  ExpandMore,
  CheckCircle,
  ArrowForward,
  Description,
  Terminal,
  Api,
  Extension
} from '@mui/icons-material';
import Navigation from '../components/shared/Navigation';

const DocumentationPage = () => {
  const [selectedTab, setSelectedTab] = React.useState(0);

  const quickStart = [
    {
      title: "Getting Started",
      description: "Set up your account and configure your first AI agent",
      time: "10 minutes",
      link: "/docs/getting-started"
    },
    {
      title: "Create Your First Chart",
      description: "Learn to generate and interpret birth charts",
      time: "15 minutes",
      link: "/docs/first-chart"
    },
    {
      title: "Client Management Basics",
      description: "Add clients and manage consultations",
      time: "20 minutes",
      link: "/docs/client-management"
    },
    {
      title: "Using Analysis Frameworks",
      description: "Apply pre-built frameworks to client charts",
      time: "25 minutes",
      link: "/docs/frameworks"
    }
  ];

  const apiEndpoints = [
    {
      method: "POST",
      endpoint: "/api/chart/generate",
      description: "Generate birth chart with given birth details"
    },
    {
      method: "GET",
      endpoint: "/api/chart/{id}",
      description: "Retrieve existing chart by ID"
    },
    {
      method: "POST",
      endpoint: "/api/analysis/framework",
      description: "Run analysis framework on a chart"
    },
    {
      method: "GET",
      endpoint: "/api/client/list",
      description: "Get list of all clients"
    },
    {
      method: "POST",
      endpoint: "/api/agent/query",
      description: "Send query to AI agent"
    }
  ];

  const sdkLanguages = [
    {
      name: "JavaScript/Node.js",
      icon: <Code />,
      command: "npm install @jyotiq/sdk"
    },
    {
      name: "Python",
      icon: <Code />,
      command: "pip install jyotiq-sdk"
    },
    {
      name: "PHP",
      icon: <Code />,
      command: "composer require jyotiq/sdk"
    },
    {
      name: "Java",
      icon: <Code />,
      command: "maven: com.jyotiq:sdk"
    }
  ];

  const documentationSections = [
    {
      title: "Platform Overview",
      items: [
        "Introduction to Jyotiq Business",
        "Core concepts and terminology",
        "Platform architecture",
        "Security and privacy"
      ]
    },
    {
      title: "AI Agents",
      items: [
        "Creating and training agents",
        "Agent customization",
        "Conversation management",
        "Performance optimization"
      ]
    },
    {
      title: "Analysis Frameworks",
      items: [
        "Using pre-built frameworks",
        "Creating custom frameworks",
        "Framework parameters",
        "Report generation"
      ]
    },
    {
      title: "Client Management",
      items: [
        "Client database",
        "Appointment scheduling",
        "Payment processing",
        "Communication tools"
      ]
    },
    {
      title: "Chart Calculations",
      items: [
        "Birth chart generation",
        "Divisional charts",
        "Dasha calculations",
        "Transit tracking"
      ]
    },
    {
      title: "Integrations",
      items: [
        "WhatsApp Business API",
        "Payment gateways",
        "Calendar sync",
        "Third-party tools"
      ]
    }
  ];

  const faqs = [
    {
      question: "How accurate are the AI agent responses?",
      answer: "Our AI agents achieve 95-98% accuracy in astrological interpretations. They are trained on thousands of authentic consultations and validated by expert astrologers. However, we recommend reviewing AI responses for critical predictions."
    },
    {
      question: "Can I customize the analysis frameworks?",
      answer: "Yes! All frameworks are fully customizable. You can modify calculation methods, interpretation templates, and create your own variations while maintaining the core structure."
    },
    {
      question: "Is my client data secure?",
      answer: "Absolutely. We use bank-level encryption (256-bit SSL), comply with GDPR and CCPA regulations, and store data in secure cloud servers with regular backups. Your client data is never shared with third parties."
    },
    {
      question: "What calculation methods do you support?",
      answer: "We support multiple ayanamsa systems (Lahiri, Raman, KP, etc.), various house systems (Placidus, Equal, Whole Sign, KP), and multiple dasha systems (Vimshottari, Yogini, Ashtottari). All calculations use the Swiss Ephemeris for maximum accuracy."
    },
    {
      question: "Can I use the API for my own website?",
      answer: "Yes! Our REST API allows you to integrate our calculation engine, AI agents, and frameworks into your own website or application. API access is available on Professional and Enterprise plans."
    },
    {
      question: "Do you offer technical support?",
      answer: "We provide email support for all plans, with priority support for Professional and Enterprise customers. Enterprise plans also include dedicated account managers and 24/7 phone support."
    }
  ];

  const videoTutorials = [
    "Platform overview and navigation",
    "Setting up your first AI agent",
    "Creating custom analysis frameworks",
    "Managing client consultations",
    "WhatsApp integration setup",
    "Generating professional reports",
    "Using the mobile apps",
    "Advanced API integration"
  ];

  return (
    <Box>
      <Navigation />
      
      {/* Hero Section */}
      <Box 
        sx={{ 
          background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
          color: 'white',
          py: { xs: 8, md: 12 }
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
                  fontSize: { xs: '2rem', md: '3.5rem' }
                }}
              >
                Documentation & Resources
              </Typography>
              <Typography 
                variant="h5" 
                sx={{ 
                  mb: 4,
                  opacity: 0.95,
                  lineHeight: 1.6
                }}
              >
                Complete guides, API references, tutorials, and resources to help you get the most 
                out of the Jyotiq Business platform.
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <Button
                  variant="contained"
                  size="large"
                  endIcon={<ArrowForward />}
                  sx={{
                    bgcolor: 'white',
                    color: '#4facfe',
                    px: 4,
                    py: 1.5,
                    '&:hover': { bgcolor: '#f8fafc' }
                  }}
                >
                  Browse Docs
                </Button>
                <Button
                  variant="outlined"
                  size="large"
                  endIcon={<Api />}
                  sx={{
                    borderColor: 'white',
                    color: 'white',
                    px: 4,
                    py: 1.5,
                    '&:hover': { borderColor: 'white', bgcolor: 'rgba(255,255,255,0.1)' }
                  }}
                >
                  API Reference
                </Button>
              </Box>
            </Grid>
            <Grid item xs={12} md={4}>
              <Box sx={{ textAlign: 'center' }}>
                <MenuBook sx={{ fontSize: { xs: '8rem', md: '10rem' }, opacity: 0.3 }} />
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Quick Start Guides */}
      <Container maxWidth="lg" sx={{ py: { xs: 8, md: 12 } }}>
        <Typography variant="h3" align="center" sx={{ fontWeight: 700, mb: 2 }}>
          Quick Start Guides
        </Typography>
        <Typography variant="h6" align="center" color="text.secondary" sx={{ mb: 6, maxWidth: '800px', mx: 'auto' }}>
          Get up and running quickly with our step-by-step tutorials.
        </Typography>

        <Grid container spacing={3}>
          {quickStart.map((guide, index) => (
            <Grid item xs={12} md={6} key={index}>
              <Card sx={{ height: '100%', '&:hover': { boxShadow: 6 }, cursor: 'pointer' }}>
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                      {index + 1}. {guide.title}
                    </Typography>
                    <Chip label={guide.time} size="small" color="primary" />
                  </Box>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    {guide.description}
                  </Typography>
                  <Button 
                    endIcon={<ArrowForward />}
                    sx={{ color: '#4facfe' }}
                  >
                    Start Guide
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* Documentation Sections */}
      <Box sx={{ bgcolor: '#f8fafc', py: { xs: 8, md: 12 } }}>
        <Container maxWidth="lg">
          <Typography variant="h4" align="center" sx={{ fontWeight: 700, mb: 6 }}>
            Complete Documentation
          </Typography>

          <Grid container spacing={3}>
            {documentationSections.map((section, index) => (
              <Grid item xs={12} md={4} key={index}>
                <Paper sx={{ p: 3, height: '100%' }}>
                  <Typography variant="h6" sx={{ fontWeight: 600, mb: 2, color: '#4facfe' }}>
                    {section.title}
                  </Typography>
                  <List dense>
                    {section.items.map((item, idx) => (
                      <ListItem 
                        key={idx} 
                        sx={{ 
                          px: 0, 
                          py: 0.5,
                          cursor: 'pointer',
                          '&:hover': { color: '#4facfe' }
                        }}
                      >
                        <ListItemIcon sx={{ minWidth: 32 }}>
                          <Description fontSize="small" sx={{ color: '#4facfe' }} />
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
          </Grid>
        </Container>
      </Box>

      {/* API Documentation */}
      <Container maxWidth="lg" sx={{ py: { xs: 8, md: 12 } }}>
        <Typography variant="h4" align="center" sx={{ fontWeight: 700, mb: 2 }}>
          API & Developer Resources
        </Typography>
        <Typography variant="body1" align="center" color="text.secondary" sx={{ mb: 6, maxWidth: '700px', mx: 'auto' }}>
          Integrate our powerful astrology engine into your applications with our RESTful API.
        </Typography>

        <Grid container spacing={6}>
          <Grid item xs={12} md={7}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
                API Endpoints
              </Typography>
              
              {apiEndpoints.map((endpoint, index) => (
                <Box key={index} sx={{ mb: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
                    <Chip 
                      label={endpoint.method}
                      size="small"
                      sx={{ 
                        bgcolor: endpoint.method === 'POST' ? '#4caf50' : '#2196f3',
                        color: 'white',
                        fontWeight: 600,
                        minWidth: 60
                      }}
                    />
                    <Typography 
                      variant="body2" 
                      sx={{ 
                        fontFamily: 'monospace',
                        fontWeight: 500
                      }}
                    >
                      {endpoint.endpoint}
                    </Typography>
                  </Box>
                  <Typography variant="body2" color="text.secondary" sx={{ ml: 9 }}>
                    {endpoint.description}
                  </Typography>
                  <Divider sx={{ mt: 2 }} />
                </Box>
              ))}

              <Button
                variant="outlined"
                startIcon={<Api />}
                fullWidth
                sx={{ mt: 2 }}
              >
                View Complete API Reference
              </Button>
            </Paper>
          </Grid>

          <Grid item xs={12} md={5}>
            <Paper sx={{ p: 3, mb: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
                SDKs & Libraries
              </Typography>
              
              {sdkLanguages.map((sdk, index) => (
                <Box key={index} sx={{ mb: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    {sdk.icon}
                    <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                      {sdk.name}
                    </Typography>
                  </Box>
                  <Paper sx={{ p: 1.5, bgcolor: '#1e293b', color: '#00f2fe' }}>
                    <Typography 
                      variant="body2" 
                      sx={{ fontFamily: 'monospace' }}
                    >
                      {sdk.command}
                    </Typography>
                  </Paper>
                </Box>
              ))}
            </Paper>

            <Paper sx={{ p: 3, bgcolor: '#e3f2fd' }}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 2, color: '#1976d2' }}>
                Authentication
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                All API requests require authentication using API keys. Generate your keys from the dashboard.
              </Typography>
              <Paper sx={{ p: 1.5, bgcolor: '#1e293b', color: '#4facfe' }}>
                <Typography variant="caption" sx={{ fontFamily: 'monospace' }}>
                  Authorization: Bearer YOUR_API_KEY
                </Typography>
              </Paper>
            </Paper>
          </Grid>
        </Grid>
      </Container>

      {/* Video Tutorials */}
      <Box sx={{ bgcolor: '#1e293b', color: 'white', py: { xs: 8, md: 12 } }}>
        <Container maxWidth="lg">
          <Typography variant="h4" align="center" sx={{ fontWeight: 700, mb: 6 }}>
            Video Tutorials
          </Typography>

          <Grid container spacing={3}>
            {videoTutorials.map((tutorial, index) => (
              <Grid item xs={12} sm={6} md={3} key={index}>
                <Paper 
                  sx={{ 
                    p: 3, 
                    textAlign: 'center',
                    cursor: 'pointer',
                    '&:hover': { transform: 'translateY(-4px)', transition: 'transform 0.2s' }
                  }}
                >
                  <VideoLibrary sx={{ fontSize: '3rem', color: '#4facfe', mb: 2 }} />
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>
                    {tutorial}
                  </Typography>
                </Paper>
              </Grid>
            ))}
          </Grid>

          <Box sx={{ textAlign: 'center', mt: 4 }}>
            <Button
              variant="outlined"
              size="large"
              endIcon={<ArrowForward />}
              sx={{
                borderColor: 'white',
                color: 'white',
                '&:hover': { borderColor: 'white', bgcolor: 'rgba(255,255,255,0.1)' }
              }}
            >
              View All Tutorials
            </Button>
          </Box>
        </Container>
      </Box>

      {/* FAQ Section */}
      <Container maxWidth="md" sx={{ py: { xs: 8, md: 12 } }}>
        <Typography variant="h4" align="center" sx={{ fontWeight: 700, mb: 6 }}>
          Frequently Asked Questions
        </Typography>

        {faqs.map((faq, index) => (
          <Accordion key={index} sx={{ mb: 2 }}>
            <AccordionSummary expandIcon={<ExpandMore />}>
              <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                {faq.question}
              </Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Typography variant="body2" color="text.secondary">
                {faq.answer}
              </Typography>
            </AccordionDetails>
          </Accordion>
        ))}
      </Container>

      {/* CTA Section */}
      <Box sx={{ bgcolor: '#f8fafc', py: { xs: 6, md: 8 } }}>
        <Container maxWidth="md" sx={{ textAlign: 'center' }}>
          <Typography variant="h5" sx={{ fontWeight: 600, mb: 2 }}>
            Need More Help?
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
            Our support team is here to help you succeed.
          </Typography>
          
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Button
              variant="contained"
              size="large"
              sx={{
                bgcolor: '#4facfe',
                '&:hover': { bgcolor: '#3a9ae8' }
              }}
            >
              Contact Support
            </Button>
            <Button
              variant="outlined"
              size="large"
              sx={{
                borderColor: '#4facfe',
                color: '#4facfe',
                '&:hover': { borderColor: '#4facfe', bgcolor: 'rgba(79, 172, 254, 0.04)' }
              }}
            >
              Join Community
            </Button>
          </Box>
        </Container>
      </Box>
    </Box>
  );
};

export default DocumentationPage;