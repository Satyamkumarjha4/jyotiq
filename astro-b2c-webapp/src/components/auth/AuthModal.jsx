// B2C Authentication Modal - Streamlined for AstroRaag API
import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  Box,
  TextField,
  Button,
  Typography,
  Tab,
  Tabs,
  Alert,
  CircularProgress,
  InputAdornment,
  IconButton,
  Card,
  CardContent,
  Divider,
  Link,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  Email as EmailIcon,
  Lock as LockIcon,
  Person as PersonIcon,
  Phone as PhoneIcon,
  AutoAwesome as MagicIcon,
  CalendarToday as CalendarIcon
} from '@mui/icons-material';
import { authService } from '../../services/authService';
import { APP_CONFIG } from '../../config';

const AuthModal = ({ open, onClose, onLogin }) => {
  const [activeTab, setActiveTab] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    // Login fields
    username: '', // can be email or mobile
    password: '',
    countryCode: '+91',
    
    // Registration fields
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    gender: '',
    dateOfBirth: '',
    confirmPassword: '',
    otpType: 'email',
    
    // OTP field
    otp: ''
  });

  // State management for different flows
  const [registrationStep, setRegistrationStep] = useState(1); // 1: form, 2: otp
  const [forgotPasswordMode, setForgotPasswordMode] = useState(false);
  const [forgotPasswordStep, setForgotPasswordStep] = useState(1); // 1: send OTP, 2: verify OTP, 3: new password

  const resetForm = () => {
    setFormData({
      username: '',
      password: '',
      countryCode: '+91',
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      gender: '',
      dateOfBirth: '',
      confirmPassword: '',
      otpType: 'email',
      otp: ''
    });
    setRegistrationStep(1);
    setForgotPasswordStep(1);
    setForgotPasswordMode(false);
    setError('');
    setSuccess('');
  };

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
    resetForm();
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  // Validation helpers
  const validateEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const validatePhone = (phone) => {
    return /^\d{10}$/.test(phone);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Basic validation
    if (!formData.username || !formData.password) {
      setError('Please fill in all required fields');
      setLoading(false);
      return;
    }

    try {
      const result = await authService.login({
        username: formData.username,
        password: formData.password,
        countryCode: formData.countryCode
      });

      if (result.success) {
        setSuccess('Login successful! Welcome back.');
        setTimeout(() => {
          onLogin(result.data);
          onClose();
        }, 1000);
      }
    } catch (error) {
      setError(error.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Validation
    if (!formData.firstName || !formData.lastName || !formData.email || 
        !formData.phone || !formData.password) {
      setError('Please fill in all required fields');
      setLoading(false);
      return;
    }

    if (!validateEmail(formData.email)) {
      setError('Please enter a valid email address');
      setLoading(false);
      return;
    }

    if (!validatePhone(formData.phone)) {
      setError('Please enter a valid 10-digit phone number');
      setLoading(false);
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long');
      setLoading(false);
      return;
    }

    try {
      const result = await authService.register({
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phone: formData.phone,
        password: formData.password,
        gender: formData.gender,
        dateOfBirth: formData.dateOfBirth,
        countryCode: formData.countryCode,
        otpType: formData.otpType
      });

      if (result.success && result.requiresOTP) {
        setSuccess(result.message);
        setRegistrationStep(2);
      }
    } catch (error) {
      setError(error.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleOTPVerification = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (!formData.otp || formData.otp.length < 4) {
      setError('Please enter a valid OTP');
      setLoading(false);
      return;
    }

    try {
      const username = formData.otpType === 'email' ? formData.email : formData.phone;
      const result = await authService.verifyRegistrationOTP({
        username: username,
        otp: formData.otp
      });

      if (result.success) {
        setSuccess('Account verified successfully! You can now login.');
        setTimeout(() => {
          setActiveTab(0); // Switch to login tab
          resetForm();
        }, 2000);
      }
    } catch (error) {
      setError(error.message || 'OTP verification failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (forgotPasswordStep === 1) {
        // Send OTP
        if (!formData.username) {
          setError('Please enter your email or mobile number');
          setLoading(false);
          return;
        }

        const result = await authService.forgotPasswordSendOTP(
          formData.username,
          formData.countryCode
        );
        
        if (result.success) {
          setSuccess(result.message);
          setForgotPasswordStep(2);
        }
      } else if (forgotPasswordStep === 2) {
        // Verify OTP
        if (!formData.otp) {
          setError('Please enter the OTP');
          setLoading(false);
          return;
        }

        const result = await authService.forgotPasswordVerifyOTP(
          formData.username,
          formData.otp,
          formData.countryCode
        );
        
        if (result.success) {
          setSuccess(result.message);
          setForgotPasswordStep(3);
        }
      } else if (forgotPasswordStep === 3) {
        // Change password
        if (!formData.password || !formData.confirmPassword) {
          setError('Please enter both password fields');
          setLoading(false);
          return;
        }

        if (formData.password !== formData.confirmPassword) {
          setError('Passwords do not match');
          setLoading(false);
          return;
        }

        if (formData.password.length < 6) {
          setError('Password must be at least 6 characters long');
          setLoading(false);
          return;
        }

        const result = await authService.forgotPasswordChangePassword(
          formData.username,
          formData.password,
          formData.otp,
          formData.countryCode
        );
        
        if (result.success) {
          setSuccess('Password changed successfully! You can now login with your new password.');
          setTimeout(() => {
            setForgotPasswordMode(false);
            setForgotPasswordStep(1);
            setActiveTab(0);
            resetForm();
          }, 2000);
        }
      }
    } catch (error) {
      setError(error.message || 'Operation failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const renderWelcomeSection = () => (
    <Card sx={{ mb: 3, background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)', color: 'white' }}>
      <CardContent sx={{ textAlign: 'center', py: 3 }}>
        <MagicIcon sx={{ fontSize: 48, mb: 2 }} />
        <Typography variant="h5" fontWeight="bold" gutterBottom>
          Welcome to {APP_CONFIG.APP_NAME}
        </Typography>
        <Typography variant="body2" sx={{ opacity: 0.9 }}>
          Your personal AI astrology companion for cosmic insights and guidance
        </Typography>
      </CardContent>
    </Card>
  );

  const renderLoginForm = () => (
    <Box component="form" onSubmit={handleLogin}>
      <TextField
        fullWidth
        label="Email or Mobile Number"
        name="username"
        value={formData.username}
        onChange={handleInputChange}
        margin="normal"
        required
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <EmailIcon color="action" />
            </InputAdornment>
          ),
        }}
      />
      <TextField
        fullWidth
        label="Password"
        name="password"
        type={showPassword ? 'text' : 'password'}
        value={formData.password}
        onChange={handleInputChange}
        margin="normal"
        required
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <LockIcon color="action" />
            </InputAdornment>
          ),
          endAdornment: (
            <InputAdornment position="end">
              <IconButton
                onClick={() => setShowPassword(!showPassword)}
                edge="end"
              >
                {showPassword ? <VisibilityOff /> : <Visibility />}
              </IconButton>
            </InputAdornment>
          ),
        }}
      />
      
      <Box sx={{ mt: 2, mb: 2, textAlign: 'right' }}>
        <Link
          component="button"
          variant="body2"
          onClick={(e) => {
            e.preventDefault();
            setForgotPasswordMode(true);
            setForgotPasswordStep(1);
            setError('');
            setSuccess('');
          }}
        >
          Forgot Password?
        </Link>
      </Box>

      <Button
        type="submit"
        fullWidth
        variant="contained"
        size="large"
        disabled={loading}
        sx={{ mt: 2, mb: 2 }}
      >
        {loading ? <CircularProgress size={24} /> : 'Login'}
      </Button>

      <Box sx={{ textAlign: 'center' }}>
        <Typography variant="body2" color="text.secondary">
          Get {APP_CONFIG.FREE_TRIAL_TOKENS} free tokens when you sign up!
        </Typography>
      </Box>
    </Box>
  );

  const renderRegistrationForm = () => (
    <Box component="form" onSubmit={registrationStep === 1 ? handleRegister : handleOTPVerification}>
      {registrationStep === 1 ? (
        <>
          <Grid container spacing={2}>
            <Grid item xs={6}>
              <TextField
                fullWidth
                label="First Name"
                name="firstName"
                value={formData.firstName}
                onChange={handleInputChange}
                margin="normal"
                required
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <PersonIcon color="action" />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                label="Last Name"
                name="lastName"
                value={formData.lastName}
                onChange={handleInputChange}
                margin="normal"
                required
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <PersonIcon color="action" />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
          </Grid>

          <TextField
            fullWidth
            label="Email"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleInputChange}
            margin="normal"
            required
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <EmailIcon color="action" />
                </InputAdornment>
              ),
            }}
          />

          <TextField
            fullWidth
            label="Phone Number"
            name="phone"
            value={formData.phone}
            onChange={handleInputChange}
            margin="normal"
            required
            placeholder="10-digit mobile number"
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <PhoneIcon color="action" />
                </InputAdornment>
              ),
            }}
          />

          <Grid container spacing={2}>
            <Grid item xs={6}>
              <FormControl fullWidth margin="normal">
                <InputLabel>Gender</InputLabel>
                <Select
                  name="gender"
                  value={formData.gender}
                  label="Gender"
                  onChange={handleInputChange}
                >
                  <MenuItem value="Male">Male</MenuItem>
                  <MenuItem value="Female">Female</MenuItem>
                  <MenuItem value="Other">Other</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                label="Date of Birth"
                name="dateOfBirth"
                type="date"
                value={formData.dateOfBirth}
                onChange={handleInputChange}
                margin="normal"
                InputLabelProps={{ shrink: true }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <CalendarIcon color="action" />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
          </Grid>

          <TextField
            fullWidth
            label="Password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            value={formData.password}
            onChange={handleInputChange}
            margin="normal"
            required
            helperText="Minimum 6 characters"
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <LockIcon color="action" />
                </InputAdornment>
              ),
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={() => setShowPassword(!showPassword)}
                    edge="end"
                  >
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />

          <TextField
            fullWidth
            label="Confirm Password"
            name="confirmPassword"
            type={showPassword ? 'text' : 'password'}
            value={formData.confirmPassword}
            onChange={handleInputChange}
            margin="normal"
            required
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <LockIcon color="action" />
                </InputAdornment>
              ),
            }}
          />

          <FormControl fullWidth margin="normal">
            <InputLabel>Preferred OTP Method</InputLabel>
            <Select
              name="otpType"
              value={formData.otpType}
              label="Preferred OTP Method"
              onChange={handleInputChange}
            >
              <MenuItem value="email">Email</MenuItem>
              <MenuItem value="sms">SMS</MenuItem>
            </Select>
          </FormControl>
        </>
      ) : (
        <>
          <Typography variant="body1" gutterBottom>
            Please enter the OTP sent to your {formData.otpType === 'email' ? 'email' : 'mobile'}:
          </Typography>
          <Typography variant="body2" color="primary" gutterBottom>
            {formData.otpType === 'email' ? formData.email : formData.phone}
          </Typography>
          
          <TextField
            fullWidth
            label="Enter OTP"
            name="otp"
            value={formData.otp}
            onChange={handleInputChange}
            margin="normal"
            required
            placeholder="Enter 6-digit OTP"
          />

          <Button
            fullWidth
            variant="text"
            onClick={() => setRegistrationStep(1)}
            sx={{ mt: 1, mb: 2 }}
          >
            Back to Registration
          </Button>
        </>
      )}

      <Button
        type="submit"
        fullWidth
        variant="contained"
        size="large"
        disabled={loading}
        sx={{ mt: 3, mb: 2 }}
      >
        {loading ? <CircularProgress size={24} /> : 
         registrationStep === 1 ? 'Create Account' : 'Verify OTP'}
      </Button>

      {registrationStep === 1 && (
        <Box sx={{ textAlign: 'center' }}>
          <Typography variant="body2" color="text.secondary">
            Free {APP_CONFIG.FREE_TRIAL_TOKENS} tokens • No credit card required
          </Typography>
        </Box>
      )}
    </Box>
  );

  const renderForgotPasswordForm = () => (
    <Box component="form" onSubmit={handleForgotPassword}>
      <Typography variant="h6" gutterBottom>
        Reset Password - Step {forgotPasswordStep} of 3
      </Typography>
      
      {forgotPasswordStep === 1 && (
        <>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Enter your email or mobile number to receive a password reset code.
          </Typography>
          <TextField
            fullWidth
            label="Email or Mobile Number"
            name="username"
            value={formData.username}
            onChange={handleInputChange}
            margin="normal"
            required
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <EmailIcon color="action" />
                </InputAdornment>
              ),
            }}
          />
        </>
      )}

      {forgotPasswordStep === 2 && (
        <>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Enter the OTP sent to: <strong>{formData.username}</strong>
          </Typography>
          <TextField
            fullWidth
            label="Enter OTP"
            name="otp"
            value={formData.otp}
            onChange={handleInputChange}
            margin="normal"
            required
            placeholder="Enter 6-digit OTP"
          />
          <Button
            fullWidth
            variant="text"
            onClick={() => setForgotPasswordStep(1)}
            sx={{ mt: 1 }}
          >
            Change Email/Mobile
          </Button>
        </>
      )}

      {forgotPasswordStep === 3 && (
        <>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Enter your new password.
          </Typography>
          <TextField
            fullWidth
            label="New Password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            value={formData.password}
            onChange={handleInputChange}
            margin="normal"
            required
            helperText="Minimum 6 characters"
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <LockIcon color="action" />
                </InputAdornment>
              ),
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={() => setShowPassword(!showPassword)}
                    edge="end"
                  >
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
          <TextField
            fullWidth
            label="Confirm New Password"
            name="confirmPassword"
            type={showPassword ? 'text' : 'password'}
            value={formData.confirmPassword}
            onChange={handleInputChange}
            margin="normal"
            required
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <LockIcon color="action" />
                </InputAdornment>
              ),
            }}
          />
        </>
      )}

      <Button
        type="submit"
        fullWidth
        variant="contained"
        size="large"
        disabled={loading}
        sx={{ mt: 3, mb: 2 }}
      >
        {loading ? <CircularProgress size={24} /> : 
         forgotPasswordStep === 1 ? 'Send OTP' :
         forgotPasswordStep === 2 ? 'Verify OTP' :
         'Change Password'}
      </Button>

      <Button
        fullWidth
        variant="text"
        onClick={() => {
          setForgotPasswordMode(false);
          setForgotPasswordStep(1);
          setError('');
          setSuccess('');
        }}
      >
        Back to Login
      </Button>
    </Box>
  );

  return (
    <Dialog 
      open={open} 
      onClose={onClose} 
      maxWidth="sm" 
      fullWidth
      PaperProps={{
        sx: { borderRadius: 3 }
      }}
    >
      <DialogTitle sx={{ pb: 1 }}>
        <Box sx={{ textAlign: 'center' }}>
          <MagicIcon sx={{ fontSize: 40, color: 'primary.main', mb: 1 }} />
          <Typography variant="h5" fontWeight="bold">
            {forgotPasswordMode ? 'Reset Password' : activeTab === 0 ? 'Welcome Back!' : 'Join Jyotiq'}
          </Typography>
        </Box>
      </DialogTitle>
      
      <DialogContent sx={{ px: 3, pb: 3 }}>
        {renderWelcomeSection()}

        {/* Error/Success Messages */}
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}
        
        {success && (
          <Alert severity="success" sx={{ mb: 2 }}>
            {success}
          </Alert>
        )}

        {forgotPasswordMode ? (
          renderForgotPasswordForm()
        ) : (
          <>
            {/* Tabs */}
            <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
              <Tabs 
                value={activeTab} 
                onChange={handleTabChange} 
                variant="fullWidth"
              >
                <Tab label="Login" />
                <Tab label="Sign Up" />
              </Tabs>
            </Box>

            {/* Form Content */}
            {activeTab === 0 ? renderLoginForm() : renderRegistrationForm()}
          </>
        )}

        {/* Footer */}
        <Divider sx={{ my: 3 }} />
        <Typography variant="caption" color="text.secondary" textAlign="center" display="block">
          By using {APP_CONFIG.APP_NAME}, you agree to our Terms of Service and Privacy Policy
        </Typography>
      </DialogContent>
    </Dialog>
  );
};

export default AuthModal;