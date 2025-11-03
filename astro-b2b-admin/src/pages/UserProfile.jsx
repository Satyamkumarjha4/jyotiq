import React, { useState, useEffect } from 'react';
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
  TextField
} from '@mui/material';
import { useUser } from '../contexts/UserContext';
import { cacheService } from '../services/cacheService';
import { authService } from '../services/authService';

const initialBirthDetails = {
  birth_date: '',
  birth_time: '',
  birth_place: '',
  gender: '',
};

const UserProfile = () => {
  const { user } = useUser();
  // console.log("UserProfile function useUser hook: ", user);
  const [profileData, setProfileData] = useState({
    birthChart: null,
    currentDasha: null,
    loading: true
  });
  const [showBirthForm, setShowBirthForm] = useState(false);
  const [birthDetails, setBirthDetails] = useState(initialBirthDetails);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadProfileData();
  }, [user]);

  useEffect(() => {
    // If no birth details, prompt user
    if (!user?.birth_date || !user?.birth_time || !user?.birth_place || !user?.gender) {
      setShowBirthForm(true);
    } else {
      setBirthDetails({
        birth_date: user.birth_date || '',
        birth_time: user.birth_time || '',
        birth_place: user.birth_place || '',
        gender: user.gender || '',
      });
    }
  }, [user]);

  const loadProfileData = async () => {
    try {
      const userId = user?.id;
      const [birthChart, dashaData] = await Promise.all([
        cacheService.getBirthChart(userId),
        cacheService.getDashaData(userId)
      ]);

      setProfileData({
        birthChart,
        currentDasha: dashaData?.current_dasha,
        loading: false
      });
    } catch (error) {
      console.error('Error loading profile data:', error);
      setProfileData(prev => ({ ...prev, loading: false }));
    }
  };

  const handleBirthChange = (e) => {
    setBirthDetails({ ...birthDetails, [e.target.name]: e.target.value });
  };

  const handleBirthSubmit = async () => {
    setSaving(true);
    try {
      await authService.updateBirthDetails({
        parentAccountId: user?.userId,
        email: user?.user_email,
        ...birthDetails,
      });
      setShowBirthForm(false);
      // Optionally update user context/state here
    } catch (e) {
      alert(e.message);
    }
    setSaving(false);
  };

  if (profileData.loading) {
    return <Typography>Loading profile...</Typography>;
  }

  return (
    <Box sx={{ p: 3 }}>
      {/* Birth Details Dialog */}
      <Dialog open={showBirthForm} onClose={() => setShowBirthForm(false)}>
        <DialogTitle>Enter Your Birth Details</DialogTitle>
        <DialogContent>
          <TextField
            margin="dense"
            label="Birth Date (DD-MM-YYYY)"
            name="birth_date"
            value={birthDetails.birth_date}
            onChange={handleBirthChange}
            fullWidth
          />
          <TextField
            margin="dense"
            label="Birth Time (HH:MM:SS)"
            name="birth_time"
            value={birthDetails.birth_time}
            onChange={handleBirthChange}
            fullWidth
          />
          <TextField
            margin="dense"
            label="Birth Place"
            name="birth_place"
            value={birthDetails.birth_place}
            onChange={handleBirthChange}
            fullWidth
          />
          <TextField
            margin="dense"
            label="Gender"
            name="gender"
            value={birthDetails.gender}
            onChange={handleBirthChange}
            fullWidth
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowBirthForm(false)}>Cancel</Button>
          <Button onClick={handleBirthSubmit} disabled={saving} variant="contained">
            {saving ? 'Saving...' : 'Save'}
          </Button>
        </DialogActions>
      </Dialog>

      <Grid container spacing={3} sx={{display: 'flex', flexDirection: 'column'}}>
        {/* Profile Header */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <Avatar sx={{ width: 80, height: 80, mr: 3, bgcolor: 'primary.main' }}>
                  {user?.userName?.charAt(0) || 'U'}
                </Avatar>
                <Box>
                  <Typography variant="h4" gutterBottom>
                    {user?.userName || 'User'}
                  </Typography>
                  <Typography variant="body1" color="text.secondary">
                    {user?.user_email}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Member since {new Date(user?.timestamp || Date.now()).toLocaleDateString()}
                  </Typography>
                </Box>
              </Box>
              
              <Divider sx={{ my: 2 }} />
              
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">Phone</Typography>
                  <Typography variant="body1">{user?.user_phone}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">User ID</Typography>
                  <Typography variant="body1">{user?.id}</Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Current Dasha */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Current Planetary Period
              </Typography>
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
                </Box>
              ) : (
                <Typography color="text.secondary">Dasha data not available</Typography>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Birth Chart Summary */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Birth Chart Summary
              </Typography>
              {profileData.birthChart ? (
                <Box>
                  <Typography variant="body1" gutterBottom>
                    <strong>Ascendant:</strong> {profileData.birthChart.ascendant?.sign}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Rising at {profileData.birthChart.ascendant?.position?.toFixed(2)}°
                  </Typography>
                  
                  <Typography variant="body2" sx={{ mt: 2 }}>
                    <strong>Key Planets:</strong>
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 1 }}>
                    {profileData.birthChart.planets?.slice(0, 4).map((planet, index) => (
                      <Chip
                        key={index}
                        label={`${planet.name} in ${planet.sign}`}
                        size="small"
                        variant="outlined"
                      />
                    ))}
                  </Box>
                </Box>
              ) : (
                <Typography color="text.secondary">Birth chart data not available</Typography>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Account Actions */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Account Actions
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6} md={3}>
                  <Button fullWidth variant="outlined" onClick={() => setShowBirthForm(true)}>
                    Update Birth Details
                  </Button>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <Button fullWidth variant="outlined">
                    View Full Chart
                  </Button>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <Button fullWidth variant="outlined">
                    Consultation History
                  </Button>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <Button fullWidth variant="outlined">
                    Settings
                  </Button>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default UserProfile;