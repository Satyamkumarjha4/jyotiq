import React, { useState } from 'react';
import { Box, Button, Typography, Alert, CircularProgress, Paper } from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import { API_BASE_URL } from '../config';

const MigrationPage = () => {
  const [status, setStatus] = useState('');
  const [severity, setSeverity] = useState('info');
  const [loading, setLoading] = useState(false);

  const handleMigrate = async () => {
    setStatus('');
    setSeverity('info');
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/migrate-frameworks`, { method: 'POST' });
      if (res.ok) {
        setStatus('Migration completed successfully! All frameworks have been migrated to Pinecone.');
        setSeverity('success');
      } else {
        const data = await res.json();
        setStatus(`Migration failed: ${data.error || 'Unknown error'}`);
        setSeverity('error');
      }
    } catch (err) {
      setStatus(`Migration failed: ${err.message}`);
      setSeverity('error');
    }
    setLoading(false);
  };

  return (
    <Box
      sx={{
        minHeight: '80vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'background.default',
      }}
    >
      <Paper
        elevation={3}
        sx={{
          p: { xs: 3, sm: 5 },
          maxWidth: 480,
          width: '100%',
          textAlign: 'center',
        }}
      >
        <Typography variant="h4" gutterBottom>
          Framework Migration
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
          Click the button below to migrate all frameworks from MongoDB to Pinecone. This will clear the Pinecone index and re-upload all frameworks.
        </Typography>
        <Button
          variant="contained"
          color="primary"
          size="large"
          startIcon={<CloudUploadIcon />}
          onClick={handleMigrate}
          disabled={loading}
          sx={{ mb: 2 }}
          fullWidth
        >
          {loading ? (
            <>
              <CircularProgress size={24} color="inherit" sx={{ mr: 1 }} />
              Running Migration...
            </>
          ) : (
            'Run Migration Script'
          )}
        </Button>
        {status && (
          <Alert severity={severity} sx={{ mt: 2 }}>
            {status}
          </Alert>
        )}
      </Paper>
    </Box>
  );
};

export default MigrationPage;