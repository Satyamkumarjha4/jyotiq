import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  Box,
  IconButton,
  Typography,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Avatar,
  Chip,
  Badge
} from '@mui/material';
import {
  Close as CloseIcon,
  History as HistoryIcon
} from '@mui/icons-material';
import axios from 'axios';
import { API_BASE_URL } from '../config';
import { useNavigate } from 'react-router-dom';

const SessionHistory = ({ open, onClose, availableAgents }) => {
  const navigate = useNavigate();
  const [sessionAnalytics, setSessionAnalytics] = useState(null);
  const [userSessions, setUserSessions] = useState([]);

  useEffect(() => {
    if (open) {
      fetchSessionAnalytics();
      fetchUserSessions();
    }
  }, [open]);

  const fetchSessionAnalytics = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/chat/analytics`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('local_token')}`
        }
      });
      setSessionAnalytics(response.data.analytics);
    } catch (error) {
      console.error('Error fetching session analytics:', error);
    }
  };

  const fetchUserSessions = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/chat/sessions`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('local_token')}`
        }
      });
      setUserSessions(response.data.sessions);
    } catch (error) {
      console.error('Error fetching user sessions:', error);
    }
  };

  const handleSessionSelect = (sessionId) => {
    navigate(`/chat/${sessionId}`);
    onClose();
  };

  return (
    <>
      <Dialog
        open={open}
        onClose={onClose}
        maxWidth="lg"
        fullWidth
      >
        <DialogTitle>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            Your Chat Sessions
            <IconButton onClick={onClose}>
              <CloseIcon />
            </IconButton>
          </Box>
        </DialogTitle>
        <DialogContent>
          {/* Session Analytics */}
          {sessionAnalytics && (
            <Box sx={{ mb: 2, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
              <Typography variant="subtitle2" gutterBottom>Quick Stats</Typography>
              <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
                <Typography variant="body2">
                  Total Sessions: <strong>{sessionAnalytics.totalSessions}</strong>
                </Typography>
                <Typography variant="body2">
                  Active: <strong>{sessionAnalytics.activeSessions}</strong>
                </Typography>
                <Typography variant="body2">
                  Most Used: <strong>{sessionAnalytics.summary?.mostUsedAgent}</strong>
                </Typography>
              </Box>
            </Box>
          )}

          {/* Sessions List */}
          <List>
            {userSessions.map((session) => (
              <ListItemButton
                key={session._id}
                onClick={() => handleSessionSelect(session._id)}
                sx={{
                  border: 1,
                  borderColor: 'grey.200',
                  mb: 1,
                  borderRadius: 1,
                  transition: 'all 0.2s',
                  '&:hover': {
                    borderColor: 'primary.main',
                    bgcolor: 'primary.50',
                  }
                }}
              >
                <ListItemIcon>
                  <Avatar sx={{ width: 32, height: 32 }}>
                    {availableAgents.find(a => a.id === session.agentType)?.icon}
                  </Avatar>
                </ListItemIcon>
                <ListItemText
                  primary={session.title}
                  secondary={
                    <Box>
                      <Typography variant="caption" component="div">
                        {session.agentType} • {session.messageCount || 0} messages
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {session.lastActiveFormatted}
                      </Typography>
                    </Box>
                  }
                />
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Chip
                    label={session.status}
                    size="small"
                    color={session.status === 'active' ? 'success' : 'default'}
                    variant="outlined"
                  />
                </Box>
              </ListItemButton>
            ))}
            {userSessions.length === 0 && (
              <Typography variant="body2" color="text.secondary" textAlign="center" py={4}>
                No sessions found. Start a new conversation!
              </Typography>
            )}
          </List>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default SessionHistory;