import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Avatar,
  Grid,
  Chip,
  Button,
  Divider,
  List,
  ListItem,
  ListItemText,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  LinearProgress,
  Alert,
  IconButton,
  Tooltip,
  Container
} from '@mui/material';
import {
  Edit as EditIcon,
  Star as StarIcon,
  Timeline as TimelineIcon,
  Token as TokenIcon,
  Settings as SettingsIcon,
  Visibility as VisibilityIcon,
  AutoAwesome as KundaliIcon,
  Chat as ChatIcon,
  AccountCircle as AccountIcon
} from '@mui/icons-material';
import { useUser } from '../contexts/UserContext';
import { authService } from '../services/authService';
import { paymentService } from '../services/paymentService';
import { astrologyService } from '../services/astrologyService';
import { useNavigate } from 'react-router-dom';

const initialBirthDetails = {
  birth_date: '',
  birth_time: '',
  birth_place: '',
  gender: '',
};

const UserProfile = () => {
  const { user, tokenBalance, showNotification } = useUser();
  const navigate = useNavigate();

  // Helper function to get current birth details (localStorage first, then user object)
  const getCurrentBirthDetails = () => {
    const stored = localStorage.getItem('astroai_birth_details');
    if (stored) {
      return JSON.parse(stored);
    }
    return {
      birth_date: user?.birth_date || '',
      birth_time: user?.birth_time || '',
      birth_place: user?.birth_place || '',
      gender: user?.gender || '',
    };
  };

  const [showBirthForm, setShowBirthForm] = useState(false);
  const [birthDetails, setBirthDetails] = useState(initialBirthDetails);
  const [saving, setSaving] = useState(false);
  const [profileCompletion, setProfileCompletion] = useState(0);
  const [profileData, setProfileData] = useState({
    loading: true,
    currentDasha: null,
    birthChart: null
  });

  const loadProfileData = useCallback(async () => {
    if (!user?.id) {
      setProfileData({ loading: false, currentDasha: null, birthChart: null });
      return;
    }

    setProfileData(prev => ({ ...prev, loading: true }));

    try {
      const [dashaResult, birthChartResult] = await Promise.all([
        astrologyService.getDashaData(user.id),
        astrologyService.getBirthChart(user.id)
      ]);

      setProfileData({
        loading: false,
        currentDasha: dashaResult.success ? dashaResult.data?.current_dasha : null,
        birthChart: birthChartResult.success ? birthChartResult.data : null
      });
    } catch (error) {
      console.error('Error loading profile data:', error);
      setProfileData({ loading: false, currentDasha: null, birthChart: null });
    }
  }, [user?.id]);

  useEffect(() => {
    loadProfileData();
    calculateProfileCompletion();
  }, [loadProfileData, user]);

  useEffect(() => {
    // Check localStorage first
    const stored = localStorage.getItem('astroai_birth_details');
    if (stored) {
      const details = JSON.parse(stored);
      setBirthDetails(details);
      setShowBirthForm(false);
      return;
    }

    // Fallback to user object
    if (user?.birth_date && user?.birth_time && user?.birth_place && user?.gender) {
      setBirthDetails({
        birth_date: user.birth_date || '',
        birth_time: user.birth_time || '',
        birth_place: user.birth_place || '',
        gender: user.gender || '',
      });
      setShowBirthForm(false);
    } else {
      // Only show form if no data in localStorage AND user object is incomplete
      setShowBirthForm(true);
    }
  }, [user]);



  const calculateProfileCompletion = () => {
    if (!user) return;

    const requiredFields = ['birth_date', 'birth_time', 'birth_place', 'gender'];
    const currentDetails = getCurrentBirthDetails();

    const filledFields = requiredFields.filter(field =>
      currentDetails[field] && currentDetails[field].trim() !== ''
    );

    const completion = Math.round((filledFields.length / requiredFields.length) * 100);
    setProfileCompletion(completion);
  };

  const handleBirthChange = (e) => {
    setBirthDetails({ ...birthDetails, [e.target.name]: e.target.value });
  };

  const handleBirthSubmit = async () => {
    setSaving(true);
    try {
      // Save to localStorage first
      localStorage.setItem('astroai_birth_details', JSON.stringify(birthDetails));

      // Try to update remote
      if (authService.isAuthenticated()) {
        await authService.updateBirthDetails(birthDetails);
      }

      setShowBirthForm(false);
      showNotification('Birth details saved successfully!', 'success');

      // Recalculate profile completion with new data
      calculateProfileCompletion();

      // Reload profile data
      loadProfileData();
    } catch (error) {
      console.error('Error saving birth details:', error);
      showNotification('Error saving birth details', 'error');
    } finally {
      setSaving(false);
    }
  };



  const getCompletionColor = (percentage) => {
    if (percentage >= 80) return 'success';
    if (percentage >= 50) return 'warning';
    return 'error';
  };

  if (profileData.loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
          <Typography>Loading profile...</Typography>
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Birth Details Dialog */}
      <Dialog open={showBirthForm} onClose={() => !saving && setShowBirthForm(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Enter Your Birth Details</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
            <TextField
              label="Birth Date (DD-MM-YYYY)"
              name="birth_date"
              value={birthDetails.birth_date}
              onChange={handleBirthChange}
              fullWidth
              placeholder="15-08-1990"
              helperText="Enter your birth date in DD-MM-YYYY format"
            />
            <TextField
              label="Birth Time (HH:MM:SS)"
              name="birth_time"
              value={birthDetails.birth_time}
              onChange={handleBirthChange}
              fullWidth
              placeholder="14:30:00"
              helperText="Enter your birth time in 24-hour format"
            />
            <TextField
              label="Birth Place"
              name="birth_place"
              value={birthDetails.birth_place}
              onChange={handleBirthChange}
              fullWidth
              placeholder="New Delhi, India"
              helperText="Enter your birth city and country"
            />
            <FormControl fullWidth>
              <InputLabel>Gender</InputLabel>
              <Select
                name="gender"
                value={birthDetails.gender}
                label="Gender"
                onChange={handleBirthChange}
              >
                <MenuItem value="Male">Male</MenuItem>
                <MenuItem value="Female">Female</MenuItem>
                <MenuItem value="Other">Other</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowBirthForm(false)} disabled={saving}>
            Cancel
          </Button>
          <Button onClick={handleBirthSubmit} disabled={saving} variant="contained">
            {saving ? 'Saving...' : 'Save'}
          </Button>
        </DialogActions>
      </Dialog>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {/* Profile Header - Full width on all screens */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
                <Avatar sx={{ width: 80, height: 80, mr: 2, bgcolor: 'primary.main' }}>
                  {user?.userName?.charAt(0) || 'U'}
                </Avatar>
                <Box sx={{ flexGrow: 1, minWidth: 200 }}>
                  <Typography variant="h4" gutterBottom>
                    {user?.userName || 'User'}
                  </Typography>
                  <Typography variant="body1" color="text.secondary" gutterBottom>
                    {user?.user_email}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Member since {new Date(user?.timestamp || Date.now()).toLocaleDateString()}
                  </Typography>

                  {/* Profile Completion */}
                  <Box sx={{ mt: 2, maxWidth: 300 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2" color="text.secondary">
                        Profile Completion
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {profileCompletion}%
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={profileCompletion}
                      color={getCompletionColor(profileCompletion)}
                      sx={{ height: 8, borderRadius: 4 }}
                    />
                  </Box>
                </Box>

                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Tooltip title="Edit Profile">
                    <IconButton
                      onClick={() => setShowBirthForm(true)}
                      color="primary"
                    >
                      <EditIcon />
                    </IconButton>
                  </Tooltip>
                </Box>
              </Box>

              {profileCompletion < 100 && (
                <Alert severity="warning" sx={{ mb: 2 }}>
                  Complete your profile to get more accurate astrological readings and personalized insights.
                </Alert>
              )}

              <Divider sx={{ my: 2 }} />

              <Grid container spacing={2}>
                <Grid item xs={12} sm={6} md={3}>
                  <Typography variant="body2" color="text.secondary">User ID</Typography>
                  <Typography variant="body1">{user?.id}</Typography>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <Typography variant="body2" color="text.secondary">Birth Date</Typography>
                  <Typography variant="body1">
                    {getCurrentBirthDetails().birth_date || 'Not provided'}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <Typography variant="body2" color="text.secondary">Birth Place</Typography>
                  <Typography variant="body1">
                    {getCurrentBirthDetails().birth_place || 'Not provided'}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <Typography variant="body2" color="text.secondary">Gender</Typography>
                  <Typography variant="body1">
                    {getCurrentBirthDetails().gender || 'Not provided'}
                  </Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Main Content Area */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ display: 'flex',  gap: 6 }}>
            {/* Current Dasha */}
            <Grid item xs={12} md={6}>
              <Card sx={{ height: '100%' }}>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                    <StarIcon color="primary" />
                    <Typography variant="h6">
                      Current Planetary Period
                    </Typography>
                  </Box>
                  {profileData.currentDasha ? (
                    <Box>
                      <Typography variant="h5" color="primary.main" gutterBottom>
                        {profileData.currentDasha.mahadasha} Mahadasha
                      </Typography>
                      <Typography variant="body1" gutterBottom>
                        Antardasha: {profileData.currentDasha.antardasha}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Active until: {profileData.currentDasha.end_date}
                      </Typography>
                      <Button
                        variant="outlined"
                        size="small"
                        sx={{ mt: 2 }}
                        onClick={() => navigate('/chat?topic=dasha')}
                      >
                        Learn More About This Period
                      </Button>
                    </Box>
                  ) : (
                    <Box sx={{ textAlign: 'center', py: 3 }}>
                      <TimelineIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 1 }} />
                      <Typography color="text.secondary" gutterBottom>
                        Dasha data not available
                      </Typography>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        Complete your profile to see your planetary periods
                      </Typography>
                      <Button
                        variant="contained"
                        size="small"
                        onClick={() => setShowBirthForm(true)}
                      >
                        Complete Profile
                      </Button>
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>

            {/* Birth Chart Summary */}
            <Grid item xs={12} md={6}>
              <Card sx={{ height: '100%' }}>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                    <KundaliIcon color="secondary" />
                    <Typography variant="h6">
                      Birth Chart Summary
                    </Typography>
                  </Box>
                  {profileData.birthChart ? (
                    <Box>
                      <Typography variant="body1" gutterBottom>
                        <strong>Ascendant:</strong> {profileData.birthChart.ascendant?.sign}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        Rising at {profileData.birthChart.ascendant?.position?.toFixed(2)}°
                      </Typography>

                      <Typography variant="body2" sx={{ mt: 2, mb: 1 }}>
                        <strong>Key Planets:</strong>
                      </Typography>
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                        {profileData.birthChart.planets?.slice(0, 6).map((planet, index) => (
                          <Chip
                            key={index}
                            label={`${planet.name} in ${planet.sign}`}
                            size="small"
                            variant="outlined"
                            color="primary"
                          />
                        ))}
                      </Box>

                      <Button
                        variant="outlined"
                        size="small"
                        sx={{ mt: 2 }}
                        onClick={() => navigate('/kundali')}
                        startIcon={<VisibilityIcon />}
                      >
                        View Full Chart
                      </Button>
                    </Box>
                  ) : (
                    <Box sx={{ textAlign: 'center', py: 3 }}>
                      <KundaliIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 1 }} />
                      <Typography color="text.secondary" gutterBottom>
                        Birth chart data not available
                      </Typography>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        Complete your profile to generate your birth chart
                      </Typography>
                      <Button
                        variant="contained"
                        size="small"
                        onClick={() => setShowBirthForm(true)}
                      >
                        Complete Profile
                      </Button>
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>
          </div>
        </div>

        {/* Sidebar */}
        <Grid item xs={12} lg={4}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            {/* Token Balance */}
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                  <TokenIcon color="success" />
                  <Typography variant="h6">
                    Token Balance
                  </Typography>
                </Box>
                <Typography variant="h3" color="primary.main" gutterBottom>
                  {tokenBalance}
                </Typography>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Each chat message costs 1 token
                </Typography>

                {tokenBalance <= 5 && (
                  <Alert severity="warning" sx={{ mt: 2, mb: 2 }}>
                    {tokenBalance === 0 ? 'No tokens remaining!' : 'Running low on tokens!'}
                  </Alert>
                )}

                <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 1, mt: 2 }}>
                  <Button
                    variant="contained"
                    size="small"
                    onClick={() => navigate('/tokens')}
                    startIcon={<TokenIcon />}
                    fullWidth
                  >
                    Buy Tokens
                  </Button>
                  {tokenBalance > 0 && (
                    <Button
                      variant="outlined"
                      size="small"
                      onClick={() => navigate('/chat')}
                      startIcon={<ChatIcon />}
                      fullWidth
                    >
                      Start Chat
                    </Button>
                  )}
                </Box>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Quick Actions
                </Typography>
                <List dense>
                  <ListItem
                    button
                    onClick={() => navigate('/chat')}
                    disabled={tokenBalance === 0}
                  >
                    <ListItemText
                      primary="Start New Chat"
                      secondary={tokenBalance === 0 ? "Need tokens" : `${tokenBalance} tokens available`}
                    />
                  </ListItem>
                  <ListItem button onClick={() => navigate('/kundali')}>
                    <ListItemText
                      primary="View Kundali"
                      secondary="Your complete birth chart"
                    />
                  </ListItem>
                  <ListItem button onClick={() => navigate('/tokens')}>
                    <ListItemText
                      primary="Manage Tokens"
                      secondary="Purchase and view history"
                    />
                  </ListItem>
                  <ListItem button onClick={() => setShowBirthForm(true)}>
                    <ListItemText
                      primary="Update Profile"
                      secondary="Edit birth details"
                    />
                  </ListItem>
                </List>
              </CardContent>
            </Card>
          </Box>
        </Grid>
      </div>
    </Container>
  );
};

export default UserProfile;
