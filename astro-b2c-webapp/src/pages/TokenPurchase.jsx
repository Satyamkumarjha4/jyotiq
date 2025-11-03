// Token Purchase Page with Payment Gateway Integration
import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Container,
  Card,
  CardContent,
  CardActions,
  Typography,
  Button,
  Grid,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  CircularProgress,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
  Paper,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  LinearProgress,
  IconButton,
  Tooltip,
  Badge
} from '@mui/material';
import {
  ShoppingCart as ShoppingCartIcon,
  CheckCircle as CheckCircleIcon,
  Star as StarIcon,
  Token as TokenIcon,
  CreditCard as CreditCardIcon,
  AccountBalance as AccountBalanceIcon,
  LocalOffer as OfferIcon,
  Security as SecurityIcon,
  Speed as SpeedIcon,
  Timeline as TimelineIcon,
  Refresh as RefreshIcon,
  Payment as PaymentIcon
} from '@mui/icons-material';
import { useUser } from '../contexts/UserContext';
import { paymentService } from '../services/paymentService';
import { authService } from '../services/authService';
import { API_BASE_URL, APP_CONFIG } from '../config';
import { tokenService } from '../services/tokenService';
import TokenDisplay from '../components/TokenDisplay';
const TokenPurchase = ({ onTokenUpdate }) => {
  const { user, showNotification } = useUser();
  const [tokenData, setTokenData] = useState(tokenService.getCachedTokenBalance());
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [purchaseDialog, setPurchaseDialog] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('mock');
  const [transactionHistory, setTransactionHistory] = useState([]);
  const [processing, setProcessing] = useState(false);
const [razorpayOrder, setRazorpayOrder] = useState(null);
  useEffect(() => {
    loadPackages();
    loadTransactionHistory();
    // Subscribe to token updates
    const unsubscribe = tokenService.subscribe(setTokenData);
    tokenService.fetchTokenBalance();
    return unsubscribe;
  }, []);

  const loadPackages = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/chat/tokens/packages`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authService.getTokens().local}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch packages');
      }

      const data = await response.json();
      
      if (data.success && Array.isArray(data.packages)) {
        setPackages(data.packages);
      } else {
        throw new Error('Invalid package data received');
      }
    } catch (error) {
      console.error('Error loading packages:', error);
      showNotification('Failed to load token packages', 'error');
      // Set empty array if fetch fails
      setPackages([]);
    } finally {
      setLoading(false);
    }
  };

  const loadTransactionHistory = async () => {
    try {
      // Try to fetch from backend API first
      const response = await fetch(`${API_BASE_URL}/api/chat/tokens/history?page=1&limit=10`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authService.getTokens().local}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success && data.transactions) {
          // Also fetch packages to get price information
          const packagesResponse = await fetch(`${API_BASE_URL}/api/chat/tokens/packages`, {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${authService.getTokens().local}`
            }
          });
          
          let packages = [];
          if (packagesResponse.ok) {
            const packagesData = await packagesResponse.json();
            packages = packagesData.packages || [];
          }
          
          // Format transactions for display
          const formattedHistory = data.transactions.map(tx => {
            // Determine package name based on transaction type
            let packageName = 'Token Transaction';
            let transactionAmount = 0;
            
            if (tx.type === 'purchase' && tx.metadata?.packageId?.name) {
              packageName = tx.metadata.packageId.name;
              // Find the package to get the price
              const packageInfo = packages.find(pkg => pkg.name === packageName);
              transactionAmount = packageInfo?.price || 0;
            } else if (tx.type === 'usage') {
              if (tx.description && tx.description.toLowerCase().includes('api usage')) {
                packageName = 'Chat Message Sent';
              } else {
                packageName = tx.description || 'API usage';
              }
              transactionAmount = 0; // Usage is free
            }
            
            // For purchases, amount is positive and represents tokens bought
            // For usage, amount is negative and represents tokens consumed
            const tokenAmount = tx.type === 'purchase' ? tx.amount : Math.abs(tx.amount);
            
            return {
              id: tx._id || tx.id,
              packageName: packageName,
              tokens: tokenAmount,
              amount: transactionAmount,
              status: tx.status === 'completed' ? 'Completed' : tx.status,
              timestamp: tx.createdAt || tx.timestamp,
              orderId: tx.metadata?.orderId,
              type: tx.type
            };
          });
          setTransactionHistory(formattedHistory);
          
          // Also store in localStorage as backup
          localStorage.setItem('token_purchase_history', JSON.stringify(formattedHistory));
          return;
        }
      }
    } catch (error) {
      console.warn('Failed to fetch transaction history from API:', error);
    }
    
    // Fallback to localStorage
    const history = JSON.parse(localStorage.getItem('token_purchase_history') || '[]');
    setTransactionHistory(history);
  };

  const handlePurchaseClick = (pkg) => {
    setSelectedPackage(pkg);
    setPurchaseDialog(true);
  };

  const createRazorpayOrder = async (packageData) => {
    try {
      console.log('Creating Razorpay order for package:', packageData);
      const response = await fetch(`${API_BASE_URL}/api/chat/tokens/create-order`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authService.getTokens().local}`
        },
        body: JSON.stringify({
          packageId: packageData._id || packageData.code // Send either MongoDB ID or package code
        })
      });

      if (!response.ok) {
        throw new Error('Failed to create order');
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error creating order:', error);
      throw error;
    }
  };

  const handleRazorpayPayment = (orderData, packageData) => {
    const options = {
      key: import.meta.env.VITE_RAZORPAY_KEY_ID,
      amount: orderData.amount,
      currency: orderData.currency,
      name: 'Astrology App',
      description: `Purchase ${packageData.name}`,
      order_id: orderData.orderId,
      handler: async function (response) {
        try {
          setProcessing(true);
          
          // Include packageId in the verification request
          const verifyResponse = await fetch(`${API_BASE_URL}/api/chat/tokens/purchase`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${authService.getTokens().local}`
            },
            body: JSON.stringify({
              packageId: packageData._id || packageData.code || packageData.id,
              paymentMethod: 'razorpay',
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_signature: response.razorpay_signature
            })
          });

          if (!verifyResponse.ok) {
            throw new Error('Payment verification failed');
          }

          const result = await verifyResponse.json();
          
          if (result.success) {
            // Refresh token balance from backend
            await tokenService.fetchTokenBalance();
            
            // Save transaction history locally
            const transaction = {
              id: response.razorpay_payment_id,
              packageName: packageData.name,
              tokens: packageData.tokens + (packageData.bonusTokens || 0),
              amount: packageData.price,
              status: 'Completed',
              timestamp: new Date().toISOString(),
              orderId: response.razorpay_order_id
            };
            
            const history = JSON.parse(localStorage.getItem('token_purchase_history') || '[]');
            history.unshift(transaction);
            localStorage.setItem('token_purchase_history', JSON.stringify(history));
            
            loadTransactionHistory();
            setPurchaseDialog(false);
            showNotification(`Successfully purchased ${packageData.name}!`, 'success');
            
            if (onTokenUpdate) {
              onTokenUpdate(result.tokenBalance?.totalAvailable || tokenData.balance);
            }
          } else {
            throw new Error(result.error || 'Payment verification failed');
          }
        } catch (error) {
          console.error('Payment verification error:', error);
          showNotification('Payment verification failed. Please contact support.', 'error');
        } finally {
          setProcessing(false);
        }
      },
      modal: {
        ondismiss: function() {
          setProcessing(false);
        }
      },
      prefill: {
        name: user?.name || '',
        email: user?.email || '',
      },
      theme: {
        color: '#3f51b5'
      }
    };

    const rzp = new window.Razorpay(options);
    rzp.open();
  };

  const handlePurchaseConfirm = async () => {
    if (!selectedPackage) return;

    setProcessing(true);
    
    try {
      if (paymentMethod === 'razorpay') {
        // Send package code instead of id
        const orderData = await createRazorpayOrder(selectedPackage);
        setRazorpayOrder(orderData);
        
        // Open Razorpay checkout
        handleRazorpayPayment(orderData, selectedPackage);
        
      } else if (paymentMethod === 'mock') {
        // Demo payment - process through backend API
        const response = await fetch(`${API_BASE_URL}/api/chat/tokens/purchase`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${authService.getTokens().local}`
          },
          body: JSON.stringify({
            packageId: selectedPackage._id || selectedPackage.code || selectedPackage.id,
            paymentMethod: 'mock'
          })
        });

        if (!response.ok) {
          throw new Error('Purchase failed');
        }

        const result = await response.json();
        
        if (result.success) {
          // Refresh token balance from backend
          await tokenService.fetchTokenBalance();
          
          // Save transaction history locally
          const transaction = {
            id: result.paymentDetails?.paymentId || Date.now(),
            packageName: selectedPackage.name,
            tokens: selectedPackage.tokens + (selectedPackage.bonusTokens || 0),
            amount: selectedPackage.price,
            status: 'Completed',
            timestamp: new Date().toISOString(),
            orderId: result.paymentDetails?.orderId
          };
          
          const history = JSON.parse(localStorage.getItem('token_purchase_history') || '[]');
          history.unshift(transaction);
          localStorage.setItem('token_purchase_history', JSON.stringify(history));
          
          loadTransactionHistory();
          setPurchaseDialog(false);
          showNotification(`Successfully purchased ${selectedPackage.name}!`, 'success');
          
          if (onTokenUpdate) {
            onTokenUpdate(result.tokenBalance?.totalAvailable || tokenData.balance);
          }
        } else {
          throw new Error(result.error || 'Purchase failed');
        }
        
        setProcessing(false);
      } else {
        showNotification('Real payment integration not implemented in demo', 'info');
        setProcessing(false);
      }
    } catch (error) {
      console.error('Purchase error:', error);
      showNotification('Purchase failed. Please try again.', 'error');
      setProcessing(false);
    }
  };

  const getValuePercentage = (pkg) => {
    const baseValue = packages.find(p => p.id === 'starter')?.price || 99;
    const currentValue = pkg.price / (pkg.tokens + (pkg.bonusTokens || 0));
    const baseValuePerToken = baseValue / 10;
    const savings = ((baseValuePerToken - currentValue) / baseValuePerToken) * 100;
    return Math.max(0, Math.round(savings));
  };

  const renderPackageCard = (pkg) => (
    <Grid sx={{ width: '100%', maxWidth: '380px' }} key={pkg.id}>
      <Card
        sx={{
          height: '100%',
          minHeight: '520px',
          position: 'relative',
          cursor: 'pointer',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          border: pkg.popular ? '2px solid' : '1px solid',
          borderColor: pkg.popular ? 'warning.main' : 'divider',
          borderRadius: 4,
          overflow: 'visible',
          background: pkg.popular 
            ? 'linear-gradient(135deg, #FFF9E6 0%, #FFFFFF 100%)' 
            : '#FFFFFF',
          '&:hover': {
            transform: 'translateY(-12px)',
            boxShadow: pkg.popular 
              ? '0 20px 40px rgba(255, 165, 0, 0.2)' 
              : '0 20px 40px rgba(99, 102, 241, 0.15)',
            borderColor: pkg.popular ? 'warning.dark' : 'primary.main',
          },
          display: 'flex',
          flexDirection: 'column',
        }}
        onClick={() => handlePurchaseClick(pkg)}
      >
        {/* Popular Badge */}
        {pkg.popular && (
          <Box
            sx={{
              position: 'absolute',
              top: -16,
              left: '50%',
              transform: 'translateX(-50%)',
              bgcolor: 'warning.main',
              color: 'white',
              px: 3,
              py: 0.75,
              borderRadius: 2,
              fontWeight: 'bold',
              fontSize: '0.875rem',
              boxShadow: '0 4px 12px rgba(255, 165, 0, 0.3)',
              zIndex: 1,
            }}
          >
            ⭐ MOST POPULAR
          </Box>
        )}
        
        <CardContent sx={{ p: 3, pt: pkg.popular ? 4 : 3, flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
          {/* Package Icon with Gradient Background */}
          <Box 
            sx={{ 
              mb: 2, 
              display: 'flex', 
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <Box
              sx={{
                width: 70,
                height: 70,
                borderRadius: '50%',
                background: pkg.popular 
                  ? 'linear-gradient(135deg, #f59e0b 0%, #f97316 100%)'
                  : 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: pkg.popular
                  ? '0 8px 24px rgba(245, 158, 11, 0.3)'
                  : '0 8px 24px rgba(99, 102, 241, 0.3)',
              }}
            >
              <TokenIcon sx={{ fontSize: 36, color: 'white' }} />
            </Box>
          </Box>

          {/* Package Name */}
          <Typography 
            variant="h5" 
            fontWeight="bold" 
            gutterBottom 
            textAlign="center"
            sx={{ 
              color: 'text.primary',
              mb: 1.5,
            }}
          >
            {pkg.name}
          </Typography>

          {/* Description */}
          <Typography 
            variant="body2" 
            color="text.secondary" 
            textAlign="center"
            sx={{ mb: 2, minHeight: 36, fontSize: '0.875rem' }}
          >
            {pkg.description}
          </Typography>

          {/* Price Section */}
          <Box sx={{ textAlign: 'center', mb: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'center', mb: 1 }}>
              <Typography 
                variant="h3" 
                fontWeight="bold"
                sx={{ 
                  color: pkg.popular ? 'warning.main' : 'primary.main',
                  lineHeight: 1,
                }}
              >
                {APP_CONFIG.CURRENCY_SYMBOL}{pkg.price}
              </Typography>
            </Box>
            
            {/* Token Count with Bonus */}
            <Box 
              sx={{ 
                bgcolor: pkg.popular ? 'warning.50' : 'primary.50',
                borderRadius: 2,
                py: 1.5,
                px: 2,
                mt: 1.5,
                border: '1px solid',
                borderColor: pkg.popular ? 'warning.200' : 'primary.200',
              }}
            >
              <Typography 
                variant="h5" 
                fontWeight="bold"
                sx={{ color: pkg.popular ? 'warning.main' : 'primary.main' }}
              >
                {pkg.tokens}
                {pkg.bonusTokens && (
                  <Typography 
                    component="span" 
                    variant="h6" 
                    fontWeight="bold"
                    sx={{ color: 'success.main', ml: 1 }}
                  >
                    +{pkg.bonusTokens}
                  </Typography>
                )}
              </Typography>
              <Typography variant="caption" color="text.secondary" fontWeight="medium">
                {pkg.bonusTokens ? `Total: ${pkg.tokens + pkg.bonusTokens} tokens` : 'Tokens'}
              </Typography>
            </Box>
          </Box>

          {/* Value Badge */}
          {getValuePercentage(pkg) > 0 && (
            <Box sx={{ textAlign: 'center', mb: 2 }}>
              <Chip
                label={`Save ${getValuePercentage(pkg)}%`}
                sx={{
                  bgcolor: 'success.main',
                  color: 'white',
                  fontWeight: 'bold',
                  fontSize: '0.813rem',
                  height: 28,
                  '& .MuiChip-label': {
                    px: 2,
                  },
                }}
              />
            </Box>
          )}

          {/* Features List */}
          <Box sx={{ flexGrow: 1 }}>
            <List dense sx={{ px: 0, py: 0 }}>
              {pkg.features?.map((feature, index) => (
                <ListItem 
                  key={index} 
                  sx={{ 
                    py: 0.5, 
                    px: 0,
                    display: 'flex',
                    alignItems: 'flex-start',
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 28, mt: 0.25 }}>
                    <CheckCircleIcon 
                      sx={{ 
                        fontSize: 18,
                        color: pkg.popular ? 'warning.main' : 'success.main',
                      }} 
                    />
                  </ListItemIcon>
                  <ListItemText
                    primary={
                      <Typography 
                        variant="body2"
                        sx={{ 
                          color: 'text.primary',
                          fontWeight: 500,
                          fontSize: '0.875rem',
                        }}
                      >
                        {feature}
                      </Typography>
                    }
                  />
                </ListItem>
              ))}
            </List>
          </Box>
        </CardContent>

        {/* Action Button */}
        <CardActions sx={{ p: 3, pt: 0 }}>
          <Button
            fullWidth
            variant="contained"
            size="large"
            startIcon={<ShoppingCartIcon />}
            sx={{
              py: 1.5,
              fontWeight: 'bold',
              fontSize: '1rem',
              borderRadius: 3,
              textTransform: 'none',
              background: pkg.popular 
                ? 'linear-gradient(135deg, #f59e0b 0%, #f97316 100%)'
                : 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
              boxShadow: pkg.popular
                ? '0 4px 12px rgba(245, 158, 11, 0.4)'
                : '0 4px 12px rgba(99, 102, 241, 0.4)',
              '&:hover': {
                background: pkg.popular 
                  ? 'linear-gradient(135deg, #d97706 0%, #ea580c 100%)'
                  : 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
                boxShadow: pkg.popular
                  ? '0 6px 16px rgba(245, 158, 11, 0.5)'
                  : '0 6px 16px rgba(99, 102, 241, 0.5)',
                transform: 'translateY(-2px)',
              },
            }}
          >
            Purchase Now
          </Button>
        </CardActions>
      </Card>
    </Grid>
  );

  const renderCurrentBalance = () => (
    <Card sx={{ mb: 4, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <TokenIcon sx={{ fontSize: 60 }} />
            <Box>
              <Typography variant="h4" fontWeight="bold">
                {tokenData.balance}
              </Typography>
              <Typography variant="h6">
                Current Token Balance
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.9 }}>
                Each chat message costs 1 token
              </Typography>
            </Box>
          </Box>
          <Box sx={{ minWidth: 220 }}>
            <TokenDisplay compact showRefresh />
          </Box>
        </Box>
        <Box sx={{ textAlign: { xs: 'left', md: 'right' }, mt: 2 }}>
          <Typography variant="body1" sx={{ mb: 1 }}>
            {tokenData.balance > 10 ? 'Great! You have plenty of tokens.' :
              tokenData.balance > 5 ? 'Running low on tokens. Consider purchasing more.' :
              tokenData.balance > 0 ? 'Very low token balance!' :
              'No tokens remaining. Purchase tokens to continue chatting.'}
          </Typography>
          {tokenData.balance <= 5 && (
            <Alert severity="warning" sx={{ mt: 2, bgcolor: 'rgba(255,255,255,0.1)', color: 'white' }}>
              {tokenData.balance === 0
                ? 'You need tokens to continue using our chat services.'
                : `Only ${tokenData.balance} ${tokenData.balance === 1 ? 'token' : 'tokens'} remaining!`
              }
            </Alert>
          )}
        </Box>
      </CardContent>
    </Card>
  );

  const renderTransactionHistory = () => (
    <Card sx={{ mt: 4 }}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Typography variant="h6" fontWeight="bold">
            Transaction History
          </Typography>
          <Tooltip title="Refresh">
            <IconButton onClick={loadTransactionHistory} size="small">
              <RefreshIcon />
            </IconButton>
          </Tooltip>
        </Box>

        {transactionHistory.length > 0 ? (
          <TableContainer component={Paper} variant="outlined">
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell><strong>Date</strong></TableCell>
                  <TableCell><strong>Package</strong></TableCell>
                  <TableCell><strong>Tokens</strong></TableCell>
                  <TableCell><strong>Amount</strong></TableCell>
                  <TableCell><strong>Status</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {transactionHistory.slice(0, 5).map((transaction, index) => (
                  <TableRow key={transaction.id || index}>
                    <TableCell>
                      {new Date(transaction.timestamp).toLocaleDateString('en-US', {
                        month: 'numeric',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" fontWeight={transaction.type === 'purchase' ? 'medium' : 'normal'}>
                        {transaction.packageName || 'Token Transaction'}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip 
                        label={`${transaction.tokens} tokens`} 
                        size="small" 
                        color={transaction.type === 'purchase' ? 'primary' : 'secondary'}
                        variant={transaction.type === 'usage' ? 'outlined' : 'filled'}
                      />
                    </TableCell>
                    <TableCell>
                      {transaction.amount > 0 ? (
                        <Typography variant="body2" fontWeight="medium">
                          {APP_CONFIG.CURRENCY_SYMBOL}{transaction.amount}
                        </Typography>
                      ) : (
                        <Typography variant="body2" color="text.secondary">
                          Free
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={transaction.status || 'Completed'}
                        size="small"
                        color="success"
                        variant="outlined"
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        ) : (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <TimelineIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 2 }} />
            <Typography variant="body1" color="text.secondary" gutterBottom>
              No transactions yet
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Your token purchases will appear here
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #FFF9E6 0%, #FFEFD5 25%, #FFF5E1 50%, #FFFACD 75%, #FFF9E6 100%)',
        py: 4,
      }}
    >
      <Container maxWidth="lg">
        {/* Header */}
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <Typography variant="h3" fontWeight="bold" gutterBottom>
            Purchase Tokens
          </Typography>
          <Typography variant="h6" color="text.secondary" gutterBottom>
            Choose the perfect token package for your astrological journey
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Each token allows you to send one message to our AI astrologers
          </Typography>
        </Box>

      {/* Current Balance */}
      {renderCurrentBalance()}

      {/* Token Packages */}
      <Box sx={{ mb: 6 }}>
        <Typography 
          variant="h4" 
          fontWeight="bold" 
          gutterBottom 
          sx={{ 
            mb: 4, 
            textAlign: 'center',
            background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          Choose Your Package
        </Typography>

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress size={60} />
          </Box>
        ) : (
          <Box 
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr',
                sm: 'repeat(2, 1fr)',
                md: 'repeat(3, 1fr)',
              },
              gap: 3,
              justifyItems: 'center',
              alignItems: 'stretch',
            }}
          >
            {packages.map(renderPackageCard)}
          </Box>
        )}
      </Box>

      {/* Features */}
      <Card sx={{ mb: 4, bgcolor: 'grey.50' }}>
        <CardContent>
          <Typography variant="h6" fontWeight="bold" gutterBottom textAlign="center">
            Why Choose Our Token System?
          </Typography>
          <Grid container spacing={3} sx={{ mt: 1 }}>
            <Grid  textAlign="center">
              <SecurityIcon sx={{ fontSize: 40, color: 'primary.main', mb: 1 }} />
              <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                Secure Payments
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Safe and encrypted payment processing
              </Typography>
            </Grid>
            <Grid  textAlign="center">
              <SpeedIcon sx={{ fontSize: 40, color: 'success.main', mb: 1 }} />
              <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                Instant Access
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Tokens are added immediately after purchase
              </Typography>
            </Grid>
            <Grid  textAlign="center">
              <OfferIcon sx={{ fontSize: 40, color: 'warning.main', mb: 1 }} />
              <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                Best Value
              </Typography>
              <Typography variant="body2" color="text.secondary">
                More tokens, better savings on larger packages
              </Typography>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Transaction History */}
      {renderTransactionHistory()}

      {/* Purchase Dialog */}
      <Dialog open={purchaseDialog} onClose={() => !processing && setPurchaseDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <PaymentIcon color="primary" />
            Confirm Purchase
          </Box>
        </DialogTitle>
        <DialogContent>
          {selectedPackage && (
            <Box>
              <Card sx={{ mb: 3, bgcolor: 'grey.50' }}>
                <CardContent>
                  <Typography variant="h6" fontWeight="bold" gutterBottom>
                    {selectedPackage.name}
                  </Typography>
                  <Typography variant="body1" gutterBottom>
                    <strong>Tokens:</strong> {selectedPackage.tokens}
                    {selectedPackage.bonusTokens && ` + ${selectedPackage.bonusTokens} bonus`}
                  </Typography>
                  <Typography variant="h5" color="primary.main" fontWeight="bold">
                    Total: {APP_CONFIG.CURRENCY_SYMBOL}{selectedPackage.price}
                  </Typography>
                </CardContent>
              </Card>
              
              <FormControl fullWidth sx={{ mb: 3 }}>
                <InputLabel>Payment Method</InputLabel>
                <Select
                  value={paymentMethod}
                  label="Payment Method"
                  onChange={(e) => setPaymentMethod(e.target.value)}
                >
                  <MenuItem value="mock">
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <CreditCardIcon fontSize="small" />
                      Demo Payment (For Testing)
                    </Box>
                  </MenuItem>
                  <MenuItem value="razorpay">
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <CreditCardIcon fontSize="small" />
                      Razorpay (Credit/Debit Card, UPI)
                    </Box>
                  </MenuItem>
                  <MenuItem value="payu">
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <AccountBalanceIcon fontSize="small" />
                      PayU (Net Banking, Wallets)
                    </Box>
                  </MenuItem>
                  <MenuItem value="stripe">
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <CreditCardIcon fontSize="small" />
                      Stripe (International Cards)
                    </Box>
                  </MenuItem>
                </Select>
              </FormControl>

              <Alert severity="info" sx={{ mb: 2 }}>
                {paymentMethod === 'mock' 
                  ? 'This is a demo environment. No real payment will be processed.'
                  : 'You will be redirected to the secure payment gateway to complete your purchase.'
                }
              </Alert>

              {processing && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  <CircularProgress size={24} />
                  <Typography variant="body2">
                    Processing your payment...
                  </Typography>
                </Box>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button 
            onClick={() => setPurchaseDialog(false)} 
            disabled={processing}
          >
            Cancel
          </Button>
          <Button 
            onClick={handlePurchaseConfirm} 
            disabled={processing}
            variant="contained"
            startIcon={processing ? <CircularProgress size={16} /> : <ShoppingCartIcon />}
          >
            {processing ? 'Processing...' : `Pay ${APP_CONFIG.CURRENCY_SYMBOL}${selectedPackage?.price}`}
          </Button>
        </DialogActions>
      </Dialog>
      </Container>
    </Box>
  );
};

export default TokenPurchase;
