// ChatInterface.jsx - Updated with card-based suggestion questions and enhanced loaders
import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Paper,
  TextField,
  IconButton,
  Typography,
  Card,
  CardContent,
  Chip,
  Avatar,
  Grid,
  Button,
  CircularProgress,
  Divider,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Alert,
  Collapse,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  ListItemButton,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  LinearProgress,
  Tooltip,
  Badge,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Skeleton,
  CardActionArea,
  CardActions,
  keyframes,
  Snackbar,
  Drawer,
  AppBar,
  Toolbar,
  Menu,
  MenuList,
  Popover
} from '@mui/material';
import {
  Send as SendIcon,
  Psychology as PsychologyIcon,
  Person as PersonIcon,
  AutoAwesome as MagicIcon,
  Schedule as ScheduleIcon,
  Favorite as LoveIcon,
  Work as CareerIcon,
  HealthAndSafety as HealthIcon,
  ExpandMore as ExpandMoreIcon,
  Visibility as VisibilityIcon,
  History as HistoryIcon,
  Edit as EditIcon,
  Archive as ArchiveIcon,
  Star as StarIcon,
  TrendingUp as TrendingUpIcon,
  Description as DescriptionIcon,
  Timeline as TimelineIcon,
  Insights as InsightsIcon,
  DataUsage as DataUsageIcon,
  Settings as SettingsIcon,
  Close as CloseIcon,
  Refresh as RefreshIcon,
  Info as InfoIcon,
  AccountTree as AccountTreeIcon,
  QuestionAnswer as QuestionAnswerIcon,
  TouchApp as TouchAppIcon,
  Favorite,
  Work,
  Menu as MenuIcon,
  Add as AddIcon,
  Delete as DeleteIcon,
  MoreVert as MoreVertIcon
} from '@mui/icons-material';
import { useUser } from '../contexts/UserContext';
import axios from 'axios';
import { API_BASE_URL } from '../config';
import { useNavigate } from 'react-router-dom';
import { tokenService } from '../services/tokenService';
import TokenDisplay from '../components/TokenDisplay';
import { astrologyService } from '../services/astrologyService';
import { agentLoaderMessages, suggestionQuestions } from '../components/chatinteface/ChatIntData';
import { renderMessage } from '../components/chatinteface/renderMessage';

// Icon mapping for dynamic agents
const iconMap = {
  'PsychologyIcon': <PsychologyIcon />,
  'LoveIcon': <LoveIcon />,
  'CareerIcon': <CareerIcon />,
  'HealthIcon': <HealthIcon />,
  'ScheduleIcon': <ScheduleIcon />,
  'StarIcon': <StarIcon />,
  'TrendingUpIcon': <TrendingUpIcon />,
  'MagicIcon': <MagicIcon />,
  'InsightsIcon': <InsightsIcon />
};

// Animation keyframes
const pulse = keyframes`
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.1); }
`;

const bounce = keyframes`
  0%, 20%, 50%, 80%, 100% { transform: translateY(0); }
  40% { transform: translateY(-10px); }
  60% { transform: translateY(-5px); }
`;

const fadeInOut = keyframes`
  0%, 100% { opacity: 0.7; }
  50% { opacity: 1; }
`;

const ChatInterface = () => {
  const { user } = useUser();
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const [thinking, setThinking] = useState(false);
  const [thinkingTime, setThinkingTime] = useState(0);
  const [selectedAgent, setSelectedAgent] = useState('general');
  const [sessionId, setSessionId] = useState(null);
  const [sessionTitle, setSessionTitle] = useState('');
  const [error, setError] = useState(null);
  const [showDetailedResponse, setShowDetailedResponse] = useState({});
  const [sessionsDialogOpen, setSessionsDialogOpen] = useState(false);
  const [chartDataDialogOpen, setChartDataDialogOpen] = useState(false);
  const [selectedMessageChartData, setSelectedMessageChartData] = useState(null);
  const [userSessions, setUserSessions] = useState([]);
  const [sessionsPagination, setSessionsPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalCount: 0
  });
  const [sessionsFilter, setSessionsFilter] = useState({
    status: 'active',
    agentType: 'all',
    search: ''
  });
  const [sessionAnalytics, setSessionAnalytics] = useState(null);
  const [processingSteps, setProcessingSteps] = useState({});
  const [chartDataCache, setChartDataCache] = useState({});
  const [isThinkingBeforeStream, setIsThinkingBeforeStream] = useState(false);
  const [currentLoaderMessage, setCurrentLoaderMessage] = useState(0);
  const [isStreaming, setIsStreaming] = useState(false);
  const [tokenData, setTokenData] = useState(null);
  const [tokenUpdateNotification, setTokenUpdateNotification] = useState(null);
  const [showTokenAlert, setShowTokenAlert] = useState(false);
  const messagesEndRef = useRef(null);
  const thinkingIntervalRef = useRef(null);
  const loaderIntervalRef = useRef(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  // Menu state for session options
  const [menuAnchorEl, setMenuAnchorEl] = useState(null);
  const [selectedSessionForMenu, setSelectedSessionForMenu] = useState(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [deletingSession, setDeletingSession] = useState(false);

  // Handle window resize for mobile responsiveness
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
      if (window.innerWidth > 768) {
        setSidebarOpen(true); // Auto-open sidebar on desktop
      }
    };

    // Set initial state
    handleResize();

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Toggle sidebar function
  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  // Close sidebar on mobile when loading a session
  const handleLoadSession = (sessionId) => {
    loadSession(sessionId);
    if (isMobile) {
      setSidebarOpen(false);
    }
  };

  const [availableAgents, setAvailableAgents] = useState([
    { id: 'general', name: 'General Astrologer', icon: <PsychologyIcon />, color: 'primary', description: 'Comprehensive astrological guidance' },
    { id: 'marriage', name: 'Marriage Expert', icon: <LoveIcon />, color: 'secondary', description: 'Relationship and marriage insights' },
    { id: 'career', name: 'Career Advisor', icon: <CareerIcon />, color: 'success', description: 'Professional and career guidance' },
    { id: 'health', name: 'Health Consultant', icon: <HealthIcon />, color: 'error', description: 'Health and wellness insights' },
    { id: 'timing', name: 'Timing Specialist', icon: <ScheduleIcon />, color: 'warning', description: 'Auspicious timing and periods' }
  ]);



  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Debug effect to monitor token changes
  useEffect(() => {
    if (tokenData) {
      console.log('ChatInterface: Token data changed:', tokenData);
    }
  }, [tokenData]);

  useEffect(() => {
    let unsubscribeToken = null;

    const setupTokenService = async () => {
      if (user) {
        unsubscribeToken = await initializeTokenService();
      }
    };

    fetchUserSessions();
    fetchSessionAnalytics();
    fetchAvailableAgents();
    setupTokenService();

    // Cleanup function
    return () => {
      if (unsubscribeToken) {
        unsubscribeToken();
      }
    };
  }, [user]);

  const initializeTokenService = async () => {
    try {
      await tokenService.initialize();
      const tokens = tokenService.getCachedTokenBalance();
      setTokenData(tokens);

      // Subscribe to token updates
      const unsubscribe = tokenService.subscribe((newTokenData) => {
        console.log('Token update received in ChatInterface:', newTokenData);
        setTokenData(newTokenData);

        // Show notification for token changes
        if (tokenData && newTokenData.balance !== tokenData.balance) {
          const change = newTokenData.balance - tokenData.balance;
          if (change < 0) {
            setTokenUpdateNotification({
              message: `${Math.abs(change)} token${Math.abs(change) > 1 ? 's' : ''} used`,
              severity: 'info'
            });
          } else if (change > 0) {
            setTokenUpdateNotification({
              message: `${change} token${change > 1 ? 's' : ''} `,
              severity: 'success'
            });
          }
          setShowTokenAlert(true);

          // Auto-hide notification after 3 seconds
          setTimeout(() => {
            setShowTokenAlert(false);
            setTokenUpdateNotification(null);
          }, 3000);
        }
      });

      return unsubscribe;
    } catch (error) {
      console.error('Failed to initialize token service:', error);
    }
  };

  const fetchAvailableAgents = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/agents/available`, {
        params: { includeFrameworks: true }
      });

      if (response.data.success && response.data.agents.length > 0) {
        const dynamicAgents = response.data.agents.map(agent => ({
          id: agent.name,
          name: agent.displayName,
          icon: iconMap[agent.icon] || <PsychologyIcon />,
          color: agent.color,
          description: agent.description,
          category: agent.category,
          frameworkCount: agent.assignedFrameworks?.length || 0,
          capabilities: agent.capabilities
        }));

        setAvailableAgents(dynamicAgents);

        // Update the first agent as selected if current selection doesn't exist
        const currentAgentExists = dynamicAgents.some(agent => agent.id === selectedAgent);
        if (!currentAgentExists && dynamicAgents.length > 0) {
          setSelectedAgent(dynamicAgents[0].id);
        }
      }
    } catch (error) {
      console.error('Error fetching available agents:', error);
      // Keep the default agents if API fails
    }
  };
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        // Tab is hidden - pause loader rotation
        if (loaderIntervalRef.current) {
          clearInterval(loaderIntervalRef.current);
        }
      } else {
        // Tab is visible - resume loader rotation
        if (isThinkingBeforeStream || isStreaming) {
          loaderIntervalRef.current = setInterval(() => {
            setCurrentLoaderMessage(prev => prev + 1);
          }, 2000);
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [isThinkingBeforeStream, isStreaming]);
  // Loader message rotation effect
  useEffect(() => {
    if (isThinkingBeforeStream || isStreaming) {
      loaderIntervalRef.current = setInterval(() => {
        setCurrentLoaderMessage(prev => prev + 1);
      }, 2000);
    } else {
      if (loaderIntervalRef.current) {
        clearInterval(loaderIntervalRef.current);
      }
    }

    return () => {
      if (loaderIntervalRef.current) {
        clearInterval(loaderIntervalRef.current);
      }
    };
  }, [isThinkingBeforeStream, isStreaming]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const getUserAstroContext = async () => {
    try {
      const userId = user?.id;
      const latitude = 28.6139;
      const longitude = 77.2090;

      console.log('[ChatInterface] Fetching astro context for user:', userId);

      const [birthChart] = await Promise.all([
        astrologyService.getBirthChart(userId),
        // astrologyService.getDashaData(userId),
        // astrologyService.getTransitData(userId, latitude, longitude)
      ]);

      // Extract the id
      const dashaKey = `astro_dasha_data_${userId}`;
      const dashaData = localStorage.getItem(dashaKey);
      console.log('[ChatInterface] Fetched birth chart:', birthChart);
      console.log('[ChatInterface] Fetched dasha data:', dashaData);
      const userChart = {
        ascendant: birthChart?.data?.ascendant ?? null,

        planetPositions: Array.isArray(birthChart?.data?.planets)
          ? birthChart.data.planets.reduce((acc, planet) => {
            acc[planet.name] = {
              house: planet.house ?? null,
              sign: planet.sign ?? null,
              degree: planet.position ?? null, // in your API it's "position", not "degree"
            };
            return acc;
          }, {})
          : {},

        currentDasha: {
          mahadasha: dashaData?.current_dasha?.mahadasha ?? null,
          antardasha: dashaData?.current_dasha?.antardasha ?? null,
          pratyantardasha: dashaData?.current_dasha?.pratyantardasha ?? null,
          startDate: dashaData?.current_dasha?.start_date ?? null,
          endDate: dashaData?.current_dasha?.end_date ?? null,
        },

        dashaList: Array.isArray(dashaData?.dasha_list) ? dashaData.dasha_list : [],

        houses: birthChart?.data?.houses ?? [],

        location: { latitude, longitude },
      };


      console.log('[ChatInterface] Compiled user astro context:', userChart);
      return userChart;
    } catch (error) {
      console.error('[ChatInterface] Error fetching astro context:', error);
      return null;
    }
  };

  const fetchUserSessions = async (page = 1, filters = sessionsFilter) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/chat/sessions`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('local_token')}`
        },
        params: {
          page,
          limit: 10,
          status: filters.status,
          agentType: filters.agentType !== 'all' ? filters.agentType : undefined,
          search: filters.search || undefined
        }
      });

      setUserSessions(response.data.sessions || []);
      setSessionsPagination(response.data.pagination || {});
    } catch (error) {
      console.error('Error fetching user sessions:', error);
    }
  };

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

  const loadSession = async (selectedSessionId) => {
    try {
      setLoading(true);

      const response = await axios.get(`${API_BASE_URL}/api/chat/session/${selectedSessionId}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('local_token')}`
        },
        params: { includeChartData: false }
      });

      const session = response.data.session;
      setSessionId(session._id);
      setSessionTitle(session.title);
      setSelectedAgent(session.agentType);
      console.log(session)
      const processedMessages = session.messages.map((msg, index) => ({
        ...msg,
        id: msg._id || `${selectedSessionId}-${index}`,
        chartDataSummary: msg.metadata?.chartDataSummary,
        hasTrace: Array.isArray(msg.metadata?.agentTrace) && msg.metadata.agentTrace.length > 0
      }));
      console.log('Processed messages:', processedMessages);
      setMessages(processedMessages);
      setSessionsDialogOpen(false);

      const steps = {};
      processedMessages.forEach(msg => {
        if (msg.metadata && msg.chartDataSummary) {
          steps[msg.id] = {
            frameworkUsed: msg.metadata.frameworkUsed?.title || msg.metadata.frameworkUsed,
            chartsAnalyzed: msg.chartDataSummary.totalCharts,
            confidence: msg.metadata.confidence,
            isOptimized: msg.chartDataSummary.isOptimized
          };
        }
      });
      setProcessingSteps(steps);

    } catch (error) {
      console.error('Error loading session:', error);
      setError('Failed to load session');
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async (messageText = inputMessage) => {
    if (!messageText.trim() || loading) return;

    // Check token balance before sending
    const currentTokens = tokenService.getCachedTokenBalance();
    if (!currentTokens.hasTokens) {
      setError('Insufficient tokens. Please purchase more tokens to continue.');
      setShowTokenAlert(true);
      setTokenUpdateNotification({
        message: 'No tokens remaining. Purchase tokens to continue.',
        severity: 'error'
      });
      return;
    }

    const userMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: messageText,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setLoading(true);
    setError(null);

    setIsThinkingBeforeStream(true);
    setCurrentLoaderMessage(0);

    const agentMessageId = `assistant-${Date.now()}`;

    try {
      const userChart = await getUserAstroContext();

      const response = await fetch(`${API_BASE_URL}/api/chat/message/stream`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('local_token')}`
        },
        body: JSON.stringify({
          message: messageText,
          astrouid: user?.id,
          sessionId: sessionId,
          agentType: selectedAgent,
          userChart: userChart,
          apitoken: localStorage.getItem('astro_token')
        })
      });

      if (!response.ok) {
        if (response.status === 402) {
          const errorData = await response.json();
          setError('Insufficient tokens. Please purchase more tokens to continue.');
          setShowTokenAlert(true);
          setTokenUpdateNotification({
            message: errorData.message || 'Insufficient tokens',
            severity: 'error'
          });
          return;
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      setIsThinkingBeforeStream(false);
      setIsStreaming(true);

      // Add placeholder message for streaming
      const agentMessagePlaceholder = {
        id: agentMessageId,
        role: 'assistant',
        content: '',
        timestamp: new Date(),
        agent: selectedAgent,
        metadata: {}
      };
      setMessages(prev => [...prev, agentMessagePlaceholder]);

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let currentMessageId = agentMessageId;
      let finalTokenInfo = null;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n\n');
        buffer = lines.pop();

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.substring(6));

              if (data.type === 'metadata') {
                setSessionId(data.sessionId);
                if (data.sessionTitle) setSessionTitle(data.sessionTitle);

                // Update message ID if provided
                if (data.thinkingProcessId) {
                  currentMessageId = data.thinkingProcessId;
                }

                // Store token info for later update
                if (data.tokenInfo) {
                  finalTokenInfo = data.tokenInfo;
                  console.log('Received metadata token info:', data.tokenInfo);
                }

                setMessages(prev => prev.map(msg =>
                  msg.id === agentMessageId
                    ? {
                      ...msg,
                      id: currentMessageId,
                      metadata: {
                        framework: data.frameworkUsed,
                        confidence: data.confidence,
                        rulesApplied: data.rulesApplied,
                        thinkingProcessId: data.thinkingProcessId,
                        sessionId: data.sessionId,
                        messageId: data.thinkingProcessId,
                        tokenInfo: data.tokenInfo
                      }
                    }
                    : msg
                ));
              } else if (data.type === 'chunk') {
                setMessages(prev => prev.map(msg => {
                  // Match by either original ID or updated ID
                  if (msg.id === agentMessageId || msg.id === currentMessageId) {
                    return { ...msg, content: msg.content + data.content };
                  }
                  return msg;
                }));
              } else if (data.type === 'complete') {
                // Handle completion with token info
                if (data.tokenInfo) {
                  finalTokenInfo = data.tokenInfo;
                  console.log('Received completion token info:', data.tokenInfo);
                }
              } else if (data.type === 'error') {
                throw new Error(data.content);
              }
            } catch (parseError) {
              console.error('Error parsing stream data:', parseError, 'Line:', line);
            }
          }
        }
      }

      // Update token balance after successful completion
      if (finalTokenInfo) {
        console.log('Updating token balance with:', finalTokenInfo);
        const updatedTokens = tokenService.updateTokenBalance(finalTokenInfo);

        // Force UI update
        setTokenData(updatedTokens);

        // Show token usage notification
        if (finalTokenInfo.tokensUsed) {
          setTokenUpdateNotification({
            message: `${finalTokenInfo.tokensUsed} token${finalTokenInfo.tokensUsed > 1 ? 's' : ''} used for this response`,
            severity: 'info'
          });
          setShowTokenAlert(true);

          // Auto-hide notification after 4 seconds
          setTimeout(() => {
            setShowTokenAlert(false);
            setTokenUpdateNotification(null);
          }, 4000);
        }
      } else {
        // Refresh token balance from server if no token info in response
        console.log('No token info in response, fetching from server...');
        try {
          const refreshedTokens = await tokenService.fetchTokenBalance();
          setTokenData(refreshedTokens);
        } catch (error) {
          console.error('Failed to refresh token balance:', error);
        }
      }

      setIsStreaming(false);

      // Force a token balance refresh after message completion
      setTimeout(async () => {
        try {
          console.log('Force refreshing token balance after response...');
          const refreshedTokens = await tokenService.fetchTokenBalance();
          setTokenData(refreshedTokens);
        } catch (error) {
          console.error('Failed to force refresh token balance:', error);
        }
      }, 1000);

      fetchUserSessions();

    } catch (error) {
      console.error('Error sending message or processing stream:', error);
      setError('Failed to get response. Please try again.');

      setIsThinkingBeforeStream(false);
      setIsStreaming(false);

      setMessages(prev => prev.map(msg =>
        msg.id === agentMessageId
          ? { ...msg, isError: true, content: 'I apologize, but I encountered an error. Please try asking your question again.' }
          : msg
      ));
    } finally {
      setLoading(false);
    }
  };

  const handleSuggestionClick = (suggestion) => {
    const questionText = typeof suggestion === 'string' ? suggestion : suggestion.question;
    sendMessage(questionText);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleAgentChange = (newAgent) => {
    setSelectedAgent(newAgent);
    setSessionId(null);
    setSessionTitle('');
    setMessages([]);
    setShowDetailedResponse({});
    setProcessingSteps({});
    setChartDataCache({});
    setCurrentLoaderMessage(0);
  };

  // Handle menu open for session options
  const handleMenuOpen = (event, session) => {
    event.stopPropagation(); // Prevent triggering the session load
    setMenuAnchorEl(event.currentTarget);
    setSelectedSessionForMenu(session);
    console.log('Selected session for menu:', session);
  };

  // Handle menu close
  const handleMenuClose = () => {
    setMenuAnchorEl(null);
    setSelectedSessionForMenu(null);
  };

  // Handle delete confirmation open
  const handleDeleteConfirmOpen = () => {
    setDeleteConfirmOpen(true);
    // handleMenuClose();
    console.log('Delete confirmation opened for session:', selectedSessionForMenu);
  };

  // Handle delete confirmation close
  const handleDeleteConfirmClose = () => {
    setDeleteConfirmOpen(false);
    setSelectedSessionForMenu(null);
    console.log('Delete confirmation closed', selectedSessionForMenu);
  };

  // Handle delete session
  const handleDeleteSession = async () => {
    console.log('Deleting session:', selectedSessionForMenu);
    if (!selectedSessionForMenu) return;

    setDeletingSession(true);
    console.log(user)
    try {
      const response = await axios.delete(
        `${API_BASE_URL}/api/chat/session/${selectedSessionForMenu._id}`,
        {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('local_token')}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.data.success) {
        // Remove the session from the local state
        setUserSessions(prev => prev.filter(s => s._id !== selectedSessionForMenu._id));

        // If the deleted session is the current one, reset the interface
        if (sessionId === selectedSessionForMenu._id) {
          setSessionId(null);
          setSessionTitle('');
          setMessages([]);
          setShowDetailedResponse({});
          setProcessingSteps({});
          setChartDataCache({});
        }

        // Update session analytics
        if (sessionAnalytics) {
          setSessionAnalytics(prev => ({
            ...prev,
            totalSessions: prev.totalSessions - 1,
            activeSessions: selectedSessionForMenu.status === 'active'
              ? prev.activeSessions - 1
              : prev.activeSessions
          }));
        }

        // Show success message
        setTokenUpdateNotification({
          message: 'Chat session deleted successfully',
          severity: 'success'
        });
        setShowTokenAlert(true);
        handleMenuClose();
        console.log('Session deleted:', response.data);
      }
    } catch (error) {
      console.error('Error deleting session:', error);

      let errorMessage = 'Failed to delete session';
      if (error.response?.data?.error) {
        errorMessage = error.response.data.error;
      }

      setError(errorMessage);

      // Show error notification
      setTokenUpdateNotification({
        message: errorMessage,
        severity: 'error'
      });
      setShowTokenAlert(true);
    } finally {
      setDeletingSession(false);
      handleDeleteConfirmClose();
    }
  };

  const currentAgent = availableAgents.find(agent => agent.id === selectedAgent);



  const renderThinkingLoader = () => {
    const messages = agentLoaderMessages[selectedAgent] || agentLoaderMessages.general;
    const currentMessage = messages[currentLoaderMessage % messages.length];

    return (
      <Box sx={{ display: 'flex', justifyContent: 'flex-start', mb: 2 }}>
        <Card sx={{
          bgcolor: 'grey.100',
          minWidth: 350,
          background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
          border: '1px solid #e0e0e0'
        }}>
          <CardContent sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
              <Avatar sx={{
                width: 32,
                height: 32,
                bgcolor: `${currentAgent?.color}.main`,
                animation: `${pulse} 1.5s ease-in-out infinite`
              }}>
                {currentAgent?.icon}
              </Avatar>
              <Typography variant="subtitle2" fontWeight="bold">
                {currentAgent?.name}
              </Typography>
            </Box>

            <Box sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 2,
              mb: 2,
              p: 2,
              bgcolor: 'rgba(255,255,255,0.7)',
              borderRadius: 2,
              border: '1px dashed #ccc'
            }}>
              <Box sx={{
                display: 'flex',
                alignItems: 'center',
                color: `${currentAgent?.color}.main`,
                animation: `${bounce} 1s ease-in-out infinite`
              }}>
                {currentMessage.icon}
              </Box>
              <Typography variant="body2" fontWeight="500" sx={{
                color: 'text.primary',
                animation: `${fadeInOut} 2s ease-in-out infinite`
              }}>
                {currentMessage.text}
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
              <Skeleton variant="text" width="85%" height={24} sx={{ borderRadius: 1 }} />
            </Box>
            <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
              <Skeleton variant="text" width="70%" height={24} sx={{ borderRadius: 1 }} />
            </Box>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Skeleton variant="text" width="95%" height={24} sx={{ borderRadius: 1 }} />
            </Box>

            <Typography variant="caption" color="text.secondary" sx={{
              display: 'block',
              mt: 2,
              textAlign: 'center',
              fontStyle: 'italic'
            }}>
              Preparing your personalized astrological insights...
            </Typography>
          </CardContent>
        </Card>
      </Box>
    );
  };

  const renderStreamingLoader = () => {
    const messages = agentLoaderMessages[selectedAgent] || agentLoaderMessages.general;
    const currentMessage = messages[currentLoaderMessage % messages.length];

    return (
      <Box sx={{ display: 'flex', justifyContent: 'flex-start', mb: 2 }}>
        <Card sx={{
          bgcolor: 'grey.50',
          minWidth: 300,
          background: 'linear-gradient(135deg, #e8f5e8 0%, #f0f8ff 100%)',
          border: '1px solid #c8e6c9'
        }}>
          <CardContent sx={{ p: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
              <Avatar sx={{
                width: 24,
                height: 24,
                bgcolor: `${currentAgent?.color}.main`,
                animation: `${pulse} 1s ease-in-out infinite`
              }}>
                {currentAgent?.icon}
              </Avatar>
              <Typography variant="caption">
                {currentAgent?.name}
              </Typography>
            </Box>

            <Box sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 2,
              mb: 1,
              p: 1,
              bgcolor: 'rgba(255,255,255,0.8)',
              borderRadius: 1
            }}>
              <Box sx={{
                display: 'flex',
                alignItems: 'center',
                color: `${currentAgent?.color}.main`,
                animation: `${bounce} 1.5s ease-in-out infinite`
              }}>
                <CircularProgress size={16} color="inherit" />
              </Box>
              <Typography variant="body2" fontWeight="400" sx={{
                color: 'text.primary',
                animation: `${fadeInOut} 2s ease-in-out infinite`
              }}>
                {currentMessage.text}
              </Typography>
            </Box>

            <Typography variant="caption" color="text.secondary" sx={{
              display: 'block',
              textAlign: 'center',
              fontStyle: 'italic'
            }}>
              Streaming your Celestial wisdom...
            </Typography>
          </CardContent>
        </Card>
      </Box>
    );
  };

  return (
    <Box sx={{ height: '100vh', display: 'flex', bgcolor: '#f8fafc' }}>
      {/* Sidebar */}
      <Drawer
        variant={isMobile ? "temporary" : "persistent"}
        open={sidebarOpen}
        onClose={toggleSidebar}
        anchor="left"
        sx={{
          width: sidebarOpen ? 320 : 0,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: 320,
            boxSizing: 'border-box',
            bgcolor: '#ffffff',
            borderRight: '1px solid #e5e7eb',
            overflow: 'hidden'
          },
        }}
      >
        {/* Sidebar Header */}
        <Box sx={{
          p: 3,
          borderBottom: '1px solid #e5e7eb',
          bgcolor: '#ffffff'
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
            <Typography variant="h6" fontWeight="600" color="text.primary">
              Chat History
            </Typography>
            <IconButton
              onClick={toggleSidebar}
              size="small"
              sx={{
                bgcolor: 'grey.100',
                '&:hover': { bgcolor: 'grey.200' }
              }}
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          </Box>

          <Button
            fullWidth
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => {
              handleAgentChange(selectedAgent);
              if (isMobile) setSidebarOpen(false);
            }}
            sx={{
              textTransform: 'none',
              borderRadius: 2,
              py: 1.5,
              bgcolor: 'primary.main',
              '&:hover': { bgcolor: 'primary.dark' }
            }}
          >
            New Chat
          </Button>
        </Box>

        {/* Sessions List */}
        <Box sx={{ flexGrow: 1, overflow: 'auto' }}>
          {sessionAnalytics && (
            <Box sx={{ p: 2, bgcolor: 'grey.50', borderBottom: '1px solid #e5e7eb' }}>
              <Typography variant="caption" color="text.secondary" fontWeight="500">
                RECENT ACTIVITY
              </Typography>
              {/* <Box sx={{ display: 'flex', gap: 2, mt: 1 }}>
                <Typography variant="body2" fontSize="0.75rem">
                  {sessionAnalytics.totalSessions} total
                </Typography>
                <Typography variant="body2" fontSize="0.75rem">
                  {sessionAnalytics.activeSessions} active
                </Typography>
              </Box> */}
            </Box>
          )}

          <List sx={{ p: 1 }}>
            {userSessions.slice(0, 20).map((session) => (
              <Box key={session._id} sx={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <ListItemButton
                  onClick={() => handleLoadSession(session._id)}
                  sx={{
                    borderRadius: 2,
                    mb: 0.5,
                    mx: 1,
                    py: 1.5,
                    px: 2,
                    flex: 1,
                    '&:hover': {
                      bgcolor: 'grey.100'
                    },
                    '&.Mui-selected': {
                      bgcolor: 'primary.50',
                      '&:hover': { bgcolor: 'primary.100' }
                    }
                  }}
                  selected={session._id === sessionId}
                >
                  <ListItemIcon sx={{ minWidth: 36 }}>
                    <Avatar sx={{
                      width: 28,
                      height: 28,
                      bgcolor: availableAgents.find(a => a.id === session.agentType)?.color + '.main' || 'primary.main'
                    }}>
                      {availableAgents.find(a => a.id === session.agentType)?.icon}
                    </Avatar>
                  </ListItemIcon>
                  <ListItemText
                    primary={
                      <Typography
                        variant="body2"
                        fontWeight="500"
                        sx={{
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                          pr: 1 // Add padding to prevent overlap with menu button
                        }}
                      >
                        {session.title}
                      </Typography>
                    }
                    secondary={
                      <Typography variant="caption" color="text.secondary">
                        {session.lastActiveFormatted}
                      </Typography>
                    }
                  />
                </ListItemButton>

                {/* Three dots menu button */}
                <IconButton
                  size="small"
                  onClick={(e) => handleMenuOpen(e, session)}
                  sx={{
                    position: 'absolute',
                    right: 8,
                    opacity: 0.7,
                    '&:hover': {
                      opacity: 1,
                      bgcolor: 'rgba(0, 0, 0, 0.04)'
                    }
                  }}
                >
                  <MoreVertIcon fontSize="small" />
                </IconButton>
              </Box>
            ))}
            {userSessions.length === 0 && (
              <Box sx={{ p: 3, textAlign: 'center' }}>
                <Typography variant="body2" color="text.secondary">
                  No chat history yet
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Start a conversation to see it here
                </Typography>
              </Box>
            )}
          </List>
        </Box>

        {/* Sidebar Footer with User Info */}
        <Box sx={{
          p: 2,
          borderTop: '1px solid #e5e7eb',
          bgcolor: '#f8fafc'
        }}>
          <TokenDisplay
            tokenData={tokenData}
            showRefresh={true}
            showPurchase={true}
            onPurchaseClick={() => navigate('/tokens')}
            onRefresh={async () => {
              try {
                const refreshedTokens = await tokenService.fetchTokenBalance();
                setTokenData(refreshedTokens);
              } catch (error) {
                console.error('Failed to refresh tokens:', error);
              }
            }}
          />
        </Box>
      </Drawer>

      {/* Main Chat Area */}
      <Box sx={{
        flexGrow: 1,
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        overflow: 'hidden'
      }}>
        {/* Top Header */}
        <AppBar
          position="static"
          elevation={0}
          sx={{
            bgcolor: '#ffffff',
            borderBottom: '1px solid #e5e7eb',
            color: 'text.primary',
            paddingTop: 2
          }}
        >
          <Toolbar sx={{ px: 3 }}>
            <IconButton
              edge="start"
              onClick={toggleSidebar}
              sx={{
                mr: 2,
                bgcolor: 'grey.100',
                '&:hover': { bgcolor: 'grey.200' }
              }}
            >
              <MenuIcon />
            </IconButton>

            <Avatar sx={{
              bgcolor: `${currentAgent?.color}.main`,
              width: 36,
              height: 36,
              mr: 2
            }}>
              {currentAgent?.icon}
            </Avatar>

            <Box sx={{ flexGrow: 1 }}>
              <Typography variant="h6" fontWeight="600">
                {currentAgent?.name}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {currentAgent?.description}
              </Typography>
            </Box>

            <FormControl size="small" sx={{ minWidth: 180, mr: 2 }}>
              <Select
                value={selectedAgent}
                onChange={(e) => handleAgentChange(e.target.value)}
                variant="outlined"
                sx={{
                  bgcolor: 'grey.50',
                  '& .MuiOutlinedInput-notchedOutline': {
                    border: '1px solid #e5e7eb'
                  }
                }}
              >
                {availableAgents.map((agent) => (
                  <MenuItem key={agent.id} value={agent.id}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, width: '100%' }}>
                      <Avatar sx={{ width: 20, height: 20, bgcolor: `${agent.color}.main` }}>
                        {agent.icon}
                      </Avatar>
                      <Typography variant="body2">{agent.name}</Typography>
                    </Box>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Toolbar>
        </AppBar>

        {/* Error Alert */}
        {error && (
          <Alert
            severity="error"
            onClose={() => setError(null)}
            sx={{
              m: 2,
              borderRadius: 2,
              border: '1px solid #fee2e2'
            }}
          >
            {error}
          </Alert>
        )}

        {/* Main Chat Content */}
        <Box sx={{
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden'
        }}>
          {/* Messages Container */}
          <Box sx={{
            flexGrow: 1,
            overflow: 'auto',
            px: 3,
            py: 2,
            bgcolor: '#f8fafc'
          }}>
            {loading && messages.length === 0 && (
              <Box sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                height: '200px'
              }}>
                <CircularProgress size={32} />
                <Typography variant="body2" sx={{ ml: 2 }}>
                  Loading session...
                </Typography>
              </Box>
            )}

            {/* Welcome/Suggestion Area - Only show when no messages */}
            {messages.length === 0 && !loading && (
              <Box sx={{
                maxWidth: '4xl',
                mx: 'auto',
                py: 8,
                px: 4
              }}>
                {/* Welcome Header */}
                <Box sx={{ textAlign: 'center', mb: 6 }}>
                  <Avatar sx={{
                    width: 80,
                    height: 80,
                    bgcolor: `${currentAgent?.color}.main`,
                    mx: 'auto',
                    mb: 3,
                    boxShadow: 3
                  }}>
                    {React.cloneElement(currentAgent?.icon, { sx: { fontSize: 40 } })}
                  </Avatar>
                  <Typography variant="h4" fontWeight="700" gutterBottom color="text.primary">
                    Ask {currentAgent?.name}
                  </Typography>
                  <Typography variant="h6" color="text.secondary" sx={{ maxWidth: 600, mx: 'auto' }}>
                    {currentAgent?.description}. Choose from popular questions below or ask your own.
                  </Typography>
                </Box>

                {/* Suggestion Cards Grid */}
                <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '10px' , marginBottom: '20px' }}>
                  {suggestionQuestions[selectedAgent].map((suggestion, index) => (
                    <Grid item xs={12} sm={6} lg={4} key={index} sx={{width: 400}}>
                      <Card
                        sx={{
                          height: '100%',
                          cursor: 'pointer',
                          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                          border: '1px solid #e5e7eb',
                          borderRadius: 3,
                          '&:hover': {
                            transform: 'translateY(-8px)',
                            boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
                            borderColor: `${currentAgent?.color}.main`,
                            '& .suggestion-icon': {
                              color: `${currentAgent?.color}.main`,
                              transform: 'scale(1.1)'
                            }
                          }
                        }}
                        onClick={() => handleSuggestionClick(suggestion)}
                      >
                        <CardActionArea sx={{ height: '100%', p: 3 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                            <Box
                              className="suggestion-icon"
                              sx={{
                                transition: 'all 0.3s ease',
                                color: 'text.secondary'
                              }}
                            >
                              {suggestion.icon}
                            </Box>
                            <Chip
                              label={suggestion.category}
                              size="small"
                              variant="outlined"
                              sx={{
                                borderColor: 'grey.300',
                                fontSize: '0.75rem'
                              }}
                            />
                          </Box>

                          <Typography
                            variant="h6"
                            fontWeight="600"
                            gutterBottom
                            sx={{
                              fontSize: '1.1rem',
                              lineHeight: 1.4,
                              mb: 2
                            }}
                          >
                            {suggestion.question}
                          </Typography>

                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{
                              lineHeight: 1.5,
                              mb: 2
                            }}
                          >
                            {suggestion.description}
                          </Typography>

                          <Box sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1,
                            color: 'text.secondary',
                            fontSize: '0.875rem'
                          }}>
                            <TouchAppIcon fontSize="small" />
                            <Typography variant="caption">
                              Click to ask
                            </Typography>
                          </Box>
                        </CardActionArea>
                      </Card>
                    </Grid>
                  ))}
                </div>

                {/* Custom Question Prompt */}
                <Box sx={{
                  textAlign: 'center',
                  p: 4,
                  bgcolor: 'white',
                  borderRadius: 3,
                  border: '1px solid #e5e7eb'
                }}>
                  <Typography variant="body1" color="text.secondary" gutterBottom>
                    💫 Or ask your own question about astrology, relationships, career, health, or timing
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    I'm here to provide personalized celestial wisdom just for you
                  </Typography>
                </Box>
              </Box>
            )}

            {/* Messages */}
            <Box sx={{ maxWidth: '4xl', mx: 'auto', width: '100%' }}>
              {messages.map(message => renderMessage(message, currentAgent))}

              {isThinkingBeforeStream && renderThinkingLoader()}
              {isStreaming && renderStreamingLoader()}

              <div ref={messagesEndRef} />
            </Box>
          </Box>

          {/* Input Area */}
          <Box sx={{
            borderTop: '1px solid #e5e7eb',
            bgcolor: 'white',
            px: 3,
            pt:3,
            pb:1
          }}>
            <Box sx={{ maxWidth: '4xl', mx: 'auto' }}>
              <Box sx={{
                display: 'flex',
                gap: 2,
                bgcolor: 'white',
                border: '2px solid #e5e7eb',
                borderRadius: 4,
                p: 1,
                '&:focus-within': {
                  borderColor: `${currentAgent?.color}.main`
                },
                transition: 'border-color 0.2s ease'
              }}>
                <TextField
                  fullWidth
                  multiline
                  maxRows={4}
                  placeholder={`Ask ${currentAgent?.name} about your astrology...`}
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  disabled={loading || thinking || isThinkingBeforeStream || isStreaming}
                  variant="standard"
                  InputProps={{
                    disableUnderline: true,
                    sx: {
                      p: 2,
                      fontSize: '1rem',
                      '& textarea': {
                        resize: 'none'
                      }
                    }
                  }}
                />
                <IconButton
                  color="primary"
                  onClick={sendMessage}
                  disabled={!inputMessage.trim() || loading || thinking || isThinkingBeforeStream || isStreaming}
                  sx={{
                    alignSelf: 'flex-end',
                    width: 48,
                    height: 48,
                    bgcolor: inputMessage.trim() ? `${currentAgent?.color}.main` : 'grey.200',
                    color: 'white',
                    '&:hover': {
                      bgcolor: inputMessage.trim() ? `${currentAgent?.color}.dark` : 'grey.300'
                    },
                    '&:disabled': {
                      bgcolor: 'grey.200',
                      color: 'grey.400'
                    },
                    transition: 'all 0.2s ease'
                  }}
                >
                  <SendIcon />
                </IconButton>
              </Box>

              {/* Input Footer */}
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{
                  display: 'block',
                  textAlign: 'center',
                  mt: 2
                }}
              >
                Press Enter to send, Shift+Enter for new line
              </Typography>
            </Box>
          </Box>
        </Box>
      </Box>

      {/* Session Options Menu */}
      <Menu
        anchorEl={menuAnchorEl}
        open={Boolean(menuAnchorEl)}
        onClose={handleMenuClose}
        PaperProps={{
          sx: {
            mt: 1,
            minWidth: 160,
            boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
            borderRadius: 2
          }
        }}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
        <MenuItem
          onClick={handleDeleteConfirmOpen}
          sx={{
            color: 'error.main',
            '&:hover': {
              bgcolor: 'error.50'
            },
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
            py: 1.5,
            px: 2
          }}
        >
          <DeleteIcon fontSize="small" />
          <Typography variant="body2">Delete chat</Typography>
        </MenuItem>
      </Menu>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteConfirmOpen}
        onClose={handleDeleteConfirmClose}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            p: 1
          }
        }}
      >
        <DialogTitle sx={{ pb: 2 }}>
          <Typography variant="h6" fontWeight="600">
            Delete Chat Session
          </Typography>
        </DialogTitle>

        <DialogContent sx={{ pb: 3 }}>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
            Are you sure you want to delete this chat session? This action cannot be undone.
          </Typography>

          {selectedSessionForMenu && (
            <Box sx={{
              p: 2,
              bgcolor: 'grey.50',
              borderRadius: 2,
              border: '1px solid #e5e7eb'
            }}>
              <Typography variant="body2" fontWeight="500" gutterBottom>
                {selectedSessionForMenu.title}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {selectedSessionForMenu.lastActiveFormatted}
              </Typography>
            </Box>
          )}

          <Alert severity="warning" sx={{ mt: 2, borderRadius: 2 }}>
            <Typography variant="body2">
              This will permanently delete the chat session and all associated data including messages, reports, and analysis.
            </Typography>
          </Alert>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button
            onClick={handleDeleteConfirmClose}
            variant="outlined"
            sx={{ borderRadius: 2 }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleDeleteSession}
            variant="contained"
            color="error"
            disabled={deletingSession}
            startIcon={deletingSession ? <CircularProgress size={16} /> : <DeleteIcon />}
            sx={{
              borderRadius: 2,
              minWidth: 100
            }}
          >
            {deletingSession ? 'Deleting...' : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Token Update Notification */}
      {tokenUpdateNotification && (
        <Snackbar
          open={showTokenAlert}
          autoHideDuration={4000}
          onClose={() => setShowTokenAlert(false)}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        >
          <Alert
            onClose={() => setShowTokenAlert(false)}
            severity={tokenUpdateNotification.severity}
            variant="filled"
            sx={{ display: 'flex', alignItems: 'center' }}
          >
            {tokenUpdateNotification.message}
          </Alert>
        </Snackbar>
      )}
    </Box>
  );
};

export default ChatInterface;