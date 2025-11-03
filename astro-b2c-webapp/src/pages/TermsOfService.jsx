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
  Alert,
} from '@mui/material';

const TermsOfService = () => {
  const lastUpdated = "October 16, 2025";

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Paper elevation={3} sx={{ p: { xs: 3, md: 5 }, borderRadius: 3 }}>
        {/* Header */}
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <Typography variant="h2" fontWeight="bold" gutterBottom sx={{ color: 'primary.main' }}>
            ⚖️ Terms of Service
          </Typography>
          <Typography variant="subtitle1" color="text.secondary">
            Jyotiq - Astrology Services
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            Last Updated: {lastUpdated}
          </Typography>
        </Box>

        <Divider sx={{ my: 3 }} />

        {/* Important Notice */}
        <Alert severity="warning" sx={{ mb: 3 }}>
          <Typography variant="body2" fontWeight="bold">
            IMPORTANT: Please read these Terms of Service carefully before using Jyotiq. By accessing or using our Service, you agree to be bound by these Terms.
          </Typography>
        </Alert>

        {/* Agreement to Terms */}
        <Section title="1. Agreement to Terms">
          <Typography variant="body1" paragraph>
            These Terms of Service ("Terms") constitute a legally binding agreement between you ("User," "you," or "your") and Jyotiq ("Company," "we," "our," or "us") concerning your access to and use of the Jyotiq mobile application and website (collectively, the "Service").
          </Typography>
          <Typography variant="body1" paragraph>
            By accessing or using the Service, you acknowledge that you have read, understood, and agree to be bound by these Terms, including our Privacy Policy. If you do not agree with these Terms, you must immediately discontinue use of the Service.
          </Typography>
        </Section>

        {/* Eligibility */}
        <Section title="2. Eligibility and Account Registration">
          <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
            2.1 Age Requirement
          </Typography>
          <Typography variant="body1" paragraph>
            You must be at least 18 years of age (or the age of majority in your jurisdiction) to use our Service. By using the Service, you represent and warrant that you meet this age requirement.
          </Typography>

          <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
            2.2 Account Registration
          </Typography>
          <Typography variant="body1" paragraph>
            To access certain features, you must create an account. You agree to:
          </Typography>
          <List>
            <ListItem><ListItemText primary="• Provide accurate, current, and complete information during registration" /></ListItem>
            <ListItem><ListItemText primary="• Maintain and update your information to keep it accurate and complete" /></ListItem>
            <ListItem><ListItemText primary="• Maintain the security of your password and account credentials" /></ListItem>
            <ListItem><ListItemText primary="• Accept all responsibility for activities that occur under your account" /></ListItem>
            <ListItem><ListItemText primary="• Notify us immediately of any unauthorized access or security breach" /></ListItem>
          </List>
        </Section>

        {/* Description of Service */}
        <Section title="3. Description of Service">
          <Typography variant="body1" paragraph>
            Jyotiq provides astrological services including but not limited to:
          </Typography>
          <List>
            <ListItem><ListItemText primary="• Personalized horoscope readings and predictions" /></ListItem>
            <ListItem><ListItemText primary="• Kundali (birth chart) generation and analysis" /></ListItem>
            <ListItem><ListItemText primary="• Dasha and planetary period calculations" /></ListItem>
            <ListItem><ListItemText primary="• Panchang (daily astrological calendar) information" /></ListItem>
            <ListItem><ListItemText primary="• AI-powered chat consultations with astrology experts" /></ListItem>
            <ListItem><ListItemText primary="• Love, career, health, and timing guidance based on astrology" /></ListItem>
          </List>
          <Typography variant="body1" paragraph sx={{ mt: 2, fontWeight: 'bold' }}>
            DISCLAIMER: Astrology services are for entertainment and informational purposes only. They should not be considered as professional advice for medical, legal, financial, or other important life decisions.
          </Typography>
        </Section>

        {/* Token System and Payments */}
        <Section title="4. Token System and Payments">
          <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
            4.1 Token Purchase
          </Typography>
          <Typography variant="body1" paragraph>
            Our Service operates on a token-based system. You purchase tokens which can be used to access premium features and consultations. All token purchases are:
          </Typography>
          <List>
            <ListItem><ListItemText primary="• Final and non-refundable except as required by law" /></ListItem>
            <ListItem><ListItemText primary="• Subject to applicable taxes and fees" /></ListItem>
            <ListItem><ListItemText primary="• Processed through secure third-party payment processors" /></ListItem>
          </List>

          <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
            4.2 Token Expiration
          </Typography>
          <Typography variant="body1" paragraph>
            Tokens do not expire unless specifically stated in a promotional offer. However, we reserve the right to implement expiration policies with advance notice to users.
          </Typography>

          <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
            4.3 Refund Policy
          </Typography>
          <Typography variant="body1" paragraph>
            Refunds may be issued in the following circumstances:
          </Typography>
          <List>
            <ListItem><ListItemText primary="• Technical errors that prevented service delivery" /></ListItem>
            <ListItem><ListItemText primary="• Duplicate charges or billing errors" /></ListItem>
            <ListItem><ListItemText primary="• Requests made within 7 days of purchase for unused tokens" /></ListItem>
          </List>
          <Typography variant="body1" paragraph>
            Refund requests must be submitted to{' '}
            <Link href="mailto:info@astroraag.com" color="primary">
              info@astroraag.com
            </Link>{' '}
            with proof of purchase.
          </Typography>
        </Section>

        {/* User Responsibilities */}
        <Section title="5. User Responsibilities and Prohibited Conduct">
          <Typography variant="body1" paragraph>
            You agree NOT to:
          </Typography>
          <List>
            <ListItem><ListItemText primary="• Use the Service for any illegal or unauthorized purpose" /></ListItem>
            <ListItem><ListItemText primary="• Violate any local, state, national, or international law" /></ListItem>
            <ListItem><ListItemText primary="• Share your account credentials with others" /></ListItem>
            <ListItem><ListItemText primary="• Attempt to gain unauthorized access to the Service or its systems" /></ListItem>
            <ListItem><ListItemText primary="• Use automated scripts, bots, or crawlers to access the Service" /></ListItem>
            <ListItem><ListItemText primary="• Reverse engineer, decompile, or disassemble any part of the Service" /></ListItem>
            <ListItem><ListItemText primary="• Upload viruses, malware, or any harmful code" /></ListItem>
            <ListItem><ListItemText primary="• Harass, abuse, or harm other users or our staff" /></ListItem>
            <ListItem><ListItemText primary="• Impersonate any person or entity" /></ListItem>
            <ListItem><ListItemText primary="• Use the Service to send spam or unsolicited messages" /></ListItem>
          </List>
        </Section>

        {/* Intellectual Property */}
        <Section title="6. Intellectual Property Rights">
          <Typography variant="body1" paragraph>
            All content, features, and functionality of the Service, including but not limited to text, graphics, logos, icons, images, audio clips, software, and data compilations, are the exclusive property of Jyotiq or its licensors and are protected by international copyright, trademark, patent, trade secret, and other intellectual property laws.
          </Typography>
          <Typography variant="body1" paragraph>
            You are granted a limited, non-exclusive, non-transferable, revocable license to access and use the Service for personal, non-commercial purposes. You may not:
          </Typography>
          <List>
            <ListItem><ListItemText primary="• Copy, modify, distribute, sell, or lease any part of the Service" /></ListItem>
            <ListItem><ListItemText primary="• Create derivative works based on the Service" /></ListItem>
            <ListItem><ListItemText primary="• Use our trademarks without prior written permission" /></ListItem>
          </List>
        </Section>

        {/* User Content */}
        <Section title="7. User-Generated Content">
          <Typography variant="body1" paragraph>
            You retain ownership of any content you submit through the Service (birth details, questions, feedback). However, by submitting content, you grant us a worldwide, non-exclusive, royalty-free license to use, reproduce, and display such content solely for providing and improving the Service.
          </Typography>
          <Typography variant="body1" paragraph>
            You represent and warrant that you own or have the necessary rights to all content you submit and that such content does not violate any third-party rights or applicable laws.
          </Typography>
        </Section>

        {/* Disclaimer of Warranties */}
        <Section title="8. Disclaimer of Warranties">
          <Typography variant="body1" paragraph fontWeight="bold">
            THE SERVICE IS PROVIDED ON AN "AS IS" AND "AS AVAILABLE" BASIS WITHOUT WARRANTIES OF ANY KIND, EITHER EXPRESS OR IMPLIED.
          </Typography>
          <Typography variant="body1" paragraph>
            We make no warranties or representations about:
          </Typography>
          <List>
            <ListItem><ListItemText primary="• The accuracy, completeness, or reliability of astrological predictions" /></ListItem>
            <ListItem><ListItemText primary="• The suitability of the Service for any particular purpose" /></ListItem>
            <ListItem><ListItemText primary="• Uninterrupted or error-free operation of the Service" /></ListItem>
            <ListItem><ListItemText primary="• The security of data transmission over the internet" /></ListItem>
          </List>
          <Typography variant="body1" paragraph sx={{ mt: 2, fontWeight: 'bold' }}>
            ASTROLOGY IS NOT A SCIENCE. Readings and predictions are based on traditional astrological principles and should be viewed as guidance and entertainment, not as absolute truth or professional advice.
          </Typography>
        </Section>

        {/* Limitation of Liability */}
        <Section title="9. Limitation of Liability">
          <Typography variant="body1" paragraph fontWeight="bold">
            TO THE FULLEST EXTENT PERMITTED BY LAW, JYOTIQ SHALL NOT BE LIABLE FOR:
          </Typography>
          <List>
            <ListItem><ListItemText primary="• Any indirect, incidental, special, consequential, or punitive damages" /></ListItem>
            <ListItem><ListItemText primary="• Loss of profits, data, use, goodwill, or other intangible losses" /></ListItem>
            <ListItem><ListItemText primary="• Damages resulting from your reliance on astrological predictions" /></ListItem>
            <ListItem><ListItemText primary="• Unauthorized access to or alteration of your transmissions or data" /></ListItem>
            <ListItem><ListItemText primary="• Statements or conduct of any third party on the Service" /></ListItem>
          </List>
          <Typography variant="body1" paragraph sx={{ mt: 2 }}>
            OUR TOTAL LIABILITY SHALL NOT EXCEED THE AMOUNT YOU PAID TO US IN THE PAST SIX MONTHS, OR $100, WHICHEVER IS LESS.
          </Typography>
        </Section>

        {/* Indemnification */}
        <Section title="10. Indemnification">
          <Typography variant="body1" paragraph>
            You agree to indemnify, defend, and hold harmless Jyotiq, its officers, directors, employees, agents, and licensors from any claims, liabilities, damages, losses, costs, or expenses (including reasonable attorneys' fees) arising from:
          </Typography>
          <List>
            <ListItem><ListItemText primary="• Your violation of these Terms" /></ListItem>
            <ListItem><ListItemText primary="• Your violation of any rights of a third party" /></ListItem>
            <ListItem><ListItemText primary="• Your use or misuse of the Service" /></ListItem>
            <ListItem><ListItemText primary="• Your breach of any applicable laws or regulations" /></ListItem>
          </List>
        </Section>

        {/* Termination */}
        <Section title="11. Termination">
          <Typography variant="body1" paragraph>
            We reserve the right to suspend or terminate your account and access to the Service at our sole discretion, without notice, for:
          </Typography>
          <List>
            <ListItem><ListItemText primary="• Violation of these Terms" /></ListItem>
            <ListItem><ListItemText primary="• Fraudulent or illegal activities" /></ListItem>
            <ListItem><ListItemText primary="• Abuse of the Service or our staff" /></ListItem>
            <ListItem><ListItemText primary="• Any other reason we deem necessary to protect the Service or other users" /></ListItem>
          </List>
          <Typography variant="body1" paragraph sx={{ mt: 2 }}>
            Upon termination, your right to use the Service will immediately cease. You may also terminate your account at any time through the app settings or by contacting us.
          </Typography>
        </Section>

        {/* Dispute Resolution */}
        <Section title="12. Dispute Resolution and Governing Law">
          <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
            12.1 Governing Law
          </Typography>
          <Typography variant="body1" paragraph>
            These Terms shall be governed by and construed in accordance with the laws of [Your Jurisdiction], without regard to its conflict of law provisions.
          </Typography>

          <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
            12.2 Dispute Resolution
          </Typography>
          <Typography variant="body1" paragraph>
            Any dispute arising from these Terms or the Service shall be resolved through:
          </Typography>
          <List>
            <ListItem><ListItemText primary="1. Good faith negotiation between the parties" /></ListItem>
            <ListItem><ListItemText primary="2. Mediation if negotiation fails" /></ListItem>
            <ListItem><ListItemText primary="3. Binding arbitration in accordance with applicable arbitration rules" /></ListItem>
          </List>
          <Typography variant="body1" paragraph sx={{ mt: 2 }}>
            You waive any right to participate in a class action lawsuit or class-wide arbitration.
          </Typography>
        </Section>

        {/* Changes to Terms */}
        <Section title="13. Changes to Terms of Service">
          <Typography variant="body1" paragraph>
            We reserve the right to modify these Terms at any time. We will notify users of material changes through:
          </Typography>
          <List>
            <ListItem><ListItemText primary="• Email notification to your registered email address" /></ListItem>
            <ListItem><ListItemText primary="• In-app notification upon opening the app" /></ListItem>
            <ListItem><ListItemText primary="• Posting the updated Terms on our website" /></ListItem>
          </List>
          <Typography variant="body1" paragraph sx={{ mt: 2 }}>
            Your continued use of the Service after changes take effect constitutes acceptance of the revised Terms. If you do not agree to the changes, you must stop using the Service and may request account deletion.
          </Typography>
        </Section>

        {/* Severability */}
        <Section title="14. Severability and Waiver">
          <Typography variant="body1" paragraph>
            If any provision of these Terms is found to be invalid or unenforceable, the remaining provisions shall continue in full force and effect. Our failure to enforce any right or provision shall not constitute a waiver of such right or provision.
          </Typography>
        </Section>

        {/* Entire Agreement */}
        <Section title="15. Entire Agreement">
          <Typography variant="body1" paragraph>
            These Terms, together with our Privacy Policy, constitute the entire agreement between you and Jyotiq regarding the use of the Service and supersede all prior agreements and understandings.
          </Typography>
        </Section>

        {/* Contact Information */}
        <Section title="16. Contact Information">
          <Typography variant="body1" paragraph>
            For questions, concerns, or support regarding these Terms of Service, please contact us:
          </Typography>
          <Box sx={{ mt: 2, p: 2, bgcolor: 'grey.50', borderRadius: 2 }}>
            <Typography variant="body1" fontWeight="bold">Jyotiq Astrology Services</Typography>
            <Typography variant="body2" sx={{ mt: 1 }}>
              📧 Support Email: <Link href="mailto:info@astroraag.com" color="primary">info@astroraag.com</Link>
            </Typography>
            <Typography variant="body2" sx={{ mt: 1 }}>
              📧 Legal Email: <Link href="mailto:info@astroraag.com" color="primary">info@astroraag.com</Link>
            </Typography>
          </Box>
        </Section>

        {/* Acknowledgment */}
        <Alert severity="info" sx={{ mt: 4 }}>
          <Typography variant="body2" fontWeight="bold">
            ACKNOWLEDGMENT
          </Typography>
          <Typography variant="body2" sx={{ mt: 1 }}>
            By using Jyotiq, you acknowledge that you have read, understood, and agree to be bound by these Terms of Service. You also acknowledge that astrology services are for entertainment and guidance purposes only and should not replace professional advice.
          </Typography>
        </Alert>

        {/* Footer Note */}
        <Box sx={{ mt: 4, p: 2, bgcolor: 'primary.lighter', borderRadius: 2, textAlign: 'center' }}>
          <Typography variant="body2" color="text.secondary">
            Thank you for choosing Jyotiq. We wish you cosmic clarity and guidance on your journey! 🌟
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

export default TermsOfService;
