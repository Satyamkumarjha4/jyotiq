import React, { useState, useEffect, useCallback } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Box, createTheme, CssBaseline, ThemeProvider, Snackbar, Alert, Fab } from '@mui/material';
import { KeyboardArrowUp } from '@mui/icons-material';

// Components
import Navbar from './components/Navbar';
import LoadingScreen from './components/LoadingScreen';
import AuthModal from './components/auth/AuthModal';
import ScrollToTop from './components/ScrollToTop';

// Pages
import Dashboard from './pages/Dashboard';
import ChatInterface from './pages/ChatInterface';
import UserProfile from './pages/UserProfile';
import KundaliViewer from './pages/KundaliViewer';
import TokenPurchase from './pages/TokenPurchase';
import PaymentSuccess from './pages/PaymentSuccess';
import PaymentFailure from './pages/PaymentFailure';
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsOfService from './pages/TermsOfService';
import DeleteAccount from './pages/DeleteAccount';

import ThinkingProcessViewer from './pages/ThinkingProcessViewer';

// Services and Context
import { authService } from './services/authService';
import { tokenService } from './services/tokenService';
import { UserProvider } from './contexts/UserContext';
import { APP_CONFIG } from './config';

// Enhanced theme for B2C app
const theme = createTheme({
  palette: {
    primary: {
      main: '#6366f1',
      light: '#818cf8',
      dark: '#4f46e5',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#f59e0b',
      light: '#fbbf24',
      dark: '#d97706',
      contrastText: '#ffffff',
    },
    background: {
      default: '#f8fafc',
      paper: '#ffffff',
    },
    success: {
      main: '#10b981',
      light: '#34d399',
      dark: '#059669',
    },
    error: {
      main: '#ef4444',
      light: '#f87171',
      dark: '#dc2626',
    },
    warning: {
      main: '#f59e0b',
      light: '#fbbf24',
      dark: '#d97706',
    },
    info: {
      main: '#3b82f6',
      light: '#60a5fa',
      dark: '#2563eb',
    },
    text: {
      primary: '#1e293b',
      secondary: '#64748b',
    },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: {
      fontWeight: 700,
      fontSize: { xs: '1.875rem', sm: '2.25rem', md: '3rem' },
    },
    h2: {
      fontWeight: 600,
      fontSize: { xs: '1.5rem', sm: '1.875rem', md: '2.25rem' },
    },
    h3: {
      fontWeight: 600,
      fontSize: { xs: '1.25rem', sm: '1.5rem', md: '1.875rem' },
    },
    h4: {
      fontWeight: 600,
      fontSize: { xs: '1.125rem', sm: '1.25rem', md: '1.5rem' },
    },
    h5: {
      fontWeight: 600,
      fontSize: { xs: '1rem', sm: '1.125rem', md: '1.25rem' },
    },
    h6: {
      fontWeight: 600,
      fontSize: { xs: '0.875rem', sm: '1rem', md: '1.125rem' },
    },
    body1: {
      fontSize: { xs: '0.875rem', sm: '1rem' },
      lineHeight: 1.6,
    },
    body2: {
      fontSize: { xs: '0.75rem', sm: '0.875rem' },
      lineHeight: 1.5,
    },
    button: {
      fontWeight: 500,
      fontSize: { xs: '0.875rem', sm: '1rem' },
    },
  },
  shape: {
    borderRadius: 12,
  },
  breakpoints: {
    values: {
      xs: 0,
      sm: 600,
      md: 900,
      lg: 1200,
      xl: 1536,
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 500,
          borderRadius: 12,
          padding: '8px 24px',
          boxShadow: 'none',
          '&:hover': {
            boxShadow: '0 4px 12px rgba(99, 102, 241, 0.15)',
          },
        },
        contained: {
          '&:hover': {
            boxShadow: '0 4px 12px rgba(99, 102, 241, 0.25)',
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
          border: '1px solid rgba(0, 0, 0, 0.05)',
          '&:hover': {
            boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
          },
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1)',
          backgroundColor: '#ffffff',
          color: '#1e293b',
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          fontWeight: 500,
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 12,
          },
        },
      },
    },
  },
});

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [sessionExpiredMessage, setSessionExpiredMessage] = useState(false);
  const [tokenBalance, setTokenBalance] = useState(0);
  const [notification, setNotification] = useState({ open: false, message: '', severity: 'info' });
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    // Initialize user data
    const initializeUser = async () => {
      setLoading(true);

      // Set up token expiration callback
      authService.setTokenExpirationCallback(() => {
        setSessionExpiredMessage(true);
        setUser(null);
        setTokenBalance(0);
        setAuthModalOpen(true);
      });

      // Check if user is already logged in
      const currentUser = authService.getCurrentUser();
      if (currentUser) {
        setUser(currentUser);
        // Fetch token balance from backend
        try {
          const tokenData = await tokenService.fetchTokenBalance();
          setTokenBalance(tokenData.balance);
        } catch (error) {
          console.warn('Failed to fetch token balance:', error);
          // Fallback to cached balance
          const cachedTokens = tokenService.getCachedTokenBalance();
          setTokenBalance(cachedTokens.balance);
        }
      }

      setLoading(false);
    };

    initializeUser();
  }, []);

  // Handle successful login
  const handleLogin = async (userData) => {
    setUser(userData);
    setAuthModalOpen(false);
    setSessionExpiredMessage(false);

    console.log('Login successful, making fresh API calls');

    // Fetch token balance from backend
    try {
      const tokenData = await tokenService.fetchTokenBalance();
      setTokenBalance(tokenData.balance);
    } catch (error) {
      console.warn('Failed to fetch token balance:', error);
      const cachedTokens = tokenService.getCachedTokenBalance();
      setTokenBalance(cachedTokens.balance);
    }

    showNotification(`Welcome back, ${userData.userName}!`, 'success');

    // Check if profile is complete (check both user object and localStorage)
    const isProfileComplete = authService.isProfileComplete() || 
      (() => {
        const stored = localStorage.getItem('astroai_birth_details');
        if (stored) {
          const details = JSON.parse(stored);
          return details.birth_date && details.birth_time && details.birth_place && details.gender;
        }
        return false;
      })();
    
    if (!isProfileComplete) {
      showNotification('Please complete your profile to get personalized readings', 'warning');
    }
  };

  // Handle logout
  const handleLogout = () => {
    authService.logout();
    setUser(null);
    setTokenBalance(0);
    console.log('User logged out, clearing local state');
    showNotification('You have been logged out successfully', 'info');
  };

  // Handle auth modal close
  const handleAuthModalClose = () => {
    if (user) {
      setAuthModalOpen(false);
    }
    setSessionExpiredMessage(false);
  };

  // Update token balance
  const handleTokenUpdate = (newBalance) => {
    setTokenBalance(newBalance);
  };

  // Show notification
  const showNotification = useCallback((message, severity = 'info') => {
    setNotification({ open: true, message, severity });
  }, []);

  // Handle notification close
  const handleNotificationClose = () => {
    setNotification({ ...notification, open: false });
  };

  // Scroll to top
  // const scrollToTop = () => {
  //   window.scrollTo({ top: 0, behavior: 'smooth' });
  // };

  // Protected route wrapper
  const ProtectedRoute = ({ children }) => {
    if (!user) {
      return <Navigate to="/login" replace />;
    }
    return children;
  };

  if (loading) {
    return <LoadingScreen />;
  }

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <UserProvider value={{ user, setUser, tokenBalance, showNotification }}>
        <Router>
          <Box sx={{
            display: 'flex',
            flexDirection: 'column',
            minHeight: '100vh',
            bgcolor: 'background.default'
          }}>
            {/* Navbar */}
            <Navbar
              user={user}
              tokenBalance={tokenBalance}
              onLogin={() => setAuthModalOpen(true)}
              onLogout={handleLogout}
            />

            {/* Main Content Area */}
            <Box
              component="main"
              sx={{
                flexGrow: 1,
                pt: 0,
              }}
            >
              <Routes>
                {/* Public Routes */}
                <Route
                  path="/login"
                  element={!user ? <AuthModal open={true} onLogin={handleLogin} /> : <Navigate to="/" />}
                />
                <Route path="/payment-success" element={<PaymentSuccess />} />
                <Route path="/payment-failure" element={<PaymentFailure />} />
                <Route path="/privacy-policy" element={<PrivacyPolicy />} />
                <Route path="/terms-of-service" element={<TermsOfService />} />
                <Route path="/delete-account" element={<DeleteAccount />} />

                {/* Protected Routes */}
                <Route
                  path="/"
                  element={
                    <ProtectedRoute>
                      <Dashboard />
                    </ProtectedRoute>
                  }
                />

                {/* General chat route - shows empty chat interface */}
                <Route
                  path="/chat"
                  element={
                    <ProtectedRoute>
                      <ChatInterface />
                    </ProtectedRoute>
                  }
                />

                {/* Specific session chat route - loads session data */}
                <Route
                  path="/chat/:sessionId"
                  element={
                    <ProtectedRoute>
                      <ChatInterface />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/profile"
                  element={
                    <ProtectedRoute>
                      <UserProfile />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/kundali"
                  element={
                    <ProtectedRoute>
                      <KundaliViewer />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/tokens"
                  element={
                    <ProtectedRoute>
                      <TokenPurchase onTokenUpdate={handleTokenUpdate} />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/thinking-process/:messageId"
                  element={
                    <ProtectedRoute>
                      <ThinkingProcessViewer />
                    </ProtectedRoute>
                  }
                />

                {/* Catch-all route */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Box>

            {/* Scroll to Top Button */}
            {/* {showScrollTop && (
              <Fab
                color="primary"
                size="small"
                onClick={scrollToTop}
                sx={{
                  position: 'fixed',
                  bottom: 24,
                  right: 24,
                  zIndex: 1000,
                  animation: 'fadeIn 0.3s ease-in-out',
                }}
              >
                <KeyboardArrowUp />
              </Fab>
            )} */}

            {/* Session Expiration Notification */}
            <Snackbar
              open={sessionExpiredMessage}
              autoHideDuration={6000}
              onClose={() => setSessionExpiredMessage(false)}
              anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
            >
              <Alert
                onClose={() => setSessionExpiredMessage(false)}
                severity="warning"
                sx={{ width: '100%' }}
              >
                Your session has expired. Please login again to continue.
              </Alert>
            </Snackbar>

            {/* General Notifications */}
            <Snackbar
              open={notification.open}
              autoHideDuration={4000}
              onClose={handleNotificationClose}
              anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            >
              <Alert
                onClose={handleNotificationClose}
                severity={notification.severity}
                sx={{ width: '100%' }}
              >
                {notification.message}
              </Alert>
            </Snackbar>

            {/* Auth Modal */}
            <AuthModal
              open={authModalOpen && !user}
              onClose={handleAuthModalClose}
              onLogin={handleLogin}
            />

            {/* Scroll to Top Component */}
            {/* <ScrollToTop /> */}
          </Box>
        </Router>
      </UserProvider>
    </ThemeProvider>
  );
}

export default App;