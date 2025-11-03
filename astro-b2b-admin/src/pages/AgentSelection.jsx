import React, { useState } from 'react';
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Avatar,
  Button,
  Box,
  Chip,
  Rating,
  Paper,
  Divider,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material';
import {
  Psychology as PsychologyIcon,
  Favorite as LoveIcon,
  Work as CareerIcon,
  HealthAndSafety as HealthIcon,
  Schedule as ScheduleIcon,
  AccountBalance as FinanceIcon,
  School as EducationIcon,
  Chat as ChatIcon,
  Info as InfoIcon,
  Star as StarIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

const AgentSelection = () => {
  const navigate = useNavigate();
  const [selectedAgent, setSelectedAgent] = useState(null);
  const [infoDialogOpen, setInfoDialogOpen] = useState(false);

  const astroAgents = [
    {
      id: 'general',
      name: 'General Astrologer',
      icon: <PsychologyIcon />,
      color: 'primary',
      specialty: 'Comprehensive Analysis',
      description: 'Expert in all aspects of Vedic astrology with deep knowledge of planetary influences, dashas, and general life guidance.',
      expertise: ['Birth Chart Analysis', 'Planetary Periods', 'General Predictions', 'Life Guidance'],
      experience: '15+ years',
      rating: 4.8,
      totalConsultations: 2500,
      languages: ['English', 'Hindi'],
      specialFeatures: ['Comprehensive Reports', 'Detailed Explanations', 'Multiple Chart Analysis']
    },
    {
      id: 'marriage',
      name: 'Marriage & Relationship Expert',
      icon: <LoveIcon />,
      color: 'secondary',
      specialty: 'Love & Marriage',
      description: 'Specialized in marriage timing, compatibility analysis, and relationship guidance using advanced Vedic techniques.',
      expertise: ['Marriage Timing', 'Compatibility Analysis', 'Relationship Issues', 'Venus Analysis'],
      experience: '12+ years',
      rating: 4.9,
      totalConsultations: 1800,
      languages: ['English', 'Hindi', 'Tamil'],
      specialFeatures: ['Guna Milan', 'Mangal Dosha Analysis', 'D-9 Chart Expertise']
    },
    {
      id: 'career',
      name: 'Career & Success Advisor',
      icon: <CareerIcon />,
      color: 'success',
      specialty: 'Professional Growth',
      description: 'Expert in career guidance, business ventures, and professional success through astrological insights.',
      expertise: ['Career Timing', 'Business Analysis', 'Professional Growth', '10th House Analysis'],
      experience: '10+ years',
      rating: 4.7,
      totalConsultations: 1200,
      languages: ['English', 'Hindi'],
      specialFeatures: ['D-10 Chart Analysis', 'Success Timing', 'Business Partnerships']
    },
    {
      id: 'health',
      name: 'Health & Wellness Consultant',
      icon: <HealthIcon />,
      color: 'error',
      specialty: 'Health & Longevity',
      description: 'Specialized in health predictions, disease analysis, and wellness guidance through medical astrology.',
      expertise: ['Health Predictions', 'Disease Analysis', 'Wellness Timing', '6th House Analysis'],
      experience: '8+ years',
      rating: 4.6,
      totalConsultations: 900,
      languages: ['English', 'Hindi'],
      specialFeatures: ['Medical Astrology', 'Ayurvedic Guidance', 'Prevention Timing']
    },
    {
      id: 'timing',
      name: 'Timing & Muhurat Specialist',
      icon: <ScheduleIcon />,
      color: 'warning',
      specialty: 'Auspicious Timing',
      description: 'Expert in finding the most auspicious times for important life events and decisions.',
      expertise: ['Muhurat Selection', 'Electional Astrology', 'Event Timing', 'Panchang Analysis'],
      experience: '11+ years',
      rating: 4.8,
      totalConsultations: 1500,
      languages: ['English', 'Hindi', 'Sanskrit'],
      specialFeatures: ['Precise Timing', 'Custom Muhurats', 'Panchang Expertise']
    },
    {
      id: 'finance',
      name: 'Wealth & Finance Advisor',
      icon: <FinanceIcon />,
      color: 'info',
      specialty: 'Financial Prosperity',
      description: 'Specialized in wealth creation, investment timing, and financial stability through astrological guidance.',
      expertise: ['Wealth Analysis', 'Investment Timing', 'Financial Stability', '2nd & 11th House'],
      experience: '9+ years',
      rating: 4.5,
      totalConsultations: 800,
      languages: ['English', 'Hindi'],
      specialFeatures: ['Investment Guidance', 'Wealth Timing', 'Financial Planning']
    }
  ];

  const handleStartChat = (agent) => {
    // Navigate to chat with selected agent
    navigate('/chat', { state: { selectedAgent: agent.id } });
  };

  const handleShowInfo = (agent) => {
    setSelectedAgent(agent);
    setInfoDialogOpen(true);
  };

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Paper sx={{ p: 3, mb: 3, textAlign: 'center' }}>
        <Typography variant="h4" gutterBottom>
          Choose Your AI Astrology Expert
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Each AI agent is specialized in different areas of Vedic astrology and has access to your complete astrological profile
        </Typography>
      </Paper>

      {/* Agents Grid */}
      <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap' ,alignItems:'center' , gap: '20px'}}>
        {astroAgents.map((agent) => (
          <Grid item xs={12} md={6} lg={4} key={agent.id} width={'400px'}>
            <Card 
              sx={{ 
                height: '100%', 
                display: 'flex', 
                flexDirection: 'column',
                transition: 'transform 0.2s, box-shadow 0.2s',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: 4
                }
              }}
            >
              <CardContent sx={{ flexGrow: 1 }}>
                {/* Agent Header */}
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Avatar 
                    sx={{ 
                      bgcolor: `${agent.color}.main`, 
                      width: 56, 
                      height: 56, 
                      mr: 2 
                    }}
                  >
                    {agent.icon}
                  </Avatar>
                  <Box sx={{ flexGrow: 1 }}>
                    <Typography variant="h6" gutterBottom>
                      {agent.name}
                    </Typography>
                    <Chip 
                      label={agent.specialty} 
                      color={agent.color} 
                      size="small" 
                    />
                  </Box>
                  <IconButton onClick={() => handleShowInfo(agent)}>
                    <InfoIcon />
                  </IconButton>
                </Box>

                {/* Rating and Stats */}
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Rating value={agent.rating} precision={0.1} readOnly size="small" />
                  <Typography variant="body2" sx={{ ml: 1 }}>
                    {agent.rating}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ ml: 1 }}>
                    ({agent.totalConsultations} consultations)
                  </Typography>
                </Box>

                {/* Description */}
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  {agent.description}
                </Typography>

                {/* Expertise Tags */}
                <Box sx={{ mb: 2 }}>
                  <Typography variant="caption" color="text.secondary">
                    Expertise:
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 0.5 }}>
                    {agent.expertise.slice(0, 3).map((skill, index) => (
                      <Chip
                        key={index}
                        label={skill}
                        size="small"
                        variant="outlined"
                        color={agent.color}
                      />
                    ))}
                    {agent.expertise.length > 3 && (
                      <Chip
                        label={`+${agent.expertise.length - 3} more`}
                        size="small"
                        variant="outlined"
                        color="default"
                      />
                    )}
                  </Box>
                </Box>

                {/* Experience */}
                <Typography variant="body2" sx={{ mb: 1 }}>
                  <strong>Experience:</strong> {agent.experience}
                </Typography>

                {/* Languages */}
                <Typography variant="body2" color="text.secondary">
                  <strong>Languages:</strong> {agent.languages.join(', ')}
                </Typography>
              </CardContent>

              {/* Action Button */}
              <Box sx={{ p: 2, pt: 0 }}>
                <Button
                  fullWidth
                  variant="contained"
                  color={agent.color}
                  startIcon={<ChatIcon />}
                  onClick={() => handleStartChat(agent)}
                  sx={{ py: 1.5 }}
                >
                  Start Consultation
                </Button>
              </Box>
            </Card>
          </Grid>
        ))}
      </div>

      {/* Agent Info Dialog */}
      <Dialog 
        open={infoDialogOpen} 
        onClose={() => setInfoDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        {selectedAgent && (
          <>
            <DialogTitle>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Avatar 
                  sx={{ 
                    bgcolor: `${selectedAgent.color}.main`, 
                    width: 48, 
                    height: 48, 
                    mr: 2 
                  }}
                >
                  {selectedAgent.icon}
                </Avatar>
                <Box>
                  <Typography variant="h6">
                    {selectedAgent.name}
                  </Typography>
                  <Chip 
                    label={selectedAgent.specialty} 
                    color={selectedAgent.color} 
                    size="small" 
                  />
                </Box>
              </Box>
            </DialogTitle>
            
            <DialogContent>
              <Box sx={{ mb: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Rating value={selectedAgent.rating} precision={0.1} readOnly />
                  <Typography sx={{ ml: 1 }}>
                    {selectedAgent.rating} ({selectedAgent.totalConsultations} consultations)
                  </Typography>
                </Box>
                
                <Typography variant="body1" sx={{ mb: 2 }}>
                  {selectedAgent.description}
                </Typography>
              </Box>

              <Divider sx={{ mb: 2 }} />

              <Box sx={{ mb: 2 }}>
                <Typography variant="subtitle1" gutterBottom>
                  <StarIcon sx={{ verticalAlign: 'middle', mr: 1 }} />
                  Core Expertise
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  {selectedAgent.expertise.map((skill, index) => (
                    <Chip
                      key={index}
                      label={skill}
                      color={selectedAgent.color}
                      variant="outlined"
                    />
                  ))}
                </Box>
              </Box>

              <Box sx={{ mb: 2 }}>
                <Typography variant="subtitle1" gutterBottom>
                  Special Features
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  {selectedAgent.specialFeatures.map((feature, index) => (
                    <Chip
                      key={index}
                      label={feature}
                      color="primary"
                      variant="outlined"
                      size="small"
                    />
                  ))}
                </Box>
              </Box>

              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Typography variant="body2">
                    <strong>Experience:</strong> {selectedAgent.experience}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2">
                    <strong>Languages:</strong> {selectedAgent.languages.join(', ')}
                  </Typography>
                </Grid>
              </Grid>
            </DialogContent>

            <DialogActions>
              <Button onClick={() => setInfoDialogOpen(false)}>
                Close
              </Button>
              <Button 
                variant="contained"
                onClick={() => {
                  setInfoDialogOpen(false);
                  handleStartChat(selectedAgent);
                }}
              >
                Start Consultation
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  );
};

export default AgentSelection;
