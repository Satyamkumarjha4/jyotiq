// FrameworkEdit.js - For editing analysis frameworks with drag-and-drop ordering
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link as RouterLink } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL } from '../config';

// Material UI imports
import {
    Box,
    Typography,
    Button,
    Stack,
    Chip,
    Container,
    Card,
    CardContent,
    CardHeader,
    TextField,
    Select,
    MenuItem,
    FormControl,
    InputLabel,
    Autocomplete,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    List,
    ListItem,
    ListItemText,
    ListItemButton,
    Checkbox,
    Paper,
    Accordion,
    AccordionSummary,
    AccordionDetails,
    Divider,
    Grid,
    Snackbar,
    Alert,
    CircularProgress,
    Tooltip,
    FormHelperText,
    Fab
} from '@mui/material';

// Material UI Icons
import {
    ArrowBack as ArrowBackIcon,
    Save as SaveIcon,
    Add as AddIcon,
    Delete as DeleteIcon,
    Search as SearchIcon,
    ExpandMore as ExpandMoreIcon,
    DragIndicator as DragIcon,
    Edit as EditIcon,
    ArrowUpward as ArrowUpIcon,
    ArrowDownward as ArrowDownIcon
} from '@mui/icons-material';

const FrameworkEdit = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const isNew = id === 'new';

    // Framework state
    const [framework, setFramework] = useState({
        title: '',
        category: '',
        description: '',
        mainQuestionAddressed: '',
        keyAstrologicalFactorsSummary: [],
        analysisSteps: [],
        tags: [],
        complexityLevel: 'Intermediate'
    });

    // Loading and error states
    const [loading, setLoading] = useState(!isNew);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(null);

    // Step editing state
    const [editingStep, setEditingStep] = useState(null);
    const [stepDialogOpen, setStepDialogOpen] = useState(false);

    // Centralized rule search state
    const [ruleSearchDialog, setRuleSearchDialog] = useState(false);
    const [ruleSearchQuery, setRuleSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [searchLoading, setSearchLoading] = useState(false);
    const [selectedRules, setSelectedRules] = useState([]);
    const [availableRules, setAvailableRules] = useState([]); // All rules for assignment

    // Toast state
    const [toast, setToast] = useState({
        open: false,
        message: '',
        severity: 'info'
    });

    // Rule detail dialog state
    const [ruleDetailDialog, setRuleDetailDialog] = useState({ open: false, rule: null });

    // Plan information state
    const [planInfo, setPlanInfo] = useState(null);
    const [planLoading, setPlanLoading] = useState(true);

    // Categories for framework
    const categories = [
        'Marriage Timing',
        'Career Analysis',
        'Health Indicators',
        'Financial Prospects',
        'Education',
        'Spiritual Growth',
        'Relationship Compatibility',
        'General Life Events'
    ];

    // Complexity levels
    const complexityLevels = ['Beginner', 'Intermediate', 'Advanced'];

    // Common astrological factors
    const commonFactors = [
        '7th house strength',
        'Venus placement',
        'Jupiter placement',
        'Saturn influence',
        'Mars placement',
        'Favorable Dashas',
        'Transit effects',
        'D-9 chart analysis',
        'Yogas and combinations',
        'Karaka analysis'
    ];

    // Toast helper
    const showToast = (message, severity = 'info') => {
        setToast({ open: true, message, severity });
    };

    const handleCloseToast = () => {
        setToast({ ...toast, open: false });
    };

    // Load framework data and plan information
    useEffect(() => {
        const fetchData = async () => {
            try {
                if (!isNew) {
                    setLoading(true);
                    const response = await axios.get(`${API_BASE_URL}/api/frameworks/${id}`);
                    setFramework(response.data);
                }
                
                // Fetch plan information
                setPlanLoading(true);
                const token = localStorage.getItem('local_token');
                const planResponse = await axios.get(`${API_BASE_URL}/api/chat/plan/info`, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                setPlanInfo(planResponse.data.planInfo);
            } catch (err) {
                console.error('Error fetching data:', err);
                if (!isNew) {
                    setError('Failed to load framework');
                    showToast('Failed to load framework', 'error');
                } else {
                    showToast('Failed to load plan information', 'warning');
                }
            } finally {
                setLoading(false);
                setPlanLoading(false);
            }
        };
        
        fetchData();
    }, [id, isNew]);

    // Effect to sync available rules with assigned rules in steps
    useEffect(() => {
        if (!isNew && framework.analysisSteps.length > 0) {
            // Collect all unique rule IDs from steps
            const allRuleIds = [
                ...new Set(
                    framework.analysisSteps.flatMap(step => step.rulesToApplyRef || [])
                )
            ].filter(Boolean);

            // Filter out rules already in availableRules
            const missingRuleIds = allRuleIds.filter(
                id => !availableRules.some(rule => rule._id === id)
            );

            if (missingRuleIds.length > 0) {
                // Fetch missing rules from API
                axios
                    .get(`${API_BASE_URL}/api/rules/bulk`, { params: { ids: missingRuleIds.join(',') } })
                    .then(res => {
                        setAvailableRules(prev => [...prev, ...res.data]);
                    })
                    .catch(err => {
                        showToast('Failed to fetch assigned rule details', 'error');
                    });
            }
        }
        // eslint-disable-next-line
    }, [framework.analysisSteps]);

    // Handle framework field changes
    const handleFieldChange = (field, value) => {
        setFramework(prev => ({
            ...prev,
            [field]: value
        }));
    };

    // Handle array field changes (tags, factors)
    const handleArrayFieldChange = (field, newValue) => {
        setFramework(prev => ({
            ...prev,
            [field]: Array.isArray(newValue) ? newValue : newValue.split(',').map(s => s.trim()).filter(s => s)
        }));
    };

    // Step management with ordering
    const addStep = () => {
        const newStep = {
            stepNumber: framework.analysisSteps.length + 1,
            stepTitle: '',
            description: '',
            chartsToExamine: ['D-1'],
            housesToExamine: [],
            planetsToExamine: [],
            yogasToCheck: [],
            aspectsToConsider: [],
            dashaAnalysisPoints: [],
            transitAnalysisPoints: [],
            ashtakvargaConsiderations: [],
            compatibilityChecks: [],
            additionalTechniquesToApply: [],
            keyIndicatorsToNote: [],
            potentialInterpretations: [],
            rulesToApplyRef: []
        };
        setEditingStep(newStep);
        setStepDialogOpen(true);
    };

    const editStep = (stepIndex) => {
        setEditingStep({ ...framework.analysisSteps[stepIndex], index: stepIndex });
        setStepDialogOpen(true);
    };

    const deleteStep = (stepIndex) => {
        const updatedSteps = framework.analysisSteps.filter((_, index) => index !== stepIndex);
        // Renumber steps
        const renumberedSteps = updatedSteps.map((step, index) => ({
            ...step,
            stepNumber: index + 1
        }));
        handleFieldChange('analysisSteps', renumberedSteps);
        showToast('Step deleted successfully', 'success');
    };

    // Step ordering functions
    const moveStepUp = (stepIndex) => {
        if (stepIndex === 0) return;

        const updatedSteps = [...framework.analysisSteps];
        // Swap steps
        [updatedSteps[stepIndex - 1], updatedSteps[stepIndex]] = [updatedSteps[stepIndex], updatedSteps[stepIndex - 1]];

        // Renumber steps
        const renumberedSteps = updatedSteps.map((step, index) => ({
            ...step,
            stepNumber: index + 1
        }));

        handleFieldChange('analysisSteps', renumberedSteps);
        showToast('Step moved up', 'success');
    };

    const moveStepDown = (stepIndex) => {
        if (stepIndex === framework.analysisSteps.length - 1) return;

        const updatedSteps = [...framework.analysisSteps];
        // Swap steps
        [updatedSteps[stepIndex], updatedSteps[stepIndex + 1]] = [updatedSteps[stepIndex + 1], updatedSteps[stepIndex]];

        // Renumber steps
        const renumberedSteps = updatedSteps.map((step, index) => ({
            ...step,
            stepNumber: index + 1
        }));

        handleFieldChange('analysisSteps', renumberedSteps);
        showToast('Step moved down', 'success');
    };

    const saveStep = () => {
        if (!editingStep.stepTitle || !editingStep.description) {
            showToast('Step title and description are required', 'error');
            return;
        }

        const updatedSteps = [...framework.analysisSteps];
        if (editingStep.index !== undefined) {
            // Editing existing step
            updatedSteps[editingStep.index] = { ...editingStep };
            delete updatedSteps[editingStep.index].index;
        } else {
            // Adding new step
            updatedSteps.push(editingStep);
        }

        handleFieldChange('analysisSteps', updatedSteps);
        setStepDialogOpen(false);
        setEditingStep(null);
        showToast('Step saved successfully', 'success');
    };

    // Centralized rule search functionality
    const searchRules = async () => {
        if (!ruleSearchQuery.trim()) {
            showToast('Please enter a search query', 'warning');
            return;
        }

        try {
            setSearchLoading(true);
            const params = new URLSearchParams();
            params.append('query', ruleSearchQuery);
            params.append('type', 'rules');

            const response = await axios.get(`${API_BASE_URL}/api/search?${params.toString()}`);
            setSearchResults(response.data.rules?.items || []);
        } catch (err) {
            console.error('Error searching rules:', err);
            showToast('Failed to search rules', 'error');
        } finally {
            setSearchLoading(false);
        }
    };

    const openRuleSearch = () => {
        // Check plan access for rule management
        if (!planInfo) {
            showToast('Plan information not available', 'error');
            return;
        }

        if (planInfo.currentPlan === 'A') {
            showToast('Rule management requires Plan B or C. Please upgrade your plan.', 'warning');
            return;
        }

        setSelectedRules([]);
        setSearchResults([]);
        setRuleSearchQuery('');
        setRuleSearchDialog(true);
    };

    const addRulesToPool = () => {
        if (selectedRules.length > 0) {
            const newRules = selectedRules.filter(rule =>
                !availableRules.some(existing => existing._id === rule._id)
            );
            setAvailableRules([...availableRules, ...newRules]);
            setSelectedRules([]);
            setRuleSearchDialog(false);
            showToast(`Added ${newRules.length} new rules to available pool`, 'success');
        }
    };

    // Assign rules to steps from the available pool
    const assignRuleToStep = (stepIndex, rule) => {
        const updatedSteps = [...framework.analysisSteps];
        const currentRules = updatedSteps[stepIndex].rulesToApplyRef || [];

        if (!currentRules.includes(rule._id)) {
            updatedSteps[stepIndex].rulesToApplyRef = [...currentRules, rule._id];
            handleFieldChange('analysisSteps', updatedSteps);
            showToast(`Rule assigned to Step ${stepIndex + 1}`, 'success');
        } else {
            showToast('Rule already assigned to this step', 'warning');
        }
    };

    const removeRuleFromStep = (stepIndex, ruleId) => {
        const updatedSteps = [...framework.analysisSteps];
        updatedSteps[stepIndex].rulesToApplyRef = updatedSteps[stepIndex].rulesToApplyRef.filter(id => id !== ruleId);
        handleFieldChange('analysisSteps', updatedSteps);
        showToast('Rule removed from step', 'success');
    };

    // Save framework
    const saveFramework = async () => {
        // Validation
        if (!framework.title || !framework.category || !framework.description || !framework.mainQuestionAddressed) {
            showToast('Please fill in all required fields', 'error');
            return;
        }

        if (framework.analysisSteps.length === 0) {
            showToast('Please add at least one analysis step', 'error');
            return;
        }

        try {
            setSaving(true);
            const url = isNew
                ? `${API_BASE_URL}/api/frameworks`
                : `${API_BASE_URL}/api/frameworks/${id}`;

            const method = isNew ? 'post' : 'put';

            await axios[method](url, framework);

            showToast(`Framework ${isNew ? 'created' : 'updated'} successfully`, 'success');

            // Navigate back to detail page
            setTimeout(() => {
                if (isNew) {
                    navigate('/frameworks');
                } else {
                    navigate(`/frameworks/${id}`);
                }
            }, 1500);

        } catch (err) {
            console.error('Error saving framework:', err);
            showToast('Failed to save framework', 'error');
        } finally {
            setSaving(false);
        }
    };

    // Open rule detail dialog
    const openRuleDetail = (rule) => setRuleDetailDialog({ open: true, rule });
    const closeRuleDetail = () => setRuleDetailDialog({ open: false, rule: null });

    if (loading) {
        return (
            <Container maxWidth="md" sx={{ py: 4 }}>
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '300px' }}>
                    <CircularProgress />
                </Box>
            </Container>
        );
    }

    if (error) {
        return (
            <Container maxWidth="md" sx={{ py: 4 }}>
                <Alert severity="error">{error}</Alert>
            </Container>
        );
    }

    return (
        <Container maxWidth="lg" sx={{ py: 4 }}>
            {/* Header */}
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <Button
                    startIcon={<ArrowBackIcon />}
                    component={RouterLink}
                    to={isNew ? "/frameworks" : `/frameworks/${id}`}
                    variant="outlined"
                    sx={{ mr: 2 }}
                >
                    Back
                </Button>
                <Typography variant="h4" component="h1" sx={{ flexGrow: 1 }}>
                    {isNew ? 'Create New Framework' : 'Edit Framework'}
                </Typography>
                <Button
                    variant="contained"
                    startIcon={<SaveIcon />}
                    onClick={saveFramework}
                    disabled={saving}
                >
                    {saving ? <CircularProgress size={20} /> : 'Save Framework'}
                </Button>
            </Box>

            {/* Plan Information */}
            {planInfo && (
                <Card sx={{ mb: 3 }}>
                    <CardContent>
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <Box>
                                <Typography variant="h6" gutterBottom>
                                    Current Plan: {planInfo.planName}
                                </Typography>
                                <Chip 
                                    label={`Plan ${planInfo.currentPlan}`} 
                                    color={planInfo.currentPlan === 'C' ? 'success' : planInfo.currentPlan === 'B' ? 'warning' : 'default'}
                                    sx={{ mr: 1 }}
                                />
                                {/* <Chip 
                                    label={`LLM: ${planInfo.features.llm}`} 
                                    variant="outlined"
                                    sx={{ mr: 1 }}
                                /> */}
                                {planInfo.features.customRules && (
                                    <Chip label="Custom Rules" color="primary" variant="outlined" sx={{ mr: 1 }} />
                                )}
                                {planInfo.features.ruleGeneration && (
                                    <Chip label="Rule Generation" color="secondary" variant="outlined" />
                                )}
                            </Box>
                            <Box>
                                {planInfo.currentPlan === 'A' && (
                                    <Alert severity="info" sx={{ maxWidth: 300 }}>
                                        Upgrade to Plan B or C for enhanced features
                                    </Alert>
                                )}
                                {planInfo.currentPlan === 'B' && (
                                    <Alert severity="warning" sx={{ maxWidth: 300 }}>
                                        Upgrade to Plan C for custom rules support
                                    </Alert>
                                )}
                                {planInfo.currentPlan === 'C' && (
                                    <Alert severity="success" sx={{ maxWidth: 300 }}>
                                        Premium plan with all features enabled
                                    </Alert>
                                )}
                            </Box>
                        </Box>
                    </CardContent>
                </Card>
            )}

            <Stack spacing={3}>
                {/* Basic Information */}
                <Card>
                    <CardHeader title="Basic Information" />
                    <CardContent>
                        <Grid container spacing={3}>
                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    label="Framework Title"
                                    value={framework.title}
                                    onChange={(e) => handleFieldChange('title', e.target.value)}
                                    required
                                    helperText="e.g., 'Comprehensive Marriage Timing Analysis'"
                                />
                            </Grid>

                            <Grid item xs={12} md={6}>
                                <FormControl fullWidth required>
                                    <InputLabel>Category</InputLabel>
                                    <Select
                                        value={framework.category}
                                        label="Category"
                                        onChange={(e) => handleFieldChange('category', e.target.value)}
                                    >
                                        {categories.map((cat) => (
                                            <MenuItem key={cat} value={cat}>{cat}</MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                            </Grid>

                            <Grid item xs={12} md={6}>
                                <FormControl fullWidth>
                                    <InputLabel>Complexity Level</InputLabel>
                                    <Select
                                        value={framework.complexityLevel}
                                        label="Complexity Level"
                                        onChange={(e) => handleFieldChange('complexityLevel', e.target.value)}
                                    >
                                        {complexityLevels.map((level) => (
                                            <MenuItem key={level} value={level}>{level}</MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                            </Grid>

                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    label="Description"
                                    value={framework.description}
                                    onChange={(e) => handleFieldChange('description', e.target.value)}
                                    multiline
                                    rows={3}
                                    required
                                    helperText="Brief overview of what this framework aims to achieve"
                                />
                            </Grid>

                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    label="Main Question Addressed"
                                    value={framework.mainQuestionAddressed}
                                    onChange={(e) => handleFieldChange('mainQuestionAddressed', e.target.value)}
                                    required
                                    helperText="The primary question this framework is designed to answer"
                                />
                            </Grid>

                            <Grid item xs={12}>
                                <Autocomplete
                                    multiple
                                    freeSolo
                                    options={commonFactors}
                                    value={framework.keyAstrologicalFactorsSummary}
                                    onChange={(e, newValue) => handleArrayFieldChange('keyAstrologicalFactorsSummary', newValue)}
                                    renderTags={(value, getTagProps) =>
                                        value.map((option, index) => (
                                            <Chip variant="outlined" label={option} {...getTagProps({ index })} />
                                        ))
                                    }
                                    renderInput={(params) => (
                                        <TextField
                                            {...params}
                                            label="Key Astrological Factors"
                                            placeholder="Add factors..."
                                            helperText="High-level list of factors this framework emphasizes"
                                        />
                                    )}
                                />
                            </Grid>

                            <Grid item xs={12}>
                                <Autocomplete
                                    multiple
                                    freeSolo
                                    options={[]}
                                    value={framework.tags}
                                    onChange={(e, newValue) => handleArrayFieldChange('tags', newValue)}
                                    renderTags={(value, getTagProps) =>
                                        value.map((option, index) => (
                                            <Chip variant="outlined" label={option} {...getTagProps({ index })} />
                                        ))
                                    }
                                    renderInput={(params) => (
                                        <TextField
                                            {...params}
                                            label="Tags"
                                            placeholder="Add tags..."
                                            helperText="Keywords for searching and categorization"
                                        />
                                    )}
                                />
                            </Grid>
                        </Grid>
                    </CardContent>
                </Card>

                {/* Analysis Steps with Rule Management */}
                <Card>
                    <CardHeader
                        title="Analysis Steps"
                        action={
                            <Stack direction="row" spacing={1}>
                                <Button
                                    variant="outlined"
                                    startIcon={<SearchIcon />}
                                    onClick={openRuleSearch}
                                    disabled={planInfo && planInfo.currentPlan === 'A'}
                                >
                                    {planInfo && planInfo.currentPlan === 'A' ? 'Search Rules (Plan B+)' : 'Search Rules'}
                                </Button>
                                <Button
                                    variant="contained"
                                    startIcon={<AddIcon />}
                                    onClick={addStep}
                                >
                                    Add Step
                                </Button>
                            </Stack>
                        }
                    />
                    <CardContent>
                        {/* Available Rules Pool */}
                        {availableRules.length > 0 && (
                            <Box sx={{ mb: 3 }}>
                                <Typography variant="h6" gutterBottom>
                                    Available Rules Pool ({availableRules.length} rules)
                                </Typography>
                                <Paper variant="outlined" sx={{ p: 2, maxHeight: 200, overflow: 'auto' }}>
                                    <Stack direction="row" spacing={1} flexWrap="wrap" gap={1}>
                                        {availableRules.map((rule) => (
                                            <Chip
                                                key={rule._id}
                                                label={`${rule.category}: ${rule.conditionDescription.substring(0, 50)}...`}
                                                size="small"
                                                color="primary"
                                                variant="outlined"
                                                onClick={() => {
                                                    // Show rule details in tooltip or modal
                                                }}
                                            />
                                        ))}
                                    </Stack>
                                </Paper>
                            </Box>
                        )}

                        {framework.analysisSteps.length === 0 ? (
                            <Typography color="text.secondary" textAlign="center" py={3}>
                                No analysis steps added yet. Click "Add Step" to get started.
                            </Typography>
                        ) : (
                            <Stack spacing={2}>
                                {framework.analysisSteps.map((step, index) => (
                                    <Paper key={index} variant="outlined" sx={{ p: 2 }}>
                                        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
                                            {/* Drag Handle */}
                                            <Box sx={{ display: 'flex', flexDirection: 'column', pt: 1 }}>
                                                <DragIcon color="action" />
                                            </Box>

                                            {/* Step Content */}
                                            <Box sx={{ flexGrow: 1 }}>
                                                <Typography variant="h6" gutterBottom>
                                                    Step {step.stepNumber}: {step.stepTitle}
                                                </Typography>
                                                <Typography variant="body2" color="text.secondary" gutterBottom>
                                                    {step.description}
                                                </Typography>

                                                <Box sx={{ mt: 2, display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                                                    {step.chartsToExamine && step.chartsToExamine.length > 0 && (
                                                        <Chip label={`Charts: ${step.chartsToExamine.join(', ')}`} size="small" color="primary" />
                                                    )}
                                                    {step.housesToExamine && step.housesToExamine.length > 0 && (
                                                        <Chip label={`Houses: ${step.housesToExamine.join(', ')}`} size="small" color="secondary" />
                                                    )}
                                                    {step.planetsToExamine && step.planetsToExamine.length > 0 && (
                                                        <Chip label={`Planets: ${step.planetsToExamine.join(', ')}`} size="small" color="success" />
                                                    )}
                                                    {step.rulesToApplyRef && step.rulesToApplyRef.length > 0 && (
                                                        <Chip label={`${step.rulesToApplyRef.length} Rules`} size="small" color="warning" />
                                                    )}
                                                </Box>

                                                {/* Assigned Rules for this step */}
                                                {step.rulesToApplyRef && step.rulesToApplyRef.length > 0 && (
                                                    <Box sx={{ mt: 2 }}>
                                                        <Typography variant="caption" color="text.secondary" gutterBottom display="block">
                                                            Assigned Rules:
                                                        </Typography>
                                                        <Stack direction="row" spacing={1} flexWrap="wrap" gap={1}>
                                                            {step.rulesToApplyRef.map((ruleId) => {
                                                                const rule = availableRules.find(r => r._id === ruleId);
                                                                return rule ? (
                                                                    <Chip
                                                                        key={ruleId}
                                                                        label={rule.conditionDescription.substring(0, 30) + '...'}
                                                                        size="small"
                                                                        onClick={() => openRuleDetail(rule)}
                                                                        onDelete={() => removeRuleFromStep(index, ruleId)}
                                                                        color="success"
                                                                        clickable
                                                                    />
                                                                ) : (
                                                                    <Chip key={ruleId} label="Unknown Rule" size="small" color="error" />
                                                                );
                                                            })}
                                                        </Stack>
                                                    </Box>
                                                )}

                                                {/* Quick rule assignment */}
                                                {availableRules.length > 0 && (
                                                    <Box sx={{ mt: 2 }}>
                                                        <Typography variant="caption" color="text.secondary" gutterBottom display="block">
                                                            Quick Assign Rules:
                                                        </Typography>
                                                        <Select
                                                            size="small"
                                                            displayEmpty
                                                            value=""
                                                            onChange={(e) => {
                                                                const rule = availableRules.find(r => r._id === e.target.value);
                                                                if (rule) assignRuleToStep(index, rule);
                                                            }}
                                                            sx={{ minWidth: 200 }}
                                                        >
                                                            <MenuItem value="" disabled>
                                                                Select a rule to assign...
                                                            </MenuItem>
                                                            {availableRules
                                                                .filter(rule => !step.rulesToApplyRef?.includes(rule._id))
                                                                .map((rule) => (
                                                                    <MenuItem key={rule._id} value={rule._id}>
                                                                        {rule.conditionDescription.substring(0, 50)}...
                                                                    </MenuItem>
                                                                ))}
                                                        </Select>
                                                    </Box>
                                                )}
                                            </Box>

                                            {/* Step Actions */}
                                            <Stack direction="column" spacing={1}>
                                                <Tooltip title="Move Up">
                                                    <IconButton
                                                        size="small"
                                                        onClick={() => moveStepUp(index)}
                                                        disabled={index === 0}
                                                    >
                                                        <ArrowUpIcon />
                                                    </IconButton>
                                                </Tooltip>
                                                <Tooltip title="Move Down">
                                                    <IconButton
                                                        size="small"
                                                        onClick={() => moveStepDown(index)}
                                                        disabled={index === framework.analysisSteps.length - 1}
                                                    >
                                                        <ArrowDownIcon />
                                                    </IconButton>
                                                </Tooltip>
                                                <Tooltip title="Edit Step">
                                                    <IconButton
                                                        size="small"
                                                        color="primary"
                                                        onClick={() => editStep(index)}
                                                    >
                                                        <EditIcon />
                                                    </IconButton>
                                                </Tooltip>
                                                <Tooltip title="Delete Step">
                                                    <IconButton
                                                        size="small"
                                                        color="error"
                                                        onClick={() => deleteStep(index)}
                                                    >
                                                        <DeleteIcon />
                                                    </IconButton>
                                                </Tooltip>
                                            </Stack>
                                        </Box>
                                    </Paper>
                                ))}
                            </Stack>
                        )}
                    </CardContent>
                </Card>
            </Stack>

            {/* Step Edit Dialog */}
            <Dialog
                open={stepDialogOpen}
                onClose={() => setStepDialogOpen(false)}
                maxWidth="md"
                fullWidth
            >
                <DialogTitle>
                    {editingStep?.index !== undefined ? 'Edit Analysis Step' : 'Add Analysis Step'}
                </DialogTitle>
                <DialogContent>
                    {editingStep && (
                        <Stack spacing={3} sx={{ mt: 1 }}>
                            <TextField
                                fullWidth
                                label="Step Title"
                                value={editingStep.stepTitle}
                                onChange={(e) => setEditingStep({ ...editingStep, stepTitle: e.target.value })}
                                required
                            />

                            <TextField
                                fullWidth
                                label="Description"
                                value={editingStep.description}
                                onChange={(e) => setEditingStep({ ...editingStep, description: e.target.value })}
                                multiline
                                rows={3}
                                required
                            />

                            <Grid sx={{
                                display: 'flex', gap: 2, flexDirection:
                                    'column', flexWrap: 'wrap'
                            }} container spacing={3}>
                                <Grid item xs={12} md={6}>
                                    <Autocomplete
                                        multiple
                                        freeSolo
                                        options={['D-1', 'D-9', 'D-7', 'D-10', 'D-12', 'Chandra Kundali']}
                                        value={editingStep.chartsToExamine}
                                        onChange={(e, newValue) => setEditingStep({ ...editingStep, chartsToExamine: newValue })}
                                        renderInput={(params) => (
                                            <TextField {...params} label="Charts to Examine" size="small" />
                                        )}
                                    />
                                </Grid>

                                <Grid item xs={12} md={6}>
                                    <Autocomplete
                                        multiple
                                        freeSolo
                                        options={['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th', '11th', '12th']}
                                        value={editingStep.housesToExamine}
                                        onChange={(e, newValue) => setEditingStep({ ...editingStep, housesToExamine: newValue })}
                                        renderInput={(params) => (
                                            <TextField {...params} label="Houses to Examine" size="small" />
                                        )}
                                    />
                                </Grid>

                                <Grid item xs={12} md={6}>
                                    <Autocomplete
                                        multiple
                                        freeSolo
                                        options={['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu']}
                                        value={editingStep.planetsToExamine}
                                        onChange={(e, newValue) => setEditingStep({ ...editingStep, planetsToExamine: newValue })}
                                        renderInput={(params) => (
                                            <TextField {...params} label="Planets to Examine" size="small" />
                                        )}
                                    />
                                </Grid>

                                <Grid item xs={12} md={6}>
                                    <Autocomplete
                                        multiple
                                        freeSolo
                                        options={['Gajakesari Yoga', 'Raja Yoga', 'Dhana Yoga', 'Manglik Dosha']}
                                        value={editingStep.yogasToCheck}
                                        onChange={(e, newValue) => setEditingStep({ ...editingStep, yogasToCheck: newValue })}
                                        renderInput={(params) => (
                                            <TextField {...params} label="Yogas to Check" size="small" />
                                        )}
                                    />
                                </Grid>

                                <Grid item xs={12}>
                                    <Autocomplete
                                        multiple
                                        freeSolo
                                        options={[]}
                                        value={editingStep.dashaAnalysisPoints}
                                        onChange={(e, newValue) => setEditingStep({ ...editingStep, dashaAnalysisPoints: newValue })}
                                        renderInput={(params) => (
                                            <TextField {...params} label="Dasha Analysis Points" size="small" />
                                        )}
                                    />
                                </Grid>

                                <Grid item xs={12}>
                                    <Autocomplete
                                        multiple
                                        freeSolo
                                        options={[]}
                                        value={editingStep.transitAnalysisPoints}
                                        onChange={(e, newValue) => setEditingStep({ ...editingStep, transitAnalysisPoints: newValue })}
                                        renderInput={(params) => (
                                            <TextField {...params} label="Transit Analysis Points" size="small" />
                                        )}
                                    />
                                </Grid>

                                <Grid item xs={12}>
                                    <Autocomplete
                                        multiple
                                        freeSolo
                                        options={[]}
                                        value={editingStep.keyIndicatorsToNote}
                                        onChange={(e, newValue) => setEditingStep({ ...editingStep, keyIndicatorsToNote: newValue })}
                                        renderInput={(params) => (
                                            <TextField {...params} label="Key Indicators to Note" size="small" />
                                        )}
                                    />
                                </Grid>

                                <Grid item xs={12}>
                                    <Autocomplete
                                        multiple
                                        freeSolo
                                        options={['High probability', 'Medium probability', 'Low probability']}
                                        value={editingStep.potentialInterpretations}
                                        onChange={(e, newValue) => setEditingStep({ ...editingStep, potentialInterpretations: newValue })}
                                        renderInput={(params) => (
                                            <TextField {...params} label="Potential Interpretations" size="small" />
                                        )}
                                    />
                                </Grid>
                            </Grid>
                        </Stack>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setStepDialogOpen(false)}>Cancel</Button>
                    <Button onClick={saveStep} variant="contained">Save Step</Button>
                </DialogActions>
            </Dialog>

            {/* Centralized Rule Search Dialog */}
            <Dialog
                open={ruleSearchDialog}
                onClose={() => setRuleSearchDialog(false)}
                maxWidth="lg"
                fullWidth
            >
                <DialogTitle>
                    Search and Add Rules to Pool
                    {planInfo && (
                        <Chip 
                            label={`Plan ${planInfo.currentPlan} - ${planInfo.features.llm}`} 
                            size="small" 
                            color={planInfo.currentPlan === 'C' ? 'success' : 'warning'}
                            sx={{ ml: 2 }}
                        />
                    )}
                </DialogTitle>
                <DialogContent>
                    <Stack spacing={2} sx={{ mt: 1 }}>
                        {/* Plan-specific information */}
                        {planInfo && (
                            <Alert 
                                severity={planInfo.currentPlan === 'C' ? 'success' : 'info'} 
                                sx={{ mb: 2 }}
                            >
                                {planInfo.currentPlan === 'B' && (
                                    'Plan B: Auto-generates missing rule effects using ChatGPT. Custom rules not supported - upgrade to Plan C for custom rule creation.'
                                )}
                                {planInfo.currentPlan === 'C' && (
                                    'Plan C: Full custom rule support with effect generation, validation, and merging with native rules.'
                                )}
                            </Alert>
                        )}
                        <Box sx={{ display: 'flex', gap: 1 }}>
                            <TextField
                                fullWidth
                                label="Search Rules"
                                value={ruleSearchQuery}
                                onChange={(e) => setRuleSearchQuery(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && searchRules()}
                                placeholder="Search by category, condition, effect, or tags..."
                            />
                            <Button
                                variant="contained"
                                onClick={searchRules}
                                disabled={searchLoading}
                                sx={{ minWidth: 100 }}
                            >
                                {searchLoading ? <CircularProgress size={20} /> : 'Search'}
                            </Button>
                        </Box>

                        {searchResults.length > 0 && (
                            <Paper variant="outlined" sx={{ maxHeight: 500, overflow: 'auto' }}>
                                <List>
                                    {searchResults.map((rule) => (
                                        <ListItem key={rule._id} dense>
                                            <Checkbox
                                                checked={selectedRules.some(r => r._id === rule._id)}
                                                onChange={(e) => {
                                                    if (e.target.checked) {
                                                        setSelectedRules([...selectedRules, rule]);
                                                    } else {
                                                        setSelectedRules(selectedRules.filter(r => r._id !== rule._id));
                                                    }
                                                }}
                                            />
                                            <ListItemText
                                                primary={
                                                    <Box>
                                                        <Typography variant="subtitle2" component="div">
                                                            <strong>{rule.category}</strong>
                                                            {rule.subCategory && ` • ${rule.subCategory}`}
                                                        </Typography>
                                                        <Typography variant="body2" component="div">
                                                            {rule.conditionDescription}
                                                        </Typography>
                                                    </Box>
                                                }
                                                secondary={
                                                    <Box sx={{ mt: 1 }}>
                                                        <Typography variant="body2" color="text.secondary" gutterBottom>
                                                            <strong>Effect:</strong> {rule.effectDescription}
                                                        </Typography>
                                                        <Typography variant="body2" color="text.secondary" gutterBottom>
                                                            <strong>Strength:</strong> {rule.probabilityOrStrength}
                                                        </Typography>

                                                        {/* Show astrological elements */}
                                                        <Box sx={{ mt: 1, display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                                            {rule.chartsConsidered && rule.chartsConsidered.length > 0 && (
                                                                <Chip label={`Charts: ${rule.chartsConsidered.join(', ')}`} size="small" color="primary" variant="outlined" />
                                                            )}
                                                            {rule.housesInvolved && rule.housesInvolved.length > 0 && (
                                                                <Chip label={`Houses: ${rule.housesInvolved.join(', ')}`} size="small" color="secondary" variant="outlined" />
                                                            )}
                                                            {rule.planetsInvolved && rule.planetsInvolved.length > 0 && (
                                                                <Chip label={`Planets: ${rule.planetsInvolved.join(', ')}`} size="small" color="success" variant="outlined" />
                                                            )}
                                                        </Box>

                                                        {rule.tags && rule.tags.length > 0 && (
                                                            <Box sx={{ mt: 1 }}>
                                                                {rule.tags.slice(0, 5).map((tag, index) => (
                                                                    <Chip key={index} label={tag} size="small" sx={{ mr: 0.5, mb: 0.5 }} />
                                                                ))}
                                                                {rule.tags.length > 5 && (
                                                                    <Chip label={`+${rule.tags.length - 5} more`} size="small" color="default" />
                                                                )}
                                                            </Box>
                                                        )}
                                                    </Box>
                                                }
                                            />
                                        </ListItem>
                                    ))}
                                </List>
                            </Paper>
                        )}

                        {searchResults.length === 0 && ruleSearchQuery && !searchLoading && (
                            <Typography color="text.secondary" textAlign="center" py={2}>
                                No rules found for "{ruleSearchQuery}". Try different search terms.
                            </Typography>
                        )}

                        {selectedRules.length > 0 && (
                            <Box>
                                <Typography variant="subtitle2" gutterBottom>
                                    Selected Rules ({selectedRules.length}):
                                </Typography>
                                <Paper variant="outlined" sx={{ p: 2, maxHeight: 200, overflow: 'auto' }}>
                                    <Stack spacing={1}>
                                        {selectedRules.map((rule) => (
                                            <Box key={rule._id} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                <Chip
                                                    label={`${rule.category}: ${rule.conditionDescription.substring(0, 50)}...`}
                                                    onDelete={() => setSelectedRules(selectedRules.filter(r => r._id !== rule._id))}
                                                    size="small"
                                                    color="primary"
                                                />
                                            </Box>
                                        ))}
                                    </Stack>
                                </Paper>
                            </Box>
                        )}
                    </Stack>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setRuleSearchDialog(false)}>Cancel</Button>
                    <Button
                        onClick={addRulesToPool}
                        variant="contained"
                        disabled={selectedRules.length === 0}
                    >
                        Add {selectedRules.length} Rules to Pool
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Rule Detail Dialog */}
            <Dialog open={ruleDetailDialog.open} onClose={closeRuleDetail} maxWidth="sm" fullWidth>
                <DialogTitle>Rule Details</DialogTitle>
                <DialogContent>
                    {ruleDetailDialog.rule && (
                        <Stack spacing={2}>
                            <Typography variant="h6">{ruleDetailDialog.rule.category} {ruleDetailDialog.rule.subCategory && `• ${ruleDetailDialog.rule.subCategory}`}</Typography>
                            <Typography variant="body1">{ruleDetailDialog.rule.conditionDescription}</Typography>
                            <Typography variant="body2" color="text.secondary">
                                Effect: {ruleDetailDialog.rule.effectDescription}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                Strength: {ruleDetailDialog.rule.probabilityOrStrength}
                            </Typography>
                            <Box sx={{ mt: 1, display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                {ruleDetailDialog.rule.chartsConsidered && ruleDetailDialog.rule.chartsConsidered.length > 0 && (
                                    <Chip label={`Charts: ${ruleDetailDialog.rule.chartsConsidered.join(', ')}`} size="small" color="primary" variant="outlined" />
                                )}
                                {ruleDetailDialog.rule.housesInvolved && ruleDetailDialog.rule.housesInvolved.length > 0 && (
                                    <Chip label={`Houses: ${ruleDetailDialog.rule.housesInvolved.join(', ')}`} size="small" color="secondary" variant="outlined" />
                                )}
                                {ruleDetailDialog.rule.planetsInvolved && ruleDetailDialog.rule.planetsInvolved.length > 0 && (
                                    <Chip label={`Planets: ${ruleDetailDialog.rule.planetsInvolved.join(', ')}`} size="small" color="success" variant="outlined" />
                                )}
                                {ruleDetailDialog.rule.tags && ruleDetailDialog.rule.tags.length > 0 && ruleDetailDialog.rule.tags.slice(0, 5).map((tag, i) => (
                                    <Chip key={i} label={tag} size="small" sx={{ mr: 0.5, mb: 0.5 }} />
                                ))}
                            </Box>
                        </Stack>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={closeRuleDetail}>Close</Button>
                </DialogActions>
            </Dialog>

            {/* Toast Notification */}
            <Snackbar
                open={toast.open}
                autoHideDuration={5000}
                onClose={handleCloseToast}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            >
                <Alert onClose={handleCloseToast} severity={toast.severity}>
                    {toast.message}
                </Alert>
            </Snackbar>
        </Container>
    );
};

export default FrameworkEdit;