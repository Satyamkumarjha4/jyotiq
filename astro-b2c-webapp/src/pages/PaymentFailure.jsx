import React, { useEffect } from 'react';
import {
  Box,
  Container,
  Card,
  CardContent,
  Typography,
  Button,
  Alert
} from '@mui/material';
import {
  Error as ErrorIcon,
  Refresh as RefreshIcon,
  Home as HomeIcon,
  Support as SupportIcon
} from '@mui/icons-material';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useUser } from '../contexts/UserContext';

const PaymentFailure = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { showNotification } = useUser();

  const errorMessage = searchParams.get('error') || 'Payment was not completed';

  useEffect(() => {
    showNotification('Payment failed. Please try again or contact support.', 'error');
  }, [showNotification]);

  const handleRetry = () => {
    navigate('/tokens');
  };

  const handleGoHome = () => {
    navigate('/');
  };

  return (
    <Container maxWidth="sm" sx={{ py: 8 }}>
      <Card sx={{ textAlign: 'center', p: 4 }}>
        <CardContent>
          {/* Error Icon */}
          <ErrorIcon sx={{ fontSize: 80, color: 'error.main', mb: 3 }} />
          
          {/* Error Message */}
          <Typography variant="h4" fontWeight="bold" gutterBottom>
            Payment Failed
          </Typography>
          
          <Typography variant="body1" color="text.secondary" gutterBottom sx={{ mb: 3 }}>
            We couldn't process your payment. This could be due to various reasons such as insufficient funds, network issues, or payment gateway problems.
          </Typography>

          {/* Error Details */}
          <Alert severity="error" sx={{ mb: 3, textAlign: 'left' }}>
            <Typography variant="subtitle2" gutterBottom>
              Error Details:
            </Typography>
            <Typography variant="body2">
              {errorMessage}
            </Typography>
          </Alert>

          {/* Troubleshooting Tips */}
          <Box sx={{ bgcolor: 'grey.50', p: 2, borderRadius: 2, mb: 3, textAlign: 'left' }}>
            <Typography variant="subtitle2" gutterBottom>
              What you can do:
            </Typography>
            <Typography variant="body2" component="div">
              • Check your internet connection<br/>
              • Verify your payment details<br/>
              • Ensure sufficient balance in your account<br/>
              • Try a different payment method<br/>
              • Contact our support team if the issue persists
            </Typography>
          </Box>

          {/* Action Buttons */}
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Button
              variant="contained"
              size="large"
              startIcon={<RefreshIcon />}
              onClick={handleRetry}
              sx={{ minWidth: 160 }}
            >
              Try Again
            </Button>
            <Button
              variant="outlined"
              size="large"
              startIcon={<HomeIcon />}
              onClick={handleGoHome}
              sx={{ minWidth: 160 }}
            >
              Go to Dashboard
            </Button>
          </Box>

          {/* Support Link */}
          <Box sx={{ mt: 3, pt: 2, borderTop: 1, borderColor: 'divider' }}>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Need help? Contact our support team
            </Typography>
            <Button
              variant="text"
              startIcon={<SupportIcon />}
              size="small"
              href="mailto:support@astroai.com"
            >
              support@astroai.com
            </Button>
          </Box>
        </CardContent>
      </Card>
    </Container>
  );
};

export default PaymentFailure;
