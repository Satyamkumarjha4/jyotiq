import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  TextField,
  Button,
  Box,
  Typography,
  Tab,
  Tabs,
  Alert,
  CircularProgress,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Link
} from '@mui/material';
import { adminAuthService } from '../../services/adminAuthService';
import countryCodes from '../../assets/country_codes.json';

const AuthModal = ({ open, onClose, onLogin }) => {
  const [tabValue, setTabValue] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [step, setStep] = useState(1);
  const [otpSent, setOtpSent] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);

  // Login form state
  const [loginData, setLoginData] = useState({
    email: '',
    password: '',
    country_code: '+91'
  });

  // Registration form state
  const [registerData, setRegisterData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    gender: 'Male',
    mobile_no: '',
    password: '',
    country_code: '+91',
    date_of_birth: '',
    latitude: 28.6139,
    longitude: 77.2090,
    device: 'web',
    product_id: '1',
    otpType: 'sms',
    user_type: 'user'
  });

  // OTP verification state
  const [otpData, setOtpData] = useState({
    Username: '',
    Step: '2',
    Otp: '',
    user_type: 'user'
  });

  // Forgot password state
  const [forgotPasswordData, setForgotPasswordData] = useState({
    username: '',
    password: '',
    step: '1',
    otp: ''
  });

  const [forgotPasswordStep, setForgotPasswordStep] = useState(1);

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
    setError('');
    setSuccess('');
    setStep(1);
    setOtpSent(false);
    setShowForgotPassword(false);
    setForgotPasswordStep(1);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const user = await adminAuthService.login(loginData);
      if (user) {
        onLogin(user);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const result = await adminAuthService.register(registerData);
      if (result.status === 0) {
        setSuccess(result.message);
        setStep(2);
        setOtpSent(true);
        // Set username for OTP verification (use mobile number for SMS)
        setOtpData(prev => ({ 
          ...prev, 
          Username: registerData.mobile_no.slice(-6) // Last 6 digits as shown in example
        }));
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleOTPVerification = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const result = await adminAuthService.verifyOTP(otpData);
      if (result.status === 0) {
        setSuccess(result.message);
        // Auto-login after successful verification
        const loginResult = await adminAuthService.login({
          email: registerData.email,
          password: registerData.password,
          country_code: registerData.country_code
        });
        if (loginResult) {
          onLogin(loginResult);
        }
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPasswordSendOTP = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const result = await adminAuthService.forgotPassword({
        username: forgotPasswordData.username,
        password: "NA",
        step: "1",
        otp: "NA"
      });
      
      if (result.status === 0) {
        setSuccess(result.message);
        setForgotPasswordStep(2);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPasswordVerifyOTP = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const result = await adminAuthService.forgotPassword({
        username: forgotPasswordData.username,
        password: "NA",
        step: "2",
        otp: forgotPasswordData.otp
      });
      
      if (result.status === 0) {
        setSuccess(result.message);
        setForgotPasswordStep(3);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPasswordChangePassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const result = await adminAuthService.forgotPassword({
        username: forgotPasswordData.username,
        password: forgotPasswordData.password,
        step: "3",
        otp: forgotPasswordData.otp
      });
      
      if (result.status === 0) {
        setSuccess(result.message);
        setTimeout(() => {
          setShowForgotPassword(false);
          setForgotPasswordStep(1);
          setTabValue(0);
        }, 2000);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPasswordClick = () => {
    setShowForgotPassword(true);
    setError('');
    setSuccess('');
    setForgotPasswordStep(1);
  };

  const handleBackToLogin = () => {
    setShowForgotPassword(false);
    setForgotPasswordStep(1);
    setError('');
    setSuccess('');
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Typography variant="h5" textAlign="center" color="primary.main">
          {showForgotPassword ? 'Reset Password' : 'Welcome to AstroAI'}
        </Typography>
      </DialogTitle>
      <DialogContent>
        {!showForgotPassword && (
          <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
            <Tabs value={tabValue} onChange={handleTabChange} centered>
              <Tab label="Login" />
              <Tab label="Register" />
            </Tabs>
          </Box>
        )}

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

        {/* Forgot Password Flow */}
        {showForgotPassword && (
          <>
            {forgotPasswordStep === 1 && (
              <Box component="form" onSubmit={handleForgotPasswordSendOTP}>
                <Typography variant="body2" sx={{ mb: 2 }}>
                  Enter your username (email or mobile number) to receive an OTP
                </Typography>
                <TextField
                  fullWidth
                  label="Username (Email or Mobile)"
                  value={forgotPasswordData.username}
                  onChange={(e) => setForgotPasswordData(prev => ({ ...prev, username: e.target.value }))}
                  margin="normal"
                  required
                />
                <Button
                  type="submit"
                  fullWidth
                  variant="contained"
                  sx={{ mt: 3, mb: 2 }}
                  disabled={loading}
                >
                  {loading ? <CircularProgress size={24} /> : 'Send OTP'}
                </Button>
                <Link
                  component="button"
                  variant="body2"
                  onClick={handleBackToLogin}
                  sx={{ display: 'block', textAlign: 'center' }}
                >
                  Back to Login
                </Link>
              </Box>
            )}

            {forgotPasswordStep === 2 && (
              <Box component="form" onSubmit={handleForgotPasswordVerifyOTP}>
                <Typography variant="body2" sx={{ mb: 2 }}>
                  Enter the OTP sent to {forgotPasswordData.username}
                </Typography>
                <TextField
                  fullWidth
                  label="Enter OTP"
                  value={forgotPasswordData.otp}
                  onChange={(e) => setForgotPasswordData(prev => ({ ...prev, otp: e.target.value }))}
                  margin="normal"
                  required
                />
                <Button
                  type="submit"
                  fullWidth
                  variant="contained"
                  sx={{ mt: 3, mb: 2 }}
                  disabled={loading}
                >
                  {loading ? <CircularProgress size={24} /> : 'Verify OTP'}
                </Button>
              </Box>
            )}

            {forgotPasswordStep === 3 && (
              <Box component="form" onSubmit={handleForgotPasswordChangePassword}>
                <Typography variant="body2" sx={{ mb: 2 }}>
                  Create a new password
                </Typography>
                <TextField
                  fullWidth
                  label="New Password"
                  type="password"
                  value={forgotPasswordData.password}
                  onChange={(e) => setForgotPasswordData(prev => ({ ...prev, password: e.target.value }))}
                  margin="normal"
                  required
                />
                <Button
                  type="submit"
                  fullWidth
                  variant="contained"
                  sx={{ mt: 3, mb: 2 }}
                  disabled={loading}
                >
                  {loading ? <CircularProgress size={24} /> : 'Change Password'}
                </Button>
              </Box>
            )}
          </>
        )}

        {/* Login Tab */}
        {!showForgotPassword && tabValue === 0 && (
          <Box component="form" onSubmit={handleLogin}>
            <Grid container spacing={2}>
              <Grid item xs={4}>
                <FormControl fullWidth>
                  <InputLabel>Country Code</InputLabel>
                  <Select
                    value={loginData.country_code}
                    label="Country Code"
                    onChange={(e) => setLoginData(prev => ({ ...prev, country_code: e.target.value }))}
                  >
                    {countryCodes.map((country) => (
                      <MenuItem key={country.code} value={country.dial_code}>
                        {country.dial_code} ({country.code})
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={8}>
                <TextField
                  fullWidth
                  label="Email or Mobile"
                  value={loginData.email}
                  onChange={(e) => setLoginData(prev => ({ ...prev, email: e.target.value }))}
                  required
                />
              </Grid>
            </Grid>
            <TextField
              fullWidth
              label="Password"
              type="password"
              value={loginData.password}
              onChange={(e) => setLoginData(prev => ({ ...prev, password: e.target.value }))}
              margin="normal"
              required
            />
            <Button
              type="submit"
              fullWidth
              variant="contained"
              sx={{ mt: 3, mb: 2 }}
              disabled={loading}
            >
              {loading ? <CircularProgress size={24} /> : 'Login'}
            </Button>
            <Link
              component="button"
              variant="body2"
              onClick={handleForgotPasswordClick}
              sx={{ display: 'block', textAlign: 'center' }}
            >
              Forgot Password?
            </Link>
          </Box>
        )}

        {/* Registration Tab */}
        {!showForgotPassword && tabValue === 1 && (
          <>
            {step === 1 && (
              <Box component="form" onSubmit={handleRegister}>
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <TextField
                      fullWidth
                      label="First Name"
                      value={registerData.first_name}
                      onChange={(e) => setRegisterData(prev => ({ ...prev, first_name: e.target.value }))}
                      required
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <TextField
                      fullWidth
                      label="Last Name"
                      value={registerData.last_name}
                      onChange={(e) => setRegisterData(prev => ({ ...prev, last_name: e.target.value }))}
                      required
                    />
                  </Grid>
                </Grid>
                
                <TextField
                  fullWidth
                  label="Email"
                  type="email"
                  value={registerData.email}
                  onChange={(e) => setRegisterData(prev => ({ ...prev, email: e.target.value }))}
                  margin="normal"
                  required
                />

                <FormControl fullWidth margin="normal">
                  <InputLabel>Gender</InputLabel>
                  <Select
                    value={registerData.gender}
                    label="Gender"
                    onChange={(e) => setRegisterData(prev => ({ ...prev, gender: e.target.value }))}
                  >
                    <MenuItem value="Male">Male</MenuItem>
                    <MenuItem value="Female">Female</MenuItem>
                    <MenuItem value="Other">Other</MenuItem>
                  </Select>
                </FormControl>

                <Grid container spacing={2} sx={{ mt: 1 }}>
                  <Grid item xs={4}>
                    <FormControl fullWidth>
                      <InputLabel>Country Code</InputLabel>
                      <Select
                        value={registerData.country_code}
                        label="Country Code"
                        onChange={(e) => setRegisterData(prev => ({ ...prev, country_code: e.target.value }))}
                      >
                        {countryCodes.map((country) => (
                          <MenuItem key={country.code} value={country.dial_code}>
                            {country.dial_code} ({country.code})
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={8}>
                    <TextField
                      fullWidth
                      label="Mobile Number"
                      value={registerData.mobile_no}
                      onChange={(e) => setRegisterData(prev => ({ ...prev, mobile_no: e.target.value }))}
                      required
                    />
                  </Grid>
                </Grid>

                <TextField
                  fullWidth
                  label="Password"
                  type="password"
                  value={registerData.password}
                  onChange={(e) => setRegisterData(prev => ({ ...prev, password: e.target.value }))}
                  margin="normal"
                  required
                />

                <TextField
                  fullWidth
                  label="Date of Birth"
                  type="date"
                  value={registerData.date_of_birth}
                  onChange={(e) => setRegisterData(prev => ({ ...prev, date_of_birth: e.target.value }))}
                  margin="normal"
                  InputLabelProps={{ shrink: true }}
                  required
                />

                <Button
                  type="submit"
                  fullWidth
                  variant="contained"
                  sx={{ mt: 3, mb: 2 }}
                  disabled={loading}
                >
                  {loading ? <CircularProgress size={24} /> : 'Register'}
                </Button>
              </Box>
            )}

            {step === 2 && otpSent && (
              <Box component="form" onSubmit={handleOTPVerification}>
                <Typography variant="body2" sx={{ mb: 2 }}>
                  Enter the OTP sent to your mobile number
                </Typography>
                <TextField
                  fullWidth
                  label="Username (Last 6 digits of mobile)"
                  value={otpData.Username}
                  onChange={(e) => setOtpData(prev => ({ ...prev, Username: e.target.value }))}
                  margin="normal"
                  required
                  helperText="Enter the last 6 digits of your mobile number"
                />
                <TextField
                  fullWidth
                  label="Enter OTP"
                  value={otpData.Otp}
                  onChange={(e) => setOtpData(prev => ({ ...prev, Otp: e.target.value }))}
                  margin="normal"
                  required
                />
                <Button
                  type="submit"
                  fullWidth
                  variant="contained"
                  sx={{ mt: 3, mb: 2 }}
                  disabled={loading}
                >
                  {loading ? <CircularProgress size={24} /> : 'Verify OTP'}
                </Button>
              </Box>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default AuthModal;