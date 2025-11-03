import React from 'react';
import { Box, Typography, CircularProgress } from '@mui/material';
import {
  Spa as SpaIcon,
  Brightness7 as SunIcon,
  NightsStay as MoonIcon,
  AutoAwesome as StarIcon,
  FlareRounded as FlareIcon
} from '@mui/icons-material';

// Different types of spiritual loaders
const SpiritualLoader = ({ 
  size = 40, 
  text = "Loading cosmic data...", 
  type = 'sun', // 'sun', 'moon', 'om', 'star', 'chakra'
  color = '#FF6B35' 
}) => {
  const getIcon = () => {
    switch (type) {
      case 'sun':
        return <SunIcon sx={{ fontSize: size * 0.5, color: '#FFD700' }} />;
      case 'moon':
        return <MoonIcon sx={{ fontSize: size * 0.5, color: '#C0C0C0' }} />;
      case 'star':
        return <StarIcon sx={{ fontSize: size * 0.5, color: '#667eea' }} />;
      case 'chakra':
        return <SpaIcon sx={{ fontSize: size * 0.5, color: '#f093fb' }} />;
      case 'om':
      default:
        return (
          <Typography 
            sx={{ 
              fontSize: size * 0.4, 
              fontWeight: 'bold',
              color: '#667eea',
              fontFamily: 'serif'
            }}
          >
            ॐ
          </Typography>
        );
    }
  };

  const getSpinnerColor = () => {
    switch (type) {
      case 'sun': return '#FFD700';
      case 'moon': return '#C0C0C0';
      case 'star': return '#667eea';
      case 'chakra': return '#f093fb';
      case 'om':
      default: return color;
    }
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
      <Box sx={{ position: 'relative', display: 'inline-flex' }}>
        {/* Outer spinning ring */}
        <CircularProgress
          size={size}
          thickness={2}
          sx={{
            color: getSpinnerColor(),
            opacity: 0.3,
            animation: 'cosmic-spin 3s linear infinite',
            '@keyframes cosmic-spin': {
              '0%': { transform: 'rotate(0deg)' },
              '100%': { transform: 'rotate(360deg)' }
            }
          }}
        />
        
        {/* Inner pulsing ring */}
        <CircularProgress
          size={size * 0.7}
          thickness={3}
          sx={{
            color: getSpinnerColor(),
            position: 'absolute',
            top: size * 0.15,
            left: size * 0.15,
            animation: 'cosmic-pulse 2s ease-in-out infinite',
            '@keyframes cosmic-pulse': {
              '0%, 100%': { opacity: 1, transform: 'scale(1)' },
              '50%': { opacity: 0.5, transform: 'scale(0.9)' }
            }
          }}
        />
        
        {/* Center icon */}
        <Box
          sx={{
            top: 0,
            left: 0,
            bottom: 0,
            right: 0,
            position: 'absolute',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            animation: 'cosmic-float 3s ease-in-out infinite',
            '@keyframes cosmic-float': {
              '0%, 100%': { transform: 'translateY(0px)' },
              '50%': { transform: 'translateY(-2px)' }
            }
          }}
        >
          {getIcon()}
        </Box>
      </Box>
      
      {text && (
        <Typography 
          variant="body2" 
          color="text.secondary" 
          sx={{ 
            fontStyle: 'italic',
            textAlign: 'center',
            maxWidth: '200px',
            animation: 'text-shimmer 2s ease-in-out infinite',
            '@keyframes text-shimmer': {
              '0%, 100%': { opacity: 0.7 },
              '50%': { opacity: 1 }
            }
          }}
        >
          {text}
        </Typography>
      )}
    </Box>
  );
};

// Skeleton loader for cards with spiritual theme
export const SpiritualCardSkeleton = ({ height = 200 }) => (
  <Box
    sx={{
      height,
      borderRadius: 2,
      background: 'linear-gradient(90deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 50%, rgba(102, 126, 234, 0.1) 100%)',
      backgroundSize: '200% 100%',
      animation: 'shimmer 2s infinite',
      '@keyframes shimmer': {
        '0%': { backgroundPosition: '-200% 0' },
        '100%': { backgroundPosition: '200% 0' }
      }
    }}
  />
);

// Loading states for different sections
export const LoadingStates = {
  DASHA: { type: 'om', text: 'Loading your cosmic timeline...', color: '#667eea' },
  PANCHANG: { type: 'moon', text: 'Loading divine calendar...', color: '#C0C0C0' },
  CHART: { type: 'star', text: 'Preparing your birth chart...', color: '#667eea' },
  GENERAL: { type: 'chakra', text: 'Connecting to cosmic energies...', color: '#f093fb' }
};

export default SpiritualLoader;
