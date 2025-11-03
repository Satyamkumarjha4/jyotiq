// components/ReportDownloadButton.jsx
import React, { useState, useEffect } from 'react';
import {
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  Box,
  CircularProgress,
  Alert,
  Chip,
  Divider,
  Card,
  CardContent,
  LinearProgress,
  Tooltip,
  IconButton,
  Collapse,
  List,
  ListItem,
  ListItemIcon,
  ListItemText
} from '@mui/material';
import {
  Download as DownloadIcon,
  Description as DescriptionIcon,
  Visibility as VisibilityIcon,
  CheckCircle as CheckCircleIcon,
  Schedule as ScheduleIcon,
  Star as StarIcon,
  TrendingUp as TrendingUpIcon,
  Psychology as PsychologyIcon,
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon,
  Assessment as AssessmentIcon,
  AutoAwesome as AutoAwesomeIcon,
  Lightbulb as LightbulbIcon,
  Healing as HealingIcon
} from '@mui/icons-material';
import axios from 'axios';
import { API_BASE_URL } from '../config';

const ReportDownloadButton = ({ sessionId, sessionTitle, agentType, onTokensUsed }) => {
  const [reportStatus, setReportStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [previewDialogOpen, setPreviewDialogOpen] = useState(false);
  const [reportPreview, setReportPreview] = useState(null);
  const [error, setError] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [previewExpanded, setPreviewExpanded] = useState({});

  const agentIcons = {
    general: <PsychologyIcon />,
    marriage: <StarIcon />,
    career: <TrendingUpIcon />,
    health: <HealingIcon />,
    timing: <ScheduleIcon />
  };

  useEffect(() => {
    if (sessionId) {
      checkReportStatus();
    }
  }, [sessionId]);

  const checkReportStatus = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/api/reports/status/${sessionId}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('local_token')}`
        }
      });

      setReportStatus(response.data);
    } catch (error) {
      console.error('Error checking report status:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateReport = async () => {
    try {
      setGenerating(true);
      setError(null);

      const astroUser = JSON.parse(localStorage.getItem('astro_user') || '{}');

      const response = await axios.post(`${API_BASE_URL}/api/reports/generate/${sessionId}`, {
            birth_date: astroUser.birth_date,
            birth_time: astroUser.birth_time,
            birth_place: astroUser.birth_place,
            astro_id : astroUser.id,
            gender: astroUser.gender
        }, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('local_token')}`
        },
        responseType: 'blob'
      });

      // Create download link
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `astrology-report-${sessionId.slice(-6)}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      // Update status
      await checkReportStatus();

      // Notify parent about token usage
      if (onTokensUsed) {
        onTokensUsed(2); // Report generation costs 2 tokens
      }

    } catch (error) {
      console.error('Error generating report:', error);
      if (error.response?.status === 402) {
        setError('Insufficient tokens. Report generation requires 2 tokens.');
      } else {
        setError(error.response?.data?.error || 'Failed to generate report');
      }
    } finally {
      setGenerating(false);
    }
  };

  const downloadExistingReport = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/api/reports/download/${sessionId}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('local_token')}`
        },
        responseType: 'blob'
      });

      // Create download link
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `astrology-report-${sessionId.slice(-6)}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

    } catch (error) {
      console.error('Error downloading report:', error);
      setError(error.response?.data?.error || 'Failed to download report');
    } finally {
      setLoading(false);
    }
  };

  const showPreview = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await axios.get(`${API_BASE_URL}/api/reports/preview/${sessionId}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('local_token')}`
        }
      });

      setReportPreview(response.data.reportPreview);
      setPreviewDialogOpen(true);

      // Notify parent about token usage for preview
      if (onTokensUsed) {
        onTokensUsed(1); // Preview costs 1 token
      }

    } catch (error) {
      console.error('Error generating preview:', error);
      if (error.response?.status === 402) {
        setError('Insufficient tokens. Report preview requires 1 token.');
      } else {
        setError(error.response?.data?.error || 'Failed to generate preview');
      }
    } finally {
      setLoading(false);
    }
  };

  const togglePreviewSection = (section) => {
    setPreviewExpanded(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const renderPreviewContent = () => {
    if (!reportPreview) return null;

    const sections = [
      {
        key: 'reportSummary',
        title: 'Report Summary',
        icon: <AssessmentIcon />,
        content: reportPreview.reportSummary
      },
      {
        key: 'originalQuery',
        title: 'Your Question',
        icon: <AutoAwesomeIcon />,
        content: reportPreview.originalQuery
      },
      {
        key: 'detailedAnalysis',
        title: 'Detailed Analysis',
        icon: <PsychologyIcon />,
        content: reportPreview.detailedAnalysis
      },
      {
        key: 'remediesAndRecommendations',
        title: 'Remedies & Recommendations',
        icon: <LightbulbIcon />,
        content: reportPreview.remediesAndRecommendations
      },
      {
        key: 'methodologyTransparency',
        title: 'Analysis Methodology',
        icon: <DescriptionIcon />,
        content: reportPreview.methodologyTransparency
      }
    ];

    return (
      <Box sx={{ maxHeight: '60vh', overflow: 'auto' }}>
        {sections.map((section) => (
          <Card key={section.key} sx={{ mb: 2 }}>
            <CardContent 
              sx={{ 
                cursor: 'pointer',
                '&:hover': { bgcolor: 'grey.50' }
              }}
              onClick={() => togglePreviewSection(section.key)}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  {section.icon}
                  <Typography variant="h6">{section.title}</Typography>
                </Box>
                <IconButton size="small">
                  {previewExpanded[section.key] ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                </IconButton>
              </Box>
              
              <Collapse in={previewExpanded[section.key]}>
                <Box sx={{ mt: 2 }}>
                  {section.content && renderSectionContent(section.content)}
                </Box>
              </Collapse>
            </CardContent>
          </Card>
        ))}
      </Box>
    );
  };

  const renderSectionContent = (content) => {
    if (typeof content === 'string') {
      return <Typography variant="body2">{content}</Typography>;
    }

    if (Array.isArray(content)) {
      return (
        <List dense>
          {content.map((item, index) => (
            <ListItem key={index}>
              <ListItemIcon>
                <CheckCircleIcon color="primary" fontSize="small" />
              </ListItemIcon>
              <ListItemText primary={item} />
            </ListItem>
          ))}
        </List>
      );
    }

    if (typeof content === 'object') {
      return (
        <Box>
          {Object.entries(content).map(([key, value]) => (
            <Box key={key} sx={{ mb: 1 }}>
              <Typography variant="body2" sx={{ fontWeight: 'medium', textTransform: 'capitalize' }}>
                {key.replace(/([A-Z])/g, ' $1').trim()}:
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ ml: 2 }}>
                {Array.isArray(value) ? value.join(', ') : value}
              </Typography>
            </Box>
          ))}
        </Box>
      );
    }

    return <Typography variant="body2">{String(content)}</Typography>;
  };

  // Don't show the button if we can't generate a report
  if (loading && !reportStatus) {
    return <CircularProgress size={24} />;
  }

  if (!reportStatus?.canGenerateReport) {
    return null;
  }

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      {/* Main Report Button */}
      {reportStatus.reportAvailable ? (
        <Tooltip title="Download your comprehensive astrology report">
          <Button
            variant="contained"
            color="secondary"
            startIcon={<DownloadIcon />}
            onClick={downloadExistingReport}
            disabled={loading}
            sx={{ 
              minWidth: 140,
              bgcolor: '#f59e0b',
              '&:hover': { bgcolor: '#d97706' }
            }}
          >
            {loading ? <CircularProgress size={20} /> : 'Download Report'}
          </Button>
        </Tooltip>
      ) : (
        <Tooltip title="Generate your personalized astrology report (2 tokens)">
          <Button
            variant="contained"
            color="primary"
            startIcon={generating ? <CircularProgress size={20} /> : <DescriptionIcon />}
            onClick={generateReport}
            disabled={generating || loading}
            sx={{ minWidth: 140 }}
          >
            {generating ? 'Generating...' : 'Generate Report'}
          </Button>
        </Tooltip>
      )}

      {/* Preview Button */}
      {!reportStatus.reportAvailable && (
        <Tooltip title="Preview report content (1 token)">
          <IconButton
            color="primary"
            onClick={showPreview}
            disabled={loading || generating}
            size="small"
          >
            <VisibilityIcon />
          </IconButton>
        </Tooltip>
      )}

      {/* Report Status Indicators */}
      {reportStatus.reportAvailable && (
        <Chip
          icon={<CheckCircleIcon />}
          label={`Generated ${new Date(reportStatus.reportGeneratedAt).toLocaleDateString()}`}
          color="success"
          variant="outlined"
          size="small"
        />
      )}

      {/* Error Display */}
      {error && (
        <Alert 
          severity="error" 
          onClose={() => setError(null)}
          sx={{ mt: 1, width: '100%' }}
        >
          {error}
        </Alert>
      )}

      {/* Preview Dialog */}
      <Dialog
        open={previewDialogOpen}
        onClose={() => setPreviewDialogOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: { minHeight: '70vh' }
        }}
      >
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            {agentIcons[agentType] || <PsychologyIcon />}
            <Box>
              <Typography variant="h6">
                Astrology Report Preview
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {sessionTitle} • {agentType} consultation
              </Typography>
            </Box>
          </Box>
        </DialogTitle>

        <DialogContent>
          {loading ? (
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 4 }}>
              <CircularProgress />
              <Typography variant="body2" sx={{ mt: 2 }}>
                Generating report preview...
              </Typography>
            </Box>
          ) : (
            <>
              <Alert severity="info" sx={{ mb: 2 }}>
                This is a preview of your comprehensive astrology report. 
                Click sections to expand and see detailed content.
              </Alert>
              {renderPreviewContent()}
            </>
          )}
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setPreviewDialogOpen(false)}>
            Close Preview
          </Button>
          <Button 
            variant="contained" 
            onClick={() => {
              setPreviewDialogOpen(false);
              generateReport();
            }}
            disabled={generating}
            startIcon={<DownloadIcon />}
          >
            Generate Full Report (2 tokens)
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ReportDownloadButton;