// B2C Navbar - Simplified for consumer use
import React, { useState } from 'react';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom';
import {
  AppBar,
  Box,
  Toolbar,
  IconButton,
  Typography,
  Menu,
  Container,
  Avatar,
  Button,
  Tooltip,
  MenuItem,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  ListItemIcon,
  Divider,
  useMediaQuery,
  useTheme,
  Badge,
  Chip
} from '@mui/material';
import {
  Menu as MenuIcon,
  Close as CloseIcon,
  Dashboard as DashboardIcon,
  Chat as ChatIcon,
  Person as PersonIcon,
  AutoAwesome as KundaliIcon,
  Logout as LogoutIcon,
  Token as TokenIcon,
  AccountCircle as AccountIcon
} from '@mui/icons-material';
import { useUser } from '../contexts/UserContext';
import { APP_CONFIG } from '../config';
import { tokenService } from '../services/tokenService';

const navigationItems = [
  { path: '/', label: 'Dashboard', icon: <DashboardIcon />, description: 'Your personal dashboard' },
  { path: '/chat', label: 'Chat', icon: <ChatIcon />, description: 'Chat with AI astrologers', needsTokens: true },
  { path: '/kundali', label: 'Kundali', icon: <KundaliIcon />, description: 'View your birth chart' },
  { path: '/tokens', label: 'Tokens', icon: <TokenIcon />, description: 'Manage your tokens' },
  { path: '/profile', label: 'Profile', icon: <PersonIcon />, description: 'Manage your profile' }
];

const Navbar = ({ user, onLogin, onLogout }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [tokenData, setTokenData] = useState(tokenService.getCachedTokenBalance());
  const navigate = useNavigate();
  const location = useLocation();

  // Subscribe to token updates
  React.useEffect(() => {
    const unsubscribe = tokenService.subscribe((newTokenData) => {
      console.log('Navbar: Token update received:', newTokenData);
      setTokenData(newTokenData);
    });
    
    // Initial fetch
    const initializeTokens = async () => {
      try {
        await tokenService.fetchTokenBalance();
      } catch (error) {
        console.error('Failed to initialize tokens in Navbar:', error);
      }
    };
    
    if (user) {
      initializeTokens();
    }
    
    return unsubscribe;
  }, [user]);

  const tokenBalance = tokenData.balance;
  const getTokenStatus = () => {
    if (tokenBalance > 10) return { color: 'success', status: 'Good' };
    if (tokenBalance > 5) return { color: 'warning', status: 'Low' };
    if (tokenBalance > 0) return { color: 'error', status: 'Very Low' };
    return { color: 'error', status: 'Empty' };
  };

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    onLogout();
    handleMenuClose();
  };

  const handleNavItemClick = (item) => {
    if (item.needsTokens && tokenBalance <= 0) {
      navigate('/tokens');
      return;
    }
    navigate(item.path);
    setMobileOpen(false);
  };

  // Mobile drawer content
  const drawer = (
    <Box sx={{ width: 280, height: '100%' }} role="presentation">
      {/* Mobile Header */}
      <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Typography variant="h6" color="primary.main" fontWeight="bold" sx={{ fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif' }}>
            {APP_CONFIG.APP_NAME}
          </Typography>
          <IconButton onClick={handleDrawerToggle} sx={{ color: 'text.secondary' }}>
            <CloseIcon />
          </IconButton>
        </Box>
        {user && (
          <Box sx={{ mt: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
            <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.main', fontWeight: 600, fontSize: '0.875rem' }}>
              {user.userName?.charAt(0) || 'U'}
            </Avatar>
            <Box sx={{ flexGrow: 1 }}>
              <Typography variant="body2" fontWeight="medium">
                {user.userName || 'User'}
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <TokenIcon fontSize="small" color="action" />
                <Typography variant="caption" color="text.secondary">
                  {tokenBalance} tokens
                </Typography>
              </Box>
            </Box>
          </Box>
        )}
      </Box>

      {/* Mobile Navigation */}
      <List sx={{ px: 1, py: 2 }}>
        {navigationItems.map((item) => (
          <ListItem key={item.path} disablePadding sx={{ mb: 0.5 }}>
            <ListItemButton
              onClick={() => handleNavItemClick(item)}
              selected={location.pathname === item.path}
              sx={{ 
                borderRadius: 2,
                '&.Mui-selected': {
                  bgcolor: 'primary.light',
                  color: 'primary.contrastText',
                  '& .MuiSvgIcon-root': { color: 'primary.contrastText' }
                }
              }}
            >
              <ListItemIcon>
                {item.needsTokens && tokenBalance <= 0 ? (
                  <Badge badgeContent="!" color="error">
                    {item.icon}
                  </Badge>
                ) : (
                  item.icon
                )}
              </ListItemIcon>
              <ListItemText
                primary={item.label}
                secondary={item.description}
                secondaryTypographyProps={{ variant: 'caption' }}
              />
            </ListItemButton>
          </ListItem>
        ))}
      </List>

      {/* Mobile Footer */}
      <Box sx={{ mt: 'auto', p: 2, borderTop: 1, borderColor: 'divider' }}>
        {user ? (
          <Button
            fullWidth
            variant="outlined"
            color="error"
            startIcon={<LogoutIcon />}
            onClick={handleLogout}
          >
            Logout
          </Button>
        ) : (
          <Button
            fullWidth
            variant="contained"
            onClick={() => {
              onLogin();
              handleDrawerToggle();
            }}
          >
            Login
          </Button>
        )}
      </Box>
    </Box>
  );

  return (
    <Box sx={{ flexGrow: 1 }}>
      <AppBar position="static" color="default" elevation={0} sx={{ 
        bgcolor: '#ffed5a',
        borderBottom: '1px solid',
        borderColor: 'divider',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
        '& .MuiTypography-root': {
          color: '#003366',
        },
        '& .MuiButton-root': {
          color: '#003366',
        },
        '& .MuiIconButton-root': {
          color: '#003366',
        },
        '& .MuiChip-root': {
          color: '#003366',
        },
      }}>
        <Container maxWidth="xl">
          <Toolbar disableGutters sx={{ py: 0.5 }}>
            {/* Mobile Menu Icon */}
            {isMobile && (
              <IconButton
                size="large"
                aria-label="open drawer"
                edge="start"
                onClick={handleDrawerToggle}
                color="inherit"
                sx={{ mr: 1 }}
              >
                <MenuIcon />
              </IconButton>
            )}

            {/* Logo/Title */}
            <Typography
              variant={isMobile ? "h6" : "h5"}
              noWrap
              component={RouterLink}
              to="/"
              sx={{
                mr: { xs: 1, md: 3 },
                display: 'flex',
                fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
                fontWeight: 700,
                letterSpacing: '.05rem',
                color: 'primary.main',
                textDecoration: 'none',
                fontSize: { xs: '1.1rem', sm: '1.3rem', md: '1.5rem' },
                transition: 'color 0.2s ease',
                '&:hover': {
                  color: 'primary.dark'
                }
              }}
            >
              {APP_CONFIG.APP_NAME}
            </Typography>

            {/* Desktop Navigation */}
            {user && !isMobile && (
              <Box sx={{ flexGrow: 1, display: 'flex', gap: 1, mx: 2 }}>
                {navigationItems.slice(0, 4).map((item) => (
                  <Button
                    key={item.path}
                    onClick={() => handleNavItemClick(item)}
                    variant={location.pathname === item.path ? 'contained' : 'text'}
                    startIcon={
                      item.needsTokens && tokenBalance <= 0 ? (
                        <Badge badgeContent="!" color="error" variant="dot">
                          {item.icon}
                        </Badge>
                      ) : (
                        item.icon
                      )
                    }
                    sx={{ 
                      borderRadius: 2,
                      textTransform: 'none',
                      minWidth: 'auto',
                      fontWeight: location.pathname === item.path ? 600 : 500,
                      transition: 'all 0.2s ease',
                      '&:hover': {
                        bgcolor: 'primary.light',
                        color: 'primary.contrastText'
                      }
                    }}
                  >
                    {item.label}
                  </Button>
                ))}
              </Box>
            )}

            {/* Token Balance Display */}
            {user && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mr: 2 }}>
                <Chip
                  icon={<TokenIcon />}
                  label={`${tokenBalance} tokens`}
                  color={getTokenStatus().color}
                  variant="outlined"
                  size="small"
                  onClick={() => navigate('/tokens')}
                  sx={{ 
                    cursor: 'pointer',
                    fontWeight: 500,
                    transition: 'all 0.2s ease',
                    '&:hover': { 
                      bgcolor: `${getTokenStatus().color}.light`,
                      transform: 'translateY(-1px)',
                      boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                    }
                  }}
                />
              </Box>
            )}

            {/* User Menu / Login Button */}
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              {user ? (
                <>
                  <Tooltip title="Account menu">
                    <IconButton 
                      onClick={handleMenuOpen} 
                      size="small"
                      sx={{
                        transition: 'all 0.2s ease',
                        '&:hover': {
                          transform: 'scale(1.05)',
                          bgcolor: 'primary.light'
                        }
                      }}
                    >
                      <Avatar sx={{ 
                        bgcolor: 'primary.main', 
                        width: 32, 
                        height: 32,
                        fontWeight: 600,
                        fontSize: '0.875rem'
                      }}>
                        {user.userName?.charAt(0) || 'U'}
                      </Avatar>
                    </IconButton>
                  </Tooltip>
                  <Menu
                    anchorEl={anchorEl}
                    open={Boolean(anchorEl)}
                    onClose={handleMenuClose}
                    transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                    anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                  >
                    <MenuItem onClick={() => { navigate('/profile'); handleMenuClose(); }}>
                      <PersonIcon sx={{ mr: 1 }} fontSize="small" />
                      Profile
                    </MenuItem>
                    <MenuItem onClick={() => { navigate('/tokens'); handleMenuClose(); }}>
                      <TokenIcon sx={{ mr: 1 }} fontSize="small" />
                      Tokens ({tokenBalance})
                    </MenuItem>
                    <Divider />
                    <MenuItem onClick={handleLogout} sx={{ color: 'error.main' }}>
                      <LogoutIcon sx={{ mr: 1 }} fontSize="small" />
                      Logout
                    </MenuItem>
                  </Menu>
                </>
              ) : (
                <Button 
                  variant="contained" 
                  onClick={onLogin}
                  size={isMobile ? "small" : "medium"}
                  startIcon={<AccountIcon />}
                  sx={{
                    fontWeight: 600,
                    borderRadius: 2,
                    textTransform: 'none',
                    transition: 'all 0.2s ease',
                    '&:hover': {
                      transform: 'translateY(-1px)',
                      boxShadow: '0 4px 8px rgba(0,0,0,0.15)'
                    }
                  }}
                >
                  Login
                </Button>
              )}
            </Box>
          </Toolbar>
        </Container>
      </AppBar>

      {/* Mobile Drawer */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={handleDrawerToggle}
        ModalProps={{
          keepMounted: true, // Better mobile performance
        }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': { 
            boxSizing: 'border-box', 
            width: 280,
            display: 'flex',
            flexDirection: 'column'
          },
        }}
      >
        {drawer}
      </Drawer>
    </Box>
  );
};

export default Navbar;
