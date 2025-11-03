// PlanAwareFrameworkRouter.jsx - Routes to appropriate framework component based on plan
import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { 
    Box, 
    CircularProgress, 
    Alert, 
    Paper, 
    FormControlLabel, 
    Switch, 
    Typography,
    Divider
} from '@mui/material';
import { 
    Visibility, 
    ViewList 
} from '@mui/icons-material';
import FrameworkDetail from './FrameworkDetail';
import FrameworkPlanB from './FrameworkPlanB';
import FrameworkPlanC from './FrameworkPlanC';
import FrameworkComprehensiveView from '../components/FrameworkComprehensiveView';
import planService from '../services/planService';

const PlanAwareFrameworkRouter = () => {
    const { id } = useParams();
    const [planInfo, setPlanInfo] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isComprehensiveView, setIsComprehensiveView] = useState(false);

    useEffect(() => {
        loadPlanInfo();
    }, []);

    const loadPlanInfo = async () => {
        try {
            setLoading(true);
            const plan = await planService.getCurrentPlan();
            setPlanInfo(plan.planInfo);
        } catch (error) {
            console.error('Error loading plan info:', error);
            setError('Failed to load plan information');
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
                <CircularProgress />
            </Box>
        );
    }

    if (error) {
        return (
            <Box p={3}>
                <Alert severity="error">{error}</Alert>
            </Box>
        );
    }
    
    console.log('Current plan info:', planInfo);
    const currentPlan = planInfo?.currentPlan || 'A';
    console.log('Routing to framework view for plan:', currentPlan);

    // Comprehensive view toggle (available for all plans but especially useful for Plan C)
    const ViewToggle = () => (
        <Paper elevation={1} sx={{ p: 2, mb: 3 }}>
            <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box display="flex" alignItems="center" gap={1}>
                    <Typography variant="h6" color="primary">
                        Framework View Mode
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Choose how you want to view the framework details
                    </Typography>
                </Box>
                <FormControlLabel
                    control={
                        <Switch
                            checked={isComprehensiveView}
                            onChange={(e) => setIsComprehensiveView(e.target.checked)}
                            color="primary"
                        />
                    }
                    label={
                        <Box display="flex" alignItems="center" gap={1}>
                            {isComprehensiveView ? <Visibility /> : <ViewList />}
                            <Typography variant="body2">
                                {isComprehensiveView ? 'Comprehensive View' : 'Standard View'}
                            </Typography>
                        </Box>
                    }
                />
            </Box>
            <Typography variant="caption" color="text.secondary">
                {isComprehensiveView 
                    ? 'Shows all framework steps with detailed rules, conditions, and effects in an expanded format'
                    : 'Shows the standard framework interface with collapsible sections'
                }
            </Typography>
        </Paper>
    );

    const renderFrameworkComponent = () => {
        switch (currentPlan) {
            case 'A':
                // Plan A uses the standard framework detail view (read-only)
                return <FrameworkDetail isComprehensiveView={isComprehensiveView} />;

            case 'B':
                // Plan B uses the fake rules generation interface
                return <FrameworkPlanB isComprehensiveView={isComprehensiveView} />;

            case 'C':
                // Plan C uses the full-featured interface with hybrid toggle
                return <FrameworkPlanC isComprehensiveView={isComprehensiveView} />;

            default:
                return (
                    <Box p={3}>
                        <Alert severity="warning">
                            Unknown plan: {currentPlan}. Defaulting to basic view.
                        </Alert>
                        <FrameworkDetail isComprehensiveView={isComprehensiveView} />
                    </Box>
                );
        }
    };

    return (
        <Box>
            <Box p={3}>
                <ViewToggle />
            </Box>
            {renderFrameworkComponent()}
        </Box>
    );
};

export default PlanAwareFrameworkRouter;