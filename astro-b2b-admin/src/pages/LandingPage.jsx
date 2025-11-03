import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Marquee from 'react-fast-marquee';
import emailjs from '@emailjs/browser';
import Navigation from '../components/shared/Navigation';
import TopBannerComponent from '../components/shared/TopBanner';
import HeroSection from '../components/landing/HeroSection';
import FeaturesSection from '../components/landing/FeaturesSection';
import PerformanceSection from '../components/landing/PerformanceSection';
import BusinessManagementSection from '../components/landing/BusinessManagementSection';
import CTASection from '../components/landing/CTASection';
import {
  Box,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  IconButton,
  Typography,
  Container,
  Grid,
  List,
  ListItem,
  Paper,
  Divider,
  Link,
  Avatar,
  Chip,
  keyframes,
  Alert,
  Snackbar,
  CircularProgress
} from '@mui/material';
import {
  Close as CloseIcon,
  Send as SendIcon,
  Phone as PhoneIcon,
  Email,
  LocationOn,
  Chat as ChatIcon,
  Facebook,
  Twitter,
  YouTube,
  LinkedIn,
  LocalOffer as OfferIcon,
  Celebration as CelebrationIcon,
  TrendingUp as TrendingUpIcon,
  Favorite as FavoriteIcon
} from '@mui/icons-material';

const LandingPage = () => {
  const [contactDialogOpen, setContactDialogOpen] = useState(false);
  const [contactPopupOpen, setContactPopupOpen] = useState(false);
  const [chatWidgetOpen, setChatWidgetOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    company: '',
    phone: '',
    plan: '',
    message: ''
  });
  const navigate = useNavigate();

  // Heartbeat animation for the button
  const heartbeat = keyframes`
    0% {
      transform: scale(1);
    }
    14% {
      transform: scale(1.1);
    }
    28% {
      transform: scale(1);
    }
    42% {
      transform: scale(1.1);
    }
    70% {
      transform: scale(1);
    }
  `;

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Initialize EmailJS with your public key
      emailjs.init('YOUR_PUBLIC_KEY');

      // Prepare template parameters
      const templateParams = {
        from_name: contactForm.name,
        from_email: contactForm.email,
        company: contactForm.company || 'N/A',
        phone: contactForm.phone || 'N/A',
        plan: contactForm.plan || 'N/A',
        message: contactForm.message,
        to_email: 'info@jyotiq.com'
      };

      // Send email using EmailJS
      await emailjs.send(
        'YOUR_SERVICE_ID',
        'YOUR_TEMPLATE_ID',
        templateParams
      );

      // Show success message
      setSnackbar({
        open: true,
        message: 'Message sent successfully! We will get back to you soon.',
        severity: 'success'
      });

      // Reset form and close dialog
      setContactForm({ name: '', email: '', company: '', phone: '', plan: '', message: '' });
      setContactDialogOpen(false);
    } catch (error) {
      console.error('Email send error:', error);
      setSnackbar({
        open: true,
        message: 'Failed to send message. Please try again or contact us directly.',
        severity: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleWhatsAppClick = () => {
    const phoneNumber = '+17321234567';
    const message = 'Hello! I am interested in learning more about Jyotiq astrology services.';
    const whatsappUrl = `https://wa.me/${phoneNumber.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  const handleChatClick = () => {
    setContactPopupOpen(true);
  };

  // Promotional Marquee Component
  const PromotionalMarquee = () => (
    <Box 
      sx={{ 
        backgroundColor: 'linear-gradient(90deg, #4338ca 0%, #7c3aed 100%)',
        background: 'linear-gradient(90deg, #4338ca 0%, #7c3aed 100%)',
        color: 'white',
        py: 1.5,
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
        position: 'sticky',
        top: 0,
        zIndex: 999
      }}
    >
      <Marquee 
        gradient={false} 
        speed={50}
        pauseOnHover={true}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 4, mx: 4 }}>
          {/* Astroraag Live Announcement */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <CelebrationIcon sx={{ color: '#fbbf24' }} />
            <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.95rem' }}>
              🎉 <strong>Astroraag is LIVE NOW!</strong>
            </Typography>
            <Button
              size="small"
              variant="contained"
              href="https://astroraag.com"
              target="_blank"
              rel="noopener noreferrer"
              sx={{
                backgroundColor: '#ef4444',
                color: 'white',
                fontWeight: 700,
                px: 2,
                py: 0.5,
                fontSize: '0.85rem',
                animation: `${heartbeat} 1.5s ease-in-out infinite`,
                boxShadow: '0 0 15px rgba(239, 68, 68, 0.5)',
                '&:hover': {
                  backgroundColor: '#dc2626',
                  boxShadow: '0 0 20px rgba(239, 68, 68, 0.7)',
                }
              }}
              startIcon={<FavoriteIcon sx={{ animation: `${heartbeat} 1.5s ease-in-out infinite` }} />}
            >
              Click Here to Explore
            </Button>
          </Box>

          {/* Separator */}
          <Box sx={{ width: '2px', height: '24px', backgroundColor: 'rgba(255,255,255,0.3)' }} />

          {/* Pooja Booking Feature */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography variant="body2" sx={{ fontSize: '0.9rem' }}>
              ✨ Book <strong>Authentic Poojas</strong> & Get <strong>Expert Pandit Guidance</strong> with Just One Click!
            </Typography>
          </Box>

          {/* Separator */}
          <Box sx={{ width: '2px', height: '24px', backgroundColor: 'rgba(255,255,255,0.3)' }} />

          {/* Sale Announcement */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <OfferIcon sx={{ color: '#fbbf24' }} />
            <Chip 
              label="FLASH SALE" 
              size="small" 
              sx={{ 
                backgroundColor: '#fbbf24', 
                color: '#1e293b',
                fontWeight: 700,
                fontSize: '0.75rem'
              }} 
            />
            <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.95rem' }}>
              🔥 <strong>90% OFF TODAY</strong> - Limited Time Only!
            </Typography>
          </Box>

          {/* Separator */}
          <Box sx={{ width: '2px', height: '24px', backgroundColor: 'rgba(255,255,255,0.3)' }} />

          {/* Launch Discount */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <TrendingUpIcon sx={{ color: '#10b981' }} />
            <Typography variant="body2" sx={{ fontSize: '0.9rem' }}>
              🚀 <strong>LAUNCH DISCOUNT!!</strong> Contact Sales for Exclusive Pricing
            </Typography>
            <Button
              size="small"
              variant="outlined"
              onClick={() => navigate('/contact')}
              sx={{
                borderColor: 'white',
                color: 'white',
                fontWeight: 600,
                px: 2,
                py: 0.5,
                fontSize: '0.8rem',
                '&:hover': {
                  borderColor: '#fbbf24',
                  backgroundColor: 'rgba(251, 191, 36, 0.1)',
                  color: '#fbbf24'
                }
              }}
            >
              Contact Sales
            </Button>
          </Box>
        </Box>
      </Marquee>
    </Box>
  );

  // Contact Popup Dialog
  const ContactPopupDialog = () => (
    <Dialog 
      open={contactPopupOpen} 
      onClose={() => setContactPopupOpen(false)} 
      maxWidth="sm" 
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 3,
          m: { xs: 2, sm: 3 },
          maxHeight: { xs: '90vh', sm: '80vh' }
        }
      }}
    >
      <DialogTitle sx={{ pb: 1 }}>
        <Box 
          sx={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 1
          }}
        >
          <Typography 
            variant="h5" 
            component="h2"
            sx={{ 
              fontWeight: 600,
              fontSize: { xs: '1.25rem', sm: '1.5rem' },
              flex: 1,
              minWidth: 'fit-content'
            }}
          >
            Contact Information
          </Typography>
          <IconButton 
            onClick={() => setContactPopupOpen(false)}
            sx={{ 
              ml: 1,
              '&:hover': { bgcolor: 'grey.100' }
            }}
          >
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>
      
      <DialogContent sx={{ pt: 2 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <Box sx={{ textAlign: 'center', mb: 2 }}>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 2, color: 'primary.main' }}>
              Get in Touch with Jyotiq AI Solutions
            </Typography>
            <Typography variant="body2" color="text.secondary">
              We're here to help you transform your astrology business with AI technology.
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {[
              { 
                icon: <Email />, 
                title: 'Email', 
                value: 'info@astroraag.com',
                action: () => window.open('mailto:info@astroraag.com', '_blank')
              },
              { 
                icon: <PhoneIcon />, 
                title: 'Phone', 
                value: '+1 (732) 123-4567',
                action: () => window.open('tel:+17321234567', '_blank')
              },
              { 
                icon: <LocationOn />, 
                title: 'Address', 
                value: '411, BHA, Millenium tower, Sec 62, Noida',
                action: null
              }
            ].map((contact, index) => (
              <Box
                key={index}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 2,
                  p: 2,
                  borderRadius: 2,
                  border: '1px solid #e0e0e0',
                  cursor: contact.action ? 'pointer' : 'default',
                  transition: 'all 0.3s ease',
                  '&:hover': contact.action ? {
                    bgcolor: 'rgba(25, 118, 210, 0.04)',
                    borderColor: 'primary.main'
                  } : {}
                }}
                onClick={contact.action}
              >
                <Box 
                  sx={{ 
                    color: 'primary.main', 
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: 40,
                    height: 40,
                    flexShrink: 0
                  }}
                >
                  {contact.icon}
                </Box>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 0.5 }}>
                    {contact.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {contact.value}
                  </Typography>
                </Box>
              </Box>
            ))}
          </Box>

          <Box sx={{ textAlign: 'center', mt: 2 }}>
            <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
              Company: Astroraaga AI Solutions Pvt. Ltd.
            </Typography>
            <Button
              variant="contained"
              onClick={handleWhatsAppClick}
              sx={{ 
                backgroundColor: '#25D366',
                '&:hover': { backgroundColor: '#128C7E' },
                mr: 1
              }}
            >
              WhatsApp Us
            </Button>
            <Button
              variant="outlined"
              onClick={() => navigate('/contact')}
            >
              Contact Form
            </Button>
          </Box>
        </Box>
      </DialogContent>
    </Dialog>
  );

  // const ContactDialog = () => (
  //   <Dialog 
  //     open={contactDialogOpen} 
  //     onClose={() => setContactDialogOpen(false)} 
  //     maxWidth="sm" 
  //     fullWidth
  //     PaperProps={{
  //       sx: {
  //         borderRadius: 3,
  //         m: { xs: 2, sm: 3 },
  //         maxHeight: { xs: '90vh', sm: '80vh' }
  //       }
  //     }}
  //   >
  //     <DialogTitle sx={{ pb: 1 }}>
  //       <Box 
  //         sx={{ 
  //           display: 'flex', 
  //           justifyContent: 'space-between', 
  //           alignItems: 'center',
  //           flexWrap: 'wrap',
  //           gap: 1
  //         }}
  //       >
  //         <Typography 
  //           variant="h5" 
  //           component="h2"
  //           sx={{ 
  //             fontWeight: 600,
  //             fontSize: { xs: '1.25rem', sm: '1.5rem' },
  //             flex: 1,
  //             minWidth: 'fit-content'
  //           }}
  //         >
  //           Contact Our Sales Team
  //         </Typography>
  //         <IconButton 
  //           onClick={() => setContactDialogOpen(false)}
  //           sx={{ 
  //             ml: 1,
  //             '&:hover': { bgcolor: 'grey.100' }
  //           }}
  //         >
  //           <CloseIcon />
  //         </IconButton>
  //       </Box>
  //     </DialogTitle>
      
  //     <form onSubmit={handleContactSubmit}>
  //       <DialogContent sx={{ pt: 2 }}>
  //         <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
  //           <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
  //             <TextField
  //               label="Full Name"
  //               value={contactForm.name}
  //               onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
  //               required
  //               sx={{ 
  //                 flex: { xs: '1 1 100%', sm: '1 1 calc(50% - 8px)' },
  //                 minWidth: { xs: '100%', sm: 200 }
  //               }}
  //             />
  //             <TextField
  //               label="Email"
  //               type="email"
  //               value={contactForm.email}
  //               onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
  //               required
  //               sx={{ 
  //                 flex: { xs: '1 1 100%', sm: '1 1 calc(50% - 8px)' },
  //                 minWidth: { xs: '100%', sm: 200 }
  //               }}
  //             />
  //           </Box>
            
  //           <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
  //             <TextField
  //               label="Company"
  //               value={contactForm.company}
  //               onChange={(e) => setContactForm({ ...contactForm, company: e.target.value })}
  //               sx={{ 
  //                 flex: { xs: '1 1 100%', sm: '1 1 calc(50% - 8px)' },
  //                 minWidth: { xs: '100%', sm: 200 }
  //               }}
  //             />
  //             <TextField
  //               label="Phone"
  //               value={contactForm.phone}
  //               onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
  //               sx={{ 
  //                 flex: { xs: '1 1 100%', sm: '1 1 calc(50% - 8px)' },
  //                 minWidth: { xs: '100%', sm: 200 }
  //               }}
  //             />
  //           </Box>
            
  //           <FormControl fullWidth>
  //             <InputLabel>Interested Plan</InputLabel>
  //             <Select
  //               value={contactForm.plan}
  //               label="Interested Plan"
  //               onChange={(e) => setContactForm({ ...contactForm, plan: e.target.value })}
  //             >
  //               <MenuItem value="starter">Starter Plan</MenuItem>
  //               <MenuItem value="professional">Professional Plan</MenuItem>
  //               <MenuItem value="enterprise">Enterprise Plan</MenuItem>
  //               <MenuItem value="custom">Custom Solution</MenuItem>
  //             </Select>
  //           </FormControl>
            
  //           <TextField
  //             fullWidth
  //             label="Message"
  //             multiline
  //             rows={4}
  //             value={contactForm.message}
  //             onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
  //             placeholder="Tell us about your astrology business needs..."
  //             sx={{
  //               '& .MuiInputBase-root': {
  //                 minHeight: 120
  //               }
  //             }}
  //           />
  //         </Box>
  //       </DialogContent>
        
  //       <DialogActions 
  //         sx={{ 
  //           p: 3, 
  //           pt: 2,
  //           gap: 2,
  //           flexDirection: { xs: 'column-reverse', sm: 'row' }
  //         }}
  //       >
  //         <Button 
  //           onClick={() => setContactDialogOpen(false)}
  //           disabled={loading}
  //           sx={{ 
  //             minWidth: { xs: '100%', sm: 'auto' },
  //             order: { xs: 2, sm: 1 }
  //           }}
  //         >
  //           Cancel
  //         </Button>
  //         <Button 
  //           type="submit" 
  //           variant="contained" 
  //           disabled={loading}
  //           startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <SendIcon />}
  //           sx={{ 
  //             minWidth: { xs: '100%', sm: 'auto' },
  //             order: { xs: 1, sm: 2 },
  //             fontWeight: 600,
  //             background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  //             '&:hover': {
  //               background: 'linear-gradient(135deg, #5568d3 0%, #653a8b 100%)',
  //             }
  //           }}
  //         >
  //           {loading ? 'Sending...' : 'Send Message'}
  //         </Button>
  //       </DialogActions>
  //     </form>
  //   </Dialog>
  // );

  // Footer Component
  const FooterSection = () => (
    <Box sx={{ backgroundColor: '#1e293b', color: 'white', py: 6 }}>
      <Container maxWidth="lg">
        {/* Tools and Templates Section */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h5" sx={{ fontWeight: 600, mb: 2, color: 'white' }}>
            Professional Business Solutions
          </Typography>
          <Typography variant="body1" sx={{ mb: 3, opacity: 0.9 }}>
            Enterprise-grade astrology software solutions and platform integrations for professional practices.
          </Typography>
          
          <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
              <List dense>
                <ListItem sx={{ px: 0 }}>
                  <Link href="/ai-agents" sx={{ color: 'white', textDecoration: 'underline' }}>
                    AI Agent Platform
                  </Link>
                </ListItem>
                <ListItem sx={{ px: 0 }}>
                  <Link href="/analysis-frameworks" sx={{ color: 'white', textDecoration: 'underline' }}>
                    Analysis Frameworks
                  </Link>
                </ListItem>
                <ListItem sx={{ px: 0 }}>
                  <Link href="/client-management" sx={{ color: 'white', textDecoration: 'underline' }}>
                    Client Management System
                  </Link>
                </ListItem>
              </List>
            </Grid>
            <Grid item xs={12} md={4}>
              <List dense>
                <ListItem sx={{ px: 0 }}>
                  <Link href="/business-analytics" sx={{ color: 'white', textDecoration: 'underline' }}>
                    Business Intelligence
                  </Link>
                </ListItem>
                <ListItem sx={{ px: 0 }}>
                  <Link href="https://play.google.com/store/apps/details?id=com.astroraag.jyotiq" target="_blank" rel="noopener noreferrer" sx={{ color: 'white', textDecoration: 'underline' }}>
                    Jyotiq Mobile App
                  </Link>
                </ListItem>
                <ListItem sx={{ px: 0 }}>
                  <Link href="https://astroraag.com/" target="_blank" rel="noopener noreferrer" sx={{ color: 'white', textDecoration: 'underline' }}>
                    Astroraag Platform
                  </Link>
                </ListItem>
              </List>
            </Grid>
            <Grid item xs={12} md={4}>
              <List dense>
                <ListItem sx={{ px: 0 }}>
                  <Link href="/legal-compliance" sx={{ color: 'white', textDecoration: 'underline' }}>
                    Legal & Compliance
                  </Link>
                </ListItem>
                <ListItem sx={{ px: 0 }}>
                  <Link href="https://play.google.com/store/apps/details?id=com.app.astroraag" target="_blank" rel="noopener noreferrer" sx={{ color: 'white', textDecoration: 'underline' }}>
                    Astroraag Mobile App
                  </Link>
                </ListItem>
              </List>
            </Grid>
          </Grid>
        </Box>

        <Divider sx={{ backgroundColor: 'rgba(255,255,255,0.2)', my: 3 }} />

        {/* Sitemap and Social Media */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="body1">Sitemap</Typography>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <IconButton sx={{ color: 'white' }}>
              <Facebook />
            </IconButton>
            <IconButton sx={{ color: 'white' }}>
              <Twitter />
            </IconButton>
            <IconButton sx={{ color: 'white' }}>
              <YouTube />
            </IconButton>
            <IconButton sx={{ color: 'white' }}>
              <LinkedIn />
            </IconButton>
          </Box>
        </Box>

        <Divider sx={{ backgroundColor: 'rgba(255,255,255,0.2)', my: 3 }} />

        {/* Bottom Section */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 3 }}>
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 1, color: 'white' }}>
              JYOTIQ
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <Box sx={{ 
                width: 24, 
                height: 24, 
                borderRadius: '50%', 
                backgroundColor: '#4338ca',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                fontSize: '12px',
                fontWeight: 'bold'
              }}>
                AI
              </Box>
              <Typography variant="h6" sx={{ color: '#4338ca', fontWeight: 600 }}>
                jyotiq
              </Typography>
            </Box>
            <Typography variant="body2" sx={{ opacity: 0.8, mb: 2 }}>
              © 2025 Jyotiq AI Solutions Pvt. Ltd. All rights reserved.
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.8, mb: 1 }}>
              Company: Jyotiq AI Solutions Pvt. Ltd.
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.8, mb: 1 }}>
              411, BHA, Millenium tower, Sec 62, Noida
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.8, mb: 1 }}>
              Email: info@jyotiq.com | Phone: +1 (732) 123-4567
            </Typography>
          </Box>
          
          <Box sx={{ textAlign: 'right' }}>
            <Typography variant="body2" sx={{ opacity: 0.8, mb: 2 }}>
              Legal | Privacy | Security | Compliance
            </Typography>
          </Box>
        </Box>
      </Container>
    </Box>
  );

  // Chat Widget Component
  const ChatWidget = () => (
    <Box sx={{ 
      position: 'fixed', 
      bottom: 100, 
      right: 20, 
      zIndex: 1000,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'flex-end',
      gap: 1
    }}>
      {chatWidgetOpen && (
        <Paper sx={{ 
          p: 2, 
          maxWidth: 250, 
          backgroundColor: 'white',
          boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
          borderRadius: 2
        }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
            <Typography variant="body2" sx={{ fontWeight: 500 }}>
              Hello!
            </Typography>
            <IconButton 
              size="small"
              onClick={() => setChatWidgetOpen(false)}
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          </Box>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Want to talk to an expert about Jyotiq?
          </Typography>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
              size="small"
              variant="contained"
              onClick={handleWhatsAppClick}
              sx={{ 
                backgroundColor: '#25D366',
                '&:hover': { backgroundColor: '#128C7E' },
                fontSize: '0.75rem',
                px: 1.5
              }}
            >
              WhatsApp
            </Button>
            <Button
              size="small"
              variant="outlined"
              onClick={handleChatClick}
              sx={{ 
                fontSize: '0.75rem',
                px: 1.5
              }}
            >
              Contact
            </Button>
          </Box>
        </Paper>
      )}
      
      <IconButton 
        sx={{ 
          backgroundColor: '#4338ca', 
          color: 'white',
          width: 56,
          height: 56,
          '&:hover': { backgroundColor: '#3730a3' }
        }}
        onClick={() => setChatWidgetOpen(!chatWidgetOpen)}
      >
        <ChatIcon />
      </IconButton>
    </Box>
  );

  return (
    <Box sx={{ width: '100%', overflowX: 'hidden', position: 'relative' }}>
      <PromotionalMarquee />
      <TopBannerComponent onPricingClick={() => navigate('/pricing')} />
      <Navigation onContactOpen={() => navigate('/contact')} />
      
      <HeroSection 
        onContactClick={() => navigate('/contact')}
        onDemoClick={() => navigate('/contact')}
      />
      
      <FeaturesSection />
      <PerformanceSection />
      <BusinessManagementSection />
      
      <CTASection 
        onContactClick={() => navigate('/contact')}
        onDemoClick={() => navigate('/contact')}
      />
      
      <FooterSection />
      <ChatWidget />
      {/* <ContactDialog /> */}
      <ContactPopupDialog />
      
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert 
          onClose={() => setSnackbar({ ...snackbar, open: false })} 
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default LandingPage;