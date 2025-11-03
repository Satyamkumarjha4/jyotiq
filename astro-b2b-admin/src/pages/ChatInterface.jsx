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
  keyframes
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
  Work
} from '@mui/icons-material';
import { useUser } from '../contexts/UserContext';
import { cacheService } from '../services/cacheService';
import axios from 'axios';
import { API_BASE_URL } from '../config';
import { useNavigate } from 'react-router-dom';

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

// Markdown parsing utility
const parseMarkdown = (text) => {
  if (!text) return text;

  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/__(.*?)__/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/_(.*?)_/g, '<em>$1</em>')
    .replace(/`(.*?)`/g, '<code style="background-color: #f5f5f5; padding: 2px 4px; border-radius: 3px; font-family: monospace;">$1</code>')
    .replace(/\n/g, '<br>');
};

// Component to render markdown text
const MarkdownText = ({ children, ...props }) => {
  const parsedContent = parseMarkdown(children);

  return (
    <Typography
      {...props}
      dangerouslySetInnerHTML={{ __html: parsedContent }}
      sx={{
        ...props.sx,
        '& strong': { fontWeight: 'bold' },
        '& em': { fontStyle: 'italic' },
        '& code': {
          backgroundColor: '#f5f5f5',
          padding: '2px 4px',
          borderRadius: '3px',
          fontFamily: 'monospace',
          fontSize: '0.9em'
        }
      }}
    />
  );
};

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
  const messagesEndRef = useRef(null);
  const thinkingIntervalRef = useRef(null);
  const loaderIntervalRef = useRef(null);

  const [availableAgents, setAvailableAgents] = useState([
    { id: 'general', name: 'General Astrologer', icon: <PsychologyIcon />, color: 'primary', description: 'Comprehensive astrological guidance' },
    { id: 'marriage', name: 'Marriage Expert', icon: <LoveIcon />, color: 'secondary', description: 'Relationship and marriage insights' },
    { id: 'career', name: 'Career Advisor', icon: <CareerIcon />, color: 'success', description: 'Professional and career guidance' },
    { id: 'health', name: 'Health Consultant', icon: <HealthIcon />, color: 'error', description: 'Health and wellness insights' },
    { id: 'timing', name: 'Timing Specialist', icon: <ScheduleIcon />, color: 'warning', description: 'Auspicious timing and periods' }
  ]);

  const agentLoaderMessages = {
    general: [
      { text: "Consulting the cosmic energies...", icon: <PsychologyIcon /> },
      { text: "Reading your planetary positions...", icon: <StarIcon /> },
      { text: "Analyzing your birth chart wisdom...", icon: <MagicIcon /> },
      { text: "Interpreting celestial influences...", icon: <InsightsIcon /> }
    ],
    marriage: [
      { text: "Searching for your soulmate in the stars...", icon: <LoveIcon /> },
      { text: "Reading Venus for love predictions...", icon: <Favorite /> },
      { text: "Consulting the 7th house for marriage timing...", icon: <ScheduleIcon /> },
      { text: "Analyzing relationship compatibility...", icon: <PersonIcon /> }
    ],
    career: [
      { text: "Mapping your professional destiny...", icon: <CareerIcon /> },
      { text: "Consulting Mercury for career guidance...", icon: <TrendingUpIcon /> },
      { text: "Analyzing your 10th house for success...", icon: <Work /> },
      { text: "Calculating wealth and growth potential...", icon: <DataUsageIcon /> }
    ],
    health: [
      { text: "Scanning your vitality indicators...", icon: <HealthIcon /> },
      { text: "Reading planetary health influences...", icon: <PersonIcon /> },
      { text: "Consulting the 6th house for wellness...", icon: <MagicIcon /> },
      { text: "Analyzing body constitution patterns...", icon: <InsightsIcon /> }
    ],
    timing: [
      { text: "Calculating auspicious moments...", icon: <ScheduleIcon /> },
      { text: "Reading the cosmic clock for you...", icon: <TimelineIcon /> },
      { text: "Finding your perfect timing windows...", icon: <StarIcon /> },
      { text: "Consulting planetary transits...", icon: <RefreshIcon /> }
    ]
  };

  const suggestionQuestions = {
    general: [
      {
        question: "What does my birth chart reveal about my life purpose?",
        description: "Discover your soul's mission and life direction through planetary analysis",
        category: "Life Purpose",
        icon: <StarIcon />
      },
      {
        question: "What are my strengths according to my chart?",
        description: "Identify your natural talents and abilities from planetary positions",
        category: "Strengths",
        icon: <TrendingUpIcon />
      },
      {
        question: "What challenges should I be aware of?",
        description: "Understand potential obstacles and how to overcome them",
        category: "Challenges",
        icon: <InfoIcon />
      },
      {
        question: "What is my current dasha period indicating?",
        description: "Learn about your current planetary period and its effects",
        category: "Current Period",
        icon: <TimelineIcon />
      }
    ],
    marriage: [
      {
        question: "When will I get married?",
        description: "Timing predictions for marriage based on your chart",
        category: "Timing",
        icon: <ScheduleIcon />
      },
      {
        question: "What kind of spouse will I have?",
        description: "Characteristics and nature of your future life partner",
        category: "Partner Analysis",
        icon: <PersonIcon />
      },
      {
        question: "Will it be love or arranged marriage?",
        description: "Predictions about the nature of your marriage",
        category: "Marriage Type",
        icon: <LoveIcon />
      },
      {
        question: "How will be my married life?",
        description: "Overall happiness and harmony in married life",
        category: "Marital Happiness",
        icon: <Favorite />
      }
    ],
    career: [
      {
        question: "What career suits me best?",
        description: "Identify the most suitable profession based on your chart",
        category: "Career Choice",
        icon: <Work />
      },
      {
        question: "When will I get a job promotion?",
        description: "Timing for career advancement and growth",
        category: "Career Growth",
        icon: <TrendingUpIcon />
      },
      {
        question: "Should I change my job?",
        description: "Guidance on job changes and career transitions",
        category: "Job Change",
        icon: <EditIcon />
      },
      {
        question: "Is business or job better for me?",
        description: "Compare entrepreneurship vs employment for your chart",
        category: "Business vs Job",
        icon: <PsychologyIcon />
      }
    ],
    health: [
      {
        question: "What health issues should I be careful about?",
        description: "Potential health concerns indicated by your chart",
        category: "Health Risks",
        icon: <InfoIcon />
      },
      {
        question: "How is my health in the current period?",
        description: "Current health trends and planetary influences",
        category: "Current Health",
        icon: <HealthIcon />
      },
      {
        question: "What remedies can improve my health?",
        description: "Astrological remedies for better health and vitality",
        category: "Health Remedies",
        icon: <MagicIcon />
      },
      {
        question: "Which body parts need extra care?",
        description: "Specific body parts that require attention based on planets",
        category: "Body Care",
        icon: <PersonIcon />
      }
    ],
    timing: [
      {
        question: "When is the best time to start a new venture?",
        description: "Auspicious timing for new business or projects",
        category: "New Ventures",
        icon: <StarIcon />
      },
      {
        question: "What are my lucky periods this year?",
        description: "Most favorable times for important decisions",
        category: "Lucky Periods",
        icon: <TrendingUpIcon />
      },
      {
        question: "When will my difficult phase end?",
        description: "Timeline for challenging periods to conclude",
        category: "Difficult Phases",
        icon: <TimelineIcon />
      },
      {
        question: "What does my current dasha indicate?",
        description: "Detailed analysis of your current planetary period",
        category: "Current Dasha",
        icon: <ScheduleIcon />
      }
    ]
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    fetchUserSessions();
    fetchSessionAnalytics();
    fetchAvailableAgents();
  }, []);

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

      const [birthChart, dashaData, transitData] = await Promise.all([
        cacheService.getBirthChart(userId),
        cacheService.getDashaData(userId),
        cacheService.getTransitData(userId, latitude, longitude)
      ]);

      const userChart = {
        ascendant: birthChart?.ascendant,
        planetPositions: birthChart?.planets?.reduce((acc, planet) => {
          acc[planet.name] = {
            house: planet.house,
            sign: planet.sign,
            degree: planet.degree
          };
          return acc;
        }, {}),
        currentDasha: dashaData?.current_dasha?.mahadasha,
        currentTransit: transitData,
        currentAntardasha: dashaData?.current_dasha?.antardasha,
        houses: birthChart?.houses,
        location: { latitude, longitude }
      };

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
                          messageId: data.thinkingProcessId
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
              } else if (data.type === 'error') {
                throw new Error(data.content);
              }
            } catch (parseError) {
              console.error('Error parsing stream data:', parseError, 'Line:', line);
            }
          }
        }
      }

      setIsStreaming(false);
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

  const currentAgent = availableAgents.find(agent => agent.id === selectedAgent);

  const renderMessage = (message) => {
    const displayContent =
      message.role === 'assistant'
        ? (message.metadata?.processedResponse || message.content)
        : message.content;

    return (
      <Box
        key={message.id}
        sx={{
          display: 'flex',
          justifyContent: message.role === 'user' ? 'flex-end' : 'flex-start',
          mb: 2
        }}
      >
        <Card
          sx={{
            maxWidth: '85%',
            bgcolor: message.role === 'user' ? 'primary.main' : message.isError ? 'error.light' : 'grey.100',
            color: message.role === 'user' ? 'white' : 'text.primary'
          }}
        >
          <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
            {message.role === 'assistant' && (
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1, flexWrap: 'wrap', gap: 1 }}>
                <Avatar sx={{ width: 24, height: 24, bgcolor: `${currentAgent?.color}.main` }}>
                  {currentAgent?.icon}
                </Avatar>
                <Typography variant="caption">
                  {currentAgent?.name}
                </Typography>

                {message.metadata?.confidence && (
                  <Chip
                    label={`${message.metadata.confidence} confidence`}
                    size="small"
                    color={message.metadata.confidence === 'high' ? 'success' : 'warning'}
                  />
                )}

                <Box sx={{ ml: 'auto', display: 'flex', gap: 0.5 }}>
                  {message.role === 'assistant' && (
                    <Tooltip title="View AI thinking process">
                      <IconButton
                        size="small"
                        onClick={() => window.open(`/thinking-process/${message.metadata?.thinkingProcessId}`, '_blank')}
                        sx={{
                          color: 'secondary.main',
                          '&:hover': { bgcolor: 'secondary.light' }
                        }}
                      >
                        <TimelineIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  )}
                </Box>
              </Box>
            )}

            {message.role === 'assistant' ? (
              <MarkdownText variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>
                {displayContent}
              </MarkdownText>
            ) : (
              <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>
                {displayContent}
              </Typography>
            )}

            <Typography variant="caption" sx={{ opacity: 0.7, display: 'block', mt: 1 }}>
              {new Date(message.timestamp).toLocaleTimeString()}
            </Typography>
          </CardContent>
        </Card>
      </Box>
    );
  };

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
              Streaming your celestial wisdom...
            </Typography>
          </CardContent>
        </Card>
      </Box>
    );
  };

  return (
    <Box sx={{ height: 'calc(100vh - 120px)', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <Paper sx={{ p: 2, mb: 2 }}>
        <Grid container alignItems="center" spacing={2}>
          <Grid item>
            <Avatar sx={{ bgcolor: `${currentAgent?.color}.main` }}>
              {currentAgent?.icon}
            </Avatar>
          </Grid>
          <Grid item xs>
            <Typography variant="h6">
              {sessionTitle || `Chat with ${currentAgent?.name}`}
            </Typography>
            <Typography variant="body2" color="text.secondary" component="div">
              {currentAgent?.description}
              {sessionId && (
                <Chip
                  label={`Session: ${sessionId.slice(-6)}`}
                  size="small"
                  sx={{ ml: 1 }}
                />
              )}
            </Typography>
          </Grid>

          <Grid item>
            <FormControl size="small" sx={{ minWidth: 200 }}>
              <InputLabel>Select Agent</InputLabel>
              <Select
                value={selectedAgent}
                label="Select Agent"
                onChange={(e) => handleAgentChange(e.target.value)}
              >
                {availableAgents.map((agent) => (
                  <MenuItem key={agent.id} value={agent.id}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, width: '100%' }}>
                      <Avatar sx={{ width: 24, height: 24, bgcolor: `${agent.color}.main` }}>
                        {agent.icon}
                      </Avatar>
                      <Box sx={{ flexGrow: 1 }}>
                        <Typography variant="body2">{agent.name}</Typography>
                        {agent.frameworkCount > 0 && (
                          <Typography variant="caption" color="text.secondary">
                            {agent.frameworkCount} frameworks assigned
                          </Typography>
                        )}
                      </Box>
                    </Box>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Button
            onClick={() => setSessionsDialogOpen(true)}
            variant="outlined"
            color="primary"
            startIcon={
              <Badge
                badgeContent={sessionAnalytics?.activeSessions || 0}
                color="primary"
              >
                <HistoryIcon />
              </Badge>
            }
            sx={{
              textTransform: 'none',
              borderRadius: 2,
              px: 2,
              py: 1,
              fontWeight: 500,
              display: 'flex',
              alignItems: 'center',
              gap: 1,
            }}
          >
            History
          </Button>
        </Grid>
      </Paper>

      {/* Error Alert */}
      {error && (
        <Alert severity="error" onClose={() => setError(null)} sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {/* Messages Area */}
      <Paper sx={{ flexGrow: 1, overflow: 'auto', mb: 2 }}>
        {loading && messages.length === 0 && (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px' }}>
            <CircularProgress />
            <Typography variant="body2" sx={{ ml: 2 }}>
              Loading session...
            </Typography>
          </Box>
        )}

        {messages.map(renderMessage)}

        {isThinkingBeforeStream && renderThinkingLoader()}
        {isStreaming && renderStreamingLoader()}

        <div ref={messagesEndRef} />
      </Paper>

      {/* Suggestion Cards - Only show when no messages */}
      {messages.length === 0 && !loading && (
        <Paper sx={{ p: 3, mb: 2, overflow: 'auto' }}>
          <Box sx={{ mb: 3, textAlign: 'center' }}>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
              <QuestionAnswerIcon color="primary" />
              Ask {currentAgent?.name}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {currentAgent?.description} - Choose a question below or ask your own
            </Typography>
          </Box>

          <div style={{ display: 'flex', justifyContent: 'space-around', flexWrap: 'wrap', gap: '16px' }}>
            {suggestionQuestions[selectedAgent].map((suggestion, index) => (
              <Grid item xs={12} sm={6} md={6} key={index} size={12} style={{ flex: '1 1 300px', marginBottom: '16px' }}>
                <Card
                  sx={{
                    height: '100%',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease-in-out',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: 3,
                      bgcolor: 'primary.light',
                      color: 'white',
                      '& .MuiChip-root': {
                        bgcolor: 'rgba(255,255,255,0.2)',
                        color: 'white'
                      },
                      '& .MuiSvgIcon-root': {
                        color: 'white'
                      }
                    }
                  }}
                  onClick={() => handleSuggestionClick(suggestion)}
                >
                  <CardActionArea sx={{ height: '100%' }}>
                    <CardContent sx={{ p: 2, height: '100%', display: 'flex', flexDirection: 'column' }}>
                      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1, mb: 1 }}>
                        {suggestion.icon}
                        <Chip
                          label={suggestion.category}
                          size="small"
                          color="primary"
                          variant="outlined"
                        />
                      </Box>

                      <Typography variant="subtitle2" fontWeight="bold" gutterBottom sx={{ flexGrow: 1 }}>
                        {suggestion.question}
                      </Typography>

                      <Typography variant="caption" color="text.secondary" sx={{ mt: 'auto' }}>
                        {suggestion.description}
                      </Typography>

                      <Box sx={{ mt: 1, display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <TouchAppIcon fontSize="small" color="action" />
                        <Typography variant="caption" color="text.secondary">
                          Click to ask
                        </Typography>
                      </Box>
                    </CardContent>
                  </CardActionArea>
                </Card>
              </Grid>
            ))}
          </div>

          <Divider sx={{ my: 2 }} />

          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Or ask your own question about astrology, relationships, career, health, or timing
            </Typography>
          </Box>
        </Paper>
      )}

      {/* Input Area */}
      <Paper sx={{ p: 2 }}>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <TextField
            fullWidth
            multiline
            maxRows={3}
            placeholder={`Ask ${currentAgent?.name} about your astrology...`}
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={loading || thinking || isThinkingBeforeStream || isStreaming}
          />
          <IconButton
            color="primary"
            onClick={sendMessage}
            disabled={!inputMessage.trim() || loading || thinking || isThinkingBeforeStream || isStreaming}
            sx={{ alignSelf: 'flex-end' }}
          >
            <SendIcon />
          </IconButton>
        </Box>
      </Paper>

      {/* Sessions Dialog */}
      <Dialog
        open={sessionsDialogOpen}
        onClose={() => setSessionsDialogOpen(false)}
        maxWidth="lg"
        fullWidth
      >
        <DialogTitle>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            Your Chat Sessions
            <IconButton onClick={() => setSessionsDialogOpen(false)}>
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
                onClick={() => loadSession(session._id)}
                sx={{ border: 1, borderColor: 'grey.200', mb: 1, borderRadius: 1 }}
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
    </Box>
  );
};

export default ChatInterface;