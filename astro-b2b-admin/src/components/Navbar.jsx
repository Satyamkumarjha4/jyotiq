// Navbar.js - Updated with View Toggle functionality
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
  InputBase,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Collapse,
  Divider,
  Paper,
  ClickAwayListener,
  Popper,
  Grow,
  MenuList,
  alpha,
  Chip,
  useMediaQuery,
  useTheme,
  Stack,
  ToggleButton,
  ToggleButtonGroup
} from '@mui/material';
import {
  Menu as MenuIcon,
  Search as SearchIcon,
  Close as CloseIcon,
  Add as AddIcon,
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon,
  ChevronRight as ChevronRightIcon,
  Dashboard as DashboardIcon,
  Chat as ChatIcon,
  SmartToy as AgentIcon,
  Person as PersonIcon,
  AutoAwesome as KundaliIcon,
  Logout as LogoutIcon,
  MonetizationOn as MonetizationOnIcon,
  AdminPanelSettings as AdminPanelSettingsIcon,
  EventAvailable,
  Visibility as VisibilityIcon,
  BugReport as BugReportIcon,
  AccountCircle as UserIcon
} from '@mui/icons-material';
import { styled } from '@mui/material/styles';
import { useUser } from '../contexts/UserContext';

// Styled search input
const Search = styled('div')(({ theme }) => ({
  position: 'relative',
  borderRadius: theme.shape.borderRadius,
  backgroundColor: alpha(theme.palette.common.white, 0.15),
  '&:hover': {
    backgroundColor: alpha(theme.palette.common.white, 0.25),
  },
  marginLeft: theme.spacing(1),
  marginRight: theme.spacing(1),
  width: '100%',
  [theme.breakpoints.up('sm')]: {
    width: 'auto',
    minWidth: 250,
  },
}));

const SearchIconWrapper = styled('div')(({ theme }) => ({
  padding: theme.spacing(0, 2),
  height: '100%',
  position: 'absolute',
  pointerEvents: 'none',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
}));

const StyledInputBase = styled(InputBase)(({ theme }) => ({
  color: 'inherit',
  width: '100%',
  '& .MuiInputBase-input': {
    padding: theme.spacing(1, 1, 1, 0),
    paddingLeft: `calc(1em + ${theme.spacing(4)})`,
    transition: theme.transitions.create('width'),
    width: '100%',
  },
}));

// Navigation configuration for different views
const navigationConfig = {
  user: [
    { path: '/', label: 'Dashboard', icon: <DashboardIcon />, description: 'Your personal dashboard' },
    { path: '/chat', label: 'Astro Journey', icon: <ChatIcon />, description: 'Chat with AI astrologers' },
    { path: '/agents', label: 'Agents', icon: <AgentIcon />, description: 'Select different Astro agents' },
    { path: '/kundali', label: 'Kundali', icon: <KundaliIcon />, description: 'View your birth chart' },
    { path: '/profile', label: 'Profile', icon: <PersonIcon />, description: 'Manage your profile' },
    { path: '/setup', label: 'Setup', icon: <VisibilityIcon />, description: 'Initial profile setup' },
  ],
  
  admin: [
    { path: '/admin-dashboard', label: 'Admin Dashboard', icon: <AdminPanelSettingsIcon />, description: 'Administrative overview' },
    { path: '/token-purchase', label: 'Token Management', icon: <MonetizationOnIcon />, description: 'Manage user tokens' },
    { path: '/framework-evaluation', label: 'Framework Evaluation', icon: <EventAvailable />, description: 'Evaluate frameworks' },
    { path: '/validation-dashboard', label: 'Validation', icon: <VisibilityIcon />, description: 'Validate system components' },
    { path: '/agentai', label: 'Agent AI', icon: <AgentIcon />, description: 'Agentic AI dashboard' },
    { path: '/input', label: 'Raw Input Form', icon: <AddIcon />, description: 'Submit raw astrological data' },
    { path: '/rules', label: 'Rules List', icon: <VisibilityIcon />, description: 'Browse all astrological rules' },
    { path: '/frameworks', label: 'Frameworks List', icon: <VisibilityIcon />, description: 'Browse consultation frameworks' },
    { path: '/search', label: 'Search Page', icon: <SearchIcon />, description: 'Advanced search functionality' },
    { path: '/pptx-processor', label: 'PPTX Processor', icon: <VisibilityIcon />, description: 'Process PowerPoint files' },
    { path: '/processed-frameworks', label: 'Processed Frameworks', icon: <VisibilityIcon />, description: 'View processed frameworks' },
    { path: '/migrate-frameworks', label: 'Framework Migration', icon: <VisibilityIcon />, description: 'Migrate framework data' },
  ],
  
  debug: [
    { path: '/input', label: 'Raw Input Form', icon: <AddIcon />, description: 'Submit raw astrological data' },
    { path: '/rules', label: 'Rules List', icon: <VisibilityIcon />, description: 'Browse all astrological rules' },
    { path: '/frameworks', label: 'Frameworks List', icon: <VisibilityIcon />, description: 'Browse consultation frameworks' },
    { path: '/search', label: 'Search Page', icon: <SearchIcon />, description: 'Advanced search functionality' },
    { path: '/agent-test', label: 'Agent Testing', icon: <BugReportIcon />, description: 'Test AI agents' },
    { path: '/pptx-processor', label: 'PPTX Processor', icon: <VisibilityIcon />, description: 'Process PowerPoint files' },
    { path: '/processed-frameworks', label: 'Processed Frameworks', icon: <VisibilityIcon />, description: 'View processed frameworks' },
    { path: '/migrate-frameworks', label: 'Framework Migration', icon: <VisibilityIcon />, description: 'Migrate framework data' },
  ]
};

const Navbar = ({ onLogin, onLogout, currentView = 'user', onViewChange }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const isTablet = useMediaQuery(theme.breakpoints.down('lg'));
  
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openSubmenu, setOpenSubmenu] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [anchorEls, setAnchorEls] = useState({});
  const [anchorEl, setAnchorEl] = useState(null);
  
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useUser();

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleSubmenuToggle = (label) => {
    setOpenSubmenu(openSubmenu === label ? null : label);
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

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
      setSearchQuery('');
    }
  };

  const handleViewChange = (event, newView) => {
    if (!newView) return; // prevent deselect
    onViewChange(newView); // updates state + localStorage
    navigate('/'); // go to home
  };

  const currentNavItems = navigationConfig[currentView] || navigationConfig.user;

  // Mobile drawer content
  const drawer = (
    <Box sx={{ width: 280, height: '100%' }} role="presentation">
      {/* Mobile Header */}
      <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Typography variant="h6" color="primary.main" fontWeight="bold">
            AstroAI
          </Typography>
          <IconButton onClick={handleDrawerToggle}>
            <CloseIcon />
          </IconButton>
        </Box>
        {user && (
          <Box sx={{ mt: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
            <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.main' }}>
              {user.userName?.charAt(0) || 'U'}
            </Avatar>
            <Box>
              <Typography variant="body2" fontWeight="medium">
                {user.userName || 'User'}
              </Typography>
              <Chip label={`${currentView.charAt(0).toUpperCase() + currentView.slice(1)} View`} color="primary" size="small" />
            </Box>
          </Box>
        )}
      </Box>

      {/* View Toggle for Mobile */}
      {user && (
        <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
          <Typography variant="caption" gutterBottom display="block">
            Switch View
          </Typography>
          <ToggleButtonGroup
            value={currentView}
            exclusive
            onChange={handleViewChange}
            aria-label="view toggle"
            size="small"
            fullWidth
          >
            <ToggleButton value="user" aria-label="user view">
              <UserIcon fontSize="small" sx={{ mr: 0.5 }} />
              User
            </ToggleButton>
            <ToggleButton value="admin" aria-label="admin view">
              <AdminPanelSettingsIcon fontSize="small" sx={{ mr: 0.5 }} />
              Admin
            </ToggleButton>
            <ToggleButton value="debug" aria-label="debug view">
              <BugReportIcon fontSize="small" sx={{ mr: 0.5 }} />
              Debug
            </ToggleButton>
          </ToggleButtonGroup>
        </Box>
      )}

      {/* Mobile Navigation */}
      <List sx={{ px: 1, py: 2 }}>
        {currentNavItems.map((item) => (
          <ListItem key={item.path} disablePadding sx={{ mb: 0.5 }}>
            <ListItemButton
              component={RouterLink}
              to={item.path}
              onClick={handleDrawerToggle}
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
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                {item.icon}
                <Box>
                  <Typography variant="body2">{item.label}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    {item.description}
                  </Typography>
                </Box>
              </Box>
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
      <AppBar position="static" color="default" elevation={1}>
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
                fontFamily: 'monospace',
                fontWeight: 700,
                letterSpacing: '.1rem',
                color: 'inherit',
                textDecoration: 'none',
                fontSize: { xs: '1rem', sm: '1.25rem', md: '1.5rem' }
              }}
            >
              {isMobile ? 'AstroAI' : 'Astrology Knowledge System'}
            </Typography>

            {/* View Toggle for Desktop */}
            {user && !isMobile && (
              <Box sx={{ mr: 2 }}>
                <ToggleButtonGroup
                  value={currentView}
                  exclusive
                  onChange={handleViewChange}
                  aria-label="view toggle"
                  size="small"
                >
                  <ToggleButton value="user" aria-label="user view">
                    <UserIcon fontSize="small" sx={{ mr: 0.5 }} />
                    User
                  </ToggleButton>
                  <ToggleButton value="admin" aria-label="admin view">
                    <AdminPanelSettingsIcon fontSize="small" sx={{ mr: 0.5 }} />
                    Admin
                  </ToggleButton>
                  <ToggleButton value="debug" aria-label="debug view">
                    <BugReportIcon fontSize="small" sx={{ mr: 0.5 }} />
                    Debug
                  </ToggleButton>
                </ToggleButtonGroup>
              </Box>
            )}

            {/* Navigation Dropdown for Desktop */}
            {user && !isMobile && (
              <Box sx={{ mr: 2 }}>
                <Button
                  variant="outlined"
                  endIcon={<ExpandMoreIcon />}
                  onClick={(e) => setAnchorEls({ ...anchorEls, navMenu: e.currentTarget })}
                  sx={{ borderRadius: 2 }}
                >
                  {currentView === 'user' ? 'User Tools' : 
                   currentView === 'admin' ? 'Admin Tools' : 'Debug Tools'}
                </Button>
                <Menu
                  anchorEl={anchorEls.navMenu}
                  open={Boolean(anchorEls.navMenu)}
                  onClose={() => setAnchorEls({ ...anchorEls, navMenu: null })}
                  PaperProps={{
                    sx: { mt: 1, minWidth: 250 }
                  }}
                >
                  {currentNavItems.map((item) => (
                    <MenuItem
                      key={item.path}
                      onClick={() => {
                        navigate(item.path);
                        setAnchorEls({ ...anchorEls, navMenu: null });
                      }}
                      selected={location.pathname === item.path}
                      sx={{ py: 1.5 }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
                        {item.icon}
                        <Box sx={{ flexGrow: 1 }}>
                          <Typography variant="body2" fontWeight="medium">
                            {item.label}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {item.description}
                          </Typography>
                        </Box>
                      </Box>
                    </MenuItem>
                  ))}
                </Menu>
              </Box>
            )}

            {/* Search Box */}
            <Box sx={{ flexGrow: 1, display: 'flex', justifyContent: 'center', mx: 1 }}>
              <form onSubmit={handleSearch}>
                <Search>
                  <SearchIconWrapper>
                    <SearchIcon />
                  </SearchIconWrapper>
                  <StyledInputBase
                    placeholder="Quick search..."
                    inputProps={{ 'aria-label': 'search' }}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </Search>
              </form>
            </Box>

            {/* User Menu / Login Button */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              {user ? (
                <>
                  {!isMobile && (
                    <Chip
                      label={`${currentView.charAt(0).toUpperCase() + currentView.slice(1)} Mode`}
                      color="primary"
                      size="small"
                      sx={{ display: { xs: 'none', sm: 'flex' } }}
                    />
                  )}
                  <Tooltip title="Account menu">
                    <IconButton onClick={handleMenuOpen} size="small">
                      <Avatar sx={{ bgcolor: 'primary.main', width: 32, height: 32 }}>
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