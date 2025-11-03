import React from 'react';
import { 
  Box, 
  Container, 
  Typography, 
  Grid, 
  Paper, 
  Avatar, 
  Button,
  Chip
} from '@mui/material';
import { 
  Groups as GroupsIcon,
  SmartToy as SmartToyIcon,
  Diamond as DiamondIcon,
  Psychology as PsychologyIcon,
  TrendingUp as TrendingUpIcon,
  Support as SupportIcon,
  Verified as VerifiedIcon,
  Star as StarIcon,
  ArrowForward as ArrowIcon
} from '@mui/icons-material';
import { styled } from '@mui/material/styles';

const ProcessCard = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(4),
  borderRadius: '20px',
  background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
  border: '1px solid #e2e8f0',
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  textAlign: 'center',
  position: 'relative',
  transition: 'all 0.3s ease',
  '&:hover': {
    transform: 'translateY(-8px)',
    boxShadow: '0 20px 40px rgba(0,0,0,0.1)'
  }
}));

const IconWrapper = styled(Box)(({ theme, color }) => ({
  width: 80,
  height: 80,
  borderRadius: '20px',
  background: color || 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  marginBottom: theme.spacing(3),
  color: 'white',
  position: 'relative',
  '&::after': {
    content: '""',
    position: 'absolute',
    inset: -4,
    borderRadius: '24px',
    background: color || 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    opacity: 0.2,
    zIndex: -1
  }
}));

const ArrowConnector = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  height: '60px',
  [theme.breakpoints.down('md')]: {
    display: 'none'
  }
}));

const BusinessManagementSection = () => {
  const processes = [
    {
      icon: <GroupsIcon sx={{ fontSize: 40 }} />,
      title: "Client Outreach & Acquisition",
      description: "We manage all your client acquisition through targeted campaigns, social media presence, and professional networking to ensure a steady stream of quality clients.",
      color: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      features: ["Lead generation", "Social media management", "Referral programs"]
    },
    {
      icon: <SmartToyIcon sx={{ fontSize: 40 }} />,
      title: "Jyotiq Agents for Premium Predictions",
      description: "Our AI agents provide consistent, high-quality astrological insights while you focus on complex cases, ensuring every client receives expert-level service 24/7.",
      color: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
      features: ["AI-powered consultations", "Consistent quality", "24/7 availability"]
    },
    {
      icon: <DiamondIcon sx={{ fontSize: 40 }} />,
      title: "Premium Branding & Reputation",
      description: "We build and maintain your premium astrology brand with professional content, testimonials management, and reputation building to position you as a trusted expert.",
      color: "linear-gradient(135deg, #fa709a 0%, #fee140 100%)",
      features: ["Brand development", "Content strategy", "Reputation management"]
    }
  ];

  const testimonials = [
    {
      rating: 5,
      text: "Jyotiq transformed my practice completely. My client base grew 300% in just 6 months!",
      author: "Pandit Rajesh Sharma",
      role: "Vedic Astrologer, Delhi"
    },
    {
      rating: 5,
      text: "The AI agents handle routine queries perfectly, letting me focus on complex readings.",
      author: "Dr. Priya Nair", 
      role: "KP Astrologer, Mumbai"
    },
    {
      rating: 5,
      text: "Professional branding and consistent client flow - exactly what I needed to scale.",
      author: "Acharya Vikram Singh",
      role: "Numerologist, Jaipur"
    }
  ];

  return (
    <Box sx={{ py: { xs: 8, md: 12 }, bgcolor: '#fafbfc' }}>
      <Container maxWidth="lg">
        {/* Header */}
        <Box sx={{ textAlign: 'center', mb: 8 }}>
          <Typography 
            variant="overline"
            sx={{
              color: '#4338ca',
              fontWeight: 600,
              fontSize: '0.9rem',
              letterSpacing: '0.1em',
              mb: 2,
              display: 'block'
            }}
          >
            HOW WE MANAGE EVERYTHING
          </Typography>
          <Typography 
            variant="h3" 
            component="h2" 
            sx={{ 
              fontWeight: 700,
              fontSize: { xs: '2rem', md: '3rem' },
              lineHeight: 1.2,
              mb: 3,
              color: '#1e293b'
            }}
          >
            Complete Business Management for{' '}
            <Box component="span" sx={{ 
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}>
              Modern Astrologers
            </Box>
          </Typography>
          <Typography 
            variant="h6" 
            sx={{ 
              color: '#64748b',
              maxWidth: 800, 
              mx: 'auto',
              fontSize: { xs: '1.1rem', md: '1.25rem' },
              lineHeight: 1.6,
              fontWeight: 400
            }}
          >
            From client acquisition to premium branding, we handle every aspect of your astrology business 
            so you can focus on what you do best - providing transformative astrological guidance.
          </Typography>
        </Box>

        {/* Process Flow */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px' , justifyContent: 'center', alignItems: 'center', marginBottom: '64px' }}>
          {processes.map((process, index) => (
            <React.Fragment key={index} >
              <Grid item xs={12} md={4} sx={{width:'360px'}}>
                <ProcessCard elevation={0}>
                  <IconWrapper color={process.color}>
                    {process.icon}
                  </IconWrapper>
                  
                  <Typography 
                    variant="h5" 
                    component="h3"
                    sx={{ 
                      fontWeight: 600,
                      fontSize: '1.25rem',
                      lineHeight: 1.3,
                      mb: 2,
                      color: '#1e293b'
                    }}
                  >
                    {process.title}
                  </Typography>
                  
                  <Typography 
                    variant="body1" 
                    sx={{ 
                      color: '#64748b',
                      lineHeight: 1.6,
                      mb: 3,
                      flex: 1
                    }}
                  >
                    {process.description}
                  </Typography>

                  <Box sx={{ mt: 2 }}>
                    {process.features.map((feature, idx) => (
                      <Chip
                        key={idx}
                        label={feature}
                        size="small"
                        sx={{
                          mr: 1,
                          mb: 1,
                          backgroundColor: '#e0f2fe',
                          color: '#0277bd',
                          fontWeight: 500,
                          fontSize: '0.75rem'
                        }}
                      />
                    ))}
                  </Box>
                </ProcessCard>
              </Grid>
              
              {/* Arrow connector between cards */}
              {/* {index < processes.length - 1 && (
                <Grid item md={1} sx={{ display: { xs: 'none', md: 'block' } }}>
                  <ArrowConnector>
                    <ArrowIcon sx={{ color: '#cbd5e1', fontSize: 32 }} />
                  </ArrowConnector>
                </Grid>
              )} */}
            </React.Fragment>
          ))}
        </div>

        {/* Trust Section */}
        <div style={{ display: 'flex', flexDirection:'column',flexWrap: 'wrap', gap: '32px', justifyContent: 'center', alignItems: 'flex-start' , width: '100%', margin:'0 auto'}}>
          <Grid item xs={12} md={6} sx={{maxWidth: '600px', margin: '0 auto' }}>
            <Box sx={{ 
              p: 4, 
              backgroundColor: 'white', 
              borderRadius: '16px',
              border: '1px solid #e2e8f0'
            }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                <VerifiedIcon sx={{ color: '#10b981', fontSize: 32 }} />
                <Typography variant="h4" sx={{ fontWeight: 700, color: '#1e293b' }}>
                  Trusted by Experts
                </Typography>
              </Box>
              
              <Typography variant="h6" sx={{ color: '#64748b', mb: 4, lineHeight: 1.6 }}>
                Join thousands of successful astrologers who trust Jyotiq to manage their business growth 
                while maintaining the highest standards of astrological practice.
              </Typography>

              <Grid container spacing={3}>
                <Grid item xs={4}>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h4" sx={{ color: '#4338ca', fontWeight: 700 }}>
                      2000+
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#64748b' }}>
                      Active Astrologers
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={4}>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h4" sx={{ color: '#10b981', fontWeight: 700 }}>
                      99.8%
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#64748b' }}>
                      Client Satisfaction
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={4}>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h4" sx={{ color: '#f59e0b', fontWeight: 700 }}>
                      24/7
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#64748b' }}>
                      Expert Support
                    </Typography>
                  </Box>
                </Grid>
              </Grid>

              <Button
                variant="contained"
                size="large"
                sx={{
                  mt: 4,
                  backgroundColor: '#4338ca',
                  color: 'white',
                  px: 4,
                  py: 1.5,
                  borderRadius: '12px',
                  textTransform: 'none',
                  fontWeight: 600,
                  '&:hover': { backgroundColor: '#3730a3' }
                }}
              >
                Join Our Network Today
              </Button>
            </Box>
          </Grid>

          <Grid item xs={12} md={6} sx={{maxWidth: '600px', margin: '0 auto'}}>
            <Box>
              <Typography variant="h5" sx={{ fontWeight: 600, mb: 3, color: '#1e293b' }}>
                What Our Astrologers Say
              </Typography>
              
              {testimonials.map((testimonial, index) => (
                <Paper
                  key={index}
                  sx={{
                    p: 3,
                    mb: 2,
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                    backgroundColor: 'white'
                  }}
                >
                  <Box sx={{ display: 'flex', mb: 2 }}>
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <StarIcon key={i} sx={{ color: '#fbbf24', fontSize: 18 }} />
                    ))}
                  </Box>
                  
                  <Typography variant="body1" sx={{ mb: 2, color: '#374151', lineHeight: 1.5 }}>
                    "{testimonial.text}"
                  </Typography>
                  
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Avatar sx={{ width: 40, height: 40, bgcolor: '#4338ca' }}>
                      {testimonial.author.split(' ').map(n => n[0]).join('')}
                    </Avatar>
                    <Box>
                      <Typography variant="subtitle2" sx={{ fontWeight: 600, color: '#1e293b' }}>
                        {testimonial.author}
                      </Typography>
                      <Typography variant="caption" sx={{ color: '#64748b' }}>
                        {testimonial.role}
                      </Typography>
                    </Box>
                  </Box>
                </Paper>
              ))}
            </Box>
          </Grid>
        </div>
      </Container>
    </Box>
  );
};

export default BusinessManagementSection;