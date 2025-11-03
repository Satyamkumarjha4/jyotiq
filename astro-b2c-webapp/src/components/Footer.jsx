import React from 'react';
import { Box, Container, Grid, Typography, Link, IconButton, Divider } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import {
  Facebook,
  Instagram,
  LinkedIn,
  Email,
  LocationOn,
  YouTube
} from '@mui/icons-material';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <Box
      component="footer"
      sx={{
        bgcolor: '#ffed5a',
        color: '#000000',
        pt: 4,
        pb: 2,
        mt: 'auto',
        borderTop: '1px solid',
        borderColor: 'divider',
        boxShadow: '0 -2px 8px rgba(0,0,0,0.1)',
        '& .MuiTypography-root': {
          color: '#000000',
        },
        '& .MuiLink-root': {
          color: '#1a1a1a',
        },
        '& .MuiIconButton-root': {
          color: '#000000',
        },
      }}
    >
      <Container maxWidth="xl">
        <Grid container spacing={3}>
          {/* About Section */}
          <Grid item xs={12} sm={6} md={3}>
            <Typography variant="h6" fontWeight="bold" gutterBottom sx={{ color: 'primary.main', mb: 1 }}>
              Jyotiq
            </Typography>
            <Typography variant="body2" sx={{ mb: 2, color: 'text.secondary', fontSize: '0.875rem', lineHeight: 1.5 }}>
              Your trusted companion for personalized astrology insights, guidance, and cosmic wisdom.
            </Typography>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <IconButton
                component="a"
                href="https://www.facebook.com/profile.php?id=61569492916698"
                target="_blank"
                rel="noopener noreferrer"
                size="small"
                sx={{
                  color: 'text.secondary',
                  '&:hover': { color: 'primary.main',  bgcolor: 'rgba(99, 102, 241, 0.1)' },
                }}
                aria-label="Facebook"
              >
                <Facebook fontSize="small" />
              </IconButton>
              <IconButton
                component="a"
                href="https://www.instagram.com/astroraag/"
                target="_blank"
                rel="noopener noreferrer"
                size="small"
                sx={{
                  color: 'text.secondary',
                  '&:hover': { color: 'primary.main', bgcolor: 'rgba(99, 102, 241, 0.1)' },
                }}
                aria-label="Instagram"
              >
                <Instagram fontSize="small" />
              </IconButton>
              <IconButton
                component="a"
                href="https://www.linkedin.com/company/astroraag/"
                target="_blank"
                rel="noopener noreferrer"
                size="small"
                sx={{
                  color: 'text.secondary',
                  '&:hover': { color: 'primary.main', bgcolor: 'rgba(99, 102, 241, 0.1)' },
                }}
                aria-label="LinkedIn"
              >
                <LinkedIn fontSize="small" />
              </IconButton>
              <IconButton
                component="a"
                href="https://www.youtube.com/@Astroraag"
                target="_blank"
                rel="noopener noreferrer"
                size="small"
                sx={{
                  color: 'text.secondary',
                  '&:hover': { color: 'primary.main', bgcolor: 'rgba(99, 102, 241, 0.1)' },
                }}
                aria-label="YouTube"
              >
                <YouTube fontSize="small" />
              </IconButton>
            </Box>
          </Grid>

          {/* Quick Links */}
          <Grid item xs={12} sm={6} md={3}>
            <Typography variant="h6" fontWeight="bold" gutterBottom sx={{ color: 'primary.main', mb: 1 }}>
              Quick Links
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
              <Link
                component={RouterLink}
                to="/"
                underline="hover"
                sx={{
                  color: 'text.secondary',
                  '&:hover': { color: 'primary.main' },
                  fontSize: '0.875rem',
                  transition: 'color 0.2s ease',
                }}
              >
                Dashboard
              </Link>
              <Link
                component={RouterLink}
                to="/chat"
                underline="hover"
                sx={{
                  color: 'text.secondary',
                  '&:hover': { color: 'primary.main' },
                  fontSize: '0.875rem',
                  transition: 'color 0.2s ease',
                }}
              >
                Chat with Astrologers
              </Link>
              <Link
                component={RouterLink}
                to="/kundali"
                underline="hover"
                sx={{
                  color: 'text.secondary',
                  '&:hover': { color: 'primary.main' },
                  fontSize: '0.875rem',
                  transition: 'color 0.2s ease',
                }}
              >
                Kundali
              </Link>
              <Link
                component={RouterLink}
                to="/tokens"
                underline="hover"
                sx={{
                  color: 'text.secondary',
                  '&:hover': { color: 'primary.main' },
                  fontSize: '0.875rem',
                  transition: 'color 0.2s ease',
                }}
              >
                Buy Tokens
              </Link>
              <Link
                component={RouterLink}
                to="/profile"
                underline="hover"
                sx={{
                  color: 'text.secondary',
                  '&:hover': { color: 'primary.main' },
                  fontSize: '0.875rem',
                  transition: 'color 0.2s ease',
                }}
              >
                Profile
              </Link>
            </Box>
          </Grid>

          {/* Legal */}
          <Grid item xs={12} sm={6} md={3}>
            <Typography variant="h6" fontWeight="bold" gutterBottom sx={{ color: 'primary.main', mb: 1 }}>
              Legal
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
              <Link
                component={RouterLink}
                to="/privacy-policy"
                underline="hover"
                sx={{
                  color: 'text.secondary',
                  '&:hover': { color: 'primary.main' },
                  fontSize: '0.875rem',
                  transition: 'color 0.2s ease',
                }}
              >
                Privacy Policy
              </Link>
              <Link
                component={RouterLink}
                to="/terms-of-service"
                underline="hover"
                sx={{
                  color: 'text.secondary',
                  '&:hover': { color: 'primary.main' },
                  fontSize: '0.875rem',
                  transition: 'color 0.2s ease',
                }}
              >
                Terms of Service
              </Link>
            </Box>
          </Grid>

          {/* Contact */}
          <Grid item xs={12} sm={6} md={3}>
            <Typography variant="h6" fontWeight="bold" gutterBottom sx={{ color: 'primary.main', mb: 1 }}>
              Contact Us
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Email sx={{ fontSize: '1rem', color: 'primary.main' }} />
                <Link
                  href="mailto:info@astroraag.com"
                  underline="hover"
                  sx={{
                    color: 'text.secondary',
                    '&:hover': { color: 'primary.main' },
                    fontSize: '0.875rem',
                    transition: 'color 0.2s ease',
                  }}
                >
                  info@astroraag.com
                </Link>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
                <LocationOn sx={{ fontSize: '1rem', color: 'primary.main', mt: 0.1 }} />
                <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.875rem', lineHeight: 1.4 }}>
                  San Antonio, Texas, USA
                </Typography>
              </Box>
            </Box>
          </Grid>
        </Grid>

        <Divider sx={{ my: 3, borderColor: 'divider' }} />

        {/* Bottom Section */}
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 2,
          }}
        >
          <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.875rem' }}>
            © {currentYear} Jyotiq. All rights reserved.
          </Typography>
          {/* <Typography
            variant="body2"
            sx={{
              color: 'text.secondary',
              fontSize: '0.75rem',
              fontStyle: 'italic',
              textAlign: { xs: 'center', sm: 'right' },
              maxWidth: { xs: '100%', sm: '400px' },
            }}
          >
            Astrology services are for entertainment and guidance purposes only. Not a substitute for professional advice.
          </Typography> */}
        </Box>
      </Container>
    </Box>
  );
};

export default Footer;
