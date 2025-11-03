import React from 'react';
import { 
  Box, 
  Container, 
  Typography, 
  Button, 
  Grid, 
  Paper,
  Avatar,
  Chip
} from '@mui/material';
import { 
  AutoAwesome as AutoAwesomeIcon,
  CalendarMonth as CalendarIcon,
  TrendingUp as TrendingUpIcon,
  Speed as SpeedIcon,
  Support as SupportIcon,
  Security as SecurityIcon
} from '@mui/icons-material';
import { styled } from '@mui/material/styles';

const CTAContainer = styled(Box)(({ theme }) => ({
  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  position: 'relative',
  overflow: 'hidden',
  '&::before': {
    content: '""',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'radial-gradient(circle at 20% 80%, rgba(255,255,255,0.1) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(255,255,255,0.1) 0%, transparent 50%)',
  }
}));

const FeatureChip = styled(Chip)(({ theme }) => ({
  backgroundColor: 'rgba(255, 255, 255, 0.15)',
  color: 'white',
  border: '1px solid rgba(255, 255, 255, 0.2)',
  backdropFilter: 'blur(10px)',
  fontWeight: 500,
  '&:hover': {
    backgroundColor: 'rgba(255, 255, 255, 0.25)'
  }
}));

const StatBox = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(2, 1.5),
  [theme.breakpoints.up('md')]: {
    padding: theme.spacing(3, 2),
  },
  borderRadius: '12px',
  [theme.breakpoints.up('md')]: {
    borderRadius: '16px',
  },
  background: 'rgba(255, 255, 255, 0.1)',
  backdropFilter: 'blur(10px)',
  border: '1px solid rgba(255, 255, 255, 0.2)',
  textAlign: 'center',
  color: 'white',
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center'
}));

const CTASection = ({ onContactClick, onDemoClick }) => {
  const quickFeatures = [
    { icon: <SpeedIcon />, label: "5-Minute Setup" },
    { icon: <TrendingUpIcon />, label: "Instant ROI" },
    { icon: <SupportIcon />, label: "24/7 Support" },
    { icon: <SecurityIcon />, label: "100% Secure" }
  ];

  const keyStats = [
    { number: "2000+", label: "Astrologers", subtext: "Already Growing" },
    { number: "300%", label: "Revenue Boost", subtext: "Average Increase" },
    { number: "99.9%", label: "Uptime", subtext: "Guaranteed" }
  ];

  return (
    <CTAContainer sx={{ py: { xs: 6, md: 10 } }}>
      <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 2 }}>
        <Grid container spacing={{ xs: 4, md: 6 }} alignItems="center" sx={{display:'flex', justifyContent: 'center'
        }}>
          {/* Main CTA Content */}
          <Grid item xs={12} md={7}>
            <Box>
              <Typography 
                variant="h2" 
                component="h2" 
                sx={{ 
                  fontWeight: 700,
                  fontSize: { xs: '2rem', sm: '2.5rem', md: '3.2rem' },
                  lineHeight: { xs: 1.2, md: 1.1 },
                  mb: 3,
                  color: 'white',
                  textAlign: { xs: 'center', md: 'left' }
                }}
              >
                Ready to Transform Your 
                <Box component="span" sx={{ 
                  display: 'block',
                  background: 'linear-gradient(45deg, #FFD700, #FFA500)',
                  backgroundClip: 'text',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  fontWeight: 800,
                  mt: { xs: 0.5, md: 1 }
                }}>
                  Astrology Business?
                </Box>
              </Typography>
              
              <Typography 
                variant="h6" 
                sx={{ 
                  color: 'rgba(255, 255, 255, 0.9)',
                  fontSize: { xs: '1rem', sm: '1.1rem', md: '1.25rem' },
                  lineHeight: 1.6,
                  mb: 4,
                  maxWidth: { xs: '100%', md: '90%' },
                  textAlign: { xs: 'center', md: 'left' }
                }}
              >
                Join thousands of astrology professionals who trust Jyotiq to deliver 
                exceptional client experiences while growing their business exponentially.
              </Typography>

              {/* Quick Features */}
              <Box sx={{ 
                display: 'flex', 
                flexWrap: 'wrap',
                 justifyContent: 'center', 
                gap: { xs: 1.5, md: 2 }, 
                mb: 4,
                justifyContent: { xs: 'center', md: 'flex-start' }
              }}>
                {quickFeatures.map((feature, index) => (
                  <FeatureChip
                    key={index}
                    icon={feature.icon}
                    label={feature.label}
                    size="medium"
                  />
                ))}
              </Box>

              {/* CTA Buttons */}
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: { xs: 'column', sm: 'row' },
                  gap: { xs: 2, md: 3 },
                  mb: 4,
                  justifyContent: { xs: 'center', md: 'flex-start' },
                  alignItems: 'center'
                }}
              >
                <Button
                  variant="contained"
                  size="large"
                  startIcon={<AutoAwesomeIcon />}
                  onClick={onContactClick}
                  sx={{ 
                    backgroundColor: '#FFD700',
                    color: '#1e293b',
                    px: { xs: 4, sm: 6 },
                    py: 2,
                    fontSize: { xs: '1rem', sm: '1.1rem' },
                    fontWeight: 700,
                    borderRadius: '12px',
                    boxShadow: '0 8px 25px rgba(255, 215, 0, 0.4)',
                    textTransform: 'none',
                    minWidth: { xs: '100%', sm: 200 },
                    '&:hover': { 
                      backgroundColor: '#FFA500',
                      transform: 'translateY(-2px)',
                      boxShadow: '0 12px 35px rgba(255, 215, 0, 0.6)'
                    },
                    transition: 'all 0.3s ease'
                  }}
                >
                  Start Free Today
                </Button>
                <Button
                  variant="outlined"
                  size="large"
                  startIcon={<CalendarIcon />}
                  onClick={onDemoClick}
                  sx={{ 
                    borderColor: 'white',
                    color: 'white',
                    px: { xs: 4, sm: 6 },
                    py: 2,
                    fontSize: { xs: '1rem', sm: '1.1rem' },
                    fontWeight: 600,
                    borderRadius: '12px',
                    borderWidth: 2,
                    textTransform: 'none',
                    minWidth: { xs: '100%', sm: 200 },
                    '&:hover': { 
                      borderColor: 'white',
                      backgroundColor: 'rgba(255, 255, 255, 0.1)',
                      transform: 'translateY(-2px)'
                    },
                    transition: 'all 0.3s ease'
                  }}
                >
                  Book Demo Call
                </Button>
              </Box>

              <Typography 
                variant="body2" 
                sx={{ 
                  color: 'rgba(255, 255, 255, 0.7)',
                  fontSize: { xs: '0.85rem', md: '0.9rem' },
                  textAlign: { xs: 'center', md: 'left' }
                }}
              >
                ⭐ No credit card required • 30-day free trial • Cancel anytime
              </Typography>
            </Box>
          </Grid>

          {/* Stats Section */}
          <Grid item xs={12} md={5}>
            <Box sx={{ mt: { xs: 4, md: 0 } }}>
              <Typography 
                variant="h5" 
                sx={{ 
                  color: 'white', 
                  fontWeight: 600, 
                  mb: 3, 
                  textAlign: 'center'
                }}
              >
                Trusted by Industry Leaders
              </Typography>
              
              <Grid container spacing={{ xs: 2, md: 3 }}>
                {keyStats.map((stat, index) => (
                  <Grid item xs={4} key={index}>
                    <StatBox>
                      <Typography 
                        variant="h3" 
                        sx={{ 
                          fontWeight: 700, 
                          fontSize: { xs: '1.2rem', sm: '1.5rem', md: '2rem' },
                          mb: 1
                        }}
                      >
                        {stat.number}
                      </Typography>
                      <Typography 
                        variant="body1" 
                        sx={{ 
                          fontWeight: 600, 
                          fontSize: { xs: '0.75rem', sm: '0.8rem', md: '0.9rem' },
                          mb: 0.5
                        }}
                      >
                        {stat.label}
                      </Typography>
                      <Typography 
                        variant="caption" 
                        sx={{ 
                          opacity: 0.8,
                          fontSize: { xs: '0.65rem', sm: '0.7rem', md: '0.75rem' }
                        }}
                      >
                        {stat.subtext}
                      </Typography>
                    </StatBox>
                  </Grid>
                ))}
              </Grid>

              {/* Testimonial Avatar Row */}
              <Box sx={{ mt: 4, textAlign: 'center' }}>
                <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
                  {['RS', 'PN', 'VS', 'AM', 'SK'].map((initials, index) => (
                    <Avatar 
                      key={index}
                      sx={{ 
                        width: { xs: 40, md: 48 }, 
                        height: { xs: 40, md: 48 }, 
                        ml: index > 0 ? -1 : 0,
                        border: '3px solid white',
                        bgcolor: index % 2 === 0 ? '#4338ca' : '#10b981',
                        fontSize: { xs: '0.8rem', md: '0.9rem' },
                        fontWeight: 600,
                        zIndex: 5 - index
                      }}
                    >
                      {initials}
                    </Avatar>
                  ))}
                </Box>
                <Typography 
                  variant="body2" 
                  sx={{ 
                    color: 'rgba(255, 255, 255, 0.9)',
                    fontWeight: 500,
                    fontSize: { xs: '0.85rem', md: '0.9rem' }
                  }}
                >
                  Join 2000+ successful astrologers growing their practice with Jyotiq
                </Typography>
              </Box>
            </Box>
          </Grid>
        </Grid>
      </Container>
    </CTAContainer>
  );
};

export default CTASection;