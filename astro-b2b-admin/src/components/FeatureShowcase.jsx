import React, { useState } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  CardHeader,
  Button,
  Chip,
  Avatar,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  Divider,
  useTheme,
  alpha,
  IconButton
} from '@mui/material';
import {
  Psychology as PsychologyIcon,
  Assignment as FrameworkIcon,
  Rule as RuleIcon,
  Business as BusinessIcon,
  Api as ApiIcon,
  Security as SecurityIcon,
  Speed as SpeedIcon,
  CloudUpload as CloudIcon,
  Assessment as AssessmentIcon,
  Group as GroupIcon,
  MonetizationOn as MonetizationIcon,
  CheckCircle as CheckIcon,
  Star as StarIcon,
  TrendingUp as TrendingUpIcon,
  Support as SupportIcon,
  School as SchoolIcon,
  Timeline as TimelineIcon,
  AutoAwesome as AutoAwesomeIcon,
  Analytics as AnalyticsIcon,
  Close as CloseIcon,
  Send as SendIcon,
  Upgrade as UpgradeIcon
} from '@mui/icons-material';

const FeatureShowcase = ({ onUpgrade, onContactSales }) => {
  const [upgradeDialogOpen, setUpgradeDialogOpen] = useState(false);
  const [contactDialogOpen, setContactDialogOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState('B');
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    company: '',
    phone: '',
    message: ''
  });
  const theme = useTheme();

  const handleUpgrade = () => {
    setUpgradeDialogOpen(true);
  };

  const handleContactSales = () => {
    setContactDialogOpen(true);
  };

  const handleUpgradeSubmit = () => {
    if (onUpgrade) {
      onUpgrade(selectedPlan);
    }
    setUpgradeDialogOpen(false);
  };

  const handleContactSubmit = (e) => {
    e.preventDefault();
    if (onContactSales) {
      onContactSales(contactForm);
    }
    setContactDialogOpen(false);
    setContactForm({ name: '', email: '', company: '', phone: '', message: '' });
  };

  const features = [
    {
      id: 'ai-agents',
      title: 'AI Agent Management',
      description: 'Create and manage specialized AI astrology consultants with custom frameworks and capabilities.',
      icon: <PsychologyIcon />,
      color: 'primary',
      status: 'Active',
      benefits: [
        'Custom AI personalities for different consultation types',
        'Framework assignments and rule management',
        'Performance analytics and optimization',
        'Scalable agent deployment'
      ],
      plans: ['A', 'B', 'C']
    },
    {
      id: 'frameworks',
      title: 'Analysis Frameworks',
      description: 'Build comprehensive analysis frameworks with step-by-step rule applications and custom logic.',
      icon: <FrameworkIcon />,
      color: 'secondary',
      status: 'Active',
      benefits: [
        'Step-by-step analysis workflows',
        'Custom rule integration and validation',
        'Template library and sharing',
        'Version control and collaboration'
      ],
      plans: ['A', 'B', 'C']
    },
    {
      id: 'rule-engine',
      title: 'Advanced Rule Engine',
      description: 'Powerful rule management system with auto-generation, validation, and multi-framework mapping.',
      icon: <RuleIcon />,
      color: 'success',
      status: 'Active',
      benefits: [
        'Auto-rule generation with AI',
        'Rule validation and quality control',
        'Cross-framework mapping and reuse',
        'Rule performance analytics'
      ],
      plans: ['B', 'C']
    },
    {
      id: 'client-management',
      title: 'Client Management',
      description: 'Comprehensive B2B client onboarding, plan management, and customer support tools.',
      icon: <BusinessIcon />,
      color: 'info',
      status: 'Active',
      benefits: [
        'Automated client onboarding',
        'Plan management and billing',
        'Customer support tools',
        'Client analytics and insights'
      ],
      plans: ['A', 'B', 'C']
    },
    {
      id: 'api-integration',
      title: 'API Integration',
      description: 'Robust API for seamless integration with your existing systems and third-party applications.',
      icon: <ApiIcon />,
      color: 'warning',
      status: 'Active',
      benefits: [
        'RESTful API with comprehensive endpoints',
        'Webhook support for real-time updates',
        'SDK libraries for popular languages',
        'Rate limiting and security controls'
      ],
      plans: ['B', 'C']
    },
    {
      id: 'analytics',
      title: 'Business Analytics',
      description: 'Comprehensive analytics and reporting for business insights and platform performance monitoring.',
      icon: <AnalyticsIcon />,
      color: 'error',
      status: 'Active',
      benefits: [
        'Revenue tracking and forecasting',
        'User behavior and engagement analytics',
        'Performance metrics and KPIs',
        'Custom reports and dashboards'
      ],
      plans: ['B', 'C']
    }
  ];

  const plans = {
    'A': {
      name: 'Basic Astrology',
      price: 0,
      period: 'month',
      description: 'Perfect for getting started with AI-powered astrology',
      features: [
        'Full rules analysis',
        'Traditional Vedic astrology',
        'Basic framework support',
        'Standard predictions',
        'Community support'
      ],
      limitations: [
        'No rule generation',
        'No custom rules',
        'Limited to complete rules only'
      ],
      color: 'default'
    },
    'B': {
      name: 'Managed Predictions',
      price: 49,
      period: 'month',
      description: 'For growing astrology businesses',
      features: [
        'All Plan A features',
        'Auto-generate missing effects',
        'Astroraag powered analysis',
        'Enhanced predictions',
        'Priority support',
        'API access'
      ],
      limitations: [
        'No custom rule creation',
        'No rule merging',
        'Limited customization'
      ],
      color: 'primary',
      popular: true
    },
    'C': {
      name: 'Hybrid Custom Rules',
      price: 149,
      period: 'month',
      description: 'For enterprise astrology businesses',
      features: [
        'All Plan B features',
        'Custom rule creation',
        'Rule merging capabilities',
        'Advanced customization',
        'Priority support',
        'Advanced analytics',
        'White-label options'
      ],
      limitations: [],
      color: 'secondary'
    }
  };

  const FeatureCard = ({ feature }) => (
    <Card sx={{ height: '100%', position: 'relative' }}>
      <CardHeader
        avatar={
          <Avatar sx={{ bgcolor: `${feature.color}.main` }}>
            {feature.icon}
          </Avatar>
        }
        title={feature.title}
        subheader={feature.description}
        action={
          <Chip 
            label={feature.status} 
            color={feature.status === 'Active' ? 'success' : 'default'}
            size="small"
          />
        }
      />
      <CardContent>
        <Typography variant="subtitle2" gutterBottom>
          Key Benefits:
        </Typography>
        <List dense>
          {feature.benefits.map((benefit, index) => (
            <ListItem key={index} sx={{ py: 0 }}>
              <ListItemIcon>
                <CheckIcon color="success" fontSize="small" />
              </ListItemIcon>
              <ListItemText primary={benefit} />
            </ListItem>
          ))}
        </List>
        
        <Box sx={{ mt: 2 }}>
          <Typography variant="subtitle2" gutterBottom>
            Available in Plans:
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            {feature.plans.map((plan) => (
              <Chip 
                key={plan} 
                label={`Plan ${plan}`} 
                size="small" 
                variant="outlined"
                color={plans[plan].color}
              />
            ))}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );

  const PlanCard = ({ planKey, plan }) => (
    <Card sx={{ 
      height: '100%', 
      position: 'relative',
      border: plan.popular ? '2px solid' : '1px solid',
      borderColor: plan.popular ? 'primary.main' : 'divider'
    }}>
      {plan.popular && (
        <Box sx={{ position: 'absolute', top: -12, left: '50%', transform: 'translateX(-50%)' }}>
          <Chip label="Most Popular" color="primary" />
        </Box>
      )}
      <CardHeader 
        title={plan.name}
        subheader={plan.description}
        action={
          <Typography variant="h4" component="div">
            ${plan.price}
            <Typography variant="body2" component="span" color="text.secondary">
              /{plan.period}
            </Typography>
          </Typography>
        }
      />
      <CardContent>
        <List dense>
          {plan.features.map((feature, index) => (
            <ListItem key={index} sx={{ py: 0 }}>
              <ListItemIcon>
                <CheckIcon color="success" fontSize="small" />
              </ListItemIcon>
              <ListItemText primary={feature} />
            </ListItem>
          ))}
        </List>
        
        {plan.limitations.length > 0 && (
          <Box sx={{ mt: 2 }}>
            <Typography variant="subtitle2" gutterBottom color="text.secondary">
              Limitations:
            </Typography>
            <List dense>
              {plan.limitations.map((limitation, index) => (
                <ListItem key={index} sx={{ py: 0 }}>
                  <ListItemIcon>
                    <CloseIcon color="error" fontSize="small" />
                  </ListItemIcon>
                  <ListItemText primary={limitation} />
                </ListItem>
              ))}
            </List>
          </Box>
        )}

        <Box sx={{ mt: 3 }}>
          {planKey === 'A' ? (
            <Button fullWidth variant="outlined" disabled>
              Current Plan
            </Button>
          ) : (
            <Button 
              fullWidth 
              variant={plan.popular ? "contained" : "outlined"}
              startIcon={<UpgradeIcon />}
              onClick={handleUpgrade}
            >
              {planKey === 'B' ? 'Upgrade Now' : 'Contact Sales'}
            </Button>
          )}
        </Box>
      </CardContent>
    </Card>
  );

  return (
    <Box>
      {/* Features Grid */}
      <Box sx={{ mb: 6 }}>
        <Typography variant="h4" component="h2" gutterBottom sx={{ fontWeight: 600, textAlign: 'center' }}>
          Platform Features & Capabilities
        </Typography>
        <Typography variant="h6" color="text.secondary" sx={{ textAlign: 'center', mb: 4 }}>
          Comprehensive tools and services for modern astrology businesses
        </Typography>
        
        <Grid container spacing={3}>
          {features.map((feature) => (
            <Grid item xs={12} sm={6} md={4} key={feature.id}>
              <FeatureCard feature={feature} />
            </Grid>
          ))}
        </Grid>
      </Box>

      {/* Plans Section */}
      <Box sx={{ mb: 6 }}>
        <Typography variant="h4" component="h2" gutterBottom sx={{ fontWeight: 600, textAlign: 'center' }}>
          Choose Your Plan
        </Typography>
        <Typography variant="h6" color="text.secondary" sx={{ textAlign: 'center', mb: 4 }}>
          Flexible pricing plans to match your business needs
        </Typography>
        
        <Grid container spacing={3} justifyContent="center">
          {Object.entries(plans).map(([planKey, plan]) => (
            <Grid item xs={12} sm={6} md={4} key={planKey}>
              <PlanCard planKey={planKey} plan={plan} />
            </Grid>
          ))}
        </Grid>
      </Box>

      {/* Upgrade Dialog */}
      <Dialog open={upgradeDialogOpen} onClose={() => setUpgradeDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            Upgrade Your Plan
            <IconButton onClick={() => setUpgradeDialogOpen(false)}>
              <CloseIcon />
            </IconButton>
          </Box>
        </DialogTitle>
        <DialogContent>
          <FormControl fullWidth sx={{ mb: 3 }}>
            <InputLabel>Select Plan</InputLabel>
            <Select
              value={selectedPlan}
              label="Select Plan"
              onChange={(e) => setSelectedPlan(e.target.value)}
            >
              <MenuItem value="B">Plan B: Managed Predictions - $49/month</MenuItem>
              <MenuItem value="C">Plan C: Hybrid Custom Rules - $149/month</MenuItem>
            </Select>
          </FormControl>
          
          <Alert severity="info" sx={{ mb: 2 }}>
            <Typography variant="body2">
              You will be redirected to our secure payment processor to complete your upgrade. 
              Your new plan will be activated immediately upon successful payment.
            </Typography>
          </Alert>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setUpgradeDialogOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleUpgradeSubmit} variant="contained" startIcon={<UpgradeIcon />}>
            Proceed to Payment
          </Button>
        </DialogActions>
      </Dialog>

      {/* Contact Sales Dialog */}
      <Dialog open={contactDialogOpen} onClose={() => setContactDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            Contact Sales Team
            <IconButton onClick={() => setContactDialogOpen(false)}>
              <CloseIcon />
            </IconButton>
          </Box>
        </DialogTitle>
        <form onSubmit={handleContactSubmit}>
          <DialogContent>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Full Name"
                  value={contactForm.name}
                  onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Email"
                  type="email"
                  value={contactForm.email}
                  onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Company"
                  value={contactForm.company}
                  onChange={(e) => setContactForm({ ...contactForm, company: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Phone"
                  value={contactForm.phone}
                  onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Message"
                  multiline
                  rows={4}
                  value={contactForm.message}
                  onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                  placeholder="Tell us about your business needs and how we can help..."
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setContactDialogOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" startIcon={<SendIcon />}>
              Send Message
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

export default FeatureShowcase;