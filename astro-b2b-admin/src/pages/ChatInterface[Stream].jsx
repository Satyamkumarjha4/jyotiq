// This is the working file for streaming agent responses in the chat interface
// THIS FILE IS CURRENTLY NOT USED IN THE PROJECT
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
  Skeleton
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
  AccountTree as AccountTreeIcon // Using a more fitting icon for visualization
} from '@mui/icons-material';
import { useUser } from '../contexts/UserContext';
import { cacheService } from '../services/cacheService';
import axios from 'axios';
import { API_BASE_URL } from '../config';
// import Mermaid from 'react-mermaid2';
import { useNavigate } from 'react-router-dom';

// Markdown parsing utility
const parseMarkdown = (text) => {
  if (!text) return text;
  
  // Convert markdown to JSX elements
  return text
    // Bold text **text** or __text__
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/__(.*?)__/g, '<strong>$1</strong>')
    // Italic text *text* or _text_
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/_(.*?)_/g, '<em>$1</em>')
    // Code `code`
    .replace(/`(.*?)`/g, '<code style="background-color: #f5f5f5; padding: 2px 4px; border-radius: 3px; font-family: monospace;">$1</code>')
    // Line breaks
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
  const [chartDataCache, setChartDataCache] = useState({}); // Cache for chart data
  const [isThinkingBeforeStream, setIsThinkingBeforeStream] = useState(false); // New state for pre-stream thinking
  const messagesEndRef = useRef(null);
  const thinkingIntervalRef = useRef(null);

  const availableAgents = [
    { id: 'general', name: 'General Astrologer', icon: <PsychologyIcon />, color: 'primary' },
    { id: 'marriage', name: 'Marriage Expert', icon: <LoveIcon />, color: 'secondary' },
    { id: 'career', name: 'Career Advisor', icon: <CareerIcon />, color: 'success' },
    { id: 'health', name: 'Health Consultant', icon: <HealthIcon />, color: 'error' },
    { id: 'timing', name: 'Timing Specialist', icon: <ScheduleIcon />, color: 'warning' }
  ];

  const suggestionQuestions = {
    general: [
      "What does my birth chart reveal about my life purpose?",
      "What are my strengths according to my chart?",
      "What challenges should I be aware of?",
      "What is my current dasha period indicating?"
    ],
    marriage: [
      "When will I get married?",
      "What kind of spouse will I have?",
      "Will it be love or arranged marriage?",
      "How will be my married life?"
    ],
    career: [
      "What career suits me best?",
      "When will I get a job promotion?",
      "Should I change my job?",
      "Is business or job better for me?"
    ],
    health: [
      "What health issues should I be careful about?",
      "How is my health in the current period?",
      "What remedies can improve my health?",
      "Which body parts need extra care?"
    ],
    timing: [
      "When is the best time to start a new venture?",
      "What are my lucky periods this year?",
      "When will my difficult phase end?",
      "What does my current dasha indicate?"
    ]
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    fetchUserSessions();
    fetchSessionAnalytics();
  }, []);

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
      
      // Load session without chart data initially for faster loading
      const response = await axios.get(`${API_BASE_URL}/api/chat/session/${selectedSessionId}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('local_token')}`
        },
        params: { includeChartData: false } // Load without chart data for faster initial load
      });

      const session = response.data.session;
      setSessionId(session._id);
      setSessionTitle(session.title);
      setSelectedAgent(session.agentType);
      
      // Process messages and add chart data summaries
      const processedMessages = session.messages.map((msg, index) => ({
        ...msg,
        id: msg._id || `${selectedSessionId}-${index}`,
        chartDataSummary: msg.metadata?.chartDataSummary,
        // --- NEW: Check if trace data exists ---
        hasTrace: Array.isArray(msg.metadata?.agentTrace) && msg.metadata.agentTrace.length > 0
      }));
      
      setMessages(processedMessages);
      setSessionsDialogOpen(false);
      
      // Extract processing steps from message metadata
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

  const loadMessageChartData = async (sessionId, messageIndex, chartType = null) => {
    try {
      const cacheKey = `${sessionId}-${messageIndex}`;
      
      // Check cache first
      if (chartDataCache[cacheKey] && !chartType) {
        return chartDataCache[cacheKey];
      }

      let chartData;
      if (chartType) {
        // Load specific chart type
        const response = await axios.get(
          `${API_BASE_URL}/api/chat/message/${sessionId}/${messageIndex}/chart/${chartType}`,
          {
            headers: {
              'Authorization': `Bearer ${localStorage.getItem('local_token')}`
            }
          }
        );
        chartData = { [chartType]: response.data.data };
      } else {
        // Load all available charts for this message
        const response = await axios.get(
          `${API_BASE_URL}/api/chat/message/${sessionId}/${messageIndex}/charts`,
          {
            headers: {
              'Authorization': `Bearer ${localStorage.getItem('local_token')}`
            }
          }
        );
        chartData = response.data.availableCharts;
      }

      // Cache the result
      setChartDataCache(prev => ({
        ...prev,
        [cacheKey]: chartData
      }));

      return chartData;
    } catch (error) {
      console.error('Error loading chart data:', error);
      return null;
    }
  };

  const showChartDataDialog = async (message) => {
    if (!message.chartDataSummary || !message.chartDataSummary.chartsAvailable.length) {
      setError('No chart data available for this message');
      return;
    }

    try {
      setLoading(true);
      const messageIndex = messages.findIndex(m => m.id === message.id);
      const chartData = await loadMessageChartData(sessionId, messageIndex);
      
      setSelectedMessageChartData({
        message,
        chartData,
        messageIndex
      });
      setChartDataDialogOpen(true);
    } catch (error) {
      setError('Failed to load chart data');
    } finally {
      setLoading(false);
    }
  };

  const showThinkingProcess = (message) => {
    if (message.metadata?.thinkingProcessId) {
      // Open thinking process viewer in new tab
      window.open(`/thinking-process/${message.metadata.thinkingProcessId}`, '_blank');
    } else {
      // Fallback: try to find by message ID pattern
      const messageId = message.id;
      window.open(`/thinking-process/${messageId}`, '_blank');
    }
  };
  
  const sendMessage = async () => {
    if (!inputMessage.trim() || loading) return;

    const userMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: inputMessage,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setLoading(true);
    setError(null);
    
    // Show thinking loader before starting the stream
    setIsThinkingBeforeStream(true);

    // Prepare a placeholder for the agent's response
    const agentMessageId = `assistant-${Date.now()}`;
    const agentMessagePlaceholder = {
      id: agentMessageId,
      role: 'assistant',
      content: '', // Start with empty content
      timestamp: new Date(),
      agent: selectedAgent,
      metadata: {},
      chartDataSummary: null
    };

    try {
      const userChart = await getUserAstroContext();

      const response = await fetch(`${API_BASE_URL}/api/chat/message/stream`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('local_token')}`
        },
        body: JSON.stringify({
          message: inputMessage,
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

      // Hide thinking loader and add the agent message placeholder
      setIsThinkingBeforeStream(false);
      setMessages(prev => [...prev, agentMessagePlaceholder]);

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n\n');
        
        // The last line might be incomplete, so keep it in the buffer
        buffer = lines.pop(); 

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = JSON.parse(line.substring(6));

            if (data.type === 'metadata') {
              // First payload is metadata, update session and message details
              setSessionId(data.sessionId);
              if (data.sessionTitle) setSessionTitle(data.sessionTitle);
              
              setMessages(prev => prev.map(msg => 
                msg.id === agentMessageId 
                ? { ...msg, 
                    metadata: { 
                      framework: data.frameworkUsed, 
                      confidence: data.confidence,
                      rulesApplied: data.rulesApplied,
                      thinkingProcessId: data.thinkingProcessId // Store thinking process ID
                    } 
                  } 
                : msg
              ));
              
            } else if (data.type === 'chunk') {
              // Subsequent payloads are text chunks, append them
              setMessages(prev => prev.map(msg => 
                msg.id === agentMessageId 
                ? { ...msg, content: msg.content + data.content } 
                : msg
              ));

            } else if (data.type === 'error') {
                throw new Error(data.content);
            }
          }
        }
      }

      // Refresh sessions list in the background after streaming is complete
      fetchUserSessions();

    } catch (error) {
      console.error('Error sending message or processing stream:', error);
      setError('Failed to get response. Please try again.');
      
      // Hide thinking loader if there was an error
      setIsThinkingBeforeStream(false);
      
      setMessages(prev => prev.map(msg => 
        msg.id === agentMessageId 
        ? { ...msg, isError: true, content: 'I apologize, but I encountered an error. Please try asking your question again.' } 
        : msg
      ));
    } finally {
      setLoading(false);
    }
  };

  const toggleDetailedResponse = async (message) => {
    const messageId = message.id;
    const isCurrentlyDetailed = showDetailedResponse[messageId];
    
    if (!isCurrentlyDetailed && !message.metadata?.detailedResponse) {
      // Need to fetch detailed response
      try {
        const messageIndex = messages.findIndex(m => m.id === messageId);
        const response = await axios.get(
          `${API_BASE_URL}/api/chat/message/${sessionId}/${messageIndex}/detailed`,
          {
            headers: {
              'Authorization': `Bearer ${localStorage.getItem('local_token')}`
            }
          }
        );
        
        // Update the message with detailed response
        setMessages(prev => prev.map(msg => 
          msg.id === messageId 
            ? { 
                ...msg, 
                metadata: { 
                  ...msg.metadata, 
                  detailedResponse: response.data.message.content 
                } 
              }
            : msg
        ));
      } catch (error) {
        console.error('Error fetching detailed response:', error);
        setError('Failed to load detailed response');
        return;
      }
    }
    
    setShowDetailedResponse(prev => ({
      ...prev,
      [messageId]: !prev[messageId]
    }));
  };

  const handleSuggestionClick = (suggestion) => {
    setInputMessage(suggestion);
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
  };

  const handleSessionsFilterChange = (newFilters) => {
    setSessionsFilter(newFilters);
    fetchUserSessions(1, newFilters);
  };

  const currentAgent = availableAgents.find(agent => agent.id === selectedAgent);

  const renderChartDataSummary = (chartDataSummary) => {
    if (!chartDataSummary || !chartDataSummary.chartsAvailable?.length) return null;

    return (
      <Box sx={{ mt: 1 }}>
        <Chip
          icon={<DataUsageIcon />}
          label={`${chartDataSummary.totalCharts} charts analyzed`}
          size="small"
          color="info"
          variant={chartDataSummary.isOptimized ? "filled" : "outlined"}
        />
        <Tooltip title={chartDataSummary.chartsAvailable.join(', ')}>
          <Typography variant="caption" sx={{ display: 'block', mt: 0.5, opacity: 0.7 }}>
            Charts: {chartDataSummary.chartsAvailable.slice(0, 3).join(', ')}
            {chartDataSummary.chartsAvailable.length > 3 && ` +${chartDataSummary.chartsAvailable.length - 3} more`}
          </Typography>
        </Tooltip>
      </Box>
    );
  };

  const renderMessage = (message) => {
    const isDetailed = showDetailedResponse[message.id];
    const hasDetailedResponse = message.metadata?.detailedResponse;
    const processingStep = processingSteps[message.id];

    // Use processedResponse for assistant messages by default (unless showing detailed)
    const displayContent =
      message.role === 'assistant'
        ? (isDetailed && hasDetailedResponse
            ? message.metadata.detailedResponse
            : message.metadata?.processedResponse || message.content)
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

                {processingStep && (
                  <Tooltip title={`Framework: ${processingStep.frameworkUsed}, Charts: ${processingStep.chartsAnalyzed}${processingStep.isOptimized ? ' (Optimized)' : ''}`}>
                    <Chip 
                      icon={<TrendingUpIcon />}
                      label={`${processingStep.chartsAnalyzed} charts`} 
                      size="small"
                      color="info"
                      variant={processingStep.isOptimized ? "filled" : "outlined"}
                    />
                  </Tooltip>
                )}

                <Box sx={{ ml: 'auto', display: 'flex', gap: 0.5 }}>
                  {/* Thinking Process Button - New Addition */}
                  {message.role === 'assistant' && (
                    <Tooltip title="View AI thinking process">
                      <IconButton
                        size="small"
                        onClick={() => showThinkingProcess(message)}
                        sx={{ 
                          color: 'secondary.main',
                          '&:hover': { bgcolor: 'secondary.light' }
                        }}
                      >
                        <TimelineIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  )}
                  
                  {message.chartDataSummary && (
                    <Tooltip title="View chart data">
                      <IconButton
                        size="small"
                        onClick={() => showChartDataDialog(message)}
                      >
                        <InsightsIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  )}
                  
                  {(hasDetailedResponse || message.metadata) && (
                    <Tooltip title={isDetailed ? "Show summary" : "Show detailed analysis"}>
                      <IconButton
                        size="small"
                        onClick={() => toggleDetailedResponse(message)}
                      >
                        <VisibilityIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  )}
                </Box>
              </Box>
            )}
            
            {/* Use MarkdownText component for assistant messages */}
            {message.role === 'assistant' ? (
              <MarkdownText variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>
                {displayContent}
              </MarkdownText>
            ) : (
              <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>
                {displayContent}
              </Typography>
            )}

            {message.chartDataSummary && renderChartDataSummary(message.chartDataSummary)}

            {message.metadata?.framework && !isDetailed && (
              <Typography variant="caption" sx={{ display: 'block', mt: 1, opacity: 0.8 }}>
                Framework: {message.metadata.framework}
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

  const renderThinkingLoader = () => (
    <Box sx={{ display: 'flex', justifyContent: 'flex-start', mb: 2 }}>
      <Card sx={{ bgcolor: 'grey.100', minWidth: 300 }}>
        <CardContent sx={{ p: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
            <Avatar sx={{ width: 24, height: 24, bgcolor: `${currentAgent?.color}.main` }}>
              {currentAgent?.icon}
            </Avatar>
            <Typography variant="caption">
              {currentAgent?.name}
            </Typography>
          </Box>
          
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
            <CircularProgress size={20} />
            <Typography variant="body2">
              Analyzing your chart and preparing response...
            </Typography>
          </Box>
          
          <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
            <Skeleton variant="text" width="80%" height={20} />
          </Box>
          <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
            <Skeleton variant="text" width="60%" height={20} />
          </Box>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Skeleton variant="text" width="90%" height={20} />
          </Box>
          
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
            This may take a few moments as we consult your birth chart...
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );

  const renderSessionsDialog = () => (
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
        {/* Filters */}
        <Box sx={{ mb: 2, display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Status</InputLabel>
            <Select
              value={sessionsFilter.status}
              label="Status"
              onChange={(e) => handleSessionsFilterChange({ ...sessionsFilter, status: e.target.value })}
            >
              <MenuItem value="active">Active</MenuItem>
              <MenuItem value="archived">Archived</MenuItem>
              <MenuItem value="ended">Ended</MenuItem>
              <MenuItem value="all">All</MenuItem>
            </Select>
          </FormControl>
          
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel>Agent Type</InputLabel>
            <Select
              value={sessionsFilter.agentType}
              label="Agent Type"
              onChange={(e) => handleSessionsFilterChange({ ...sessionsFilter, agentType: e.target.value })}
            >
              <MenuItem value="all">All</MenuItem>
              {availableAgents.map(agent => (
                <MenuItem key={agent.id} value={agent.id}>{agent.name}</MenuItem>
              ))}
            </Select>
          </FormControl>
          
          <TextField
            size="small"
            placeholder="Search sessions..."
            value={sessionsFilter.search}
            onChange={(e) => handleSessionsFilterChange({ ...sessionsFilter, search: e.target.value })}
            sx={{ minWidth: 200 }}
          />
          
          <IconButton onClick={() => fetchUserSessions()}>
            <RefreshIcon />
          </IconButton>
        </Box>

        {/* Analytics Summary */}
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
                {session.hasFrameworkAnalysis && (
                  <StarIcon color="primary" fontSize="small" />
                )}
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

        {/* Pagination */}
        {sessionsPagination.totalPages > 1 && (
          <TablePagination
            component="div"
            count={sessionsPagination.totalCount}
            page={sessionsPagination.currentPage - 1}
            onPageChange={(event, newPage) => fetchUserSessions(newPage + 1)}
            rowsPerPage={10}
            rowsPerPageOptions={[10]}
          />
        )}
      </DialogContent>
    </Dialog>
  );

  const renderChartDataDialog = () => (
    <Dialog
      open={chartDataDialogOpen}
      onClose={() => setChartDataDialogOpen(false)}
      maxWidth="md"
      fullWidth
    >
      <DialogTitle>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          Chart Data Analysis
          <IconButton onClick={() => setChartDataDialogOpen(false)}>
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>
      <DialogContent>
        {selectedMessageChartData && (
          <Box>
            <Typography variant="subtitle2" gutterBottom>
              Available Charts ({selectedMessageChartData.message.chartDataSummary?.totalCharts || 0})
            </Typography>
            
            {selectedMessageChartData.chartData && Array.isArray(selectedMessageChartData.chartData) ? (
              <List>
                {selectedMessageChartData.chartData.map((chart, index) => (
                  <ListItem key={index} divider>
                    <ListItemIcon>
                      <DescriptionIcon color={chart.isOptimized ? "primary" : "action"} />
                    </ListItemIcon>
                    <ListItemText
                      primary={chart.label}
                      secondary={
                        <Box>
                          <Typography variant="caption" component="div">
                            Chart Type: {chart.chartType}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {chart.isOptimized ? 'Optimized data' : 'Full data'} • Fetched: {new Date(chart.fetchedAt).toLocaleTimeString()}
                          </Typography>
                        </Box>
                      }
                    />
                    <Chip 
                      size="small" 
                      label={chart.hasData ? 'Available' : 'No data'} 
                      color={chart.hasData ? 'success' : 'default'}
                    />
                  </ListItem>
                ))}
              </List>
            ) : (
              <Typography variant="body2" color="text.secondary">
                Loading chart data...
              </Typography>
            )}
          </Box>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={() => setChartDataDialogOpen(false)}>Close</Button>
      </DialogActions>
    </Dialog>
  );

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
            <Typography variant="body2" color="text.secondary">
              AI-powered Vedic astrology consultation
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
            <Badge 
              badgeContent={sessionAnalytics?.activeSessions || 0} 
              color="primary"
            >
              <IconButton onClick={() => setSessionsDialogOpen(true)}>
                <HistoryIcon />
              </IconButton>
            </Badge>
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
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      {agent.icon}
                      {agent.name}
                    </Box>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </Paper>

      {/* Error Alert */}
      {error && (
        <Alert severity="error" onClose={() => setError(null)} sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {/* Messages Area */}
      <Paper sx={{ flexGrow: 1, p: 2, overflow: 'auto', mb: 2 }}>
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
        
        {thinking && (
          <Box sx={{ display: 'flex', justifyContent: 'flex-start', mb: 2 }}>
            <Card sx={{ bgcolor: 'grey.100', minWidth: 300 }}>
              <CardContent sx={{ p: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
                  <CircularProgress size={20} />
                  <Typography variant="body2">
                    {currentAgent?.name} is thinking...
                  </Typography>
                </Box>
                <LinearProgress 
                  variant="determinate" 
                  value={(thinkingTime / 8) * 100} 
                  sx={{ mb: 1 }}
                />
                <Typography variant="caption" color="text.secondary">
                  Analyzing your chart and finding relevant frameworks... {thinkingTime.toFixed(1)}s
                </Typography>
              </CardContent>
            </Card>
          </Box>
        )}
        
        <div ref={messagesEndRef} />
      </Paper>

      {/* Suggestions */}
      {messages.length === 0 && !loading && (
        <Paper sx={{ p: 2, mb: 2 }}>
          <Typography variant="subtitle2" gutterBottom>
            Suggested Questions for {currentAgent?.name}:
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {(suggestionQuestions[selectedAgent] || suggestionQuestions.general).map((suggestion, index) => (
              <Chip
                key={index}
                label={suggestion}
                variant="outlined"
                clickable
                onClick={() => handleSuggestionClick(suggestion)}
                size="small"
                sx={{ '&:hover': { bgcolor: 'primary.light', color: 'white' } }}
              />
            ))}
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
            disabled={loading || thinking || isThinkingBeforeStream}
          />
          <IconButton
            color="primary"
            onClick={sendMessage}
            disabled={!inputMessage.trim() || loading || thinking || isThinkingBeforeStream}
            sx={{ alignSelf: 'flex-end' }}
          >
            <SendIcon />
          </IconButton>
        </Box>
      </Paper>

      {/* Sessions Dialog */}
      {renderSessionsDialog()}

      {/* Chart Data Dialog */}
      {renderChartDataDialog()}
    </Box>
  );
};

export default ChatInterface;