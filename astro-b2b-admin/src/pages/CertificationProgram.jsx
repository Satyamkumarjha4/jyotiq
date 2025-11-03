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
  Stepper,
  Step,
  StepLabel,
  StepContent
} from '@mui/material';
import {
  School,
  EmojiEvents,
  MenuBook,
  Verified,
  CheckCircle,
  ArrowForward,
  Group,
  Psychology,
  Star,
  CardMembership,
  Assignment,
  Timeline
} from '@mui/icons-material';
import Navigation from '../components/shared/Navigation';

const CertificationProgramPage = () => {
  const programs = [
    {
      icon: <School />,
      title: "Certified Vedic Astrologer",
      duration: "6 months",
      level: "Beginner to Advanced",
      description: "Comprehensive training in Vedic astrology principles, chart interpretation, and predictive techniques",
      topics: [
        "Fundamentals of Jyotish",
        "Birth chart analysis",
        "Dasha systems (Vimshottari, Yogini)",
        "Transit predictions",
        "Remedial measures"
      ],
      color: '#1976d2'
    },
    {
      icon: <Psychology />,
      title: "AI-Assisted Astrology Specialist",
      duration: "3 months",
      level: "Intermediate",
      description: "Learn to leverage AI tools and platforms for enhanced astrological consultations and business growth",
      topics: [
        "AI agent training and customization",
        "Framework development",
        "Automated client management",
        "Digital marketing for astrologers",
        "Platform integration"
      ],
      color: '#7b1fa2'
    },
    {
      icon: <CardMembership />,
      title: "Professional Practice Management",
      duration: "2 months",
      level: "All Levels",
      description: "Business skills and ethical practices for running a successful astrology consultation practice",
      topics: [
        "Client relationship management",
        "Ethical consultation practices",
        "Pricing and packaging services",
        "Marketing and branding",
        "Legal and compliance"
      ],
      color: '#f57c00'
    }
  ];

  const certificationSteps = [
    {
      label: "Enroll in Program",
      description: "Choose your certification program and complete registration"
    },
    {
      label: "Complete Coursework",
      description: "Access video lectures, reading materials, and practice assignments"
    },
    {
      label: "Practical Training",
      description: "Work on real case studies and receive mentorship from experienced astrologers"
    },
    {
      label: "Pass Assessment",
      description: "Complete comprehensive exam covering theoretical and practical knowledge"
    },
    {
      label: "Receive Certification",
      description: "Get your official certificate and join our professional network"
    }
  ];

  const benefits = [
    "Recognized certification from industry experts",
    "Lifetime access to course materials",
    "1-on-1 mentorship sessions",
    "Access to exclusive astrologer community",
    "Job placement assistance",
    "Continuing education credits",
    "Free platform subscription (6 months)",
    "Professional profile listing"
  ];

  const instructors = [
    {
      name: "Dr. Rajesh Sharma",
      title: "Vedic Astrology Expert",
      experience: "25+ years",
      specialty: "Predictive astrology & remedial measures"
    },
    {
      name: "Priya Desai",
      title: "AI & Technology Specialist",
      experience: "10+ years",
      specialty: "Digital transformation for astrologers"
    },
    {
      name: "Vikram Patel",
      title: "Business Coach",
      experience: "15+ years",
      specialty: "Practice management & growth strategies"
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
                label="Professional Development"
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
                Get Certified as a Professional Astrologer
              </Typography>
              <Typography
                variant="h5"
                sx={{
                  mb: 4,
                  opacity: 0.95,
                  lineHeight: 1.6
                }}
              >
                Earn recognized certifications from experienced astrologers and technology experts.
                Enhance your credibility, expand your knowledge, and grow your practice.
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
                  Explore Programs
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
                  Download Brochure
                </Button>
              </Box>
            </Grid>
            <Grid item xs={12} md={5}>
              <Box sx={{ textAlign: 'center' }}>
                <EmojiEvents sx={{ fontSize: { xs: '8rem', md: '12rem' }, opacity: 0.3 }} />
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Certification Programs */}
      <Container maxWidth="lg" sx={{ py: { xs: 8, md: 12 } }}>
        <Typography variant="h3" align="center" sx={{ fontWeight: 700, mb: 2 }}>
          Our Certification Programs
        </Typography>
        <Typography variant="h6" align="center" color="text.secondary" sx={{ mb: 6, maxWidth: '800px', mx: 'auto' }}>
          Choose from comprehensive programs designed to take your astrological expertise
          and professional practice to the next level.
        </Typography>

        <div style={{ maxWidth: '90%', margin: '0 auto', display: 'flex', gap: '40px', flexWrap: 'wrap', justifyContent: 'center' }}>
          {programs.map((program, index) => (
            <Grid item xs={12} md={4} key={index}>
              <Card sx={{ height: '100%', '&:hover': { boxShadow: 8 } }}>
                <CardContent sx={{ p: 3 }}>
                  <Avatar sx={{ bgcolor: program.color, width: 64, height: 64, mb: 2 }}>
                    {React.cloneElement(program.icon, { sx: { fontSize: '2rem' } })}
                  </Avatar>

                  <Typography variant="h5" sx={{ fontWeight: 600, mb: 2 }}>
                    {program.title}
                  </Typography>

                  <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                    <Chip label={program.duration} size="small" color="primary" variant="outlined" />
                    <Chip label={program.level} size="small" color="secondary" variant="outlined" />
                  </Box>

                  <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                    {program.description}
                  </Typography>

                  <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
                    Key Topics:
                  </Typography>
                  <List dense sx={{ mb: 2 }}>
                    {program.topics.map((topic, idx) => (
                      <ListItem key={idx} sx={{ px: 0, py: 0.25 }}>
                        <ListItemIcon sx={{ minWidth: 28 }}>
                          <CheckCircle sx={{ fontSize: '1rem', color: program.color }} />
                        </ListItemIcon>
                        <ListItemText
                          primary={topic}
                          primaryTypographyProps={{ variant: 'body2' }}
                        />
                      </ListItem>
                    ))}
                  </List>

                  <Button
                    variant="contained"
                    fullWidth
                    sx={{
                      bgcolor: program.color,
                      '&:hover': { bgcolor: program.color, opacity: 0.9 }
                    }}
                  >
                    Learn More
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </div>
      </Container>

      {/* Certification Process */}
      <Box sx={{ bgcolor: '#f8fafc', py: { xs: 8, md: 12 } }}>
        <div style={{ maxWidth: '90%', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '40px', flexWrap: 'wrap', justifyContent: 'center' }}>
          <Typography variant="h4" align="center" sx={{ fontWeight: 700, mb: 6 }}>
            Simple Certification Process
          </Typography>
          <div style={{ display: 'flex', justifyContent: 'center' }}>


            <Stepper activeStep={-1} orientation="vertical">
              {certificationSteps.map((step, index) => (
                <Step key={index} active>
                  <StepLabel
                    StepIconComponent={() => (
                      <Avatar sx={{ bgcolor: '#667eea', width: 40, height: 40 }}>
                        {index + 1}
                      </Avatar>
                    )}
                  >
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                      {step.label}
                    </Typography>
                  </StepLabel>
                  <StepContent>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      {step.description}
                    </Typography>
                  </StepContent>
                </Step>
              ))}
            </Stepper>
          </div>
          <div style={{ maxWidth: '90%', margin: '0 auto', display: 'flex', gap: '40px', flexWrap: 'wrap', justifyContent: 'center' }}>
          <Paper sx={{ mt: 4, p: 4, bgcolor: '#e8eaf6', border: '2px solid #667eea' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
              <Verified sx={{ color: '#667eea', fontSize: '2rem' }} />
              <Typography variant="h6" sx={{ fontWeight: 600, color: '#667eea' }}>
                Industry-Recognized Certification
              </Typography>
            </Box>
            <Typography variant="body2" color="text.secondary">
              Our certifications are recognized by leading astrological associations and can be
              displayed on your professional profiles, website, and marketing materials.
            </Typography>
          </Paper>
          </div>
        </div>
      </Box>

      {/* Benefits */}
      <Container maxWidth="lg" sx={{ py: { xs: 8, md: 12 } }}>
        <div style={{ maxWidth: '90%', margin: '0 auto', display: 'flex', gap: '40px', flexWrap: 'wrap', justifyContent: 'center' }}>
          <Grid item xs={12} md={6}>
            <Typography variant="h4" sx={{ fontWeight: 700, mb: 3 }}>
              Why Get Certified With Us?
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
              Our certification programs combine traditional astrological wisdom with modern
              technology and business practices, preparing you for success in today's market.
            </Typography>

            <List>
              {benefits.map((benefit, index) => (
                <ListItem key={index} sx={{ px: 0, py: 0.5 }}>
                  <ListItemIcon sx={{ minWidth: 36 }}>
                    <CheckCircle sx={{ color: '#667eea' }} />
                  </ListItemIcon>
                  <ListItemText primary={benefit} />
                </ListItem>
              ))}
            </List>
          </Grid>

          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 4, bgcolor: '#f3f4f6' }}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
                Student Success Stories
              </Typography>

              <Box sx={{ mb: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                  <Avatar sx={{ bgcolor: '#667eea' }}>S</Avatar>
                  <Box>
                    <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                      Sneha Reddy
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Certified Vedic Astrologer
                    </Typography>
                  </Box>
                </Box>
                <Typography variant="body2" color="text.secondary">
                  "The certification program transformed my practice. I now serve 3x more clients
                  with the AI tools and frameworks I learned."
                </Typography>
              </Box>

              <Box sx={{ mb: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                  <Avatar sx={{ bgcolor: '#7b1fa2' }}>A</Avatar>
                  <Box>
                    <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                      Arun Kumar
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      AI-Assisted Specialist
                    </Typography>
                  </Box>
                </Box>
                <Typography variant="body2" color="text.secondary">
                  "The practical training and mentorship were invaluable. I launched my online
                  consultation business within 2 months of completing the program."
                </Typography>
              </Box>

              <Box sx={{ display: 'flex', gap: 2, mt: 4 }}>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h4" sx={{ fontWeight: 700, color: '#667eea' }}>
                    500+
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Certified
                  </Typography>
                </Box>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h4" sx={{ fontWeight: 700, color: '#667eea' }}>
                    4.8
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Avg Rating
                  </Typography>
                </Box>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h4" sx={{ fontWeight: 700, color: '#667eea' }}>
                    95%
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Success Rate
                  </Typography>
                </Box>
              </Box>
            </Paper>
          </Grid>
        </div>
      </Container>

      {/* Instructors */}
      <Box sx={{ bgcolor: '#1e293b', color: 'white', py: { xs: 8, md: 12 } }}>
        <Container maxWidth="lg">
          <Typography variant="h4" align="center" sx={{ fontWeight: 700, mb: 2 }}>
            Learn from Industry Experts
          </Typography>
          <Typography variant="body1" align="center" sx={{ mb: 6, opacity: 0.9, maxWidth: '700px', mx: 'auto' }}>
            Our instructors are seasoned professionals with decades of combined experience in
            astrology, technology, and business.
          </Typography>

          <div style={{ maxWidth: '90%', margin: '0 auto', display: 'flex', gap: '40px', flexWrap: 'wrap', justifyContent: 'center' }}>
            {instructors.map((instructor, index) => (
              <Grid item xs={12} md={4} key={index}>
                <Paper sx={{ p: 3, textAlign: 'center', height: '100%' }}>
                  <Avatar
                    sx={{
                      width: 100,
                      height: 100,
                      mx: 'auto',
                      mb: 2,
                      bgcolor: '#667eea',
                      fontSize: '2.5rem'
                    }}
                  >
                    {instructor.name.charAt(0)}
                  </Avatar>
                  <Typography variant="h6" sx={{ fontWeight: 600, mb: 0.5 }}>
                    {instructor.name}
                  </Typography>
                  <Typography variant="body2" color="primary" sx={{ mb: 1 }}>
                    {instructor.title}
                  </Typography>
                  <Chip
                    label={instructor.experience}
                    size="small"
                    sx={{ mb: 2, bgcolor: '#e8eaf6', color: '#667eea' }}
                  />
                  <Typography variant="body2" color="text.secondary">
                    {instructor.specialty}
                  </Typography>
                </Paper>
              </Grid>
            ))}
          </div>
        </Container>
      </Box>

      {/* CTA Section */}
      <Container maxWidth="md" sx={{ py: { xs: 8, md: 12 }, textAlign: 'center' }}>
        <Typography variant="h4" sx={{ fontWeight: 700, mb: 3 }}>
          Start Your Certification Journey Today
        </Typography>
        <Typography variant="h6" color="text.secondary" sx={{ mb: 4 }}>
          Take the first step towards becoming a certified professional astrologer.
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
            Enroll Now
          </Button>
          <Button
            variant="outlined"
            size="large"
            sx={{
              borderColor: '#667eea',
              color: '#667eea',
              px: 4,
              py: 1.5,
              '&:hover': { borderColor: '#667eea', bgcolor: 'rgba(102, 126, 234, 0.04)' }
            }}
          >
            Talk to Advisor
          </Button>
        </Box>

        <Typography variant="body2" color="text.secondary" sx={{ mt: 3 }}>
          Limited seats available • Early bird discounts • Payment plans available
        </Typography>
      </Container>
    </Box>
  );
};

export default CertificationProgramPage;