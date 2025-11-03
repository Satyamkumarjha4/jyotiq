import React from 'react';
import { Box, Container, Typography, Grid, Card, CardContent, Button } from '@mui/material';
import {
  Campaign as CampaignIcon,
  WhatsApp as WhatsAppIcon,
  SupportAgent as SupportIcon,
  CheckCircle as CheckIcon
} from '@mui/icons-material';
import { styled } from '@mui/material/styles';

const FeatureCard = styled(Card)(({ theme }) => ({
  height: '100%',
  borderRadius: '16px',
  border: '1px solid #e2e8f0',
  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
  transition: 'all 0.3s ease',
  '&:hover': {
    transform: 'translateY(-4px)',
    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
  }
}));

const IconWrapper = styled(Box)(({ theme, color }) => ({
  width: 60,
  height: 60,
  borderRadius: '12px',
  background: color || `linear-gradient(135deg, ${theme.palette.primary.light} 0%, ${theme.palette.primary.main} 100%)`,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  marginBottom: theme.spacing(2),
  color: 'white'
}));

const FeaturesSection = () => {
  const features = [
    {
      icon: <CampaignIcon sx={{ fontSize: 32 }} />,
      title: "Unlimited Client Outreach with Broadcasted Promotional Offers",
      description: "Reach unlimited astrology clients with personalized promotional campaigns that showcase your expertise and attract premium customers seeking authentic astrological guidance.",
      iconColor: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      benefits: [
        "Automated client acquisition campaigns",
        "Targeted astrology service promotions",
        "Premium consultation offers",
        "Seasonal astrological insights"
      ]
    },
    {
      icon: <WhatsAppIcon sx={{ fontSize: 32 }} />,
      title: "WhatsApp Catalogues & Instant Messaging for Seamless Marketing",
      description: "Transform client interactions with WhatsApp business tools designed for astrologers. Showcase your services, share instant predictions, and maintain ongoing client relationships effortlessly.",
      iconColor: "linear-gradient(135deg, #25D366 0%, #128C7E 100%)",
      benefits: [
        "Professional service catalogues",
        "Instant horoscope delivery",
        "Automated appointment booking",
        "Client consultation management"
      ]
    },
    {
      icon: <SupportIcon sx={{ fontSize: 32 }} />,
      title: "24/7 Customer Support with Multi-Agent Live Chat Capabilities",
      description: "Never miss a client inquiry with our AI-powered support system that handles initial consultations, schedules appointments, and provides basic astrological insights around the clock.",
      iconColor: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
      benefits: [
        "AI-powered initial consultations",
        "Automated appointment scheduling",
        "Basic astrology query handling",
        "Expert escalation system"
      ]
    }
  ];

  return (
    <Box sx={{ py: { xs: 8, md: 12 }, bgcolor: '#fafbfc' }}>
      <Container maxWidth="lg">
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
            POWERFUL FEATURES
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
            Everything Astrologers Need to{' '}
            <Box component="span" sx={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}>
              Scale Their Practice
            </Box>
          </Typography>
          <Typography
            variant="h6"
            sx={{
              color: '#64748b',
              maxWidth: 600,
              mx: 'auto',
              fontSize: { xs: '1.1rem', md: '1.25rem' },
              lineHeight: 1.6,
              fontWeight: 400
            }}
          >
            Comprehensive solutions that help astrologers reach more clients, deliver better service, and grow their business exponentially.
          </Typography>
        </Box>

        <div style={{display:"flex", flexWrap: "wrap", gap: "32px", justifyContent: "center", alignItems: "flex-start"}}>
          {features.map((feature, index) => (
            <Grid item xs={12} md={4} key={index}>
              <FeatureCard>
                <CardContent sx={{ p: 4}}>
                  <div style={{display: 'flex', justifyContent: 'flex-start', alignItems: 'center', gap: '16px', marginBottom: '16px'}}>
                    <IconWrapper color={feature.iconColor}>
                      {feature.icon}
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
                      {feature.title}
                    </Typography>

                  </div>
                  <Typography
                    variant="body1"
                    sx={{
                      color: '#64748b',
                      lineHeight: 1.6,
                      mb: 3,
                      fontSize: '1rem'
                    }}
                  >
                    {feature.description}
                  </Typography>

                  <Box sx={{ mt: 3 }}>
                    {feature.benefits.map((benefit, idx) => (
                      <Box
                        key={idx}
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          mb: 1.5
                        }}
                      >
                        <CheckIcon
                          sx={{
                            color: '#10b981',
                            fontSize: 20,
                            mr: 2,
                            flexShrink: 0
                          }}
                        />
                        <Typography
                          variant="body2"
                          sx={{
                            color: '#374151',
                            fontSize: '0.9rem',
                            fontWeight: 500
                          }}
                        >
                          {benefit}
                        </Typography>
                      </Box>
                    ))}
                  </Box>

                  <Button
                    variant="outlined"
                    sx={{
                      mt: 3,
                      borderColor: '#e2e8f0',
                      color: '#64748b',
                      textTransform: 'none',
                      fontWeight: 600,
                      '&:hover': {
                        borderColor: '#4338ca',
                        color: '#4338ca',
                        backgroundColor: 'rgba(67, 56, 202, 0.05)'
                      }
                    }}
                  >
                    Learn More
                  </Button>
                </CardContent>
              </FeatureCard>
            </Grid>
          ))}
        </div>
      </Container>
    </Box>
  );
};

export default FeaturesSection;