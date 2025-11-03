import React from 'react';
import {
  Box,
  Container,
  Typography,
  Grid,
  Paper,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Chip,
  Divider,
  Button
} from '@mui/material';
import {
  Security,
  Verified,
  Lock,
  Shield,
  Policy,
  Assessment,
  Gavel,
  AdminPanelSettings,
  PrivacyTip,
  AccountBalance,
  CheckCircle,
  Download
} from '@mui/icons-material';
import Navigation from '../components/shared/Navigation';

const LegalCompliancePage = () => {
  const complianceFeatures = [
    {
      icon: <Security />,
      title: "Enterprise-Grade Security",
      description: "ISO 27001 certified infrastructure with end-to-end encryption, secure data transmission, and comprehensive audit trails."
    },
    {
      icon: <Policy />,
      title: "Data Privacy Compliance",
      description: "GDPR, CCPA, and PIPEDA compliant data processing with user consent management and data portability features."
    },
    {
      icon: <Shield />,
      title: "Access Control & Authentication",
      description: "Multi-factor authentication, role-based access control (RBAC), and session management for secure platform access."
    },
    {
      icon: <Assessment />,
      title: "Regulatory Compliance",
      description: "Adherence to financial services regulations, consumer protection laws, and industry-specific compliance requirements."
    },
    {
      icon: <AccountBalance />,
      title: "Financial Security",
      description: "PCI DSS compliant payment processing, secure transaction handling, and financial data protection protocols."
    },
    {
      icon: <AdminPanelSettings />,
      title: "Administrative Controls",
      description: "Comprehensive admin dashboard for compliance monitoring, user management, and security policy enforcement."
    }
  ];

  const certifications = [
    { name: "ISO 27001", description: "Information Security Management" },
    { name: "SOC 2 Type II", description: "Security & Availability" },
    { name: "GDPR Compliant", description: "Data Protection Regulation" },
    { name: "CCPA Compliant", description: "California Consumer Privacy Act" },
    { name: "PCI DSS", description: "Payment Card Industry Standards" }
  ];

  const securityMeasures = [
    "256-bit AES encryption for data at rest",
    "TLS 1.3 for data in transit",
    "Regular security audits and penetration testing",
    "Automated vulnerability scanning",
    "Incident response and disaster recovery plans",
    "Secure development lifecycle (SDLC)",
    "Data backup and retention policies",
    "Employee background checks and security training"
  ];

  const privacyPrinciples = [
    "Data minimization and purpose limitation",
    "Transparent data collection and processing",
    "User consent and withdrawal mechanisms",
    "Data subject rights (access, rectification, deletion)",
    "Cross-border data transfer safeguards",
    "Regular privacy impact assessments",
    "Data breach notification procedures",
    "Third-party vendor security assessments"
  ];

  return (
    <Box>
      <Navigation />
      
      {/* Hero Section */}
      <Box 
        sx={{ 
          background: 'linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)',
          color: 'white',
          py: { xs: 8, md: 12 },
          position: 'relative'
        }}
      >
        <Container maxWidth="lg">
          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} md={8}>
              <Typography 
                variant="h2" 
                sx={{ 
                  fontWeight: 700,
                  mb: 3,
                  fontSize: { xs: '2.5rem', md: '3.5rem' }
                }}
              >
                Legal Compliance & Security
              </Typography>
              <Typography 
                variant="h5" 
                sx={{ 
                  mb: 4,
                  opacity: 0.9,
                  fontWeight: 400
                }}
              >
                Enterprise-grade security, privacy protection, and regulatory compliance 
                for your astrology business software deployment
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                {certifications.slice(0, 3).map((cert, index) => (
                  <Chip 
                    key={index}
                    icon={<Verified />}
                    label={cert.name}
                    sx={{ 
                      bgcolor: 'rgba(255,255,255,0.2)', 
                      color: 'white',
                      fontWeight: 600
                    }}
                  />
                ))}
              </Box>
            </Grid>
            <Grid item xs={12} md={4}>
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center'
                }}
              >
                <Shield sx={{ fontSize: '12rem', opacity: 0.3 }} />
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Compliance Features */}
      <Container maxWidth="lg" sx={{ py: { xs: 8, md: 12 } }}>
        <Typography 
          variant="h3" 
          align="center" 
          sx={{ 
            fontWeight: 700, 
            mb: 2,
            color: '#1e293b'
          }}
        >
          Comprehensive Compliance Framework
        </Typography>
        <Typography 
          variant="h6" 
          align="center" 
          color="text.secondary" 
          sx={{ mb: 6, maxWidth: '800px', mx: 'auto' }}
        >
          Our platform ensures your astrology business meets all regulatory requirements 
          while maintaining the highest standards of security and privacy protection.
        </Typography>

        <Grid container spacing={4}>
          {complianceFeatures.map((feature, index) => (
            <Grid item xs={12} md={6} lg={4} key={index}>
              <Paper
                sx={{
                  p: 3,
                  height: '100%',
                  borderRadius: 3,
                  border: '1px solid rgba(0,0,0,0.08)',
                  '&:hover': {
                    boxShadow: '0 8px 30px rgba(0,0,0,0.12)',
                    transform: 'translateY(-2px)'
                  },
                  transition: 'all 0.3s ease'
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Box
                    sx={{
                      width: 48,
                      height: 48,
                      borderRadius: '12px',
                      backgroundColor: '#3b82f6',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mr: 2
                    }}
                  >
                    {React.cloneElement(feature.icon, { 
                      sx: { color: 'white', fontSize: '1.5rem' } 
                    })}
                  </Box>
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    {feature.title}
                  </Typography>
                </Box>
                <Typography variant="body2" color="text.secondary">
                  {feature.description}
                </Typography>
              </Paper>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* Security Measures */}
      <Box sx={{ bgcolor: '#f8fafc', py: { xs: 8, md: 12 } }}>
        <Container maxWidth="lg">
          <Grid container spacing={6}>
            <Grid item xs={12} md={6}>
              <Typography 
                variant="h4" 
                sx={{ 
                  fontWeight: 700, 
                  mb: 3,
                  color: '#1e293b'
                }}
              >
                Security Infrastructure
              </Typography>
              <Typography 
                variant="body1" 
                color="text.secondary" 
                sx={{ mb: 4 }}
              >
                Multi-layered security architecture protecting your client data, 
                business intelligence, and platform integrity with industry-leading protocols.
              </Typography>
              
              <List>
                {securityMeasures.map((measure, index) => (
                  <ListItem key={index} sx={{ px: 0, py: 0.5 }}>
                    <ListItemIcon sx={{ minWidth: 36 }}>
                      <CheckCircle sx={{ color: '#10b981', fontSize: '1.25rem' }} />
                    </ListItemIcon>
                    <ListItemText 
                      primary={measure}
                      primaryTypographyProps={{ variant: 'body2' }}
                    />
                  </ListItem>
                ))}
              </List>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Typography 
                variant="h4" 
                sx={{ 
                  fontWeight: 700, 
                  mb: 3,
                  color: '#1e293b'
                }}
              >
                Privacy Protection
              </Typography>
              <Typography 
                variant="body1" 
                color="text.secondary" 
                sx={{ mb: 4 }}
              >
                Comprehensive privacy safeguards ensuring client confidentiality, 
                data sovereignty, and compliance with global privacy regulations.
              </Typography>
              
              <List>
                {privacyPrinciples.map((principle, index) => (
                  <ListItem key={index} sx={{ px: 0, py: 0.5 }}>
                    <ListItemIcon sx={{ minWidth: 36 }}>
                      <PrivacyTip sx={{ color: '#3b82f6', fontSize: '1.25rem' }} />
                    </ListItemIcon>
                    <ListItemText 
                      primary={principle}
                      primaryTypographyProps={{ variant: 'body2' }}
                    />
                  </ListItem>
                ))}
              </List>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Certifications */}
      <Container maxWidth="lg" sx={{ py: { xs: 8, md: 12 } }}>
        <Typography 
          variant="h4" 
          align="center" 
          sx={{ 
            fontWeight: 700, 
            mb: 6,
            color: '#1e293b'
          }}
        >
          Industry Certifications & Standards
        </Typography>
        
        <Grid container spacing={3}>
          {certifications.map((cert, index) => (
            <Grid item xs={12} sm={6} md={4} lg={2.4} key={index}>
              <Paper
                sx={{
                  p: 3,
                  textAlign: 'center',
                  borderRadius: 2,
                  border: '2px solid #e5e7eb',
                  '&:hover': {
                    borderColor: '#3b82f6',
                    boxShadow: '0 4px 12px rgba(59, 130, 246, 0.15)'
                  },
                  transition: 'all 0.3s ease'
                }}
              >
                <Verified sx={{ fontSize: '2rem', color: '#3b82f6', mb: 1 }} />
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
                  {cert.name}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {cert.description}
                </Typography>
              </Paper>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* Legal Documentation */}
      <Box sx={{ bgcolor: '#1e293b', color: 'white', py: { xs: 8, md: 12 } }}>
        <Container maxWidth="lg">
          <Grid container spacing={6} alignItems="center">
            <Grid item xs={12} md={8}>
              <Typography 
                variant="h4" 
                sx={{ 
                  fontWeight: 700, 
                  mb: 3
                }}
              >
                Legal Documentation & Policies
              </Typography>
              <Typography 
                variant="body1" 
                sx={{ 
                  mb: 4,
                  opacity: 0.9
                }}
              >
                Access comprehensive legal documentation, privacy policies, terms of service, 
                and compliance guidelines for your business deployment.
              </Typography>
              
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <Button
                  variant="contained"
                  startIcon={<Download />}
                  sx={{
                    bgcolor: 'white',
                    color: '#1e293b',
                    '&:hover': { bgcolor: '#f1f5f9' }
                  }}
                >
                  Privacy Policy
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<Gavel />}
                  sx={{
                    borderColor: 'white',
                    color: 'white',
                    '&:hover': { 
                      borderColor: 'white',
                      bgcolor: 'rgba(255,255,255,0.1)' 
                    }
                  }}
                >
                  Terms of Service
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<Policy />}
                  sx={{
                    borderColor: 'white',
                    color: 'white',
                    '&:hover': { 
                      borderColor: 'white',
                      bgcolor: 'rgba(255,255,255,0.1)' 
                    }
                  }}
                >
                  Compliance Guide
                </Button>
              </Box>
            </Grid>
            <Grid item xs={12} md={4}>
              <Box sx={{ textAlign: 'center' }}>
                <Lock sx={{ fontSize: '8rem', opacity: 0.3 }} />
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>
    </Box>
  );
};

export default LegalCompliancePage;