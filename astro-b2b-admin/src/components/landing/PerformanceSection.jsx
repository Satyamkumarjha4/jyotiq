import React from 'react';
import { Box, Container, Typography, Grid, Paper, Avatar, Chip } from '@mui/material';
import { 
  SmartToy as AgentIcon,
  Psychology as PsychologyIcon,
  TrendingUp as TrendingUpIcon,
  Star as StarIcon,
  Verified as VerifiedIcon,
  Support as SupportIcon
} from '@mui/icons-material';
import { styled } from '@mui/material/styles';

const ConversationBox = styled(Paper)(({ theme, variant }) => ({
  padding: theme.spacing(3),
  borderRadius: '16px',
  margin: theme.spacing(1, 0),
  position: 'relative',
  backgroundColor: variant === 'user' ? '#f1f5f9' : '#ffffff',
  border: variant === 'user' ? '1px solid #e2e8f0' : '1px solid #dbeafe',
  boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
  '&::before': {
    content: '""',
    position: 'absolute',
    top: 20,
    [variant === 'user' ? 'right' : 'left']: -8,
    width: 0,
    height: 0,
    borderTop: '8px solid transparent',
    borderBottom: '8px solid transparent',
    [variant === 'user' ? 'borderLeft' : 'borderRight']: variant === 'user' ? '8px solid #f1f5f9' : '8px solid #ffffff',
  }
}));

const StatCard = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(3),
  borderRadius: '12px',
  textAlign: 'center',
  border: '1px solid #e2e8f0',
  background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center'
}));

const PerformanceSection = () => {
  const conversations = [
    {
      type: 'user',
      message: "I'm worried about my career prospects this year. Can you help me understand what the stars say?",
      time: '2:30 PM'
    },
    {
      type: 'agent',
      message: "I'd be happy to help you with your career concerns! Based on your birth details, Jupiter is currently transiting through your 10th house of career, which is very auspicious. This suggests significant growth opportunities in the coming months. Would you like a detailed career reading?",
      time: '2:31 PM',
      agentName: 'Jyotiq Career Agent'
    },
    {
      type: 'user',
      message: "Yes, that would be amazing! When should I expect these opportunities?",
      time: '2:32 PM'
    },
    {
      type: 'agent',
      message: "Perfect! The most favorable period for career advancement will be between March 15th - April 30th. During this time, I recommend: 1) Networking with senior professionals, 2) Applying for leadership roles, 3) Starting new projects on Tuesdays or Thursdays. Your ruling planet suggests maximum success in technology or consulting fields.",
      time: '2:33 PM',
      agentName: 'Jyotiq Career Agent'
    }
  ];

  const stats = [
    { 
      icon: <AgentIcon sx={{ fontSize: 40, color: '#4338ca' }} />, 
      number: "24/7", 
      label: "AI Agents Available",
      description: "Always ready to help"
    },
    { 
      icon: <PsychologyIcon sx={{ fontSize: 40, color: '#10b981' }} />, 
      number: "95%", 
      label: "Query Resolution Rate",
      description: "Instant accurate responses"
    },
    { 
      icon: <TrendingUpIcon sx={{ fontSize: 40, color: '#f59e0b' }} />, 
      number: "300%", 
      label: "Revenue Increase",
      description: "Average client growth"
    },
    { 
      icon: <StarIcon sx={{ fontSize: 40, color: '#ef4444' }} />, 
      number: "4.9/5", 
      label: "Client Satisfaction",
      description: "Loved by customers"
    }
  ];

  return (
    <Box sx={{ py: { xs: 8, md: 2 }, bgcolor: 'white' }}>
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
            JYOTIQ IN ACTION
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
            10X Your Revenue with{' '}
            <Box component="span" sx={{ 
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}>
              Jyotiq Agents
            </Box>
          </Typography>
          <Typography 
            variant="h6" 
            sx={{ 
              color: '#64748b',
              maxWidth: 700, 
              mx: 'auto',
              fontSize: { xs: '1.1rem', md: '1.25rem' },
              lineHeight: 1.6,
              fontWeight: 400
            }}
          >
            See how Jyotiq AI agents respond to real astrological doubts with expert precision and empathy, 
            helping astrologers serve more clients while maintaining quality.
          </Typography>
        </Box>

        <Grid container spacing={6} alignItems="center">
          {/* Conversation Demo */}
          <Grid item xs={12} lg={6}>
            <Box sx={{ position: 'relative' , width: '50%', margin: '0 auto'}}>
              <Box sx={{ 
                mb: 3, 
                display: 'flex', 
                alignItems: 'center', 
                gap: 2,
                p: 2,
                backgroundColor: '#f8fafc',
                borderRadius: '12px'
              }}>
                <Avatar sx={{ bgcolor: '#4338ca', width: 48, height: 48 }}>
                  <AgentIcon />
                </Avatar>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 600, color: '#1e293b' }}>
                    Jyotiq Career Agent
                  </Typography>
                  <Chip 
                    label="Online" 
                    size="small" 
                    sx={{ 
                      backgroundColor: '#10b981', 
                      color: 'white',
                      fontSize: '0.75rem'
                    }} 
                  />
                </Box>
              </Box>

              <Box sx={{ maxHeight: '400px', overflowY: 'auto', pr: 1 }}>
                {conversations.map((conv, index) => (
                  <ConversationBox key={index} variant={conv.type} elevation={0}>
                    <Typography 
                      variant="body1" 
                      sx={{ 
                        mb: 1, 
                        color: conv.type === 'user' ? '#374151' : '#1e293b',
                        lineHeight: 1.5
                      }}
                    >
                      {conv.message}
                    </Typography>
                    <Typography 
                      variant="caption" 
                      sx={{ 
                        color: '#9ca3af',
                        fontSize: '0.75rem'
                      }}
                    >
                      {conv.agentName && `${conv.agentName} • `}{conv.time}
                    </Typography>
                  </ConversationBox>
                ))}
              </Box>
            </Box>
          </Grid>

          {/* Statistics */}
          <Grid item xs={12} lg={6} sx={{width:'90%' , margin:'auto'}}>
            <div style={{display: 'flex', flexWrap: 'wrap', gap: '16px', justifyContent: 'center'}}>
              {stats.map((stat, index) => (
                <Grid item xs={6} key={index}>
                  <StatCard elevation={0}>
                    <Box sx={{ mb: 2 }}>
                      {stat.icon}
                    </Box>
                    <Typography 
                      variant="h3" 
                      sx={{ 
                        fontWeight: 700, 
                        color: '#1e293b',
                        fontSize: { xs: '1.8rem', md: '2.5rem' },
                        mb: 1
                      }}
                    >
                      {stat.number}
                    </Typography>
                    <Typography 
                      variant="body1" 
                      sx={{ 
                        color: '#374151',
                        fontWeight: 600,
                        mb: 1,
                        fontSize: '0.9rem'
                      }}
                    >
                      {stat.label}
                    </Typography>
                    <Typography 
                      variant="body2" 
                      sx={{ 
                        color: '#6b7280',
                        fontSize: '0.8rem'
                      }}
                    >
                      {stat.description}
                    </Typography>
                  </StatCard>
                </Grid>
              ))}
            </div>

            {/* Trust Indicators */}
            <Box sx={{ mt: 4, p: 3, backgroundColor: '#f8fafc', borderRadius: '12px', width: '50%', margin: '20px auto' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1, mb: 2 }}>
                <VerifiedIcon sx={{ color: '#10b981', fontSize: 24 }} />
                <Typography variant="h6" sx={{ fontWeight: 600, color: '#1e293b' }}>
                  Trusted & Verified
                </Typography>
              </Box>
              <Grid container spacing={2} sx={{display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                <Grid item xs={6}>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="body2" sx={{ color: '#6b7280', mb: 1 }}>
                      Loved by Customers
                    </Typography>
                    <Box sx={{ display: 'flex', justifyContent: 'center', gap: 0.5 }}>
                      {[...Array(5)].map((_, i) => (
                        <StarIcon key={i} sx={{ color: '#fbbf24', fontSize: 18 }} />
                      ))}
                    </Box>
                  </Box>
                </Grid>
                <Grid item xs={6}>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="body2" sx={{ color: '#6b7280', mb: 1 }}>
                      Backed by Experts
                    </Typography>
                    <Box sx={{ display: 'flex', justifyContent: 'center', gap: 0.5 }}>
                      <SupportIcon sx={{ color: '#4338ca', fontSize: 18 }} />
                      <VerifiedIcon sx={{ color: '#10b981', fontSize: 18 }} />
                    </Box>
                  </Box>
                </Grid>
              </Grid>
            </Box>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};

export default PerformanceSection;