// AdminChatInterface.jsx - B2B admin chat interface for testing frameworks
import React, { useState, useEffect, useRef } from 'react';
import {
    Box,
    Paper,
    Typography,
    TextField,
    Button,
    Card,
    CardContent,
    Grid,
    Chip,
    IconButton,
    Menu,
    MenuItem,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Alert,
    CircularProgress,
    List,
    ListItem,
    ListItemText,
    ListItemIcon,
    Divider,
    Select,
    FormControl,
    InputLabel,
    Switch,
    FormControlLabel,
    Accordion,
    AccordionSummary,
    AccordionDetails,
    Tooltip
} from '@mui/material';
import {
    Send,
    Psychology,
    Settings,
    Visibility,
    Delete,
    ExpandMore,
    Timeline,
    PlayArrow,
    Stop,
    Refresh,
    Download,
    Upload,
    BugReport,
    CheckCircle,
    Warning,
    Info
} from '@mui/icons-material';
import planService from '../services/planService';
import api from '../services/api';

const AdminChatInterface = () => {
    const [messages, setMessages] = useState([]);
    const [inputMessage, setInputMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const [planInfo, setPlanInfo] = useState(null);

    // Testing configuration
    const [testConfig, setTestConfig] = useState({
        selectedFramework: '',
        selectedAgent: 'general',
        debugMode: true,
        showRuleApplication: true,
        simulateRealUser: false,
        logLevel: 'detailed'
    });

    // Available frameworks and agents
    const [frameworks, setFrameworks] = useState([]);
    const [agents, setAgents] = useState([]);

    // Debug and testing state
    const [debugLog, setDebugLog] = useState([]);
    const [ruleApplications, setRuleApplications] = useState([]);
    const [settingsDialogOpen, setSettingsDialogOpen] = useState(false);
    const [thinkingProcessDialogOpen, setThinkingProcessDialogOpen] = useState(false);
    const [currentThinkingProcess, setCurrentThinkingProcess] = useState(null);

    const messagesEndRef = useRef(null);

    // Sample test queries
    const testQueries = [
        "When will I get married? I was born on 15th July 1992 at 10:30 AM in Mumbai.",
        "What does my birth chart say about my career prospects?",
        "I'm facing relationship issues. Can you help me understand why?",
        "When is the best time to start a new business venture?",
        "What are my health indicators according to astrology?"
    ];

    useEffect(() => {
        initializeAdminChat();
    }, []);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const initializeAdminChat = async () => {
        try {
            // Load plan info
            const plan = await planService.getCurrentPlan();
            setPlanInfo(plan.planInfo);

            // Load frameworks and agents
            const [frameworksResponse, agentsResponse] = await Promise.all([
                api.get('/api/frameworks'),
                api.get('/api/agents/all')
            ]);

            setFrameworks(frameworksResponse.data.frameworks || frameworksResponse.data);
            setAgents(agentsResponse.data.agents || [
                { id: 'general', name: 'General Astrologer' },
                { id: 'marriage', name: 'Marriage Expert' },
                { id: 'career', name: 'Career Advisor' }
            ]);

            // Add welcome message
            addSystemMessage('Admin Chat Interface initialized. You can test frameworks and analyze rule applications in real-time.');

        } catch (error) {
            console.error('Error initializing admin chat:', error);
            addSystemMessage('Error initializing admin chat. Some features may not work correctly.', 'error');
        }
    };

    const addSystemMessage = (content, type = 'info') => {
        const systemMessage = {
            id: Date.now(),
            type: 'system',
            content,
            timestamp: new Date(),
            messageType: type
        };

        setMessages(prev => [...prev, systemMessage]);
    };

    const addDebugLog = (entry) => {
        setDebugLog(prev => [...prev, {
            id: Date.now(),
            timestamp: new Date(),
            ...entry
        }]);
    };

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const sendTestMessage = async (messageText = inputMessage) => {
        if (!messageText.trim()) return;

        const userMessage = {
            id: Date.now(),
            type: 'user',
            content: messageText,
            timestamp: new Date()
        };

        setMessages(prev => [...prev, userMessage]);
        setInputMessage('');
        setLoading(true);

        // Add debug logging
        if (testConfig.debugMode) {
            addDebugLog({
                level: 'info',
                message: `Sending message with framework: ${testConfig.selectedFramework || 'auto'}`,
                data: { query: messageText, config: testConfig }
            });
        }

        try {
            // Simulate API call with test configuration
            const testResponse = await simulateFrameworkTest(messageText);

            const botMessage = {
                id: Date.now() + 1,
                type: 'bot',
                content: testResponse.response,
                timestamp: new Date(),
                metadata: {
                    frameworkUsed: testResponse.frameworkUsed,
                    rulesApplied: testResponse.rulesApplied,
                    confidence: testResponse.confidence,
                    processingTime: testResponse.processingTime,
                    planUsed: planInfo?.currentPlan
                },
                thinkingProcess: testResponse.thinkingProcess
            };

            setMessages(prev => [...prev, botMessage]);

            if (testConfig.showRuleApplication) {
                setRuleApplications(prev => [...prev, ...testResponse.rulesApplied]);
            }

        } catch (error) {
            console.error('Error sending test message:', error);
            addSystemMessage('Error processing test message. Please check your configuration.', 'error');

            if (testConfig.debugMode) {
                addDebugLog({
                    level: 'error',
                    message: 'Failed to process test message',
                    data: { error: error.message }
                });
            }
        } finally {
            setLoading(false);
        }
    };

    const simulateFrameworkTest = async (query) => {
        // Simulate framework processing based on current plan
        const selectedFramework = frameworks.find(f => f._id === testConfig.selectedFramework) ||
            frameworks[0] ||
            { title: 'Default Framework', category: 'General' };

        // Simulate processing time
        const processingTime = Math.random() * 3000 + 1000;
        await new Promise(resolve => setTimeout(resolve, processingTime));

        // Generate fake response based on plan
        const response = generatePlanBasedResponse(query, selectedFramework);

        return {
            response: response.text,
            frameworkUsed: selectedFramework.title,
            rulesApplied: response.rulesApplied,
            confidence: Math.floor(Math.random() * 20) + 80,
            processingTime: `${(processingTime / 1000).toFixed(1)}s`,
            thinkingProcess: response.thinkingProcess
        };
    };

    const generatePlanBasedResponse = (query, framework) => {
        const planLevel = planInfo?.currentPlan || 'A';

        const baseResponse = {
            A: "Based on traditional astrological principles and your query, here's what the analysis reveals...",
            B: "Our AI has analyzed your query using advanced pattern recognition and generated the following insights...",
            C: "Using your custom framework configuration and hybrid rule system, the analysis shows..."
        };

        const rulesApplied = [
            {
                id: 'test_rule_1',
                title: 'Primary House Analysis',
                applied: true,
                result: 'Strong indication found',
                confidence: 92
            },
            {
                id: 'test_rule_2',
                title: 'Planetary Positioning',
                applied: true,
                result: 'Favorable alignment detected',
                confidence: 87
            },
            {
                id: 'test_rule_3',
                title: 'Dasha Analysis',
                applied: planLevel !== 'A',
                result: planLevel !== 'A' ? 'Current period supports the query' : 'Not applied in Plan A',
                confidence: planLevel !== 'A' ? 85 : 0
            }
        ];

        const thinkingProcess = {
            steps: [
                {
                    stepNumber: 1,
                    title: 'Query Understanding',
                    output: 'Analyzed user query and identified key astrological factors'
                },
                {
                    stepNumber: 2,
                    title: 'Framework Application',
                    output: `Applied ${framework.title} framework for ${framework.category}`
                },
                {
                    stepNumber: 3,
                    title: 'Rule Processing',
                    output: `Processed ${rulesApplied.filter(r => r.applied).length} relevant rules`
                }
            ]
        };

        return {
            text: `${baseResponse[planLevel]} The ${framework.title} framework indicates positive outcomes with ${rulesApplied.filter(r => r.applied).length} supporting rules applied.`,
            rulesApplied,
            thinkingProcess
        };
    };

    const handleQuickTest = (query) => {
        setInputMessage(query);
        sendTestMessage(query);
    };

    const openThinkingProcess = (message) => {
        setCurrentThinkingProcess(message.thinkingProcess);
        setThinkingProcessDialogOpen(true);
    };

    const exportTestSession = () => {
        const exportData = {
            testConfig,
            messages,
            debugLog,
            ruleApplications,
            timestamp: new Date(),
            planInfo
        };

        const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `admin-test-session-${Date.now()}.json`;
        a.click();
        URL.revokeObjectURL(url);
    };

    const clearSession = () => {
        setMessages([]);
        setDebugLog([]);
        setRuleApplications([]);
        addSystemMessage('Test session cleared.');
    };

    return (
        <Box p={3}>
            {/* Header */}
            <Box display="flex" justify="space-between" alignItems="center" mb={3}>
                <Box>
                    <Typography variant="h4" gutterBottom>
                        Admin Chat Testing Interface
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Test frameworks and analyze rule applications in real-time
                    </Typography>
                </Box>

                <Box display="flex" gap={2}>
                    <Button
                        variant="outlined"
                        onClick={() => setSettingsDialogOpen(true)}
                        startIcon={<Settings />}
                    >
                        Test Settings
                    </Button>

                    <Button
                        variant="outlined"
                        onClick={exportTestSession}
                        startIcon={<Download />}
                    >
                        Export Session
                    </Button>

                    <Button
                        variant="outlined"
                        onClick={clearSession}
                        startIcon={<Delete />}
                        color="warning"
                    >
                        Clear Session
                    </Button>
                </Box>
            </Box>

            <Grid container spacing={3}>
                {/* Main Chat Interface */}
                <Grid item xs={12} md={8}>
                    {/* Plan Info */}
                    <Alert severity="info" sx={{ mb: 2 }}>
                        <Typography variant="body2">
                            <strong>Testing with Plan {planInfo?.currentPlan}: {planInfo?.planName}</strong>
                            {testConfig.selectedFramework && (
                                <span> | Framework: {frameworks.find(f => f._id === testConfig.selectedFramework)?.title || 'Auto-select'}</span>
                            )}
                        </Typography>
                    </Alert>

                    {/* Quick Test Queries */}
                    <Paper elevation={1} sx={{ p: 2, mb: 2 }}>
                        <Typography variant="subtitle2" gutterBottom>
                            Quick Test Queries:
                        </Typography>
                        <Box display="flex" gap={1} flexWrap="wrap">
                            {testQueries.map((query, index) => (
                                <Button
                                    key={index}
                                    size="small"
                                    variant="outlined"
                                    onClick={() => handleQuickTest(query)}
                                    disabled={loading}
                                >
                                    Test {index + 1}
                                </Button>
                            ))}
                        </Box>
                    </Paper>

                    {/* Chat Messages */}
                    <Paper elevation={2} sx={{ height: '500px', overflow: 'auto', mb: 2 }}>
                        <Box p={2}>
                            {messages.map((message) => (
                                <Box key={message.id} mb={2}>
                                    {message.type === 'system' ? (
                                        <Alert severity={message.messageType || 'info'}>
                                            {message.content}
                                        </Alert>
                                    ) : (
                                        <Card sx={{
                                            bgcolor: message.type === 'user' ? 'primary.light' : 'background.paper',
                                            ml: message.type === 'user' ? 4 : 0,
                                            mr: message.type === 'user' ? 0 : 4
                                        }}>
                                            <CardContent>
                                                <Box display="flex" justify="space-between" alignItems="start" mb={1}>
                                                    <Typography variant="caption" color="text.secondary">
                                                        {message.type === 'user' ? 'Test Query' : `Bot Response (Plan ${message.metadata?.planUsed})`}
                                                    </Typography>

                                                    {message.thinkingProcess && (
                                                        <Button
                                                            size="small"
                                                            onClick={() => openThinkingProcess(message)}
                                                            startIcon={<Timeline />}
                                                        >
                                                            View Process
                                                        </Button>
                                                    )}
                                                </Box>

                                                <Typography variant="body2">
                                                    {message.content}
                                                </Typography>

                                                {message.metadata && (
                                                    <Box mt={1} display="flex" gap={1} flexWrap="wrap">
                                                        <Chip
                                                            label={message.metadata.frameworkUsed}
                                                            size="small"
                                                            color="primary"
                                                        />
                                                        <Chip
                                                            label={`${message.metadata.confidence}% confidence`}
                                                            size="small"
                                                            color="success"
                                                        />
                                                        <Chip
                                                            label={message.metadata.processingTime}
                                                            size="small"
                                                        />
                                                    </Box>
                                                )}
                                            </CardContent>
                                        </Card>
                                    )}
                                </Box>
                            ))}

                            {loading && (
                                <Box display="flex" alignItems="center" gap={2} p={2}>
                                    <CircularProgress size={20} />
                                    <Typography variant="body2" color="text.secondary">
                                        Processing test query...
                                    </Typography>
                                </Box>
                            )}

                            <div ref={messagesEndRef} />
                        </Box>
                    </Paper>

                    {/* Input */}
                    <Box display="flex" gap={2}>
                        <TextField
                            fullWidth
                            multiline
                            rows={2}
                            placeholder="Enter test query..."
                            value={inputMessage}
                            onChange={(e) => setInputMessage(e.target.value)}
                            onKeyPress={(e) => {
                                if (e.key === 'Enter' && !e.shiftKey) {
                                    e.preventDefault();
                                    sendTestMessage();
                                }
                            }}
                            disabled={loading}
                        />

                        <Button
                            variant="contained"
                            onClick={() => sendTestMessage()}
                            disabled={loading || !inputMessage.trim()}
                            startIcon={loading ? <CircularProgress size={16} /> : <Send />}
                        >
                            Test
                        </Button>
                    </Box>
                </Grid>

                {/* Debug Panel */}
                <Grid item xs={12} md={4}>
                    {/* Debug Log */}
                    {testConfig.debugMode && (
                        <Paper elevation={2} sx={{ mb: 2 }}>
                            <Box p={2} borderBottom={1} borderColor="divider">
                                <Typography variant="h6">Debug Log</Typography>
                            </Box>

                            <Box sx={{ maxHeight: '200px', overflow: 'auto' }}>
                                {debugLog.map((entry) => (
                                    <Box key={entry.id} p={1} borderBottom={1} borderColor="divider">
                                        <Box display="flex" alignItems="center" gap={1}>
                                            {entry.level === 'error' ? (
                                                <Warning color="error" fontSize="small" />
                                            ) : (
                                                <Info color="info" fontSize="small" />
                                            )}
                                            <Typography variant="caption" color="text.secondary">
                                                {entry.timestamp.toLocaleTimeString()}
                                            </Typography>
                                        </Box>
                                        <Typography variant="body2" fontSize="0.8rem">
                                            {entry.message}
                                        </Typography>
                                    </Box>
                                ))}
                            </Box>
                        </Paper>
                    )}

                    {/* Rules Applied */}
                    {testConfig.showRuleApplication && (
                        <Paper elevation={2}>
                            <Box p={2} borderBottom={1} borderColor="divider">
                                <Typography variant="h6">Recent Rule Applications</Typography>
                            </Box>

                            <Box sx={{ maxHeight: '300px', overflow: 'auto' }}>
                                {ruleApplications.slice(-10).map((rule, index) => (
                                    <Box key={index} p={1} borderBottom={1} borderColor="divider">
                                        <Box display="flex" alignItems="center" gap={1}>
                                            <CheckCircle
                                                color={rule.applied ? 'success' : 'disabled'}
                                                fontSize="small"
                                            />
                                            <Typography variant="body2">
                                                {rule.title}
                                            </Typography>
                                        </Box>
                                        <Typography variant="caption" color="text.secondary">
                                            {rule.result} ({rule.confidence}%)
                                        </Typography>
                                    </Box>
                                ))}
                            </Box>
                        </Paper>
                    )}
                </Grid>
            </Grid>

            {/* Settings Dialog */}
            <Dialog
                open={settingsDialogOpen}
                onClose={() => setSettingsDialogOpen(false)}
                maxWidth="sm"
                fullWidth
            >
                <DialogTitle>Test Configuration</DialogTitle>

                <DialogContent>
                    <div>
                        <Grid item>
                            <div style={{ marginBottom: 16 }}>
                                <label htmlFor="framework-select" style={{ fontWeight: 600, display: 'block', marginBottom: 4 }}>Framework</label>
                                <select
                                    id="framework-select"
                                    value={testConfig.selectedFramework}
                                    onChange={e => setTestConfig(prev => ({ ...prev, selectedFramework: e.target.value }))}
                                    style={{
                                        width: '100%',
                                        padding: '10px',
                                        borderRadius: '6px',
                                        border: '1px solid #bbb',
                                        fontSize: '1rem',
                                        background: '#f9f9f9',
                                        fontWeight: 500,
                                        color: '#222',
                                        marginBottom: 8
                                    }}
                                >
                                    <option value="">Auto-select</option>
                                    {frameworks.map(framework => (
                                        <option key={framework._id} value={framework._id} style={{ fontWeight: 600, color: '#2a3b4c' }}>
                                            {framework.title} ({framework.category})
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </Grid>

                        <Grid item xs={12}>
                            <div style={{ marginBottom: 16 }}>
                                <label htmlFor="agent-select" style={{ fontWeight: 600, display: 'block', marginBottom: 4 }}>Agent</label>
                                <select
                                    id="agent-select"
                                    value={testConfig.selectedAgent}
                                    onChange={e => setTestConfig(prev => ({ ...prev, selectedAgent: e.target.value }))}
                                    style={{
                                        width: '100%',
                                        padding: '10px',
                                        borderRadius: '6px',
                                        border: '1px solid #bbb',
                                        fontSize: '1rem',
                                        background: '#f9f9f9',
                                        fontWeight: 500,
                                        color: '#222',
                                        marginBottom: 8
                                    }}
                                >
                                    {agents.map(agent => (
                                        <option key={agent.id} value={agent.id} style={{ fontWeight: 600, color: '#2a3b4c' }}>
                                            {agent.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </Grid>

                        <Grid item xs={12}>
                            <FormControlLabel
                                control={
                                    <Switch
                                        checked={testConfig.debugMode}
                                        onChange={(e) => setTestConfig(prev => ({ ...prev, debugMode: e.target.checked }))}
                                    />
                                }
                                label="Debug Mode"
                            />
                        </Grid>

                        <Grid item xs={12}>
                            <FormControlLabel
                                control={
                                    <Switch
                                        checked={testConfig.showRuleApplication}
                                        onChange={(e) => setTestConfig(prev => ({ ...prev, showRuleApplication: e.target.checked }))}
                                    />
                                }
                                label="Show Rule Applications"
                            />
                        </Grid>

                        <Grid item xs={12}>
                            <FormControlLabel
                                control={
                                    <Switch
                                        checked={testConfig.simulateRealUser}
                                        onChange={(e) => setTestConfig(prev => ({ ...prev, simulateRealUser: e.target.checked }))}
                                    />
                                }
                                label="Simulate Real User Experience"
                            />
                        </Grid>
                    </div>

                </DialogContent>

                <DialogActions>
                    <Button onClick={() => setSettingsDialogOpen(false)}>Close</Button>
                </DialogActions>
            </Dialog>

            {/* Thinking Process Dialog */}
            <Dialog
                open={thinkingProcessDialogOpen}
                onClose={() => setThinkingProcessDialogOpen(false)}
                maxWidth="md"
                fullWidth
            >
                <DialogTitle>Thinking Process Analysis</DialogTitle>

                <DialogContent>
                    {currentThinkingProcess && (
                        <Box>
                            {currentThinkingProcess.steps.map((step, index) => (
                                <Accordion key={index}>
                                    <AccordionSummary expandIcon={<ExpandMore />}>
                                        <Typography variant="subtitle1">
                                            {step.title}
                                        </Typography>
                                    </AccordionSummary>
                                    <AccordionDetails>
                                        <Typography variant="body2">
                                            {step.output}
                                        </Typography>
                                    </AccordionDetails>
                                </Accordion>
                            ))}
                        </Box>
                    )}
                </DialogContent>

                <DialogActions>
                    <Button onClick={() => setThinkingProcessDialogOpen(false)}>Close</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default AdminChatInterface;