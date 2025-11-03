import React, { useEffect } from 'react';
import {
  Box,
  Container,
  Card,
  CardContent,
  Typography,
  Button,
  Chip
} from '@mui/material';
import {
  CheckCircle as CheckCircleIcon,
  Token as TokenIcon,
  Chat as ChatIcon,
  Home as HomeIcon
} from '@mui/icons-material';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useUser } from '../contexts/UserContext';

const PaymentSuccess = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { showNotification } = useUser();

  useEffect(() => {
    showNotification('Payment successful! Your tokens have been added to your account.', 'success');
  }, [showNotification]);

  const handleContinue = () => {
    navigate('/chat');
  };

  const handleGoHome = () => {
    navigate('/');
  };

  return (
    <Container maxWidth="sm" sx={{ py: 8 }}>
      <Card sx={{ textAlign: 'center', p: 4 }}>
        <CardContent>
          {/* Success Icon */}
          <CheckCircleIcon sx={{ fontSize: 80, color: 'success.main', mb: 3 }} />
          
          {/* Success Message */}
          <Typography variant="h4" fontWeight="bold" gutterBottom>
            Payment Successful!
          </Typography>
          
          <Typography variant="body1" color="text.secondary" gutterBottom sx={{ mb: 3 }}>
            Your token purchase was completed successfully. You can now continue chatting with our AI astrologers.
          </Typography>

          {/* Transaction Details */}
          <Box sx={{ bgcolor: 'grey.50', p: 2, borderRadius: 2, mb: 3 }}>
            <Typography variant="subtitle2" gutterBottom>
              Transaction Details
            </Typography>
            <Chip 
              icon={<TokenIcon />} 
              label="Tokens Added Successfully" 
              color="success" 
              sx={{ mb: 1 }}
            />
            <Typography variant="body2" color="text.secondary">
              Your tokens have been added to your account and are ready to use.
            </Typography>
          </Box>

          {/* Action Buttons */}
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Button
              variant="contained"
              size="large"
              startIcon={<ChatIcon />}
              onClick={handleContinue}
              sx={{ minWidth: 160 }}
            >
              Start Chatting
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
        </CardContent>
      </Card>
    </Container>
  );
};

export default PaymentSuccess;
