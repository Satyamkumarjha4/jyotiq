import React, { useState, useEffect } from 'react';
import {
  Box,
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemButton,
  Divider,
  Avatar,
  Button,
  Tooltip,
  useTheme,
  alpha,
  Chip,
  Paper,
  Menu,
  MenuItem,
  Badge,
  ListItemAvatar
} from '@mui/material';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Menu as MenuIcon,
  Dashboard as DashboardIcon,
  People as PeopleIcon,
  ManageAccounts as ManageAccountsIcon,
  Layers as LayersIcon,
  Assessment as AssessmentIcon,
  MonetizationOn as MonetizationOnIcon,
  Settings as SettingsIcon,
  Gavel as RuleIcon,
  Search as SearchIcon,
  VerifiedUser as VerifiedIcon,
  Science as ScienceIcon,
  Slideshow as SlideshowIcon,
  Assignment as AssignmentIcon,
  CompareArrows as CompareArrowsIcon,
  Logout as LogoutIcon,
  ChevronLeft as ChevronLeftIcon,
  NotificationsNone as NotificationsIcon,
  AccountCircle as AccountCircleIcon,
  RateReview as ReviewIcon,
  AccountTree as AccountTreeIcon,
  Timeline as TimelineIcon,
  Chat as ChatIcon,
  Person as PersonIcon,
  Security as SecurityIcon,
  Help as HelpIcon,
  Close as CloseIcon,
  CheckCircle as CheckCircleIcon,
  Warning as WarningIcon,
  Info as InfoIcon
} from '@mui/icons-material';
import { BookOpen } from 'lucide-react';

const drawerWidth = 280;

const navItems = [
  { 
    label: 'Dashboard', 
    icon: <DashboardIcon />, 
    path: '/',
    description: 'Overview and analytics'
  },
  { 
    label: 'Astrology Knowledge Base', 
    icon: <BookOpen />, 
    path: '/astrology-knowledge-base', 
    roles: ['super_admin', 'admin'],
    description: 'View astrology knowledge base'
  },
  { 
    label: 'User Management', 
    icon: <PeopleIcon />, 
    path: '/users', 
    roles: ['super_admin', 'admin', 'manager'],
    description: 'Manage user accounts'
  },
  { 
    label: 'Agent Management', 
    icon: <ManageAccountsIcon />, 
    path: '/agents', 
    roles: ['super_admin', 'admin'],
    description: 'Configure AI agents'
  },
  { 
    label: 'Frameworks', 
    icon: <LayersIcon />, 
    path: '/frameworks', 
    roles: ['super_admin', 'admin'],
    description: 'Framework management'
  },
  // { 
  //   label: 'Rule-Framework Mapping', 
  //   icon: <AccountTreeIcon />, 
  //   path: '/rule-mapping', 
  //   roles: ['super_admin', 'admin'],
  //   description: 'View rule-framework relationships'
  // },
  // { 
  //   label: 'Thinking Process', 
  //   icon: <TimelineIcon />, 
  //   path: '/thinking-process-viz', 
  //   roles: ['super_admin', 'admin'],
  //   description: 'Visualize analysis process'
  // },
  // { 
  //   label: 'Admin Chat Testing', 
  //   icon: <ChatIcon />, 
  //   path: '/admin-chat', 
  //   roles: ['super_admin', 'admin'],
  //   description: 'Test frameworks and chat'
  // },
  // { 
  //   label: 'Analytics', 
  //   icon: <AssessmentIcon />, 
  //   path: '/analytics', 
  //   roles: ['super_admin', 'admin', 'manager'],
  //   description: 'Performance insights'
  // },
  { 
    label: 'Token Management', 
    icon: <MonetizationOnIcon />, 
    path: '/tokens', 
    roles: ['super_admin', 'admin', 'manager'],
    description: 'API token management'
  },
  // { 
  //   label: 'System Settings', 
  //   icon: <SettingsIcon />, 
  //   path: '/system', 
  //   roles: ['super_admin', 'admin'],
  //   description: 'System configuration'
  // },
  { 
    label: 'Rules Engine', 
    icon: <RuleIcon />, 
    path: '/rules',
    description: 'Business rules management'
  },
  { 
    label: 'Search & Discovery', 
    icon: <SearchIcon />, 
    path: '/search',
    description: 'Advanced search tools'
  },
  // { 
  //   label: 'Validation', 
  //   icon: <VerifiedIcon />, 
  //   path: '/validation-dashboard',
  //   description: 'Data validation tools'
  // },
  // { 
  //   label: 'Agent Testing', 
  //   icon: <ScienceIcon />, 
  //   path: '/agent-testing',
  //   description: 'Test AI capabilities'
  // },
  { 
    label: 'Framework Evaluation', 
    icon: <AssignmentIcon />, 
    path: '/framework-evaluation',
    description: 'Evaluate frameworks'
  },
  // { 
  //   label: 'PPTX Processor', 
  //   icon: <SlideshowIcon />, 
  //   path: '/pptx-processor',
  //   description: 'Document processing'
  // },
  { 
    label: 'Migration Tools', 
    icon: <CompareArrowsIcon />, 
    path: '/migrate-frameworks', 
    roles: ['super_admin', 'admin'],
    description: 'Data migration utilities'
  },
  { 
    label: 'Admin Review Tools', 
    icon: <ReviewIcon />, 
    path: '/admin-review', 
    roles: ['super_admin', 'admin'],
    description: 'Review conversations and processes'
  },
];

const AdminLayout = ({ user, onLogout, children }) => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [accountMenuAnchor, setAccountMenuAnchor] = useState(null);
  const [notificationsAnchor, setNotificationsAnchor] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [userData, setUserData] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();

  // Load user data from localStorage
  useEffect(() => {
    const loadUserData = () => {
      try {
        const adminUser = localStorage.getItem('admin_user');
        if (adminUser) {
          const parsedUser = JSON.parse(adminUser);
          setUserData(parsedUser);
        }
      } catch (error) {
        console.error('Error loading user data:', error);
      }
    };

    loadUserData();
  }, []);

  // Mock notifications data
  useEffect(() => {
    const mockNotifications = [
      {
        id: 1,
        title: 'New User Registration',
        message: 'Aman Sharma has registered for the platform',
        type: 'info',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
        read: false
      },
      {
        id: 2,
        title: 'System Update',
        message: 'Framework validation completed successfully',
        type: 'success',
        timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4 hours ago
        read: false
      },
      {
        id: 3,
        title: 'Token Usage Alert',
        message: 'API token usage is approaching limit',
        type: 'warning',
        timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000), // 6 hours ago
        read: true
      },
      {
        id: 4,
        title: 'Backup Completed',
        message: 'Daily backup has been completed successfully',
        type: 'success',
        timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
        read: true
      }
    ];
    setNotifications(mockNotifications);
  }, []);

  const handleDrawerToggle = () => {
    setDrawerOpen(!drawerOpen);
  };

  const handleDrawerClose = () => {
    setDrawerOpen(false);
  };

  const handleNavigation = (path) => {
    navigate(path);
    if (window.innerWidth < theme.breakpoints.values.md) {
      setDrawerOpen(false);
    }
  };

  const handleAccountMenuOpen = (event) => {
    setAccountMenuAnchor(event.currentTarget);
  };

  const handleAccountMenuClose = () => {
    setAccountMenuAnchor(null);
  };

  const handleNotificationsOpen = (event) => {
    setNotificationsAnchor(event.currentTarget);
  };

  const handleNotificationsClose = () => {
    setNotificationsAnchor(null);
  };

  const handleNotificationClick = (notificationId) => {
    setNotifications(prev => 
      prev.map(notif => 
        notif.id === notificationId ? { ...notif, read: true } : notif
      )
    );
  };

  const handleMarkAllAsRead = () => {
    setNotifications(prev => 
      prev.map(notif => ({ ...notif, read: true }))
    );
  };

  const handleProfileClick = () => {
    handleAccountMenuClose();
    // Navigate to profile page or show profile modal
    console.log('Navigate to profile');
  };

  const handleSettingsClick = () => {
    handleAccountMenuClose();
    // Navigate to settings page
    console.log('Navigate to settings');
  };

  const handleHelpClick = () => {
    handleAccountMenuClose();
    // Navigate to help page or show help modal
    console.log('Navigate to help');
  };

  const handleLogoutClick = () => {
    handleAccountMenuClose();
    if (onLogout) {
      onLogout();
    }
  };

  // Filter nav items based on user role
  const currentUser = userData || user;
  const filteredNavItems = navItems.filter(
    item => !item.roles || item.roles.includes(currentUser?.role)
  );

  const isSelected = (path) => {
    if (path === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(path);
  };

  const unreadNotificationsCount = notifications.filter(n => !n.read).length;

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'success':
        return <CheckCircleIcon sx={{ color: '#48bb78', fontSize: '1.2rem' }} />;
      case 'warning':
        return <WarningIcon sx={{ color: '#ed8936', fontSize: '1.2rem' }} />;
      case 'error':
        return <WarningIcon sx={{ color: '#e53e3e', fontSize: '1.2rem' }} />;
      default:
        return <InfoIcon sx={{ color: '#4299e1', fontSize: '1.2rem' }} />;
    }
  };

  const formatTimestamp = (timestamp) => {
    const now = new Date();
    const diff = now - timestamp;
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(hours / 24);
    
    if (days > 0) {
      return `${days} day${days > 1 ? 's' : ''} ago`;
    } else if (hours > 0) {
      return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    } else {
      const minutes = Math.floor(diff / (1000 * 60));
      return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
    }
  };

  const drawer = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Drawer Header */}
      <br />
      <br />
      <Box sx={{ 
        p: 3, 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'space-between',
        borderBottom: `1px solid ${alpha(theme.palette.divider, 0.12)}`
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Paper
            elevation={0}
            sx={{
              width: 48,
              height: 48,
              borderRadius: 2,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: 'primary.main',
              color: 'primary.contrastText'
            }}
          >
            <Typography variant="h6" fontWeight="bold">
              A
            </Typography>
          </Paper>
          <Box href="/" onClick={() => window.location.href = '/'} style={{ cursor: 'pointer' }}>
            <Typography variant="h6" fontWeight="bold" color="primary.main">
              AstroAI
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Admin Portal
            </Typography>
          </Box>
        </Box>
        <IconButton onClick={handleDrawerClose} size="small">
          <ChevronLeftIcon />
        </IconButton>
      </Box>

      {/* User Profile Section */}
      <Box sx={{ 
        p: 3, 
        borderBottom: `1px solid ${alpha(theme.palette.divider, 0.12)}`
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
          <Avatar 
            sx={{ 
              width: 40, 
              height: 40, 
              bgcolor: 'primary.main',
              fontSize: '1.1rem',
              fontWeight: 'bold'
            }}
          >
            {currentUser?.name?.[0] || currentUser?.userName?.[0] || 'A'}
          </Avatar>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant="subtitle2" fontWeight={600} noWrap>
              {currentUser?.name || currentUser?.userName || 'Admin User'}
            </Typography>
            <Typography variant="caption" color="text.secondary" noWrap>
              {currentUser?.email || currentUser?.user_email || 'admin@astroai.com'}
            </Typography>
          </Box>
        </Box>
        <Chip 
          label={currentUser?.role?.replace('_', ' ').toUpperCase() || 'ADMIN'} 
          size="small" 
          color="primary" 
          variant="outlined"
          sx={{ fontSize: '0.7rem', height: 24 }}
        />
      </Box>

      {/* Navigation Menu */}
      <Box sx={{ flex: 1, py: 1 }}>
        <List sx={{ px: 2 }}>
          {filteredNavItems.map((item) => (
            <ListItem key={item.path} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                onClick={() => handleNavigation(item.path)}
                selected={isSelected(item.path)}
                sx={{
                  borderRadius: 2,
                  py: 1.5,
                  px: 2,
                  transition: 'all 0.2s ease-in-out',
                  '&:hover': {
                    bgcolor: alpha(theme.palette.primary.main, 0.08),
                    transform: 'translateX(4px)',
                  },
                  '&.Mui-selected': {
                    bgcolor: alpha(theme.palette.primary.main, 0.12),
                    color: 'primary.main',
                    borderLeft: `3px solid ${theme.palette.primary.main}`,
                    '&:hover': {
                      bgcolor: alpha(theme.palette.primary.main, 0.16),
                    },
                    '& .MuiListItemIcon-root': {
                      color: 'primary.main',
                    },
                  },
                }}
              >
                <ListItemIcon 
                  sx={{ 
                    minWidth: 40,
                    color: 'inherit',
                    '& .MuiSvgIcon-root': {
                      fontSize: '1.3rem'
                    }
                  }}
                >
                  {item.icon}
                </ListItemIcon>
                <ListItemText 
                  primary={item.label}
                  secondary={item.description}
                  primaryTypographyProps={{
                    variant: 'body2',
                    fontWeight: isSelected(item.path) ? 600 : 500,
                  }}
                  secondaryTypographyProps={{
                    variant: 'caption',
                    sx: { fontSize: '0.7rem' }
                  }}
                />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
      </Box>

      {/* Drawer Footer */}
      <Box sx={{ 
        p: 3, 
        borderTop: `1px solid ${alpha(theme.palette.divider, 0.12)}`
      }}>
        <Button
          variant="outlined"
          color="error"
          startIcon={<LogoutIcon />}
          fullWidth
          onClick={onLogout}
          sx={{
            borderRadius: 2,
            py: 1.2,
            textTransform: 'none',
            fontWeight: 500,
            '&:hover': {
              bgcolor: alpha(theme.palette.error.main, 0.08),
            }
          }}
        >
          Sign Out
        </Button>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ width: '100%', minHeight: '100vh', bgcolor: 'background.default' }}>
      {/* Top AppBar */}
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          bgcolor: 'background.paper',
          borderBottom: `1px solid ${alpha(theme.palette.divider, 0.12)}`,
          zIndex: theme.zIndex.drawer + 1,
        }}
      >
        <Toolbar sx={{ px: 3 }}>
          {/* Hamburger Menu */}
          <IconButton
            edge="start"
            onClick={handleDrawerToggle}
            sx={{
              mr: 2,
              color: 'text.primary',
              '&:hover': {
                bgcolor: alpha(theme.palette.primary.main, 0.08),
              }
            }}
          >
            <MenuIcon />
          </IconButton>

          {/* App Title */}
          <Typography 
            variant="h6" 
            noWrap 
            sx={{ 
              flexGrow: 1,
              color: 'text.primary',
              fontWeight: 600,
              fontSize: '1.1rem'
            }}
            href="/"
            onClick={() => window.location.href = '/'}
            style={{ cursor: 'pointer' }}
          >
            JyotiqAI Admin Dashboard
          </Typography>

          {/* Header Actions */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {/* <Tooltip title="Notifications">
              <IconButton 
                onClick={handleNotificationsOpen}
                sx={{ 
                  color: 'text.secondary',
                  '&:hover': {
                    bgcolor: alpha(theme.palette.primary.main, 0.08),
                  }
                }}
              >
                <Badge badgeContent={unreadNotificationsCount} color="error">
                  <NotificationsIcon />
                </Badge>
              </IconButton>
            </Tooltip>
            
            <Tooltip title="Account">
              <IconButton 
                onClick={handleAccountMenuOpen}
                sx={{ 
                  color: 'text.secondary',
                  '&:hover': {
                    bgcolor: alpha(theme.palette.primary.main, 0.08),
                  }
                }}
              >
                <AccountCircleIcon />
              </IconButton>
            </Tooltip> */}

            <Avatar 
              // onClick={handleAccountMenuOpen}
              sx={{ 
                width: 32, 
                height: 32, 
                bgcolor: 'primary.main',
                ml: 1,
                fontSize: '0.9rem',
                fontWeight: 'bold',
                cursor: 'pointer',
                '&:hover': {
                  bgcolor: 'primary.dark',
                }
              }}
            >
              {currentUser?.name?.[0] || currentUser?.userName?.[0] || 'A'}
            </Avatar>
          </Box>
        </Toolbar>
      </AppBar>

      {/* Collapsible Drawer */}
      <Drawer
        variant="temporary"
        open={drawerOpen}
        onClose={handleDrawerClose}
        ModalProps={{
          keepMounted: true, // Better mobile performance
        }}
        sx={{
          '& .MuiDrawer-paper': {
            width: drawerWidth,
            boxSizing: 'border-box',
            bgcolor: 'background.paper',
            borderRight: `1px solid ${alpha(theme.palette.divider, 0.12)}`,
            boxShadow: theme.shadows[8],
            zIndex: theme.zIndex.drawer,
          },
        }}
      >
        {drawer}
      </Drawer>

      {/* Main Content Area */}
      <Box
        component="main"
        sx={{
          width: '100%',
          minHeight: '100vh',
          bgcolor: 'background.default',
          marginLeft: { xs: 0 }, // No margin on mobile
        }}
      >
        {/* Spacer for AppBar */}
        <Toolbar />
        
        {/* Page Content */}
        <Box 
          sx={{ 
            width: '100%',
            minHeight: 'calc(100vh - 64px)', // Full height minus AppBar
            p: { xs: 1, sm: 2, md: 3 },
            bgcolor: 'background.default'
          }}
        >
          {children}
        </Box>
      </Box>

      {/* Notifications Menu */}
      <Menu
        anchorEl={notificationsAnchor}
        open={Boolean(notificationsAnchor)}
        onClose={handleNotificationsClose}
        PaperProps={{
          sx: {
            width: 360,
            maxHeight: 500,
            mt: 1,
            borderRadius: 2,
            boxShadow: theme.shadows[8]
          }
        }}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
        <Box sx={{ p: 2, borderBottom: `1px solid ${alpha(theme.palette.divider, 0.12)}` }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h6" fontWeight={600}>
              Notifications
            </Typography>
            {unreadNotificationsCount > 0 && (
              <Button
                size="small"
                onClick={handleMarkAllAsRead}
                sx={{ textTransform: 'none', fontSize: '0.8rem' }}
              >
                Mark all as read
              </Button>
            )}
          </Box>
        </Box>
        
        <Box sx={{ maxHeight: 400, overflow: 'auto' }}>
          {notifications.length === 0 ? (
            <Box sx={{ p: 3, textAlign: 'center' }}>
              <Typography variant="body2" color="text.secondary">
                No notifications
              </Typography>
            </Box>
          ) : (
            notifications.map((notification) => (
              <MenuItem
                key={notification.id}
                onClick={() => handleNotificationClick(notification.id)}
                sx={{
                  p: 2,
                  borderBottom: `1px solid ${alpha(theme.palette.divider, 0.08)}`,
                  bgcolor: notification.read ? 'transparent' : alpha(theme.palette.primary.main, 0.04),
                  '&:hover': {
                    bgcolor: alpha(theme.palette.primary.main, 0.08),
                  }
                }}
              >
                <ListItemAvatar>
                  {getNotificationIcon(notification.type)}
                </ListItemAvatar>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant="subtitle2" fontWeight={notification.read ? 400 : 600} noWrap>
                    {notification.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ 
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                    mb: 0.5
                  }}>
                    {notification.message}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {formatTimestamp(notification.timestamp)}
                  </Typography>
                </Box>
              </MenuItem>
            ))
          )}
        </Box>
      </Menu>

      {/* Account Menu */}
      <Menu
        anchorEl={accountMenuAnchor}
        open={Boolean(accountMenuAnchor)}
        onClose={handleAccountMenuClose}
        PaperProps={{
          sx: {
            width: 280,
            mt: 1,
            borderRadius: 2,
            boxShadow: theme.shadows[8]
          }
        }}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
        <Box sx={{ p: 2, borderBottom: `1px solid ${alpha(theme.palette.divider, 0.12)}` }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Avatar 
              sx={{ 
                width: 48, 
                height: 48, 
                bgcolor: 'primary.main',
                fontSize: '1.2rem',
                fontWeight: 'bold'
              }}
            >
              {currentUser?.name?.[0] || currentUser?.userName?.[0] || 'A'}
            </Avatar>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography variant="subtitle1" fontWeight={600} noWrap>
                {currentUser?.name || currentUser?.userName || 'Admin User'}
              </Typography>
              <Typography variant="body2" color="text.secondary" noWrap>
                {currentUser?.email || currentUser?.user_email || 'admin@astroai.com'}
              </Typography>
              <Chip 
                label={currentUser?.role?.replace('_', ' ').toUpperCase() || 'ADMIN'} 
                size="small" 
                color="primary" 
                variant="outlined"
                sx={{ fontSize: '0.7rem', height: 20, mt: 0.5 }}
              />
            </Box>
          </Box>
        </Box>

        <MenuItem onClick={handleProfileClick} sx={{ py: 1.5 }}>
          <ListItemIcon>
            <PersonIcon />
          </ListItemIcon>
          <ListItemText primary="Profile" />
        </MenuItem>

        <MenuItem onClick={handleSettingsClick} sx={{ py: 1.5 }}>
          <ListItemIcon>
            <SettingsIcon />
          </ListItemIcon>
          <ListItemText primary="Settings" />
        </MenuItem>

        <MenuItem onClick={handleHelpClick} sx={{ py: 1.5 }}>
          <ListItemIcon>
            <HelpIcon />
          </ListItemIcon>
          <ListItemText primary="Help & Support" />
        </MenuItem>

        <Divider />

        <MenuItem onClick={handleLogoutClick} sx={{ py: 1.5, color: 'error.main' }}>
          <ListItemIcon>
            <LogoutIcon sx={{ color: 'error.main' }} />
          </ListItemIcon>
          <ListItemText primary="Sign Out" />
        </MenuItem>
      </Menu>
    </Box>
  );
};

export default AdminLayout;