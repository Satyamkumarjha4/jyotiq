import React from 'react';
import { Box, Container, Typography, Button, Chip } from '@mui/material';
import { AutoAwesome as AutoAwesomeIcon, CalendarMonth as CalendarIcon } from '@mui/icons-material';
import RotatingHeading from './RotatingHeading';

const HeroSection = ({ onContactClick, onDemoClick }) => {
  return (
    <Box
      sx={{
        background: 'linear-gradient(135deg, #f8faff 0%, #ffffff 50%, #f0f9ff 100%)',
        py: { xs: 8, md: 12 },
        position: 'relative',
        overflow: 'hidden',
        minHeight: '90vh',
        display: 'flex',
        alignItems: 'center',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'radial-gradient(circle at 30% 20%, rgba(99, 102, 241, 0.05) 0%, transparent 50%), radial-gradient(circle at 70% 80%, rgba(59, 130, 246, 0.05) 0%, transparent 50%)',
        }
      }}
    >
      <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 2 }}>
        {/* Trust Badge */}
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <Chip
            label="#1 in Astrology Business Making & Prediction Agents"
            sx={{
              backgroundColor: '#e0f2fe',
              color: '#0277bd',
              fontWeight: 600,
              fontSize: '0.9rem',
              px: 3,
              py: 1,
              border: '1px solid #81d4fa',
              borderRadius: '20px'
            }}
          />
        </Box>

        {/* Rotating Heading */}
        <RotatingHeading />

        {/* Subtitle */}
        <Box sx={{ textAlign: 'center', mb: 6 }}>
          <Typography 
            variant="h5" 
            sx={{ 
              color: '#64748b',
              fontWeight: 400,
              fontSize: { xs: '1.2rem', sm: '1.5rem', md: '1.8rem' },
              lineHeight: 1.5,
              mb: 3,
              maxWidth: 800,
              mx: 'auto'
            }}
          >
            A Captivating Platform for Effortless Astrology Marketing!
          </Typography>
          
          <Typography 
            variant="h6" 
            sx={{ 
              color: '#94a3b8',
              fontWeight: 400,
              fontSize: { xs: '1rem', sm: '1.1rem', md: '1.25rem' },
              lineHeight: 1.6,
              mb: 4,
              maxWidth: 900,
              mx: 'auto',
              px: { xs: 2, md: 0 }
            }}
          >
            We offer comprehensive solutions that unlock the full potential of your WhatsApp & SMS business for astrologers, 
            enabling seamless client outreach and reliable predictions backed by expert knowledge.
          </Typography>
        </Box>

        {/* CTA Buttons */}
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            gap: 3,
            justifyContent: 'center',
            alignItems: 'center',
            mb: 8
          }}
        >
          <Button
            variant="contained"
            size="large"
            startIcon={<AutoAwesomeIcon />}
            onClick={onContactClick}
            sx={{ 
              backgroundColor: '#4338ca',
              color: 'white',
              px: { xs: 4, sm: 6 },
              py: { xs: 1.5, sm: 2 },
              fontSize: { xs: '1rem', sm: '1.1rem' },
              fontWeight: 600,
              borderRadius: '12px',
              boxShadow: '0 10px 25px rgba(67, 56, 202, 0.3)',
              textTransform: 'none',
              '&:hover': { 
                backgroundColor: '#3730a3',
                transform: 'translateY(-2px)',
                boxShadow: '0 15px 35px rgba(67, 56, 202, 0.4)'
              },
              transition: 'all 0.3s ease'
            }}
          >
            Start Your Business Transformation
          </Button>
          <Button
            variant="outlined"
            size="large"
            startIcon={<CalendarIcon />}
            onClick={onDemoClick}
            sx={{ 
              borderColor: '#4338ca',
              color: '#4338ca',
              px: { xs: 4, sm: 6 },
              py: { xs: 1.5, sm: 2 },
              fontSize: { xs: '1rem', sm: '1.1rem' },
              fontWeight: 600,
              borderRadius: '12px',
              borderWidth: 2,
              textTransform: 'none',
              '&:hover': { 
                borderColor: '#4338ca',
                backgroundColor: 'rgba(67, 56, 202, 0.05)',
                transform: 'translateY(-2px)'
              },
              transition: 'all 0.3s ease'
            }}
          >
            Schedule Demo Call
          </Button>
        </Box>

        {/* Trust Indicators */}
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            gap: { xs: 3, sm: 6 },
            justifyContent: 'center',
            alignItems: 'center',
            flexWrap: 'wrap'
          }}
        >
          {[
            { number: "2000+", label: "Astrologers Served" },
            { number: "100K+", label: "Predictions Generated" },
            { number: "99.9%", label: "Uptime Guarantee" },
            { number: "24/7", label: "Expert Support" }
          ].map((stat, index) => (
            <Box key={index} sx={{ textAlign: 'center' }}>
              <Typography 
                variant="h4" 
                sx={{ 
                  color: '#4338ca', 
                  fontWeight: 700, 
                  mb: 0.5,
                  fontSize: { xs: '1.8rem', md: '2.5rem' }
                }}
              >
                {stat.number}
              </Typography>
              <Typography 
                variant="body2" 
                sx={{ 
                  color: '#64748b',
                  fontSize: { xs: '0.9rem', md: '1rem' },
                  fontWeight: 500
                }}
              >
                {stat.label}
              </Typography>
            </Box>
          ))}
        </Box>
      </Container>
    </Box>
  );
};

export default HeroSection;