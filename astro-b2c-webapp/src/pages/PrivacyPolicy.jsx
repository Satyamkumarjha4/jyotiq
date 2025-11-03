import React from 'react';
import {
  Container,
  Box,
  Typography,
  Paper,
  Divider,
  List,
  ListItem,
  ListItemText,
  Link,
} from '@mui/material';

const PrivacyPolicy = () => {
  const lastUpdated = "October 16, 2025";

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Paper elevation={3} sx={{ p: { xs: 3, md: 5 }, borderRadius: 3 }}>
        {/* Header */}
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <Typography variant="h2" fontWeight="bold" gutterBottom sx={{ color: 'primary.main' }}>
            🛡️ Privacy Policy
          </Typography>
          <Typography variant="subtitle1" color="text.secondary">
            Jyotiq - Astrology Services
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            Last Updated: {lastUpdated}
          </Typography>
        </Box>

        <Divider sx={{ my: 3 }} />

        {/* Introduction */}
        <Section title="1. Introduction">
          <Typography variant="body1" paragraph>
            Welcome to Jyotiq ("we," "our," or "us"). We are committed to protecting your personal information and your right to privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our astrology services mobile application and website (collectively, the "Service").
          </Typography>
          <Typography variant="body1" paragraph>
            Please read this Privacy Policy carefully. By accessing or using our Service, you acknowledge that you have read, understood, and agree to be bound by all the terms of this Privacy Policy. If you do not agree with the terms of this Privacy Policy, please do not access or use the Service.
          </Typography>
        </Section>

        {/* Information We Collect */}
        <Section title="2. Information We Collect">
          <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
            2.1 Personal Information You Provide
          </Typography>
          <Typography variant="body1" paragraph>
            We collect the following personal information that you voluntarily provide to us:
          </Typography>
          <List>
            <ListItem>
              <ListItemText 
                primary="Account Information"
                secondary="Name, email address, phone number, date of birth, gender, and password when you create an account"
              />
            </ListItem>
            <ListItem>
              <ListItemText 
                primary="Birth Details"
                secondary="Date of birth, time of birth, and place of birth (required for astrological calculations and chart generation)"
              />
            </ListItem>
            <ListItem>
              <ListItemText 
                primary="Payment Information"
                secondary="Payment method details, billing address (processed securely through third-party payment processors)"
              />
            </ListItem>
            <ListItem>
              <ListItemText 
                primary="Communication Data"
                secondary="Messages you send through our chat service, feedback, and customer support inquiries"
              />
            </ListItem>
          </List>

          <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
            2.2 Information Automatically Collected
          </Typography>
          <List>
            <ListItem>
              <ListItemText 
                primary="Device Information"
                secondary="Device type, operating system, unique device identifiers, and mobile network information"
              />
            </ListItem>
            <ListItem>
              <ListItemText 
                primary="Usage Data"
                secondary="App features used, time spent on the app, interaction data, and crash reports"
              />
            </ListItem>
            <ListItem>
              <ListItemText 
                primary="Location Data"
                secondary="Approximate location based on IP address (with your consent for precise location for panchang calculations)"
              />
            </ListItem>
            <ListItem>
              <ListItemText 
                primary="Cookies and Tracking Technologies"
                secondary="We use cookies, web beacons, and similar technologies to enhance user experience and analyze usage patterns"
              />
            </ListItem>
          </List>
        </Section>

        {/* How We Use Your Information */}
        <Section title="3. How We Use Your Information">
          <Typography variant="body1" paragraph>
            We use the collected information for the following purposes:
          </Typography>
          <List>
            <ListItem>
              <ListItemText primary="• Provide personalized astrology readings, predictions, and chart calculations" />
            </ListItem>
            <ListItem>
              <ListItemText primary="• Create and manage your user account" />
            </ListItem>
            <ListItem>
              <ListItemText primary="• Process payments and manage token-based transactions" />
            </ListItem>
            <ListItem>
              <ListItemText primary="• Communicate with you about our services, updates, and promotional offers" />
            </ListItem>
            <ListItem>
              <ListItemText primary="• Improve and optimize our Service through analytics and user feedback" />
            </ListItem>
            <ListItem>
              <ListItemText primary="• Ensure security and prevent fraud" />
            </ListItem>
            <ListItem>
              <ListItemText primary="• Comply with legal obligations and resolve disputes" />
            </ListItem>
            <ListItem>
              <ListItemText primary="• Send push notifications (with your consent)" />
            </ListItem>
          </List>
        </Section>

        {/* Data Sharing and Disclosure */}
        <Section title="4. Data Sharing and Disclosure">
          <Typography variant="body1" paragraph>
            We do not sell your personal information. We may share your information in the following circumstances:
          </Typography>
          <List>
            <ListItem>
              <ListItemText 
                primary="Service Providers"
                secondary="Third-party vendors who perform services on our behalf (payment processors, cloud hosting, analytics providers)"
              />
            </ListItem>
            <ListItem>
              <ListItemText 
                primary="Legal Requirements"
                secondary="When required by law, court order, or governmental authority"
              />
            </ListItem>
            <ListItem>
              <ListItemText 
                primary="Business Transfers"
                secondary="In connection with a merger, acquisition, or sale of assets (users will be notified)"
              />
            </ListItem>
            <ListItem>
              <ListItemText 
                primary="With Your Consent"
                secondary="When you explicitly consent to sharing your information"
              />
            </ListItem>
          </List>
        </Section>

        {/* Data Security */}
        <Section title="5. Data Security">
          <Typography variant="body1" paragraph>
            We implement appropriate technical and organizational security measures to protect your personal information, including:
          </Typography>
          <List>
            <ListItem><ListItemText primary="• Encryption of data in transit and at rest" /></ListItem>
            <ListItem><ListItemText primary="• Secure authentication and access controls" /></ListItem>
            <ListItem><ListItemText primary="• Regular security assessments and updates" /></ListItem>
            <ListItem><ListItemText primary="• Secure payment processing through PCI-DSS compliant providers" /></ListItem>
          </List>
          <Typography variant="body1" paragraph sx={{ mt: 2 }}>
            However, no method of transmission over the internet or electronic storage is 100% secure. While we strive to protect your information, we cannot guarantee absolute security.
          </Typography>
        </Section>

        {/* Data Retention */}
        <Section title="6. Data Retention">
          <Typography variant="body1" paragraph>
            We retain your personal information for as long as necessary to:
          </Typography>
          <List>
            <ListItem><ListItemText primary="• Provide our services to you" /></ListItem>
            <ListItem><ListItemText primary="• Comply with legal obligations (e.g., tax and accounting requirements)" /></ListItem>
            <ListItem><ListItemText primary="• Resolve disputes and enforce our agreements" /></ListItem>
          </List>
          <Typography variant="body1" paragraph sx={{ mt: 2 }}>
            When you delete your account, we will delete or anonymize your personal information within 30 days, except where we are legally required to retain certain information.
          </Typography>
        </Section>

        {/* Your Rights */}
        <Section title="7. Your Privacy Rights">
          <Typography variant="body1" paragraph>
            Depending on your location, you may have the following rights:
          </Typography>
          <List>
            <ListItem><ListItemText primary="• Access: Request access to your personal information" /></ListItem>
            <ListItem><ListItemText primary="• Correction: Request correction of inaccurate information" /></ListItem>
            <ListItem><ListItemText primary="• Deletion: Request deletion of your personal information" /></ListItem>
            <ListItem><ListItemText primary="• Data Portability: Request a copy of your data in a portable format" /></ListItem>
            <ListItem><ListItemText primary="• Opt-out: Opt-out of marketing communications and data processing" /></ListItem>
            <ListItem><ListItemText primary="• Withdraw Consent: Withdraw consent for data processing where applicable" /></ListItem>
          </List>
          <Typography variant="body1" paragraph sx={{ mt: 2 }}>
            To exercise these rights, please contact us at{' '}
            <Link href="mailto:info@astroraag.com" color="primary">
              info@astroraag.com
            </Link>
          </Typography>
        </Section>

        {/* Children's Privacy */}
        <Section title="8. Children's Privacy">
          <Typography variant="body1" paragraph>
            Our Service is not intended for children under the age of 13 (or 16 in certain jurisdictions). We do not knowingly collect personal information from children. If you are a parent or guardian and believe your child has provided us with personal information, please contact us immediately, and we will delete such information.
          </Typography>
        </Section>

        {/* International Data Transfers */}
        <Section title="9. International Data Transfers">
          <Typography variant="body1" paragraph>
            Your information may be transferred to and processed in countries other than your country of residence. These countries may have different data protection laws. We ensure appropriate safeguards are in place to protect your information in accordance with this Privacy Policy.
          </Typography>
        </Section>

        {/* Third-Party Services */}
        <Section title="10. Third-Party Services">
          <Typography variant="body1" paragraph>
            Our Service may contain links to third-party websites or services. We are not responsible for the privacy practices of these third parties. We encourage you to review their privacy policies before providing any information.
          </Typography>
        </Section>

        {/* Changes to Privacy Policy */}
        <Section title="11. Changes to This Privacy Policy">
          <Typography variant="body1" paragraph>
            We may update this Privacy Policy from time to time. We will notify you of any material changes by:
          </Typography>
          <List>
            <ListItem><ListItemText primary="• Posting the updated policy on our Service" /></ListItem>
            <ListItem><ListItemText primary="• Sending you an email notification" /></ListItem>
            <ListItem><ListItemText primary="• Displaying an in-app notification" /></ListItem>
          </List>
          <Typography variant="body1" paragraph sx={{ mt: 2 }}>
            Your continued use of the Service after changes indicates your acceptance of the updated Privacy Policy.
          </Typography>
        </Section>

        {/* Contact Information */}
        <Section title="12. Contact Us">
          <Typography variant="body1" paragraph>
            If you have any questions, concerns, or requests regarding this Privacy Policy or our data practices, please contact us:
          </Typography>
          <Box sx={{ mt: 2, p: 2, bgcolor: 'grey.50', borderRadius: 2 }}>
            <Typography variant="body1" fontWeight="bold">Jyotiq Astrology Services</Typography>
            <Typography variant="body2" sx={{ mt: 1 }}>
              📧 Email: <Link href="mailto:info@astroraag.com" color="primary">info@astroraag.com</Link>
            </Typography>
            <Typography variant="body2" sx={{ mt: 1 }}>
              📧 Privacy Email: <Link href="mailto:info@astroraag.com" color="primary">info@astroraag.com</Link>
            </Typography>
          </Box>
        </Section>

        {/* GDPR and CCPA Compliance */}
        <Section title="13. Regional Specific Rights">
          <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
            13.1 For EU/EEA Users (GDPR)
          </Typography>
          <Typography variant="body1" paragraph>
            If you are located in the European Union or European Economic Area, you have additional rights under the General Data Protection Regulation (GDPR), including the right to lodge a complaint with your local data protection authority.
          </Typography>

          <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
            13.2 For California Users (CCPA)
          </Typography>
          <Typography variant="body1" paragraph>
            California residents have specific rights under the California Consumer Privacy Act (CCPA), including the right to know what personal information is collected and the right to opt-out of the sale of personal information (we do not sell personal information).
          </Typography>
        </Section>

        {/* Footer Note */}
        <Box sx={{ mt: 4, p: 2, bgcolor: 'primary.lighter', borderRadius: 2, textAlign: 'center' }}>
          <Typography variant="body2" color="text.secondary">
            By using Jyotiq, you acknowledge that you have read and understood this Privacy Policy.
          </Typography>
        </Box>
      </Paper>
    </Container>
  );
};

// Section Component for better organization
const Section = ({ title, children }) => (
  <Box sx={{ mb: 4 }}>
    <Typography variant="h5" fontWeight="bold" gutterBottom sx={{ color: 'primary.main' }}>
      {title}
    </Typography>
    {children}
  </Box>
);

export default PrivacyPolicy;
