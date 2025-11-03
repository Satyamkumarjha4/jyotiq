import React from 'react';
import { Box, CircularProgress, Typography, Card, CardContent } from '@mui/material';
import { AutoAwesome as MagicIcon } from '@mui/icons-material';
import { APP_CONFIG } from '../config';

const LoadingScreen = () => {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        bgcolor: 'background.default',
        p: 3
      }}
    >
      <Card sx={{ maxWidth: 400, textAlign: 'center', boxShadow: 3 }}>
        <CardContent sx={{ p: 4 }}>
          {/* App Logo/Icon */}
          <Box sx={{ mb: 3 }}>
            <MagicIcon 
              sx={{ 
                fontSize: 64, 
                color: 'primary.main',
                animation: 'spin 2s linear infinite',
                '@keyframes spin': {
                  '0%': {
                    transform: 'rotate(0deg)',
                  },
                  '100%': {
                    transform: 'rotate(360deg)',
                  },
                },
              }} 
            />
          </Box>

          {/* App Name */}
          <Typography variant="h4" fontWeight="bold" color="primary.main" gutterBottom>
            {APP_CONFIG.APP_NAME}
          </Typography>

          <Typography variant="body1" color="text.secondary" gutterBottom>
            Your Personal Astrology Assistant
          </Typography>

          {/* Loading Indicator */}
          <Box sx={{ mt: 3, mb: 2 }}>
            <CircularProgress size={40} thickness={4} />
          </Box>

          <Typography variant="body2" color="text.secondary">
            Connecting to the cosmic realm...
          </Typography>

          {/* Version Info */}
          <Typography variant="caption" color="text.disabled" sx={{ mt: 2, display: 'block' }}>
            Version {APP_CONFIG.APP_VERSION}
          </Typography>
        </CardContent>
      </Card>

      {/* Footer Text */}
      <Typography variant="caption" color="text.secondary" sx={{ mt: 4, maxWidth: 400, textAlign: 'center' }}>
        Preparing your personalized astrological experience. This may take a few moments.
      </Typography>
    </Box>
  );
};

export default LoadingScreen;
