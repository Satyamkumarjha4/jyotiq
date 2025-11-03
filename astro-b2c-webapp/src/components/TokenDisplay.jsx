// components/TokenDisplay.jsx - Real-time Token Balance Display Component

import React, { useState, useEffect } from 'react';
import {
  Box,
  Chip,
  Typography,
  IconButton,
  Tooltip,
  Snackbar,
  Alert,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  LinearProgress,
  CircularProgress
} from '@mui/material';
import {
  Bolt as TokenIcon,
  Add as AddIcon,
  Refresh as RefreshIcon,
  Warning as WarningIcon,
  Error as ErrorIcon,
  CheckCircle as SuccessIcon,
  ShoppingCart as PurchaseIcon
} from '@mui/icons-material';
import { keyframes } from '@mui/system';
import { tokenService } from '../services/tokenService';
import { useUser } from '../contexts/UserContext';

// Animation for token updates
const pulseAnimation = keyframes`
  0% { transform: scale(1); }
  50% { transform: scale(1.1); }
  100% { transform: scale(1); }
`;

const TokenDisplay = ({ 
  showRefresh = true, 
  showPurchase = true, 
  compact = false,
  onPurchaseClick,
  tokenData: externalTokenData,
  onRefresh
}) => {
  const { user } = useUser();
  const [tokenData, setTokenData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showAlert, setShowAlert] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');
  const [alertSeverity, setAlertSeverity] = useState('info');
  const [animateUpdate, setAnimateUpdate] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);

  // Initialize token data
  useEffect(() => {
    if (user) {
      if (externalTokenData) {
        // Use external token data if provided
        setTokenData(externalTokenData);
      } else {
        // Load token data independently
        loadTokenData();
      }
      
      // Subscribe to token updates
      const unsubscribe = tokenService.subscribe(handleTokenUpdate);
      return unsubscribe;
    }
  }, [user, externalTokenData]);

  // Update token data when external prop changes
  useEffect(() => {
    if (externalTokenData) {
      handleTokenUpdate(externalTokenData);
    }
  }, [externalTokenData]);

  const loadTokenData = async () => {
    try {
      setLoading(true);
      const tokens = await tokenService.fetchTokenBalance();
      setTokenData(tokens);
      setError(null);
    } catch (err) {
      console.error('Error loading token data:', err);
      setError(err.message);
      // Fallback to cached data
      const cached = tokenService.getCachedTokenBalance();
      setTokenData(cached);
    } finally {
      setLoading(false);
    }
  };

  const handleTokenUpdate = (newTokenData) => {
    const oldBalance = tokenData?.balance || 0;
    const newBalance = newTokenData?.balance || 0;
    
    setTokenData(newTokenData);
    
    // Show animation if balance changed
    if (oldBalance !== newBalance) {
      setAnimateUpdate(true);
      setTimeout(() => setAnimateUpdate(false), 600);
      
      // Show notification for token usage
      if (newBalance < oldBalance) {
        const tokensUsed = oldBalance - newBalance;
        showNotification(
          `${tokensUsed} token${tokensUsed > 1 ? 's' : ''} used`,
          'info'
        );
      } else if (newBalance > oldBalance) {
        const tokensAdded = newBalance - oldBalance;
        showNotification(
          `${tokensAdded} token${tokensAdded > 1 ? 's' : ''}`,
          'success'
        );
      }
    }
  };

  const handleRefresh = async () => {
    if (onRefresh) {
      // Use external refresh handler
      await onRefresh();
    } else {
      // Use internal refresh
      await loadTokenData();
    }
    showNotification('Token balance refreshed', 'success');
  };

  const showNotification = (message, severity = 'info') => {
    setAlertMessage(message);
    setAlertSeverity(severity);
    setShowAlert(true);
  };

  const getTokenStatusColor = () => {
    if (!tokenData) return 'default';
    
    if (tokenData.balance === 0) return 'error';
    if (tokenData.balance <= 5) return 'warning';
    return 'success';
  };

  const getTokenStatusIcon = () => {
    if (!tokenData) return <TokenIcon />;
    
    if (tokenData.balance === 0) return <ErrorIcon />;
    if (tokenData.balance <= 5) return <WarningIcon />;
    return <SuccessIcon />;
  };

  const formatBalance = (balance) => {
    return balance?.toLocaleString() || '0';
  };

  if (!user) return null;

  if (compact) {
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Chip
          icon={loading ? <CircularProgress size={16} /> : getTokenStatusIcon()}
          label={loading ? '...' : formatBalance(tokenData?.balance)}
          color={getTokenStatusColor()}
          size="small"
          sx={{
            animation: animateUpdate ? `${pulseAnimation} 0.6s ease-in-out` : 'none',
            cursor: 'pointer'
          }}
          onClick={() => setDetailsOpen(true)}
        />
        {showRefresh && (
          <IconButton size="small" onClick={handleRefresh} disabled={loading}>
            <RefreshIcon fontSize="small" />
          </IconButton>
        )}
      </Box>
    );
  }

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
      {/* Main Token Display */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          padding: 1,
          borderRadius: 1,
          bgcolor: 'background.paper',
          border: 1,
          borderColor: 'divider',
          animation: animateUpdate ? `${pulseAnimation} 0.6s ease-in-out` : 'none'
        }}
      >
        {loading ? (
          <CircularProgress size={20} />
        ) : (
          getTokenStatusIcon()
        )}
        
        <Box>
          <Typography variant="body2" fontWeight="bold">
            {loading ? 'Loading...' : formatBalance(tokenData?.balance)}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Tokens
          </Typography>
        </Box>
      </Box>

      {/* Token Breakdown (if available) */}
      {tokenData && (tokenData.freeTokensRemaining > 0 || tokenData.paidTokensRemaining > 0) && (
        <Tooltip title="Click for details">
          <Box
            sx={{
              cursor: 'pointer',
              padding: 0.5,
              borderRadius: 1,
              '&:hover': { bgcolor: 'action.hover' }
            }}
            onClick={() => setDetailsOpen(true)}
          >
            <Typography variant="caption" color="text.secondary" sx={{display: 'flex',flexDirection: 'column'}}>
              <span>Free: {tokenData.freeTokensRemaining}</span>
              <span>Paid: {tokenData.paidTokensRemaining}</span>
            </Typography>
          </Box>
        </Tooltip>
      )}

      {/* Action Buttons */}
      <Box sx={{ display: 'flex', gap: 1 }}>
        {showRefresh && (
          <Tooltip title="Refresh balance">
            <IconButton size="small" onClick={handleRefresh} disabled={loading}>
              <RefreshIcon />
            </IconButton>
          </Tooltip>
        )}
        
        {showPurchase && (
          <Tooltip title="Purchase tokens">
            <IconButton 
              size="small" 
              color="primary"
              onClick={onPurchaseClick}
            >
              <AddIcon />
            </IconButton>
          </Tooltip>
        )}
      </Box>

      {/* Low Token Warning */}
      {tokenData && tokenData.balance <= 5 && (
        <Chip
          icon={<WarningIcon />}
          label="Low Balance"
          color="warning"
          size="small"
          variant="outlined"
        />
      )}

      {/* Token Details Dialog */}
      <Dialog open={detailsOpen} onClose={() => setDetailsOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Token Balance Details</DialogTitle>
        <DialogContent>
          {tokenData ? (
            <Box sx={{ space: 2 }}>
              <Box sx={{ mb: 2 }}>
                <Typography variant="h6" gutterBottom>
                  Total Available: {formatBalance(tokenData.balance)}
                </Typography>
                <LinearProgress
                  variant="determinate"
                  value={Math.min((tokenData.balance / 100) * 100, 100)}
                  sx={{ height: 8, borderRadius: 4 }}
                />
              </Box>

              <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, mb: 2 }}>
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Free Tokens
                  </Typography>
                  <Typography variant="h6">
                    {formatBalance(tokenData.freeTokensRemaining)}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Paid Tokens
                  </Typography>
                  <Typography variant="h6">
                    {formatBalance(tokenData.paidTokensRemaining)}
                  </Typography>
                </Box>
              </Box>

              {tokenData.lastUpdated && (
                <Typography variant="caption" color="text.secondary">
                  Last updated: {new Date(tokenData.lastUpdated).toLocaleString()}
                </Typography>
              )}
            </Box>
          ) : (
            <Typography>No token data available</Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetailsOpen(false)}>Close</Button>
          {onPurchaseClick && (
            <Button
              variant="contained"
              startIcon={<PurchaseIcon />}
              onClick={() => {
                setDetailsOpen(false);
                onPurchaseClick();
              }}
            >
              Purchase Tokens
            </Button>
          )}
        </DialogActions>
      </Dialog>

      {/* Notification Snackbar */}
      <Snackbar
        open={showAlert}
        autoHideDuration={3000}
        onClose={() => setShowAlert(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setShowAlert(false)}
          severity={alertSeverity}
          variant="filled"
        >
          {alertMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default TokenDisplay;
