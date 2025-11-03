import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Stepper,
  Step,
  StepLabel,
  Alert,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material';
import { useUser } from '../contexts/UserContext';
import { authService } from '../services/authService';
import { useNavigate } from 'react-router-dom';

const LOCALSTORAGE_KEY = 'astro_birth_details';

const ProfileSetup = () => {
  const { user } = useUser();
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Modal for missing details
  const [showModal, setShowModal] = useState(false);

  // Load from localStorage if present
  useEffect(() => {
    const saved = localStorage.getItem(LOCALSTORAGE_KEY);
    if (saved) {
      setBirthDetails(JSON.parse(saved));
      setShowModal(false);
    } else {
      setShowModal(true);
    }
  }, []);

  const [birthDetails, setBirthDetails] = useState({
    birth_date: '',
    birth_time: '',
    birth_place: '',
    parentAccountId: user?.userId || '',
    gender: user?.gender || 'Male'
  });

  const steps = ['Personal Information', 'Birth Details', 'Confirmation'];

  const handleNext = () => {
    setActiveStep((prevStep) => prevStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevStep) => prevStep - 1);
  };

  const handleSubmit = async () => {
    if (activeStep === steps.length - 1) {
      setLoading(true);
      setError('');

      try {
        const updateData = {
          parentAccountId: user.userId,
          email: user.user_email,
          ...birthDetails
        };
        console.log('Submitting birth details:', updateData);
        console.log('User ID:', user.userId);
        const result = await authService.updateBirthDetails(updateData);

        if (result.success) {
          // Save to localStorage
          localStorage.setItem(LOCALSTORAGE_KEY, JSON.stringify(birthDetails));
          setShowModal(false);
          navigate('/');
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    } else {
      handleNext();
    }
  };

  // Show modal if details are missing
  useEffect(() => {
    const saved = localStorage.getItem(LOCALSTORAGE_KEY);
    if (!saved) {
      setShowModal(true);
    }
  }, []);

  const getStepContent = (step) => {
    switch (step) {
      case 0:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>
                Personal Information
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                We already have your basic information from registration.
              </Typography>
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                label="Name"
                value={user?.userName || ''}
                disabled
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                label="Email"
                value={user?.user_email || ''}
                disabled
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                label="Mobile"
                value={user?.user_mobile || ''}
                disabled
              />
            </Grid>
            <Grid item xs={6}>
              <FormControl fullWidth>
                <InputLabel>Gender</InputLabel>
                <Select
                  value={birthDetails.gender}
                  label="Gender"
                  onChange={(e) => setBirthDetails({ ...birthDetails, gender: e.target.value })}
                >
                  <MenuItem value="Male">Male</MenuItem>
                  <MenuItem value="Female">Female</MenuItem>
                  <MenuItem value="Other">Other</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        );

      case 1:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>
                Birth Details
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Accurate birth details are essential for precise astrological calculations.
              </Typography>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Birth Date"
                type="date"
                value={birthDetails.birth_date}
                onChange={(e) => setBirthDetails({ ...birthDetails, birth_date: e.target.value })}
                InputLabelProps={{ shrink: true }}
                required
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Birth Time"
                type="time"
                value={birthDetails.birth_time}
                onChange={(e) => setBirthDetails({ ...birthDetails, birth_time: e.target.value })}
                InputLabelProps={{ shrink: true }}
                required
                inputProps={{ step: 300 }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Birth Place"
                value={birthDetails.birth_place}
                onChange={(e) => setBirthDetails({ ...birthDetails, birth_place: e.target.value })}
                placeholder="City, State, Country"
                required
                helperText="Enter your birth place as accurately as possible"
              />
            </Grid>
          </Grid>
        );

      case 2:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>
                Confirm Your Details
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Please review and confirm your information before proceeding.
              </Typography>
            </Grid>
            <Grid item xs={12}>
              <Card variant="outlined">
                <CardContent>
                  <Grid container spacing={2}>
                    <Grid item xs={6}>
                      <Typography variant="body2" color="text.secondary">Name</Typography>
                      <Typography variant="body1">{user?.userName}</Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="body2" color="text.secondary">Gender</Typography>
                      <Typography variant="body1">{birthDetails.gender}</Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="body2" color="text.secondary">Birth Date</Typography>
                      <Typography variant="body1">{birthDetails.birth_date}</Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="body2" color="text.secondary">Birth Time</Typography>
                      <Typography variant="body1">{birthDetails.birth_time}</Typography>
                    </Grid>
                    <Grid item xs={12}>
                      <Typography variant="body2" color="text.secondary">Birth Place</Typography>
                      <Typography variant="body1">{birthDetails.birth_place}</Typography>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        );

      default:
        return 'Unknown step';
    }
  };

  return (
    <>
      {/* Modal for missing details */}
      <Dialog open={showModal} disableEscapeKeyDown>
        <DialogTitle>Complete Your Profile</DialogTitle>
        <DialogContent>
          <Typography>
            Please complete your birth details to continue using astrological features.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button
            variant="contained"
            onClick={() => setShowModal(false)}
            autoFocus
          >
            Continue
          </Button>
        </DialogActions>
      </Dialog>

      <Box sx={{ maxWidth: 800, mx: 'auto', p: 3 }}>
        <Typography variant="h4" gutterBottom textAlign="center">
          Complete Your Profile
        </Typography>

        <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        <Card>
          <CardContent sx={{ p: 4 }}>
            {getStepContent(activeStep)}

            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
              <Button
                disabled={activeStep === 0}
                onClick={handleBack}
              >
                Back
              </Button>
              <Button
                variant="contained"
                onClick={handleSubmit}
                disabled={loading}
              >
                {loading ? (
                  <CircularProgress size={24} />
                ) : activeStep === steps.length - 1 ? (
                  'Complete Setup'
                ) : (
                  'Next'
                )}
              </Button>
            </Box>
          </CardContent>
        </Card>
      </Box>
    </>
  );
};

export default ProfileSetup;