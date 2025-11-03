import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../config';

// Material UI imports
import {
    Box,
    Typography,
    Button,
    Stack,
    Chip,
    Container,
    Card,
    CardContent,
    CardHeader,
    Grid,
    Alert,
    CircularProgress,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Switch,
    FormControlLabel,
    Tooltip,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField
} from '@mui/material';

// Material UI Icons
import {
    Upgrade as UpgradeIcon,
    Settings as SettingsIcon,
    Info as InfoIcon,
    CheckCircle as CheckIcon,
    Cancel as CancelIcon,
    Build as BuildIcon
} from '@mui/icons-material';

const PlanManagement = () => {
    const [planInfo, setPlanInfo] = useState(null);
    const [healthStatus, setHealthStatus] = useState(null);
    const [loading, setLoading] = useState(true);
    const [upgradeDialog, setUpgradeDialog] = useState(false);
    const [settingsDialog, setSettingsDialog] = useState(false);

    // Plan features matrix
    const planFeatures = [
        {
            title: "Starter Pack",
            subtitle: "Perfect for individual astrologers",
            originalPrice: "₹8,000",
            price: "₹4,000",
            period: "/month",
            savings: "Save ₹4,000/month - Limited time offer",
            features: [
                "2 AI Astrology Agents with custom personalities",
                "5 Pre-built Analysis Frameworks (Birth Chart, Career, Health)",
                "100+ Astrology Rules Library",
                "Basic Client Management System",
                "Email & Chat Support",
                "WhatsApp Integration for client communication",
                "Basic Analytics Dashboard",
                "Mobile App Access (Jyotiq)",
                "Monthly Consultation Reports"
            ],
            buttonText: "Get Started",
            buttonVariant: "outlined",
            isPopular: false
        },
        {
            title: "Professional",
            subtitle: "For growing astrology practices",
            originalPrice: "₹12,000",
            price: "₹6,000",
            period: "/month",
            savings: "Save ₹6,000/month - Most Popular",
            features: [
                "5 AI Astrology Agents with advanced customization",
                "15 Premium Analysis Frameworks (All categories)",
                "500+ Advanced Astrology Rules",
                "Complete Client Management with scheduling",
                "Promoto WhatsApp Marketing & Client Outreach",
                "Pooja & Hawan Booking System",
                "Business Analytics & Revenue Tracking",
                "Priority Support & Training Sessions",
                "Custom Framework Builder",
                "Astroraag Platform Integration",
                "Advanced Report Generation"
            ],
            buttonText: "Choose Professional",
            buttonVariant: "contained",
            isPopular: true
        },
        {
            title: "Enterprise",
            subtitle: "For established astrology businesses",
            originalPrice: "₹16,000",
            price: "₹8,000",
            period: "/month",
            savings: "Save ₹8,000/month - Full Suite",
            features: [
                "Unlimited AI Agents with white-label branding",
                "Complete Framework Library (30+ frameworks)",
                "1000+ Premium Rules & Custom Rule Builder",
                "Advanced Client CRM with automation",
                "Full Promoto Marketing Suite",
                "Complete Pooja/Hawan Management System",
                "Advanced Business Intelligence & Predictive Analytics",
                "Dedicated Account Manager & Phone Support",
                "API Access for custom integrations",
                "Multi-location business management",
                "Revenue optimization tools",
                "Custom mobile app branding"
            ],
            buttonText: "Contact Sales",
            buttonVariant: "outlined",
            isPopular: false
        }
    ];

    useEffect(() => {
        fetchPlanData();
    }, []);

    const fetchPlanData = async () => {
        try {
            setLoading(true);

            // Get token from localStorage
            const token = localStorage.getItem('local_token');

            // Fetch plan info and health status in parallel with Authorization header
            const [planResponse, healthResponse] = await Promise.all([
                axios.get(`${API_BASE_URL}/api/chat/plan/info`, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                }),
                axios.get(`${API_BASE_URL}/api/chat/plan/health`, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                })
            ]);

            setPlanInfo(planResponse.data.planInfo);
            setHealthStatus(healthResponse.data.healthStatus);
        } catch (error) {
            console.error('Error fetching plan data:', error);
        } finally {
            setLoading(false);
        }
    };

    const getFeatureIcon = (available) => {
        return available ? (
            <CheckIcon color="success" fontSize="small" />
        ) : (
            <CancelIcon color="error" fontSize="small" />
        );
    };

    if (loading) {
        return (
            <Container maxWidth="lg" sx={{ py: 4 }}>
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '300px' }}>
                    <CircularProgress />
                </Box>
            </Container>
        );
    }

    return (
        <Container maxWidth="lg" sx={{ py: 4 }}>
            {/* Header */}
            <Box sx={{ mb: 4 }}>
                <Typography variant="h4" component="h1" gutterBottom>
                    Plan Management
                </Typography>
                <Typography variant="subtitle1" color="text.secondary">
                    Manage your subscription plan and access advanced features
                </Typography>
            </Box>

            {/* Current Plan Status */}
            {planInfo && (
                <Card sx={{ mb: 4 }}>
                    <CardHeader title="Current Plan Status" />
                    <CardContent>
                        <Grid container spacing={3}>
                            <Grid item xs={12} md={6}>
                                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                    <Typography variant="h5" sx={{ mr: 2 }}>
                                        {planInfo.planName}
                                    </Typography>
                                    <Chip
                                        label={`Plan ${planInfo.currentPlan}`}
                                        color={
                                            planInfo.currentPlan === 'C' ? 'success' :
                                                planInfo.currentPlan === 'B' ? 'warning' : 'default'
                                        }
                                        size="large"
                                    />
                                </Box>

                                <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
                                    {/* <Chip 
                                        label={`LLM: ${planInfo.features.llm}`} 
                                        variant="outlined"
                                        icon={<BuildIcon />}
                                    /> */}
                                    {planInfo.features.customRules && (
                                        <Chip
                                            label="Custom Rules"
                                            color="primary"
                                            variant="outlined"
                                        />
                                    )}
                                    {planInfo.features.ruleGeneration && (
                                        <Chip
                                            label="Rule Generation"
                                            color="secondary"
                                            variant="outlined"
                                        />
                                    )}
                                </Stack>

                                <Typography variant="body2" color="text.secondary">
                                    {planInfo.features.description}
                                </Typography>
                            </Grid>

                            <Grid item xs={12} md={6}>
                                <Stack spacing={2}>
                                    {planInfo.currentPlan !== 'C' && (
                                        <Button
                                            variant="contained"
                                            startIcon={<UpgradeIcon />}
                                            onClick={() => setUpgradeDialog(true)}
                                            fullWidth
                                            size="large"
                                        >
                                            Upgrade Plan
                                        </Button>
                                    )}

                                    <Button
                                        variant="outlined"
                                        startIcon={<SettingsIcon />}
                                        onClick={() => setSettingsDialog(true)}
                                        fullWidth
                                    >
                                        Plan Settings
                                    </Button>
                                </Stack>
                            </Grid>
                        </Grid>
                    </CardContent>
                </Card>
            )}

            {/* Service Health Status */}
            {healthStatus && (
                <Card sx={{ mb: 4 }}>
                    <CardHeader title="Service Health Status" />
                    <CardContent>
                        <TableContainer component={Paper} variant="outlined">
                            <Table>
                                <TableHead>
                                    <TableRow>
                                        <TableCell>Plan</TableCell>
                                        <TableCell>Plan Name</TableCell>
                                        {/* <TableCell>LLM</TableCell> */}
                                        <TableCell>Status</TableCell>
                                        <TableCell>Service</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {Object.entries(healthStatus).map(([plan, status]) => (
                                        <TableRow key={plan}>
                                            <TableCell>
                                                <Chip
                                                    label={`Plan ${plan}`}
                                                    size="small"
                                                    color={plan === planInfo?.currentPlan ? 'primary' : 'default'}
                                                />
                                            </TableCell>
                                            <TableCell>{status.planName}</TableCell>
                                            {/* <TableCell>
                                                <Chip 
                                                    label={status.llm} 
                                                    variant="outlined" 
                                                    size="small"
                                                />
                                            </TableCell> */}
                                            <TableCell>
                                                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                                    {getFeatureIcon(status.available)}
                                                    <Typography variant="body2" sx={{ ml: 1 }}>
                                                        {status.available ? 'Available' : 'Unavailable'}
                                                    </Typography>
                                                </Box>
                                            </TableCell>
                                            <TableCell>
                                                <Chip
                                                    label={status.service}
                                                    size="small"
                                                    color={status.service === 'loaded' ? 'success' : 'error'}
                                                />
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </CardContent>
                </Card>
            )}

            {/* Plan Comparison */}
            <Card>
                <CardHeader title="Plan Comparison" />
                <CardContent>
                    <div style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '20px',
                        justifyContent: 'center',
                        alignItems: 'stretch',
                        width: '100%'
                    }}>
                        {Object.entries(planFeatures).map(([plan, details]) => (
                            <div key={plan} style={{
                                flex: '1 1 320px',
                                minWidth: '320px',
                                maxWidth: '400px',
                                display: 'flex',
                                alignItems: 'stretch'
                            }}>
                                <Card
                                    variant="outlined"
                                    sx={{
                                        width: '100%',
                                        height: '100%',
                                        border: planInfo?.currentPlan === plan ? '2px solid' : '1px solid',
                                        borderColor: planInfo?.currentPlan === plan ? 'primary.main' : 'divider',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        justifyContent: 'space-between'
                                    }}
                                >
                                    <CardContent>
                                        <Box sx={{ textAlign: 'center', mb: 2 }}>
                                            <Typography variant="h6" gutterBottom>
                                                {details.title}
                                            </Typography>
                                            <Typography variant="h4" color="primary" gutterBottom>
                                                {details.price}
                                            </Typography>
                                        </Box>

                                        <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 'bold' }}>
                                            Features:
                                        </Typography>
                                        {details.features.map((feature, index) => (
                                            <Box key={index} sx={{ display: 'flex', alignItems: 'center', mb: 0.5 }}>
                                                <CheckIcon color="success" fontSize="small" sx={{ mr: 1 }} />
                                                <Typography variant="body2">{feature}</Typography>
                                            </Box>
                                        ))}

                                        {details.limitations && details.limitations.length > 0 && (
                                            <>
                                                <Typography variant="subtitle2" sx={{ mt: 2, mb: 1, fontWeight: 'bold' }}>
                                                    Limitations:
                                                </Typography>
                                                {details.limitations.map((limitation, index) => (
                                                    <Box key={index} sx={{ display: 'flex', alignItems: 'center', mb: 0.5 }}>
                                                        <CancelIcon color="error" fontSize="small" sx={{ mr: 1 }} />
                                                        <Typography variant="body2">{limitation}</Typography>
                                                    </Box>
                                                ))}
                                            </>
                                        )}

                                        {planInfo?.currentPlan === plan && (
                                            <Alert severity="info" sx={{ mt: 2 }}>
                                                Current Plan
                                            </Alert>
                                        )}
                                    </CardContent>
                                </Card>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

            {/* Upgrade Dialog */}
            <Dialog open={upgradeDialog} onClose={() => setUpgradeDialog(false)} maxWidth="sm" fullWidth>
                <DialogTitle>Upgrade Your Plan</DialogTitle>
                <DialogContent>
                    <Alert severity="info" sx={{ mb: 2 }}>
                        Plan upgrades require manual processing. Contact support to upgrade your plan.
                    </Alert>
                    <Typography variant="body2" gutterBottom>
                        Available upgrade options:
                    </Typography>
                    {planInfo?.currentPlan === 'A' && (
                        <Box sx={{ mt: 2 }}>
                            <Typography variant="subtitle2">• Plan B ($49/month)</Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ ml: 2 }}>
                                ChatGPT-powered analysis with automatic rule effect generation
                            </Typography>
                            <Typography variant="subtitle2" sx={{ mt: 1 }}>• Plan C ($149/month)</Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ ml: 2 }}>
                                Full custom rule support with advanced features
                            </Typography>
                        </Box>
                    )}
                    {planInfo?.currentPlan === 'B' && (
                        <Box sx={{ mt: 2 }}>
                            <Typography variant="subtitle2">• Plan C ($149/month)</Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ ml: 2 }}>
                                Custom rule creation, validation, and merging capabilities
                            </Typography>
                        </Box>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setUpgradeDialog(false)}>Cancel</Button>
                    <Button variant="contained" href="mailto:support@astroai.com">
                        Contact Support
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Settings Dialog */}
            <Dialog open={settingsDialog} onClose={() => setSettingsDialog(false)} maxWidth="sm" fullWidth>
                <DialogTitle>Plan Settings</DialogTitle>
                <DialogContent>
                    <Stack spacing={3} sx={{ mt: 1 }}>
                        {planInfo?.currentPlan === 'C' && (
                            <FormControlLabel
                                control={<Switch defaultChecked={false} />}
                                label="Use custom rules only (ignore native rules)"
                                disabled
                            />
                        )}

                        {(planInfo?.currentPlan === 'B' || planInfo?.currentPlan === 'C') && (
                            <FormControlLabel
                                control={<Switch defaultChecked={true} />}
                                label="Allow automatic rule effect generation"
                                disabled
                            />
                        )}

                        <Alert severity="info">
                            Plan settings are currently managed through the backend.
                            Contact support to modify these settings.
                        </Alert>
                    </Stack>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setSettingsDialog(false)}>Close</Button>
                </DialogActions>
            </Dialog>
        </Container>
    );
};

export default PlanManagement;
