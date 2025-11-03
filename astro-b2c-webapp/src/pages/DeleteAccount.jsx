import React from 'react';
import { Container, Paper, Box, Typography, Link, Button } from '@mui/material';

const DeleteAccount = () => {
  return (
    <Container maxWidth="sm" sx={{ py: 6 }}>
      <Paper elevation={3} sx={{ p: 4, borderRadius: 2 }}>
        <Box sx={{ textAlign: 'center' }}>
          <Typography variant="h4" fontWeight="bold" gutterBottom>
            Delete Account
          </Typography>
          <Typography variant="body1" sx={{ mb: 2, color: 'text.secondary' }}>
            We're sorry to see you go. If you'd like to delete your Jyotiq account and all associated data, please email us and we'll process your request.
          </Typography>

          <Typography variant="body1" sx={{ mb: 3 }}>
            Email: <Link href="mailto:info@astroraag.com">info@astroraag.com</Link>
          </Typography>

          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Please include in your email:
          </Typography>
          <Box sx={{ textAlign: 'left', mx: 'auto', maxWidth: 420 }}>
            <Typography variant="body2">• Your registered email address</Typography>
            <Typography variant="body2">• A short reason for deletion (optional)</Typography>
            <Typography variant="body2">• Confirmation that you understand this action is irreversible</Typography>
          </Box>

          <Box sx={{ mt: 3 }}>
            <Button variant="contained" color="primary" href="mailto:info@astroraag.com">
              Email us to delete account
            </Button>
          </Box>
        </Box>
      </Paper>
    </Container>
  );
};

export default DeleteAccount;
