import React, { useState, useRef } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import {
    Box,
    Container,
    Typography,
    Button,
    Chip,
    IconButton,
    Paper,
    Divider,
    useTheme,
    alpha,
    AppBar,
    Toolbar,
    ClickAwayListener,
    Popper,
    Grow,
    Link,
    Backdrop
} from '@mui/material';
import {
    Menu as MenuIcon,
    ExpandMore as ExpandMoreIcon,
    Close as CloseIcon,
    Psychology as PsychologyIcon,
    Assignment as FrameworkIcon,
    Business as BusinessIcon,
    Analytics as AnalyticsIcon
} from '@mui/icons-material';

const Navigation = ({ onContactOpen }) => {
    const [anchorEl, setAnchorEl] = useState(null);
    const [openMenu, setOpenMenu] = useState(null);
    const theme = useTheme();
    const navigate = useNavigate();
    const menuRef = useRef(null);

    const handleMenuOpen = (event, menuType) => {
        if (menuType === 'mobile') {
            // Toggle mobile menu
            if (openMenu === 'mobile') {
                handleMenuClose();
            } else {
                setAnchorEl(event.currentTarget);
                setOpenMenu(menuType);
            }
        } else if (menuType === 'business' || menuType === 'accountants' || menuType === 'products' || menuType === 'support') {
            // Only open if the menu has content
            setAnchorEl(event.currentTarget);
            setOpenMenu(menuType);
        }
    };

    const handleMenuClose = () => {
        setAnchorEl(null);
        setOpenMenu(null);
    };

    const handleClickAway = (event) => {
        // Close menu when clicking outside
        if (anchorEl && !anchorEl.contains(event.target)) {
            handleMenuClose();
        }
    };

    const handleNavigation = (path) => {
        navigate(path);
        handleMenuClose();
    };

    return (
        <ClickAwayListener onClickAway={handleClickAway}>
            <Box>
                <AppBar
                    position="sticky"
                    color="default"
                    elevation={0}
                    sx={{
                        backgroundColor: 'white',
                        borderBottom: '1px solid #e0e0e0',
                        zIndex: 1100
                    }}
                >
                    <Container maxWidth="lg">
                        <Toolbar
                            sx={{
                                justifyContent: 'space-between',
                                py: { xs: 0.5, md: 1 },
                                minHeight: { xs: 56, md: 64 }
                            }}
                        >
                            {/* Logo */}
                            <Box
                                sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 1,
                                    cursor: 'pointer'
                                }}
                                onClick={() => handleNavigation('/landing')}
                            >
                                <Box
                                    sx={{
                                        width: { xs: 32, md: 40 },
                                        height: { xs: 32, md: 40 },
                                        borderRadius: '50%',
                                        backgroundColor: '#1976d2',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        overflow: 'hidden'
                                    }}
                                >
                                    <img
                                        src="jyotiqfull.jpg"
                                        alt="Jyotiq Logo"
                                        style={{
                                            width: '100%',
                                            height: '100%',
                                            objectFit: 'cover',
                                            borderRadius: '50%'
                                        }}
                                    />
                                </Box>
                                <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
                                    <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#1976d2', lineHeight: 1 }}>
                                        Jyotiq
                                    </Typography>
                                    <Typography variant="caption" sx={{ color: '#1976d2', fontWeight: 500 }}>
                                        business
                                    </Typography>
                                </Box>
                            </Box>
                            <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center', gap: 2 }}>
                                <Button
                                    color="inherit"
                                    endIcon={<ExpandMoreIcon />}
                                    onClick={(e) => handleMenuOpen(e, 'business')}
                                    sx={{
                                        color: '#1976d2',
                                        fontWeight: 600,
                                        textTransform: 'none',
                                        minWidth: 'auto',
                                        px: 2,
                                        '&:hover': { backgroundColor: 'rgba(25, 118, 210, 0.04)' }
                                    }}
                                >
                                    For Business
                                </Button>
                                <Button
                                    color="inherit"
                                    endIcon={<ExpandMoreIcon />}
                                    onClick={(e) => handleMenuOpen(e, 'accountants')}
                                    sx={{
                                        color: '#333',
                                        fontWeight: 500,
                                        textTransform: 'none',
                                        minWidth: 'auto',
                                        px: 2,
                                        '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.04)' }
                                    }}
                                >
                                    Astrologers
                                </Button>
                                <Button
                                    color="inherit"
                                    onClick={() => handleNavigation('/pricing')}
                                    sx={{
                                        color: '#333',
                                        fontWeight: 500,
                                        textTransform: 'none',
                                        minWidth: 'auto',
                                        px: 2,
                                        '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.04)' }
                                    }}
                                >
                                    Pricing
                                </Button>
                                <Button
                                    color="inherit"
                                    endIcon={<ExpandMoreIcon />}
                                    onClick={(e) => handleMenuOpen(e, 'products')}
                                    sx={{
                                        color: '#333',
                                        fontWeight: 500,
                                        textTransform: 'none',
                                        minWidth: 'auto',
                                        px: 2,
                                        '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.04)' }
                                    }}
                                >
                                    Products
                                </Button>
                                <Button
                                    color="inherit"
                                    endIcon={<ExpandMoreIcon />}
                                    onClick={(e) => handleMenuOpen(e, 'support')}
                                    sx={{
                                        color: '#333',
                                        fontWeight: 500,
                                        textTransform: 'none',
                                        minWidth: 'auto',
                                        px: 2,
                                        '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.04)' }
                                    }}
                                >
                                    Learn & Support
                                </Button>
                                <Button
                                    color="inherit"
                                    onClick={() => handleNavigation('/contact')}
                                    sx={{
                                        color: '#333',
                                        fontWeight: 500,
                                        textTransform: 'none',
                                        minWidth: 'auto',
                                        px: 2,
                                        '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.04)' }
                                    }}
                                >
                                    Contact
                                </Button>
                            </Box>

                            {/* Mobile Menu Button */}
                            <Box sx={{ display: { md: 'flex', md: 'none' }, alignItems: 'center', gap: 1 }}>
                                <IconButton
                                    onClick={(e) => handleMenuOpen(e, 'mobile')}
                                    sx={{ 
                                        color: '#333',
                                        transition: 'transform 0.3s ease'
                                    }}
                                >
                                    {openMenu === 'mobile' ? <CloseIcon /> : <MenuIcon />}
                                </IconButton>
                            </Box>

                            {/* Right side - Desktop */}
                            <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center', gap: 2 }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    {/* <Box sx={{
                                        width: 20,
                                        height: 20,
                                        borderRadius: '50%',
                                        backgroundColor: '#ff9800',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        color: 'white',
                                        fontSize: '12px',
                                        fontWeight: 'bold'
                                    }}>
                                        !
                                    </Box> */}
                                    {/* <Typography variant="body2" sx={{ color: '#333', fontWeight: 500 }}>
                                        IN EN
                                    </Typography> */}
                                </Box>
                                <Button
                                    variant="outlined"
                                    onClick={() => handleNavigation('/login')}
                                    sx={{
                                        borderColor: '#1976d2',
                                        color: '#1976d2',
                                        textTransform: 'none',
                                        fontWeight: 500,
                                        minWidth: 'auto',
                                        px: 3,
                                        '&:hover': {
                                            borderColor: '#1976d2',
                                            backgroundColor: 'rgba(25, 118, 210, 0.04)'
                                        }
                                    }}
                                >
                                    Login
                                </Button>
                            </Box>
                        </Toolbar>
                    </Container>
                </AppBar>

                {/* Desktop Dropdown Menus */}
                {openMenu !== 'mobile' && (
                    <Popper
                        open={Boolean(anchorEl) && openMenu !== 'mobile'}
                        anchorEl={anchorEl}
                        placement="bottom-start"
                        style={{ zIndex: 1200 }}
                        modifiers={[
                            {
                                name: 'offset',
                                options: {
                                    offset: [0, 8],
                                },
                            },
                        ]}
                    >
                        <Grow in={Boolean(anchorEl) && openMenu !== 'mobile'}>
                            <Paper
                                sx={{
                                    mt: 1,
                                    borderRadius: 3,
                                    boxShadow: '0 8px 30px rgba(0,0,0,0.12)',
                                    border: '1px solid #e0e0e0',
                                    overflow: 'hidden',
                                    maxHeight: '60vh',
                                    overflowY: 'auto',
                                    width: { 
                                        sm: '400px', 
                                        md: openMenu === 'business' ? '800px' : '400px' 
                                    }
                                }}
                            >
                            {/* Close Button */}
                            <Box sx={{
                                display: 'flex',
                                justifyContent: 'flex-end',
                                p: 1,
                                borderBottom: '1px solid #f0f0f0'
                            }}>
                                <IconButton
                                    size="small"
                                    onClick={handleMenuClose}
                                    sx={{
                                        '&:hover': { backgroundColor: 'rgba(0,0,0,0.04)' }
                                    }}
                                >
                                    <CloseIcon fontSize="small" />
                                </IconButton>
                            </Box>

                            <Box sx={{ p: { xs: 2, md: 3 } }}>
                                {openMenu === 'business' && (
                                    <Box>
                                        <Typography variant="h6" sx={{ color: '#1976d2', fontWeight: 600, mb: 3 }}>
                                            For Business
                                        </Typography>

                                        <Box
                                            sx={{
                                                display: 'grid',
                                                gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
                                                gap: 3
                                            }}
                                        >
                                            {/* Left Column */}
                                            <Box>
                                                <Box sx={{ mb: 3 }}>
                                                    <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                                                        Plans & Pricing
                                                    </Typography>
                                                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                                                        Find which plan best suits your astrology business.
                                                    </Typography>
                                                    <Link
                                                        onClick={() => handleNavigation('/pricing')}
                                                        sx={{ color: '#1976d2', textDecoration: 'underline', fontWeight: 500, cursor: 'pointer' }}
                                                    >
                                                        View all plans →
                                                    </Link>
                                                </Box>

                                                <Box sx={{ mb: 3 }}>
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                                                        <Chip label="NEW" size="small" sx={{ backgroundColor: '#27ae60', color: 'white' }} />
                                                        <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                                                            AstroAI Advanced
                                                        </Typography>
                                                    </Box>
                                                    <Typography variant="body2" color="text.secondary">
                                                        For larger astrology businesses with complex needs.
                                                    </Typography>
                                                </Box>
                                            </Box>

                                            {/* Right Column */}
                                            <Box>
                                                <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>
                                                    Key Features
                                                </Typography>
                                                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                                    {[
                                                        { icon: <PsychologyIcon />, text: 'AI Agents', color: '#1976d2' },
                                                        { icon: <FrameworkIcon />, text: 'Analysis Frameworks', color: '#2e7d32' },
                                                        { icon: <BusinessIcon />, text: 'Client Management', color: '#f57c00' },
                                                        { icon: <AnalyticsIcon />, text: 'Business Analytics', color: '#7b1fa2' }
                                                    ].map((item, index) => (
                                                        <Box key={index} sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                                            <Box sx={{
                                                                width: 32,
                                                                height: 32,
                                                                borderRadius: '50%',
                                                                backgroundColor: alpha(item.color, 0.1),
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                justifyContent: 'center',
                                                                color: item.color
                                                            }}>
                                                                {React.cloneElement(item.icon, { fontSize: 'small' })}
                                                            </Box>
                                                            <Typography variant="body2">{item.text}</Typography>
                                                        </Box>
                                                    ))}
                                                </Box>
                                            </Box>
                                        </Box>

                                        <Divider sx={{ my: 3 }} />

                                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
                                            <Link
                                                onClick={() => handleNavigation('/ai-agents-showcase')}
                                                sx={{ color: '#1976d2', textDecoration: 'underline', fontWeight: 500, cursor: 'pointer' }}
                                            >
                                                AI Agent Platform →
                                            </Link>
                                            <Link
                                                onClick={() => handleNavigation('/frameworks-showcase')}
                                                sx={{ color: '#1976d2', textDecoration: 'underline', fontWeight: 500, cursor: 'pointer' }}
                                            >
                                                Analysis Frameworks →
                                            </Link>
                                            <Link
                                                onClick={() => handleNavigation('/business-analytics')}
                                                sx={{ color: '#1976d2', textDecoration: 'underline', fontWeight: 500, cursor: 'pointer' }}
                                            >
                                                Business Intelligence →
                                            </Link>
                                            <Link
                                                onClick={() => handleNavigation('/client-management-showcase')}
                                                sx={{ color: '#1976d2', textDecoration: 'underline', fontWeight: 500, cursor: 'pointer' }}
                                            >
                                                Client Management →
                                            </Link>
                                            <Link
                                                href="https://play.google.com/store/apps/details?id=com.astroraag.jyotiq"
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                sx={{ color: '#1976d2', textDecoration: 'underline', fontWeight: 500 }}
                                            >
                                                Jyotiq Mobile App →
                                            </Link>
                                            <Link
                                                href="https://astroraag.com/"
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                sx={{ color: '#1976d2', textDecoration: 'underline', fontWeight: 500 }}
                                            >
                                                Astroraag Platform →
                                            </Link>
                                        </Box>
                                    </Box>
                                )}

                                {openMenu === 'accountants' && (
                                    <Box>
                                        <Typography variant="h6" sx={{ color: '#1976d2', fontWeight: 600, mb: 3 }}>
                                            For Astrologers
                                        </Typography>

                                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                                            <Box>
                                                <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                                                    Professional Tools
                                                </Typography>
                                                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                                                    Advanced tools for professional astrologers and consultants.
                                                </Typography>
                                                <Link
                                                    onClick={() => handleNavigation('/astrologer-tools')}
                                                    sx={{ color: '#1976d2', textDecoration: 'underline', fontWeight: 500, cursor: 'pointer' }}
                                                >
                                                    Explore tools →
                                                </Link>
                                            </Box>

                                            <Box>
                                                <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                                                    Certification Programs
                                                </Typography>
                                                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                                                    Get certified and enhance your professional credentials.
                                                </Typography>
                                                <Link
                                                    onClick={() => handleNavigation('/certification')}
                                                    sx={{ color: '#1976d2', textDecoration: 'underline', fontWeight: 500, cursor: 'pointer' }}
                                                >
                                                    Learn more →
                                                </Link>
                                            </Box>

                                            <Box>
                                                <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                                                    Community & Resources
                                                </Typography>
                                                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                                                    Join our community of professional astrologers.
                                                </Typography>
                                                <Link
                                                    onClick={() => handleNavigation('/community')}
                                                    sx={{ color: '#1976d2', textDecoration: 'underline', fontWeight: 500, cursor: 'pointer' }}
                                                >
                                                    Join community →
                                                </Link>
                                            </Box>
                                        </Box>
                                    </Box>
                                )}

                                {openMenu === 'products' && (
                                    <Box>
                                        <Typography variant="h6" sx={{ color: '#1976d2', fontWeight: 600, mb: 3 }}>
                                            Our Products
                                        </Typography>

                                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                                            <Box>
                                                <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                                                    Jyotiq Mobile Application
                                                </Typography>
                                                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                                                    Professional astrology consultation and personal branding mobile application.
                                                </Typography>
                                                <Link
                                                    href="https://play.google.com/store/apps/details?id=com.astroraag.jyotiq"
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    sx={{ color: '#1976d2', textDecoration: 'underline', fontWeight: 500 }}
                                                >
                                                    Download App →
                                                </Link>
                                            </Box>

                                            <Box>
                                                <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                                                    Astroraag Enterprise Platform
                                                </Typography>
                                                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                                                    Comprehensive astrology consultation and pooja booking platform for businesses.
                                                </Typography>
                                                <Link
                                                    href="https://astroraag.com/"
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    sx={{ color: '#1976d2', textDecoration: 'underline', fontWeight: 500 }}
                                                >
                                                    Visit Platform →
                                                </Link>
                                            </Box>

                                            <Box>
                                                <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                                                    Astroraag Mobile App
                                                </Typography>
                                                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                                                    Mobile application for astrology consultations and pooja bookings.
                                                </Typography>
                                                <Link
                                                    href="https://play.google.com/store/apps/details?id=com.app.astroraag"
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    sx={{ color: '#1976d2', textDecoration: 'underline', fontWeight: 500 }}
                                                >
                                                    Download App →
                                                </Link>
                                            </Box>
                                        </Box>
                                    </Box>
                                )}

                                {openMenu === 'support' && (
                                    <Box>
                                        <Typography variant="h6" sx={{ color: '#1976d2', fontWeight: 600, mb: 3 }}>
                                            Learn & Support
                                        </Typography>

                                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                                            <Box>
                                                <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                                                    Documentation
                                                </Typography>
                                                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                                                    Comprehensive implementation guides and API documentation.
                                                </Typography>
                                                <Link
                                                    onClick={() => handleNavigation('/docs')}
                                                    sx={{ color: '#1976d2', textDecoration: 'underline', fontWeight: 500, cursor: 'pointer' }}
                                                >
                                                    View Documentation →
                                                </Link>
                                            </Box>

                                            <Box>
                                                <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                                                    Legal & Compliance
                                                </Typography>
                                                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                                                    Security, privacy, and regulatory compliance information.
                                                </Typography>
                                                <Link
                                                    onClick={() => handleNavigation('/legal-compliance')}
                                                    sx={{ color: '#1976d2', textDecoration: 'underline', fontWeight: 500, cursor: 'pointer' }}
                                                >
                                                    View Compliance →
                                                </Link>
                                            </Box>

                                            <Box>
                                                <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                                                    Help Center
                                                </Typography>
                                                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                                                    Get answers to frequently asked questions and support articles.
                                                </Typography>
                                                <Link
                                                    onClick={() => handleNavigation('/help')}
                                                    sx={{ color: '#1976d2', textDecoration: 'underline', fontWeight: 500, cursor: 'pointer' }}
                                                >
                                                    Get Help →
                                                </Link>
                                            </Box>

                                            <Box>
                                                <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                                                    Contact Support
                                                </Typography>
                                                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                                                    Reach out to our support team for assistance.
                                                </Typography>
                                                <Button
                                                    variant="contained"
                                                    size="small"
                                                    onClick={() => {
                                                        if (onContactOpen) onContactOpen();
                                                        handleMenuClose();
                                                    }}
                                                    sx={{ textTransform: 'none' }}
                                                >
                                                    Contact Support
                                                </Button>
                                            </Box>
                                        </Box>
                                    </Box>
                                )}
                            </Box>
                        </Paper>
                    </Grow>
                </Popper>
                )}

                {/* Mobile Menu */}
                {openMenu === 'mobile' && (
                    <Box
                        sx={{
                            position: 'fixed',
                            top: 0,
                            left: 0,
                            right: 0,
                            bottom: 0,
                            width: '100vw',
                            height: '100vh',
                            backgroundColor: 'white',
                            zIndex: 1300,
                            overflowY: 'auto'
                        }}
                    >
                        <Box sx={{ py: 2 }}>
                            {/* Header */}
                            <Box sx={{ 
                                display: 'flex', 
                                alignItems: 'center', 
                                justifyContent: 'space-between',
                                px: 3,
                                py: 2,
                                borderBottom: '1px solid #e0e0e0'
                            }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <Box
                                        sx={{
                                            width: 32,
                                            height: 32,
                                            borderRadius: '50%',
                                            backgroundColor: '#1976d2',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            overflow: 'hidden'
                                        }}
                                    >
                                        <img
                                            src="jyotiqfull.jpg"
                                            alt="Jyotiq Logo"
                                            style={{
                                                width: '100%',
                                                height: '100%',
                                                objectFit: 'cover',
                                                borderRadius: '50%'
                                            }}
                                        />
                                    </Box>
                                    <Box>
                                        <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#1976d2', lineHeight: 1 }}>
                                            Jyotiq
                                        </Typography>
                                        <Typography variant="caption" sx={{ color: '#1976d2', fontWeight: 500 }}>
                                            business
                                        </Typography>
                                    </Box>
                                </Box>
                                <IconButton
                                    onClick={handleMenuClose}
                                    sx={{ color: '#333' }}
                                >
                                    <CloseIcon />
                                </IconButton>
                            </Box>

                            {/* Menu Items */}
                            <Box sx={{ px: 3, py: 2 }}>
                                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                                    <Button
                                        onClick={() => handleNavigation('/pricing')}
                                        sx={{
                                            justifyContent: 'flex-start',
                                            color: '#333',
                                            fontWeight: 500,
                                            textTransform: 'none',
                                            py: 2,
                                            px: 2,
                                            borderRadius: 2,
                                            '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.04)' }
                                        }}
                                    >
                                        Pricing
                                    </Button>
                                    
                                    <Button
                                        onClick={() => handleNavigation('/contact')}
                                        sx={{
                                            justifyContent: 'flex-start',
                                            color: '#333',
                                            fontWeight: 500,
                                            textTransform: 'none',
                                            py: 2,
                                            px: 2,
                                            borderRadius: 2,
                                            '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.04)' }
                                        }}
                                    >
                                        Contact
                                    </Button>

                                    <Typography variant="subtitle1" sx={{ fontWeight: 600, mt: 2, mb: 1, px: 2 }}>
                                        For Business
                                    </Typography>
                                    
                                    <Button
                                        onClick={() => handleNavigation('/ai-agents-showcase')}
                                        sx={{
                                            justifyContent: 'flex-start',
                                            color: '#666',
                                            textTransform: 'none',
                                            py: 1.5,
                                            px: 2,
                                            borderRadius: 2,
                                            '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.04)' }
                                        }}
                                    >
                                        AI Agent Platform
                                    </Button>
                                    
                                    <Button
                                        onClick={() => handleNavigation('/frameworks-showcase')}
                                        sx={{
                                            justifyContent: 'flex-start',
                                            color: '#666',
                                            textTransform: 'none',
                                            py: 1.5,
                                            px: 2,
                                            borderRadius: 2,
                                            '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.04)' }
                                        }}
                                    >
                                        Analysis Frameworks
                                    </Button>
                                    
                                    <Button
                                        onClick={() => handleNavigation('/business-analytics')}
                                        sx={{
                                            justifyContent: 'flex-start',
                                            color: '#666',
                                            textTransform: 'none',
                                            py: 1.5,
                                            px: 2,
                                            borderRadius: 2,
                                            '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.04)' }
                                        }}
                                    >
                                        Business Analytics
                                    </Button>

                                    <Typography variant="subtitle1" sx={{ fontWeight: 600, mt: 2, mb: 1, px: 2 }}>
                                        Products
                                    </Typography>
                                    
                                    <Button
                                        onClick={() => window.open('https://play.google.com/store/apps/details?id=com.astroraag.jyotiq', '_blank')}
                                        sx={{
                                            justifyContent: 'flex-start',
                                            color: '#666',
                                            textTransform: 'none',
                                            py: 1.5,
                                            px: 2,
                                            borderRadius: 2,
                                            '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.04)' }
                                        }}
                                    >
                                        Jyotiq Mobile App
                                    </Button>
                                    
                                    <Button
                                        onClick={() => window.open('https://astroraag.com/', '_blank')}
                                        sx={{
                                            justifyContent: 'flex-start',
                                            color: '#666',
                                            textTransform: 'none',
                                            py: 1.5,
                                            px: 2,
                                            borderRadius: 2,
                                            '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.04)' }
                                        }}
                                    >
                                        Astroraag Platform
                                    </Button>

                                    <Typography variant="subtitle1" sx={{ fontWeight: 600, mt: 2, mb: 1, px: 2 }}>
                                        Support
                                    </Typography>
                                    
                                    <Button
                                        onClick={() => handleNavigation('/docs')}
                                        sx={{
                                            justifyContent: 'flex-start',
                                            color: '#666',
                                            textTransform: 'none',
                                            py: 1.5,
                                            px: 2,
                                            borderRadius: 2,
                                            '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.04)' }
                                        }}
                                    >
                                        Documentation
                                    </Button>
                                    
                                    <Button
                                        onClick={() => handleNavigation('/help')}
                                        sx={{
                                            justifyContent: 'flex-start',
                                            color: '#666',
                                            textTransform: 'none',
                                            py: 1.5,
                                            px: 2,
                                            borderRadius: 2,
                                            '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.04)' }
                                        }}
                                    >
                                        Help Center
                                    </Button>
                                </Box>
                            </Box>

                            {/* Footer Actions */}
                            <Box sx={{ 
                                px: 3, 
                                py: 3, 
                                borderTop: '1px solid #e0e0e0',
                                mt: 2
                            }}>
                                <Button
                                    variant="outlined"
                                    fullWidth
                                    onClick={() => handleNavigation('/login')}
                                    sx={{
                                        borderColor: '#1976d2',
                                        color: '#1976d2',
                                        textTransform: 'none',
                                        fontWeight: 500,
                                        py: 1.5,
                                        mb: 2,
                                        '&:hover': {
                                            borderColor: '#1976d2',
                                            backgroundColor: 'rgba(25, 118, 210, 0.04)'
                                        }
                                    }}
                                >
                                    Login
                                </Button>
                                
                                <Button
                                    variant="contained"
                                    fullWidth
                                    onClick={() => {
                                        if (onContactOpen) onContactOpen();
                                        handleMenuClose();
                                    }}
                                    sx={{
                                        backgroundColor: '#1976d2',
                                        textTransform: 'none',
                                        fontWeight: 600,
                                        py: 1.5,
                                        '&:hover': {
                                            backgroundColor: '#1565c0'
                                        }
                                    }}
                                >
                                    Get Started
                                </Button>
                            </Box>
                        </Box>
                    </Box>
                )}

                {/* Backdrop for mobile */}
                {Boolean(anchorEl) && openMenu === 'mobile' && (
                    <Backdrop
                        open={Boolean(anchorEl) && openMenu === 'mobile'}
                        onClick={handleMenuClose}
                        sx={{
                            zIndex: 1100,
                            backgroundColor: 'rgba(0, 0, 0, 0.5)'
                        }}
                    />
                )}
            </Box>
        </ClickAwayListener>
    );
};

export default Navigation;