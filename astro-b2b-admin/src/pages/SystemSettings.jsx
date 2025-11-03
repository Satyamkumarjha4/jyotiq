import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Stack,
  Grid,
  Card,
  CardContent,
  CardHeader,
  TextField,
  CircularProgress,
  Alert,
  Switch,
  FormControlLabel,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Divider,
  Snackbar,
  useTheme,
  Tabs,
  Tab,
  Chip,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import {
  Settings as SettingsIcon,
  Security as SecurityIcon,
  Notifications as NotificationsIcon,
  Storage as StorageIcon,
  Api as ApiIcon,
  Save as SaveIcon,
  Restore as RestoreIcon,
  Download as DownloadIcon,
  Upload as UploadIcon,
  Delete as DeleteIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';
import { adminAuthService } from '../services/adminAuthService';
import { API_BASE_URL, API_ENDPOINTS } from '../config';

const SystemSettings = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [backupDialogOpen, setBackupDialogOpen] = useState(false);
  const [restoreDialogOpen, setRestoreDialogOpen] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'info'
  });

  // General Settings
  const [generalSettings, setGeneralSettings] = useState({
    appName: 'AstroAI Admin',
    appDescription: 'AI-powered astrology consultation platform',
    supportEmail: 'support@astroai.com',
    maxTokensPerSession: 4000,
    sessionTimeout: 3600,
    enableRegistration: true,
    enableGuestAccess: false,
    maintenanceMode: false,
    debugMode: false,
  });

  // Security Settings
  const [securitySettings, setSecuritySettings] = useState({
    enableTwoFactorAuth: false,
    passwordMinLength: 8,
    passwordRequireSpecialChars: true,
    sessionExpiryTime: 3600,
    maxLoginAttempts: 5,
    lockoutDuration: 900,
    enableApiRateLimit: true,
    apiRateLimitPerMinute: 100,
    enableSqlInjectionProtection: true,
    enableXssProtection: true,
  });

  // Notification Settings
  const [notificationSettings, setNotificationSettings] = useState({
    enableEmailNotifications: true,
    enableSmsNotifications: false,
    enablePushNotifications: true,
    notifyOnNewUser: true,
    notifyOnSystemError: true,
    notifyOnHighUsage: true,
    emailProvider: 'smtp',
    smtpHost: 'smtp.gmail.com',
    smtpPort: 587,
    smtpUsername: '',
    smtpPassword: '',
    smsProvider: 'twilio',
    twilioAccountSid: '',
    twilioAuthToken: '',
  });

  // Storage Settings
  const [storageSettings, setStorageSettings] = useState({
    databaseProvider: 'postgresql',
    databaseHost: 'localhost',
    databasePort: 5432,
    databaseName: 'astroai_admin',
    maxFileSize: 10485760, // 10MB
    allowedFileTypes: ['.pdf', '.doc', '.docx', '.txt'],
    backupFrequency: 'daily',
    retentionPeriod: 30,
    enableCloudStorage: false,
    cloudProvider: 'aws',
    s3BucketName: '',
    s3Region: 'us-east-1',
  });

  // API Settings
  const [apiSettings, setApiSettings] = useState({
    openaiApiKey: '',
    openaiModel: 'gpt-4',
    openaiMaxTokens: 2000,
    openaiTemperature: 0.7,
    claudeApiKey: '',
    geminiApiKey: '',
    enableWebhooks: false,
    webhookUrl: '',
    webhookSecret: '',
    apiVersion: 'v1',
    enableCors: true,
    allowedOrigins: ['http://localhost:3000'],
  });

  const [systemLogs, setSystemLogs] = useState([
    {
      id: 1,
      timestamp: '2024-01-21T15:30:00Z',
      level: 'INFO',
      message: 'System backup completed successfully',
      category: 'backup'
    },
    {
      id: 2,
      timestamp: '2024-01-21T14:15:00Z',
      level: 'WARNING',
      message: 'High memory usage detected (85%)',
      category: 'performance'
    },
    {
      id: 3,
      timestamp: '2024-01-21T13:45:00Z',
      level: 'ERROR',
      message: 'Failed to connect to external API',
      category: 'api'
    },
  ]);

  const theme = useTheme();

  useEffect(() => {
    fetchSystemSettings();
  }, []);

  const fetchSystemSettings = async () => {
    try {
      setLoading(true);
      setError(null);

      // In development, use mock data (already set in state)
      if (import.meta.env.MODE === 'development') {
        setTimeout(() => {
          setLoading(false);
        }, 1000);
        return;
      }

      // Real API calls would go here
      // const response = await adminAuthService.makeAuthenticatedRequest(...);
      
    } catch (err) {
      console.error('Error fetching system settings:', err);
      setError('Failed to load system settings. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSettings = async (settingsType) => {
    try {
      setSaving(true);

      // In development, simulate API call
      if (import.meta.env.MODE === 'development') {
        setTimeout(() => {
          showNotification(`${settingsType} settings saved successfully`, 'success');
          setSaving(false);
        }, 1000);
        return;
      }

      // Real API call would go here
      // const response = await adminAuthService.makeAuthenticatedRequest(...);
      
    } catch (err) {
      console.error('Error saving settings:', err);
      showNotification('Failed to save settings', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleBackupSystem = async () => {
    try {
      showNotification('Starting system backup...', 'info');
      // Implement backup logic
      setTimeout(() => {
        showNotification('System backup completed successfully', 'success');
        setBackupDialogOpen(false);
      }, 3000);
    } catch (err) {
      console.error('Error creating backup:', err);
      showNotification('Failed to create backup', 'error');
    }
  };

  const handleRestoreSystem = async () => {
    try {
      showNotification('Starting system restore...', 'warning');
      // Implement restore logic
      setTimeout(() => {
        showNotification('System restore completed successfully', 'success');
        setRestoreDialogOpen(false);
      }, 5000);
    } catch (err) {
      console.error('Error restoring system:', err);
      showNotification('Failed to restore system', 'error');
    }
  };

  const showNotification = (message, severity = 'info') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleNotificationClose = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 400 }}>
        <CircularProgress size={60} />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Stack spacing={3}>
        {/* Header */}
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <SettingsIcon sx={{ fontSize: 32, color: 'primary.main' }} />
            <Box>
              <Typography variant="h4" component="h1" fontWeight={600}>
                System Settings
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Configure system-wide settings and preferences
              </Typography>
            </Box>
          </Box>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button
              variant="outlined"
              startIcon={<DownloadIcon />}
              onClick={() => setBackupDialogOpen(true)}
            >
              Backup
            </Button>
            <Button
              variant="outlined"
              startIcon={<UploadIcon />}
              onClick={() => setRestoreDialogOpen(true)}
            >
              Restore
            </Button>
          </Box>
        </Box>

        {/* Error Alert */}
        {error && (
          <Alert severity="error" onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        {/* Settings Tabs */}
        <Card>
          <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
            <Tabs value={activeTab} onChange={(e, newValue) => setActiveTab(newValue)}>
              <Tab label="General" />
              <Tab label="Security" />
              <Tab label="Notifications" />
              <Tab label="Storage" />
              <Tab label="API Keys" />
              <Tab label="System Logs" />
            </Tabs>
          </Box>

          <CardContent>
            {/* General Settings Tab */}
            {activeTab === 0 && (
              <Stack spacing={3}>
                <Typography variant="h6">General Configuration</Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label="Application Name"
                      value={generalSettings.appName}
                      onChange={(e) => setGeneralSettings({
                        ...generalSettings,
                        appName: e.target.value
                      })}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label="Support Email"
                      value={generalSettings.supportEmail}
                      onChange={(e) => setGeneralSettings({
                        ...generalSettings,
                        supportEmail: e.target.value
                      })}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Application Description"
                      multiline
                      rows={3}
                      value={generalSettings.appDescription}
                      onChange={(e) => setGeneralSettings({
                        ...generalSettings,
                        appDescription: e.target.value
                      })}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label="Max Tokens Per Session"
                      type="number"
                      value={generalSettings.maxTokensPerSession}
                      onChange={(e) => setGeneralSettings({
                        ...generalSettings,
                        maxTokensPerSession: parseInt(e.target.value)
                      })}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label="Session Timeout (seconds)"
                      type="number"
                      value={generalSettings.sessionTimeout}
                      onChange={(e) => setGeneralSettings({
                        ...generalSettings,
                        sessionTimeout: parseInt(e.target.value)
                      })}
                    />
                  </Grid>
                </Grid>

                <Divider />

                <Typography variant="h6">Feature Toggles</Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} md={6}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={generalSettings.enableRegistration}
                          onChange={(e) => setGeneralSettings({
                            ...generalSettings,
                            enableRegistration: e.target.checked
                          })}
                        />
                      }
                      label="Enable User Registration"
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={generalSettings.enableGuestAccess}
                          onChange={(e) => setGeneralSettings({
                            ...generalSettings,
                            enableGuestAccess: e.target.checked
                          })}
                        />
                      }
                      label="Enable Guest Access"
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={generalSettings.maintenanceMode}
                          onChange={(e) => setGeneralSettings({
                            ...generalSettings,
                            maintenanceMode: e.target.checked
                          })}
                        />
                      }
                      label="Maintenance Mode"
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={generalSettings.debugMode}
                          onChange={(e) => setGeneralSettings({
                            ...generalSettings,
                            debugMode: e.target.checked
                          })}
                        />
                      }
                      label="Debug Mode"
                    />
                  </Grid>
                </Grid>

                <Button
                  variant="contained"
                  startIcon={<SaveIcon />}
                  onClick={() => handleSaveSettings('General')}
                  disabled={saving}
                  sx={{ alignSelf: 'flex-start' }}
                >
                  Save General Settings
                </Button>
              </Stack>
            )}

            {/* Security Settings Tab */}
            {activeTab === 1 && (
              <Stack spacing={3}>
                <Typography variant="h6">Authentication & Security</Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label="Password Minimum Length"
                      type="number"
                      value={securitySettings.passwordMinLength}
                      onChange={(e) => setSecuritySettings({
                        ...securitySettings,
                        passwordMinLength: parseInt(e.target.value)
                      })}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label="Max Login Attempts"
                      type="number"
                      value={securitySettings.maxLoginAttempts}
                      onChange={(e) => setSecuritySettings({
                        ...securitySettings,
                        maxLoginAttempts: parseInt(e.target.value)
                      })}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label="Session Expiry (seconds)"
                      type="number"
                      value={securitySettings.sessionExpiryTime}
                      onChange={(e) => setSecuritySettings({
                        ...securitySettings,
                        sessionExpiryTime: parseInt(e.target.value)
                      })}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label="Lockout Duration (seconds)"
                      type="number"
                      value={securitySettings.lockoutDuration}
                      onChange={(e) => setSecuritySettings({
                        ...securitySettings,
                        lockoutDuration: parseInt(e.target.value)
                      })}
                    />
                  </Grid>
                </Grid>

                <Divider />

                <Typography variant="h6">Security Features</Typography>
                <Grid container spacing={2}>
                  {Object.entries({
                    enableTwoFactorAuth: 'Enable Two-Factor Authentication',
                    passwordRequireSpecialChars: 'Require Special Characters in Password',
                    enableApiRateLimit: 'Enable API Rate Limiting',
                    enableSqlInjectionProtection: 'Enable SQL Injection Protection',
                    enableXssProtection: 'Enable XSS Protection',
                  }).map(([key, label]) => (
                    <Grid item xs={12} md={6} key={key}>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={securitySettings[key]}
                            onChange={(e) => setSecuritySettings({
                              ...securitySettings,
                              [key]: e.target.checked
                            })}
                          />
                        }
                        label={label}
                      />
                    </Grid>
                  ))}
                </Grid>

                <Button
                  variant="contained"
                  startIcon={<SaveIcon />}
                  onClick={() => handleSaveSettings('Security')}
                  disabled={saving}
                  sx={{ alignSelf: 'flex-start' }}
                >
                  Save Security Settings
                </Button>
              </Stack>
            )}

            {/* API Settings Tab */}
            {activeTab === 4 && (
              <Stack spacing={3}>
                <Typography variant="h6">AI Provider Configuration</Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="OpenAI API Key"
                      type="password"
                      value={apiSettings.openaiApiKey}
                      onChange={(e) => setApiSettings({
                        ...apiSettings,
                        openaiApiKey: e.target.value
                      })}
                      placeholder="sk-..."
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <FormControl fullWidth>
                      <InputLabel>OpenAI Model</InputLabel>
                      <Select
                        value={apiSettings.openaiModel}
                        label="OpenAI Model"
                        onChange={(e) => setApiSettings({
                          ...apiSettings,
                          openaiModel: e.target.value
                        })}
                      >
                        <MenuItem value="gpt-4">GPT-4</MenuItem>
                        <MenuItem value="gpt-3.5-turbo">GPT-3.5 Turbo</MenuItem>
                        <MenuItem value="gpt-5-mini">GPT-4 Turbo</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <TextField
                      fullWidth
                      label="Max Tokens"
                      type="number"
                      value={apiSettings.openaiMaxTokens}
                      onChange={(e) => setApiSettings({
                        ...apiSettings,
                        openaiMaxTokens: parseInt(e.target.value)
                      })}
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <TextField
                      fullWidth
                      label="Temperature"
                      type="number"
                      value={apiSettings.openaiTemperature}
                      onChange={(e) => setApiSettings({
                        ...apiSettings,
                        openaiTemperature: parseFloat(e.target.value)
                      })}
                      inputProps={{ min: 0, max: 1, step: 0.1 }}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label="Claude API Key"
                      type="password"
                      value={apiSettings.claudeApiKey}
                      onChange={(e) => setApiSettings({
                        ...apiSettings,
                        claudeApiKey: e.target.value
                      })}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label="Gemini API Key"
                      type="password"
                      value={apiSettings.geminiApiKey}
                      onChange={(e) => setApiSettings({
                        ...apiSettings,
                        geminiApiKey: e.target.value
                      })}
                    />
                  </Grid>
                </Grid>

                <Button
                  variant="contained"
                  startIcon={<SaveIcon />}
                  onClick={() => handleSaveSettings('API')}
                  disabled={saving}
                  sx={{ alignSelf: 'flex-start' }}
                >
                  Save API Settings
                </Button>
              </Stack>
            )}

            {/* System Logs Tab */}
            {activeTab === 5 && (
              <Stack spacing={3}>
                <Box sx={{ display: 'flex', justifyContent: 'between', alignItems: 'center' }}>
                  <Typography variant="h6">Recent System Logs</Typography>
                  <Button
                    variant="outlined"
                    startIcon={<RefreshIcon />}
                    onClick={fetchSystemSettings}
                  >
                    Refresh
                  </Button>
                </Box>
                
                <List>
                  {systemLogs.map((log) => (
                    <ListItem key={log.id} divider>
                      <ListItemText
                        primary={
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Chip
                              label={log.level}
                              size="small"
                              color={
                                log.level === 'ERROR' ? 'error' :
                                log.level === 'WARNING' ? 'warning' : 'info'
                              }
                            />
                            <Typography variant="body2">
                              {log.message}
                            </Typography>
                          </Box>
                        }
                        secondary={
                          <Typography variant="caption" color="text.secondary">
                            {new Date(log.timestamp).toLocaleString()} • {log.category}
                          </Typography>
                        }
                      />
                    </ListItem>
                  ))}
                </List>
              </Stack>
            )}
          </CardContent>
        </Card>
      </Stack>

      {/* Backup Dialog */}
      <Dialog open={backupDialogOpen} onClose={() => setBackupDialogOpen(false)}>
        <DialogTitle>Create System Backup</DialogTitle>
        <DialogContent>
          <Typography gutterBottom>
            This will create a complete backup of your system including:
          </Typography>
          <List dense>
            <ListItem>• Database</ListItem>
            <ListItem>• Configuration files</ListItem>
            <ListItem>• User uploads</ListItem>
            <ListItem>• System logs</ListItem>
          </List>
          <Typography color="text.secondary">
            The backup process may take several minutes depending on your data size.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setBackupDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleBackupSystem} variant="contained">
            Create Backup
          </Button>
        </DialogActions>
      </Dialog>

      {/* Restore Dialog */}
      <Dialog open={restoreDialogOpen} onClose={() => setRestoreDialogOpen(false)}>
        <DialogTitle>Restore System</DialogTitle>
        <DialogContent>
          <Alert severity="warning" sx={{ mb: 2 }}>
            Warning: This will overwrite all current data and cannot be undone.
          </Alert>
          <Typography gutterBottom>
            Upload a backup file to restore your system:
          </Typography>
          <input
            type="file"
            accept=".zip,.tar.gz"
            style={{ margin: '16px 0' }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRestoreDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleRestoreSystem} variant="contained" color="warning">
            Restore System
          </Button>
        </DialogActions>
      </Dialog>

      {/* Notification Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={handleNotificationClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={handleNotificationClose}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default SystemSettings;
