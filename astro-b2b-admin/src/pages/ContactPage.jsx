import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import emailjs from '@emailjs/browser';
import Navigation from '../components/shared/Navigation';
import TopBannerComponent from '../components/shared/TopBanner';
import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  TextField,
  Paper,
  Divider,
  useTheme,
  Stack,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  Snackbar,
  CircularProgress,
  Avatar
} from '@mui/material';
import {
  Email,
  Phone as PhoneIcon,
  LocationOn,
  Send as SendIcon,
  WhatsApp,
  Business as BusinessIcon,
  Support as SupportIcon,
  Schedule as ScheduleIcon,
  CheckCircle as CheckCircleIcon,
  TrendingUp as TrendingUpIcon,
  Handshake as HandshakeIcon,
  Rocket as RocketIcon
} from '@mui/icons-material';

const ContactPage = () => {
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    company: '',
    phone: '',
    subject: '',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'info'
  });
  const navigate = useNavigate();

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setContactForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Initialize EmailJS with your public key
      // Sign up at https://www.emailjs.com/ and get your keys
      emailjs.init('tOS3bSn0smtJYS92t'); // Replace with your EmailJS public key

      const templateParams = {
        name: contactForm.name,
        email: contactForm.email,
        company: contactForm.company || 'Not provided',
        phone: contactForm.phone || 'Not provided',
        subject: contactForm.subject,
        message: contactForm.message,
        time: new Date().toLocaleString(),
        title: 'Contact Form Submission',
      };


      // Send email using EmailJS
      // Create a template on EmailJS dashboard with these variables
      await emailjs.send(
        'service_odtzbj8', // Replace with your EmailJS service ID
        'template_f08uer2', // Replace with your EmailJS template ID
        templateParams
      );

      setSnackbar({
        open: true,
        message: 'Message sent successfully! We will get back to you within 24 hours.',
        severity: 'success'
      });

      setSubmitted(true);

      // Reset form after 3 seconds
      setTimeout(() => {
        setSubmitted(false);
        setContactForm({
          name: '',
          email: '',
          company: '',
          phone: '',
          subject: '',
          message: ''
        });
      }, 3000);
    } catch (error) {
      console.error('Email send error:', error);
      setSnackbar({
        open: true,
        message: 'Failed to send message. Please try WhatsApp or email us directly.',
        severity: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleWhatsAppClick = () => {
    const phoneNumber = '+17321234567';
    const message = `Hello! I am interested in learning more about AstroAI services. My name is ${contactForm.name || 'a potential client'}.`;
    const whatsappUrl = `https://wa.me/${phoneNumber.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  const contactInfo = [
    {
      icon: <Email />,
      title: 'Email Us',
      value: 'info@astroraag.com',
      description: 'Send us an email and we\'ll respond within 24 hours',
      action: () => window.open('mailto:info@astroraag.com', '_blank')
    },
    {
      icon: <PhoneIcon />,
      title: 'Call Us',
      value: '+1 (732) 123-4567',
      description: 'Speak with our team during business hours',
      action: () => window.open('tel:+17321234567', '_blank')
    },
    {
      icon: <LocationOn />,
      title: 'Visit Us',
      value: '411, BHA, Millenium tower, Sec 62, Noida',
      description: 'Our headquarters in Noida, India',
      action: null
    },
    {
      icon: <WhatsApp />,
      title: 'WhatsApp',
      value: '+1 (732) 123-4567',
      description: 'Chat with us instantly on WhatsApp',
      action: handleWhatsAppClick
    }
  ];

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: '#f8f9fa' }}>
      <TopBannerComponent onPricingClick={() => navigate('/pricing')} />
      <Navigation onContactOpen={() => { }} />

      {/* Hero Section with Graphic */}
      <Box sx={{
        py: { xs: 6, md: 10 },
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: 'white',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{ maxWidth: '90%', margin: '0 auto', display: 'flex', gap: '40px', flexWrap: 'wrap', justifyContent: 'center' }}>
          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} md={6}>
              <Box>
                <Typography
                  variant="h2"
                  component="h1"
                  gutterBottom
                  sx={{
                    fontWeight: 800,
                    fontSize: { xs: '2rem', sm: '2.5rem', md: '3.5rem' },
                    mb: 2
                  }}
                >
                  Let's Connect!
                </Typography>
                <Typography
                  variant="h5"
                  sx={{
                    fontWeight: 400,
                    mb: 3,
                    opacity: 0.95,
                    fontSize: { xs: '1.25rem', md: '1.75rem' }
                  }}
                >
                  Take Your Brand to the Next Level
                </Typography>
                <Divider sx={{ bgcolor: 'rgba(255,255,255,0.3)', mb: 3 }} />
                <Typography
                  variant="body1"
                  sx={{
                    opacity: 0.9,
                    mb: 3,
                    lineHeight: 1.8,
                    fontSize: { xs: '0.95rem', md: '1.1rem' }
                  }}
                >
                  Ready to transform your astrology business with cutting-edge AI technology?
                  We're here to understand your unique needs and help you achieve unprecedented growth.
                </Typography>
                <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <CheckCircleIcon />
                    <Typography variant="body2">24/7 Support</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <CheckCircleIcon />
                    <Typography variant="body2">Expert Guidance</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <CheckCircleIcon />
                    <Typography variant="body2">Tailored Solutions</Typography>
                  </Box>
                </Box>
              </Box>
            </Grid>

            {/* Connection Graphic */}
            <Grid item xs={12} md={6}>
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 3
                }}
              >
                {/* Central Handshake Animation */}
                <Box
                  sx={{
                    position: 'relative',
                    width: '100%',
                    maxWidth: 400,
                    height: 300,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  {/* Center Icon */}
                  <Avatar
                    sx={{
                      width: 120,
                      height: 120,
                      bgcolor: 'white',
                      color: '#667eea',
                      boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
                      zIndex: 2
                    }}
                  >
                    <HandshakeIcon sx={{ fontSize: 60 }} />
                  </Avatar>

                  {/* Floating Icons */}
                  <Box
                    sx={{
                      position: 'absolute',
                      top: 20,
                      left: 40,
                      animation: 'float 3s ease-in-out infinite'
                    }}
                  >
                    <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(10px)' }}>
                      <TrendingUpIcon />
                    </Avatar>
                  </Box>

                  <Box
                    sx={{
                      position: 'absolute',
                      top: 20,
                      right: 40,
                      animation: 'float 3s ease-in-out infinite 0.5s'
                    }}
                  >
                    <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(10px)' }}>
                      <RocketIcon />
                    </Avatar>
                  </Box>

                  <Box
                    sx={{
                      position: 'absolute',
                      bottom: 20,
                      left: 60,
                      animation: 'float 3s ease-in-out infinite 1s'
                    }}
                  >
                    <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(10px)' }}>
                      <BusinessIcon />
                    </Avatar>
                  </Box>

                  <Box
                    sx={{
                      position: 'absolute',
                      bottom: 20,
                      right: 60,
                      animation: 'float 3s ease-in-out infinite 1.5s'
                    }}
                  >
                    <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(10px)' }}>
                      <Email />
                    </Avatar>
                  </Box>
                </Box>

                {/* Stats Cards */}
                <Grid container spacing={2} sx={{ mt: 2 }}>
                  <Grid item xs={6}>
                    <Paper
                      sx={{
                        p: 2,
                        textAlign: 'center',
                        bgcolor: 'rgba(255,255,255,0.1)',
                        backdropFilter: 'blur(10px)',
                        color: 'white'
                      }}
                    >
                      <Typography variant="h4" sx={{ fontWeight: 700 }}>100+</Typography>
                      <Typography variant="body2">Happy Clients</Typography>
                    </Paper>
                  </Grid>
                  <Grid item xs={6}>
                    <Paper
                      sx={{
                        p: 2,
                        textAlign: 'center',
                        bgcolor: 'rgba(255,255,255,0.1)',
                        backdropFilter: 'blur(10px)',
                        color: 'white'
                      }}
                    >
                      <Typography variant="h4" sx={{ fontWeight: 700 }}>24/7</Typography>
                      <Typography variant="body2">Support</Typography>
                    </Paper>
                  </Grid>
                </Grid>
              </Box>
            </Grid>
          </Grid>
        </  div>

        {/* Floating Animation */}
        <style>
          {`
            @keyframes float {
              0%, 100% {
                transform: translateY(0px);
              }
              50% {
                transform: translateY(-20px);
              }
            }
          `}
        </style>
      </Box>

      <Container maxWidth="lg" sx={{ py: { xs: 6, md: 8 } }}>
        <Grid container spacing={6}>
          {/* Centered, boxed layout */}
          <Grid item xs={12} md={10} lg={8} sx={{ mx: 'auto' }}>
            <Card
              sx={{
                p: { xs: 3, md: 4 },
                borderRadius: 3,
                boxShadow: 4,
                maxWidth: 720,
                mx: 'auto'
              }}
            >
              <Typography variant="h4" sx={{ fontWeight: 600, mb: 1, color: 'primary.main', textAlign: 'center' }}>
                Contact Our Sales Team
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3, textAlign: 'center' }}>
                Fill out the form below and we'll get back to you within 24 hours
              </Typography>

              {submitted ? (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <CheckCircleIcon sx={{ fontSize: 64, color: 'success.main', mb: 2 }} />
                  <Typography variant="h6" sx={{ color: 'success.main', mb: 2 }}>
                    Thank you for your message!
                  </Typography>
                  <Typography variant="body1" color="text.secondary">
                    We've received your inquiry and will get back to you within 24 hours.
                  </Typography>
                </Box>
              ) : (
                <form onSubmit={handleSubmit}>
                  <div style={{ maxWidth: '90%', margin: '0 auto', display: 'flex', gap: '40px', flexWrap: 'wrap' }}>
                    <div style={{ width: '100%' }}>
                      <TextField fullWidth label="Full Name" name="name" value={contactForm.name} onChange={handleInputChange} required />
                    </div>
                    <div style={{ width: '100%' }}>
                      <TextField fullWidth label="Email" name="email" type="email" value={contactForm.email} onChange={handleInputChange} required />
                    </div>
                    <div style={{ width: '100%' }}>
                      <TextField fullWidth label="Company" name="company" value={contactForm.company} onChange={handleInputChange} />
                    </div>
                    <div style={{ width: '100%' }}>
                      <TextField fullWidth label="Phone" name="phone" value={contactForm.phone} onChange={handleInputChange} />
                    </div>
                    <div style={{ width: '100%' }}>
                      <FormControl fullWidth>
                        <InputLabel>Subject</InputLabel>
                        <Select name="subject" value={contactForm.subject} label="Subject" onChange={handleInputChange} required>
                          <MenuItem value="general">General Inquiry</MenuItem>
                          <MenuItem value="pricing">Pricing Information</MenuItem>
                          <MenuItem value="demo">Request Demo</MenuItem>
                          <MenuItem value="support">Technical Support</MenuItem>
                          <MenuItem value="partnership">Partnership</MenuItem>
                          <MenuItem value="other">Other</MenuItem>
                        </Select>
                      </FormControl>
                    </div>
                    <div style={{ width: '100%' }}>
                      <TextField
                        fullWidth
                        label="Message"
                        name="message"
                        multiline
                        rows={6}
                        value={contactForm.message}
                        onChange={handleInputChange}
                        placeholder="Tell us about your business needs and how we can help..."
                        required
                      />
                    </div>
                    <div style={{ width: '100%' }}>
                      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', justifyContent: 'center' }}>
                        <Button
                          type="submit"
                          variant="contained"
                          size="large"
                          startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <SendIcon />}
                          disabled={loading}
                          sx={{
                            minWidth: 160,
                            py: 1.5,
                            fontWeight: 600,
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            '&:hover': { background: 'linear-gradient(135deg, #764ba2 0%, #667eea 100%)' }
                          }}
                        >
                          {loading ? 'Sending...' : 'Send Message'}
                        </Button>
                        <Button
                          variant="contained"
                          size="large"
                          startIcon={<WhatsApp />}
                          onClick={handleWhatsAppClick}
                          sx={{ minWidth: 160, py: 1.5, fontWeight: 600, backgroundColor: '#25D366', '&:hover': { backgroundColor: '#128C7E' } }}
                        >
                          WhatsApp Us
                        </Button>
                      </Box>
                    </div>
                  </div>
                </form>
              )}
            </Card>
          </Grid>

          {/* Stacked, centered info cards below the form */}
          <Grid item xs={12} md={10} lg={8} sx={{ mx: 'auto' }}>
            <Stack spacing={3} sx={{ maxWidth: 720, mx: 'auto' }}>
              <Card sx={{ p: 3, borderRadius: 3, boxShadow: 3 }}>
                <Typography variant="h5" sx={{ fontWeight: 600, mb: 2, color: 'primary.main' }}>
                  Astroraag AI Solutions
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  We're a leading provider of AI-powered astrology solutions for businesses and professionals.
                </Typography>
                <Divider sx={{ my: 2 }} />
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    Company: Astroraag AI Solutions Pvt. Ltd.
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    411, BHA, Millenium tower, Sec 62, Noida
                  </Typography>
                </Box>
              </Card>

              <Stack spacing={2}>
                {contactInfo.map((contact, index) => (
                  <Card
                    key={index}
                    sx={{
                      p: 3,
                      width: '100%',
                      borderRadius: 3,
                      boxShadow: 2,
                      cursor: contact.action ? 'pointer' : 'default',
                      transition: 'all 0.3s ease',
                      '&:hover': contact.action ? { transform: 'translateY(-2px)', boxShadow: 6 } : {}
                    }}
                    onClick={contact.action}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
                      <Box
                        sx={{
                          color: 'primary.main',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          width: 48,
                          height: 48,
                          borderRadius: '50%',
                          backgroundColor: 'rgba(25, 118, 210, 0.1)',
                          flexShrink: 0
                        }}
                      >
                        {contact.icon}
                      </Box>
                      <Box sx={{ flex: 1 }}>
                        <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
                          {contact.title}
                        </Typography>
                        <Typography variant="body1" sx={{ fontWeight: 500, mb: 1 }}>
                          {contact.value}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {contact.description}
                        </Typography>
                      </Box>
                    </Box>
                  </Card>
                ))}
              </Stack>

              <Card sx={{ p: 3, borderRadius: 3, boxShadow: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  <ScheduleIcon color="primary" />
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    Business Hours
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  <Typography variant="body2">
                    <strong>Monday - Friday:</strong> 9:00 AM - 6:00 PM IST
                  </Typography>
                  <Typography variant="body2">
                    <strong>Saturday:</strong> 10:00 AM - 4:00 PM IST
                  </Typography>
                  <Typography variant="body2">
                    <strong>Sunday:</strong> Closed
                  </Typography>
                </Box>
              </Card>
            </Stack>
          </Grid>
          <Snackbar
            open={snackbar.open}
            autoHideDuration={6000}
            onClose={() => setSnackbar({ ...snackbar, open: false })}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
          >
            <Alert
              onClose={() => setSnackbar({ ...snackbar, open: false })}
              severity={snackbar.severity}
              variant="filled"
              sx={{ width: '100%' }}
            >
              {snackbar.message}
            </Alert>
          </Snackbar>
        </Grid>
      </Container>
    </Box>
  );
};

export default ContactPage;
