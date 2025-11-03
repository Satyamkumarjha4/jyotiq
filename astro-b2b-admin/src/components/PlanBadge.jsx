// PlanBadge.jsx - Displays current plan information with features
import React from 'react';
import {
  Box,
  Chip,
  Tooltip,
  Typography,
  Paper,
  List,
  ListItem,
  ListItemIcon,
  ListItemText
} from '@mui/material';
import { CheckCircleIcon, StarIcon, LockIcon } from 'lucide-react';
import { Upgrade } from '@mui/icons-material';

const PlanBadge = ({ planInfo, showDetails = false, upgradeMessage = null }) => {
  const getPlanColor = (plan) => {
    switch (plan) {
      case 'A': return 'primary';
      case 'B': return 'secondary';
      case 'C': return 'success';
      default: return 'default';
    }
  };

  const getPlanIcon = (plan) => {
    switch (plan) {
      case 'A': return <StarIcon />;
      case 'B': return <Upgrade/>;
      case 'C': return <CheckCircleIcon />;
      default: return <StarIcon />;
    }
  };

  if (!planInfo) return null;

  const planColor = getPlanColor(planInfo.currentPlan);
  const planIcon = getPlanIcon(planInfo.currentPlan);

  if (!showDetails) {
    return (
      <Tooltip title={`Current Plan: ${planInfo.planName}`}>
        <Chip
          icon={planIcon}
          label={`Plan ${planInfo.currentPlan}`}
          color={planColor}
          variant="outlined"
          size="small"
        />
      </Tooltip>
    );
  }

  return (
    <Paper elevation={2} sx={{ p: 2, mb: 2 }}>
      <Box display="flex" alignItems="center" gap={1} mb={2}>
        {planIcon}
        <Typography variant="h6" color={`${planColor}.main`}>
          Plan {planInfo.currentPlan}: {planInfo.planName}
        </Typography>
        <Chip
          label={planInfo.currentPlan}
          color={planColor}
          size="small"
        />
      </Box>

      <Typography variant="body2" color="text.secondary" mb={2}>
        {planInfo.features?.description}
      </Typography>

      {planInfo.features?.features && (
        <Box>
          <Typography variant="subtitle2" gutterBottom>
            Available Features:
          </Typography>
          <List dense>
            {planInfo.features.features.map((feature, index) => (
              <ListItem key={index} sx={{ py: 0.5 }}>
                <ListItemIcon>
                  <CheckCircleIcon color="success" fontSize="small" />
                </ListItemIcon>
                <ListItemText 
                  primary={feature}
                  primaryTypographyProps={{ variant: 'body2' }}
                />
              </ListItem>
            ))}
          </List>
        </Box>
      )}

      {upgradeMessage && (
        <Paper 
          elevation={1} 
          sx={{ 
            p: 2, 
            mt: 2, 
            bgcolor: 'warning.light',
            border: '1px solid',
            borderColor: 'warning.main'
          }}
        >
          <Box display="flex" alignItems="center" gap={1} mb={1}>
            <UpgradeIcon color="warning" />
            <Typography variant="subtitle2" color="warning.dark">
              {upgradeMessage.title}
            </Typography>
          </Box>
          <Typography variant="body2" color="text.secondary">
            {upgradeMessage.message}
          </Typography>
        </Paper>
      )}
    </Paper>
  );
};

export default PlanBadge;