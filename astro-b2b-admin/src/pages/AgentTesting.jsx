import React, { useState, useEffect } from 'react';
import { CreditCard, Key, Bot, Star, Globe, Heart, Briefcase, Activity, DollarSign, BarChart2, Check, AlertCircle } from 'lucide-react';
import Register from '../components/auth/Register';
import Login from '../components/auth/Login';
import TopWelcome from '../components/TopWelcome';
import { useAuth } from '../context/AuthContext';
import {
    Box,
    Container,
    Typography,
    Button,
    Grid,
    Card,
    CardContent,
    TextField,
    CircularProgress,
    Alert,
    Tabs,
    Tab,
    Chip,
    AppBar,
    Toolbar,
    Badge,
    IconButton,
    Divider,
    Paper,
    LinearProgress,
    Stack,
    Fade,
    useTheme,
    ThemeProvider,
    createTheme,
    CssBaseline,
    List,
    ListItem,
    ListItemIcon,
    ListItemText,
    Tooltip,
    Avatar,
    CardHeader,
    CardActions,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Skeleton,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Snackbar,
} from '@mui/material';
import {
    Star as StarIcon,
    Favorite as HeartIcon,
    Work as BriefcaseIcon,
    LocalHospital as HospitalIcon,
    AccountBalance as AccountBalanceIcon,
    Flight as FlightIcon,
    Key as KeyIcon,
    CheckCircle as CheckIcon,
    Error as AlertCircleIcon,
    BarChart as BarChart2Icon,
    Dashboard as DashboardIcon,
    ShoppingCart as ShoppingCartIcon,
    Analytics as AnalyticsIcon,
    ContentCopy as CopyIcon,
    Refresh as RefreshIcon,
    CircleNotifications as NotificationsIcon,
    AccountCircle as AccountCircleIcon,
    Settings as SettingsIcon,
    LightMode as LightModeIcon,
    DarkMode as DarkModeIcon,
    Security as SecurityIcon,
    AttachMoney as MoneyIcon,
    Schedule as ScheduleIcon,
    Language as LanguageIcon,
    FavoriteBorder as FavoriteBorderIcon,
    WorkOutline as WorkOutlineIcon,
} from '@mui/icons-material';
import { API_BASE_URL } from '../config';
import { useAdminUser } from '../contexts/AdminUserContext';
const theme = createTheme({
    palette: {
        primary: {
            main: '#6366f1', // Indigo
            light: '#818cf8',
            dark: '#4f46e5',
        },
        secondary: {
            main: '#ec4899', // Pink
            light: '#f472b6',
            dark: '#db2777',
        },
        background: {
            default: '#f8fafc',
            paper: '#ffffff',
        },
    },
    typography: {
        fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
        h1: {
            fontWeight: 700,
        },
        h2: {
            fontWeight: 600,
        },
        h3: {
            fontWeight: 600,
        },
        button: {
            textTransform: 'none',
            fontWeight: 600,
        },
    },
    shape: {
        borderRadius: 12,
    },
    components: {
        MuiButton: {
            styleOverrides: {
                root: {
                    borderRadius: 8,
                    padding: '8px 24px',
                },
            },
        },
        MuiCard: {
            styleOverrides: {
                root: {
                    borderRadius: 16,
                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
                },
            },
        },
    },
});
// Main Dashboard Component
const AgentsDashboard = () => {
    const [agents, setAgents] = useState([]);
    const [selectedAgent, setSelectedAgent] = useState(null);
    const [subscription, setSubscription] = useState(null);
    const [kundaliData, setKundaliData] = useState(null);
    const [prediction, setPrediction] = useState(null);
    const [loading, setLoading] = useState(false);
    const [birthDetails, setBirthDetails] = useState({
        dateOfBirth: '',
        timeOfBirth: '',
        placeOfBirth: ''
    });
    const [error, setError] = useState(null);

    const fetchAgents = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/api/agents/available`);
            const data = await response.json();
            setAgents(data.agents);
        } catch (error) {
            console.error('Failed to fetch agents:', error);
        }
    };
    // const agents = [
    //     {
    //         name: 'loveAgent',
    //         displayName: 'Love & Relationships',
    //         description: 'Get insights about your love life and relationships',
    //         tokensRequired: 10
    //     },
    //     {
    //         name: 'careerAgent',
    //         displayName: 'Career & Profession',
    //         description: 'Understand your career path and opportunities',
    //         tokensRequired: 8
    //     },
    //     {
    //         name: 'healthAgent',
    //         displayName: 'Health & Wellness',
    //         description: 'Health predictions and wellness guidance',
    //         tokensRequired: 8
    //     },
    //     {
    //         name: 'financeAgent',
    //         displayName: 'Finance & Wealth',
    //         description: 'Financial prospects and wealth predictions',
    //         tokensRequired: 10
    //     },
    //     {
    //         name: 'foreignTravelAgent',
    //         displayName: 'Foreign Travel',
    //         description: 'Insights about foreign travels and settlement',
    //         tokensRequired: 6
    //     }
    // ];
    
    
    const checkSubscription = async () => {
        const apiKey = localStorage.getItem('apiKey');
        if (apiKey) {
            try {
                const response = await fetch(`${API_BASE_URL}/api/subscriptions/validate`, {
                    headers: {
                        'x-api-key': apiKey
                    }
                });
                const data = await response.json();
                if (data.valid) {
                    setSubscription(data.subscription);
                }
            } catch (error) {
                console.error('Failed to validate subscription:', error);
            }
        }
    };

    useEffect(() => {
        fetchAgents();
        checkSubscription();
    }, []);
    const [showLogin, setShowLogin] = useState(true);
    const { user, logout } = useAdminUser();

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    if (!user) {
        return showLogin ? (
            <Login onToggleForm={() => setShowLogin(false)} />
        ) : (
            <Register onToggleForm={() => setShowLogin(true)} />
        );
    }

    const getAgentIcon = (agentName) => {
        const icons = {
            'love_relationship': <Heart className="w-8 h-8 text-pink-500" />,
            'career_job': <Briefcase className="w-8 h-8 text-blue-500" />,
            'health_wellness': <Activity className="w-8 h-8 text-green-500" />,
            'finance_wealth': <DollarSign className="w-8 h-8 text-yellow-500" />,
            'foreign_settlement': <Globe className="w-8 h-8 text-purple-500" />
        };
        return icons[agentName] || <Bot className="w-8 h-8 text-gray-500" />;
    };

    const generateKundali = async () => {
        setLoading(true);
        try {
            const response = await fetch(`${API_BASE_URL}/api/kundali/generate`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('local_token')}`
                },
                body: JSON.stringify(birthDetails)
            });
            const data = await response.json();
            setKundaliData(data);
        } catch (error) {
            console.error('Failed to generate kundali:', error);
        }
        setLoading(false);
    };

    const getPrediction = async () => {
        if (!selectedAgent || !kundaliData) {
            alert('Please select an agent and generate kundali first');
            return;
        }

        setLoading(true);
        try {
            const response = await fetch(`${API_BASE_URL}/api/agents/prediction`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-api-key': localStorage.getItem('apiKey'),
                    'Authorization': `Bearer ${localStorage.getItem('local_token')}`
                },
                body: JSON.stringify({
                    agentName: selectedAgent.name,
                    kundaliData
                })
            });
            const data = await response.json();
            setPrediction(data);
        } catch (error) {
            console.error('Failed to get prediction:', error);
        }
        setLoading(false);
    };

    return (
        <Container maxWidth="lg" sx={{ py: 4 }}>
            <Typography variant="h4" component="h1" gutterBottom fontWeight="bold">
                Astrology AI Agents Dashboard
            </Typography>
            <TopWelcome />
            {/* Subscription Status */}
            <Card sx={{ mb: 4 }}>
                <CardContent>
                    <Box display="flex" justifyContent="space-between" alignItems="center">
                        <Box>
                            <Typography variant="h6" gutterBottom>
                                Subscription Status
                            </Typography>
                            {subscription ? (
                                <Stack spacing={1}>
                                    <Chip
                                        icon={<CheckIcon />}
                                        label={`Plan: ${subscription.planType.toUpperCase()}`}
                                        color="primary"
                                        sx={{ width: 'fit-content' }}
                                    />
                                    <Typography variant="body1">
                                        Tokens Remaining: <strong>{subscription.tokens}</strong>
                                    </Typography>
                                </Stack>
                            ) : (
                                <Typography color="error" variant="body1">
                                    No active subscription
                                </Typography>
                            )}
                        </Box>
                        {subscription ? (
                            <Box textAlign="right">
                                <Typography variant="body2" color="text.secondary" gutterBottom>
                                    API Key: {subscription.apiKey.substring(0, 10)}...
                                    <Tooltip title="Copy API Key">
                                        <IconButton size="small" sx={{ ml: 1 }}>
                                            <CopyIcon fontSize="small" />
                                        </IconButton>
                                    </Tooltip>
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    Valid Until: {new Date(subscription.validUntil).toLocaleDateString()}
                                </Typography>
                            </Box>
                        ) : (
                            <Button
                                variant="contained"
                                color="primary"
                                startIcon={<ShoppingCartIcon />}
                            >
                                Purchase Subscription
                            </Button>
                        )}
                    </Box>
                </CardContent>
            </Card>

            {/* Agent Selection */}
            <Card sx={{ mb: 4 }}>
                <CardContent>
                    <Typography variant="h6" gutterBottom>
                        Available Agents
                    </Typography>
                    <Grid container spacing={3}>
                        {agents.map((agent) => (
                            <Grid item xs={12} sm={6} md={2.4} key={agent.name}>
                                <Card
                                    onClick={() => setSelectedAgent(agent)}
                                    sx={{
                                        cursor: 'pointer',
                                        border: selectedAgent?.name === agent.name ? 2 : 1,
                                        borderColor: selectedAgent?.name === agent.name ? 'primary.main' : 'divider',
                                        transition: 'all 0.3s ease',
                                        '&:hover': {
                                            borderColor: 'primary.main',
                                            transform: 'translateY(-4px)',
                                        },
                                    }}
                                    elevation={selectedAgent?.name === agent.name ? 4 : 1}
                                >
                                    <CardContent>
                                        <Box display="flex" flexDirection="column" alignItems="center">
                                            {getAgentIcon(agent.name)}
                                            <Typography variant="subtitle1" fontWeight="bold" mt={2} textAlign="center">
                                                {agent.displayName}
                                            </Typography>
                                            <Typography variant="body2" color="text.secondary" textAlign="center" mt={1}>
                                                {agent.description}
                                            </Typography>
                                            <Chip
                                                icon={<KeyIcon />}
                                                label={`${agent.tokensRequired} tokens`}
                                                size="small"
                                                sx={{ mt: 2 }}
                                            />
                                        </Box>
                                    </CardContent>
                                </Card>
                            </Grid>
                        ))}
                    </Grid>
                </CardContent>
            </Card>

            {/* Birth Details Form */}
            <Card sx={{ mb: 4 }}>
                <CardContent>
                    <Typography variant="h6" gutterBottom>
                        Enter Birth Details
                    </Typography>
                    <Grid container spacing={3}>
                        <Grid item xs={12} md={4}>
                            <TextField
                                fullWidth
                                label="Date of Birth"
                                type="date"
                                value={birthDetails.dateOfBirth}
                                onChange={(e) => setBirthDetails({ ...birthDetails, dateOfBirth: e.target.value })}
                                InputLabelProps={{ shrink: true }}
                            />
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <TextField
                                fullWidth
                                label="Time of Birth"
                                type="time"
                                value={birthDetails.timeOfBirth}
                                onChange={(e) => setBirthDetails({ ...birthDetails, timeOfBirth: e.target.value })}
                                InputLabelProps={{ shrink: true }}
                            />
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <TextField
                                fullWidth
                                label="Place of Birth"
                                value={birthDetails.placeOfBirth}
                                onChange={(e) => setBirthDetails({ ...birthDetails, placeOfBirth: e.target.value })}
                                placeholder="City, Country"
                            />
                        </Grid>
                    </Grid>
                    <Box mt={3}>
                        <Button
                            variant="contained"
                            color="primary"
                            onClick={generateKundali}
                            disabled={loading}
                            startIcon={loading ? <CircularProgress size={20} /> : null}
                        >
                            {loading ? 'Generating...' : 'Generate Kundali'}
                        </Button>
                    </Box>
                </CardContent>
            </Card>

            {/* Error Alert */}
            {error && (
                <Alert severity="error" sx={{ mb: 4 }} onClose={() => setError(null)}>
                    {error}
                </Alert>
            )}

            {/* Prediction Display */}
            {kundaliData && (
                <Card>
                    <CardContent>
                        <Typography variant="h6" gutterBottom>
                            Get Prediction
                        </Typography>
                        <Button
                            variant="contained"
                            color="secondary"
                            onClick={getPrediction}
                            disabled={loading || !selectedAgent}
                            startIcon={loading ? <CircularProgress size={20} /> : <StarIcon />}
                        >
                            {loading ? 'Getting Prediction...' : 'Get Prediction'}
                        </Button>

                        {prediction && (
                            <Fade in={true}>
                                <Box mt={4}>
                                    <Paper sx={{ p: 3, bgcolor: 'background.default' }}>
                                        <Typography variant="h6" gutterBottom>
                                            {prediction.agentName} Prediction
                                        </Typography>
                                        <Typography variant="body1" paragraph style={{ whiteSpace: 'pre-line' }}>
                                            {prediction.prediction}
                                        </Typography>
                                        <Divider sx={{ my: 2 }} />
                                        <Box display="flex" justifyContent="space-between">
                                            <Typography variant="body2" color="text.secondary">
                                                Tokens Used: {prediction.tokensUsed}
                                            </Typography>
                                            <Typography variant="body2" color="text.secondary">
                                                Remaining Tokens: {prediction.remainingTokens}
                                            </Typography>
                                        </Box>
                                    </Paper>
                                </Box>
                            </Fade>
                        )}
                    </CardContent>
                </Card>
            )}
        </Container>
    );
};

// Subscription Purchase Component
const SubscriptionPurchase = () => {
    const [selectedPlan, setSelectedPlan] = useState(null);
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [credentials, setCredentials] = useState(null);

    const plans = [
        {
            name: 'basic',
            displayName: 'Basic Plan',
            tokens: 100,
            duration: '30 days',
            price: '$9.99',
            features: ['Access to all agents', '100 tokens', '30 days validity', 'Email support']
        },
        {
            name: 'premium',
            displayName: 'Premium Plan',
            tokens: 500,
            duration: '90 days',
            price: '$29.99',
            features: ['Access to all agents', '500 tokens', '90 days validity', 'Priority support', 'Advanced analytics']
        },
        {
            name: 'enterprise',
            displayName: 'Enterprise Plan',
            tokens: 2000,
            duration: '365 days',
            price: '$99.99',
            features: ['Access to all agents', '2000 tokens', '365 days validity', '24/7 support', 'Custom agent configuration', 'API rate limit increase']
        }
    ];

    const purchaseSubscription = async () => {
        if (!selectedPlan) return;

        setLoading(true);
        try {
            const response = await fetch(`${API_BASE_URL}/api/subscriptions/create`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('local_token')}`
                },
                body: JSON.stringify({ planType: selectedPlan.name })
            });

            const data = await response.json();
            if (response.ok) {
                setCredentials(data);
                setSuccess(true);
                localStorage.setItem('apiKey', data.apiKey);
            }
        } catch (error) {
            console.error('Failed to purchase subscription:', error);
        }
        setLoading(false);
    };

    return (
        <Container maxWidth="lg" sx={{ py: 4 }}>
            <Typography variant="h4" component="h1" align="center" gutterBottom fontWeight="bold">
                Choose Your Plan
            </Typography>
            <Typography variant="subtitle1" align="center" color="text.secondary" gutterBottom sx={{ mb: 6 }}>
                Select the perfect plan for your astrological journey
            </Typography>

            <Grid container spacing={4} justifyContent="center">
                {plans.map((plan) => (
                    <Grid item xs={12} md={4} key={plan.name}>
                        <Card
                            onClick={() => setSelectedPlan(plan)}
                            sx={{
                                cursor: 'pointer',
                                border: selectedPlan?.name === plan.name ? 2 : 1,
                                borderColor: selectedPlan?.name === plan.name ? plan.color : 'divider',
                                transform: plan.popular ? 'scale(1.05)' : 'scale(1)',
                                transition: 'all 0.3s ease',
                                '&:hover': {
                                    transform: plan.popular ? 'scale(1.08)' : 'scale(1.03)',
                                    borderColor: plan.color,
                                },
                                position: 'relative',
                            }}
                            elevation={selectedPlan?.name === plan.name ? 8 : plan.popular ? 4 : 1}
                        >
                            {plan.popular && (
                                <Chip
                                    label="Most Popular"
                                    color="primary"
                                    sx={{
                                        position: 'absolute',
                                        top: 16,
                                        right: 16,
                                    }}
                                />
                            )}
                            <CardContent sx={{ p: 4 }}>
                                <Typography variant="h5" component="h2" gutterBottom fontWeight="bold">
                                    {plan.displayName}
                                </Typography>
                                <Typography variant="h3" component="p" gutterBottom color={plan.color} fontWeight="bold">
                                    {plan.price}
                                </Typography>
                                <Typography variant="body2" color="text.secondary" gutterBottom sx={{ mb: 3 }}>
                                    {plan.tokens} tokens / {plan.duration}
                                </Typography>
                                <List>
                                    {plan.features.map((feature, index) => (
                                        <ListItem key={index} disableGutters>
                                            <ListItemIcon sx={{ minWidth: 36 }}>
                                                <CheckIcon color="success" />
                                            </ListItemIcon>
                                            <ListItemText primary={feature} />
                                        </ListItem>
                                    ))}
                                </List>
                            </CardContent>
                        </Card>
                    </Grid>
                ))}
            </Grid>

            <Box textAlign="center" mt={6}>
                <Button
                    variant="contained"
                    color="primary"
                    onClick={purchaseSubscription}
                    disabled={!selectedPlan || loading}
                    startIcon={loading ? <CircularProgress size={20} /> : <ShoppingCartIcon />}
                    size="large"
                >
                    {loading ? 'Processing...' : 'Purchase Selected Plan'}
                </Button>
            </Box>

            <Dialog open={success} maxWidth="sm" fullWidth>
                <DialogTitle>
                    <Box display="flex" alignItems="center">
                        <CheckIcon color="success" sx={{ mr: 1 }} />
                        Subscription Successful!
                    </Box>
                </DialogTitle>
                <DialogContent>
                    {credentials && (
                        <Box>
                            <TableContainer component={Paper} variant="outlined">
                                <Table>
                                    <TableBody>
                                        <TableRow>
                                            <TableCell component="th" scope="row" sx={{ fontWeight: 'bold' }}>API Key</TableCell>
                                            <TableCell>{credentials.apiKey}</TableCell>
                                        </TableRow>
                                        <TableRow>
                                            <TableCell component="th" scope="row" sx={{ fontWeight: 'bold' }}>Client ID</TableCell>
                                            <TableCell>{credentials.clientId}</TableCell>
                                        </TableRow>
                                        <TableRow>
                                            <TableCell component="th" scope="row" sx={{ fontWeight: 'bold' }}>Tokens</TableCell>
                                            <TableCell>{credentials.tokens}</TableCell>
                                        </TableRow>
                                        <TableRow>
                                            <TableCell component="th" scope="row" sx={{ fontWeight: 'bold' }}>Valid Until</TableCell>
                                            <TableCell>{new Date(credentials.validUntil).toLocaleDateString()}</TableCell>
                                        </TableRow>
                                    </TableBody>
                                </Table>
                            </TableContainer>
                            <Alert severity="warning" sx={{ mt: 3 }} icon={<SecurityIcon />}>
                                Please save these credentials securely. You'll need them to access the API.
                            </Alert>
                        </Box>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setSuccess(false)} variant="contained">
                        Close
                    </Button>
                </DialogActions>
            </Dialog>
        </Container>
    );
};


// Analytics Component
const Analytics = () => {
    return (
        <Container maxWidth="lg" sx={{ py: 4 }}>
            <Typography variant="h4" component="h1" gutterBottom fontWeight="bold">
                Usage Analytics
            </Typography>

            <Grid container spacing={3} sx={{ mb: 4 }}>
                <Grid item xs={12} md={4}>
                    <Card>
                        <CardContent>
                            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                                <Typography variant="h6">Total Predictions</Typography>
                                <BarChart2Icon color="primary" sx={{ fontSize: 30 }} />
                            </Box>
                            <Typography variant="h3" gutterBottom fontWeight="bold">
                                1,234
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                Last 30 days
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid item xs={12} md={4}>
                    <Card>
                        <CardContent>
                            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                                <Typography variant="h6">Tokens Used</Typography>
                                <KeyIcon color="success" sx={{ fontSize: 30 }} />
                            </Box>
                            <Typography variant="h3" gutterBottom fontWeight="bold">
                                856
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                Last 30 days
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid item xs={12} md={4}>
                    <Card>
                        <CardContent>
                            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                                <Typography variant="h6">Most Used Agent</Typography>
                                <StarIcon color="warning" sx={{ fontSize: 30 }} />
                            </Box>
                            <Typography variant="h3" gutterBottom fontWeight="bold">
                                Career
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                432 predictions
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            <Card>
                <CardContent>
                    <Typography variant="h6" gutterBottom>
                        Agent Usage Distribution
                    </Typography>
                    <Box mt={4}>
                        <Grid container spacing={2}>
                            {[
                                { name: 'Love', percentage: 80, color: 'secondary.main' },
                                { name: 'Career', percentage: 90, color: 'primary.main' },
                                { name: 'Health', percentage: 60, color: 'success.main' },
                                { name: 'Finance', percentage: 70, color: 'warning.main' },
                                { name: 'Foreign', percentage: 40, color: 'info.main' },
                            ].map((item) => (
                                <Grid item xs={12} key={item.name}>
                                    <Box display="flex" alignItems="center" mb={1}>
                                        <Typography variant="body1" sx={{ width: 100 }}>
                                            {item.name}
                                        </Typography>
                                        <Box flexGrow={1} mx={2}>
                                            <LinearProgress
                                                variant="determinate"
                                                value={item.percentage}
                                                sx={{
                                                    height: 10,
                                                    borderRadius: 5,
                                                    bgcolor: 'grey.200',
                                                    '& .MuiLinearProgress-bar': {
                                                        bgcolor: item.color,
                                                        borderRadius: 5,
                                                    },
                                                }}
                                            />
                                        </Box>
                                        <Typography variant="body2" sx={{ width: 50, textAlign: 'right' }}>
                                            {item.percentage}%
                                        </Typography>
                                    </Box>
                                </Grid>
                            ))}
                        </Grid>
                    </Box>
                </CardContent>
            </Card>
        </Container>
    );
};

// Agent Testing Page
const AgentTesting = () => {
    const [activeTab, setActiveTab] = useState('dashboard');
    const [darkMode, setDarkMode] = useState(false);

    const customTheme = React.useMemo(
        () =>
            createTheme({
                ...theme,
                palette: {
                    ...theme.palette,
                    mode: darkMode ? 'dark' : 'light',
                },
            }),
        [darkMode],
    );
    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
            <AppBar position="static" color="default" elevation={0} sx={{ borderBottom: 1, borderColor: 'divider' }}>
                <Toolbar>
                    <StarIcon sx={{ fontSize: 32, color: 'primary.main', mr: 1 }} />
                    <Typography variant="h6" color="inherit" noWrap sx={{ flexGrow: 1, fontWeight: 'bold' }}>
                        Astrology AI
                    </Typography>
                    <Tabs
                        value={activeTab}
                        onChange={(e, newValue) => setActiveTab(newValue)}
                        sx={{ mr: 2 }}
                        textColor="primary"
                        indicatorColor="primary"
                    >
                        <Tab icon={<DashboardIcon />} iconPosition="start" label="Dashboard" value="dashboard" />
                        <Tab icon={<ShoppingCartIcon />} iconPosition="start" label="Subscription" value="subscription" />
                        <Tab icon={<BarChart2Icon />} iconPosition="start" label="Analytics" value="analytics" />
                    </Tabs>
                    <IconButton onClick={() => setDarkMode(!darkMode)} color="inherit">
                        {darkMode ? <LightModeIcon /> : <DarkModeIcon />}
                    </IconButton>
                    <IconButton color="inherit">
                        <Badge badgeContent={4} color="error">
                            <NotificationsIcon />
                        </Badge>
                    </IconButton>
                    <IconButton color="inherit">
                        <AccountCircleIcon />
                    </IconButton>
                </Toolbar>
            </AppBar>

            <Box component="main" sx={{ flexGrow: 1, bgcolor: 'background.default' }}>
                {activeTab === 'dashboard' && <AgentsDashboard />}
                {activeTab === 'subscription' && <SubscriptionPurchase />}
                {activeTab === 'analytics' && <Analytics />}
            </Box>

            <Box component="footer" sx={{ p: 2, bgcolor: 'background.paper', borderTop: 1, borderColor: 'divider' }}>
                <Container maxWidth="lg">
                    <Typography variant="body2" color="text.secondary" align="center">
                        © {new Date().getFullYear()} Astrology AI. All rights reserved.
                    </Typography>
                </Container>
            </Box>
        </Box>
    );
};

export default AgentTesting;