import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import {
    Box,
    Card,
    CardContent,
    Typography,
    Grid,
    Chip,
    LinearProgress,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Accordion,
    AccordionSummary,
    AccordionDetails,
    Alert,
    Button,
    Divider,
    List,
    ListItem,
    ListItemText,
    ListItemIcon,
    Tabs,
    Tab,
    CircularProgress,
    Tooltip,
    IconButton
} from '@mui/material';
import {
    ExpandMore,
    CheckCircle,
    Error,
    Warning,
    Info,
    Download,
    Assessment,
    Timeline,
    DataUsage,
    TrendingUp,
    Person,
    Stars,
    Schedule,
    Refresh
} from '@mui/icons-material';
import axios from 'axios';

const DetailedEvaluationResults = () => {
    const { evaluationId } = useParams();
    const [results, setResults] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [activeTab, setActiveTab] = useState(0);

    useEffect(() => {
        loadDetailedResults();
    }, [evaluationId]);

    const loadDetailedResults = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/evaluation/results/${evaluationId}`);
            setResults(response.data.results);
            console.log(results);
        } catch (error) {
            console.error('Error loading detailed results:', error);
            setError(error.response?.data?.error || 'Failed to load results');
        } finally {
            setLoading(false);
        }
    };

    const handleExportResults = async () => {
        try {
            const response = await axios.get(
                `${import.meta.env.VITE_API_BASE_URL}/api/evaluation/results/${evaluationId}/export`,
                { responseType: 'blob' }
            );

            const blob = new Blob([response.data], { type: 'text/csv' });
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `evaluation_${evaluationId}.csv`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);
        } catch (error) {
            console.error('Error exporting results:', error);
        }
    };

    const getAccuracyColor = (accuracy) => {
        if (accuracy >= 80) return 'success';
        if (accuracy >= 60) return 'primary';
        if (accuracy >= 40) return 'warning';
        return 'error';
    };

    const getAccuracyLabel = (accuracy) => {
        if (accuracy >= 80) return 'Excellent';
        if (accuracy >= 60) return 'Good';
        if (accuracy >= 40) return 'Fair';
        return 'Poor';
    };

    const getMetricIcon = (metricType) => {
        switch (metricType) {
            case 'career_prediction': return <TrendingUp color="primary" />;
            case 'personality_traits': return <Person color="secondary" />;
            case 'relationship_analysis': return <Stars color="warning" />;
            case 'marriage_timing': return <Schedule color="info" />;
            case 'gender_prediction': return <DataUsage color="success" />;
            default: return <Assessment />;
        }
    };

    if (loading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
                <CircularProgress size={60} />
            </Box>
        );
    }

    if (error) {
        return (
            <Alert severity="error" sx={{ m: 3 }}>
                {error}
                <Button onClick={loadDetailedResults} startIcon={<Refresh />} sx={{ ml: 2 }}>
                    Retry
                </Button>
            </Alert>
        );
    }

    if (!results) {
        return (
            <Alert severity="warning" sx={{ m: 3 }}>
                No results found for evaluation ID: {evaluationId}
            </Alert>
        );
    }

    return (
        <Box sx={{ p: 3 }}>
            {/* Header */}
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Box>
                    <Button href='/framework-evaluation' sx={{border: 2, my:2, width:'100px'}}>Go back</Button>
                    <Typography variant="h4" gutterBottom>
                        📊 Detailed Evaluation Results
                    </Typography>
                    <Typography variant="h6" color="text.secondary">
                        {results.frameworkTitle}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Dataset: {results.datasetName} | {results.totalRecords} records tested
                    </Typography>
                </Box>
                <Button
                    variant="outlined"
                    startIcon={<Download />}
                    onClick={handleExportResults}
                >
                    Export CSV
                </Button>
            </Box>

            {/* Summary Cards */}
            <Grid container spacing={3} sx={{ mb: 3 }}>
                <Grid item xs={12} sm={6} md={3}>
                    <Card>
                        <CardContent>
                            <Typography variant="h3" color="primary" gutterBottom>
                                {results.summary?.overallAccuracy?.toFixed(1) || 0}%
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                Overall Accuracy
                            </Typography>
                            <LinearProgress
                                variant="determinate"
                                value={results.summary?.overallAccuracy || 0}
                                color={getAccuracyColor(results.summary?.overallAccuracy || 0)}
                                sx={{ mt: 1 }}
                            />
                        </CardContent>
                    </Card>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <Card>
                        <CardContent>
                            <Typography variant="h3" color="success.main" gutterBottom>
                                {results.summary?.successfulAnalyses || 0}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                Successful Analyses
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                                out of {results.totalRecords} total
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <Card>
                        <CardContent>
                            <Typography variant="h3" color="info.main" gutterBottom>
                                {Object.keys(results.metricResults || {}).length}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                Metrics Evaluated
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <Card>
                        <CardContent>
                            <Typography variant="h3" gutterBottom>
                                {Math.round(results.totalDuration / 1000)}s
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                Total Duration
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                                {Math.round(results.analytics?.timeAnalysis?.averageTimePerRecord || 0)}ms/record
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            {/* Tabs for different views */}
            <Card sx={{ mb: 3 }}>
                <Tabs value={activeTab} onChange={(e, newValue) => setActiveTab(newValue)}>
                    <Tab label="Metric Performance" icon={<Assessment />} />
                    <Tab label="Record Details" icon={<DataUsage />} />
                    <Tab label="Analytics" icon={<Timeline />} />
                </Tabs>
            </Card>

            {/* Tab Content */}
            {activeTab === 0 && (
                <Grid container spacing={3}>
                    {/* Metric Performance Overview */}
                    <Grid item xs={12}>
                        <Card>
                            <CardContent>
                                <Typography variant="h6" gutterBottom>
                                    🎯 Metric Performance Breakdown
                                </Typography>

                                {results.metricResults && Object.keys(results.metricResults).length > 0 ? (
                                    <Grid container spacing={2}>
                                        {Object.entries(results.metricResults).map(([metricName, metricData]) => (
                                            <Grid item xs={12} md={6} lg={4} key={metricName}>
                                                <Card variant="outlined">
                                                    <CardContent>
                                                        <Box display="flex" alignItems="center" gap={1} mb={2}>
                                                            {getMetricIcon(metricName)}
                                                            <Typography variant="h6">
                                                                {metricName.replace(/_/g, ' ').toUpperCase()}
                                                            </Typography>
                                                        </Box>

                                                        <Box mb={2}>
                                                            <Typography variant="h4" color="primary">
                                                                {metricData.accuracy?.toFixed(1) || 0}%
                                                            </Typography>
                                                            <Chip
                                                                label={getAccuracyLabel(metricData.accuracy || 0)}
                                                                color={getAccuracyColor(metricData.accuracy || 0)}
                                                                size="small"
                                                            />
                                                        </Box>

                                                        <LinearProgress
                                                            variant="determinate"
                                                            value={metricData.accuracy || 0}
                                                            color={getAccuracyColor(metricData.accuracy || 0)}
                                                            sx={{ mb: 2 }}
                                                        />

                                                        <Typography variant="body2" color="text.secondary">
                                                            <strong>Tests:</strong> {metricData.totalTests || 0} |
                                                            <strong> Correct:</strong> {metricData.correctPredictions || 0}
                                                        </Typography>
                                                        <Typography variant="body2" color="text.secondary">
                                                            <strong>Column:</strong> {metricData.column}
                                                        </Typography>

                                                        {metricData.examples && metricData.examples.length > 0 && (
                                                            <Accordion sx={{ mt: 2 }}>
                                                                <AccordionSummary expandIcon={<ExpandMore />}>
                                                                    <Typography variant="body2">
                                                                        View Examples ({metricData.examples.length})
                                                                    </Typography>
                                                                </AccordionSummary>
                                                                <AccordionDetails>
                                                                    <List dense>
                                                                        {metricData.examples.slice(0, 3).map((example, idx) => (
                                                                            <ListItem key={idx}>
                                                                                <ListItemIcon>
                                                                                    {example.isCorrect ?
                                                                                        <CheckCircle color="success" /> :
                                                                                        <Error color="error" />
                                                                                    }
                                                                                </ListItemIcon>
                                                                                <ListItemText
                                                                                    primary={example.record}
                                                                                    secondary={
                                                                                        <Box>
                                                                                            <Typography variant="caption">
                                                                                                Predicted: {example.predicted}
                                                                                            </Typography>
                                                                                            <br />
                                                                                            <Typography variant="caption">
                                                                                                Actual: {example.actual}
                                                                                            </Typography>
                                                                                        </Box>
                                                                                    }
                                                                                />
                                                                            </ListItem>
                                                                        ))}
                                                                    </List>
                                                                </AccordionDetails>
                                                            </Accordion>
                                                        )}
                                                    </CardContent>
                                                </Card>
                                            </Grid>
                                        ))}
                                    </Grid>
                                ) : (
                                    <Alert severity="info">
                                        No metric results available for this evaluation.
                                    </Alert>
                                )}
                            </CardContent>
                        </Card>
                    </Grid>
                </Grid>
            )}

            {activeTab === 1 && (
                <Grid container spacing={3}>
                    {/* Individual Record Results */}
                    <Grid item xs={12}>
                        <Card>
                            <CardContent>
                                <Typography variant="h6" gutterBottom>
                                    📋 Individual Record Analysis
                                </Typography>

                                {results.recordResults && results.recordResults.length > 0 ? (
                                    <Box>
                                        {results.recordResults.map((record, index) => (
                                            <Accordion key={index} sx={{ mb: 1 }}>
                                                <AccordionSummary expandIcon={<ExpandMore />}>
                                                    <Box display="flex" alignItems="center" gap={2} width="100%">
                                                        <Box display="flex" alignItems="center" gap={1}>
                                                            {record.error ? (
                                                                <Error color="error" />
                                                            ) : (
                                                                <CheckCircle color="success" />
                                                            )}
                                                            <Typography variant="h6">
                                                                {record.recordName || `Record ${index + 1}`}
                                                            </Typography>
                                                        </Box>

                                                        <Box ml="auto" display="flex" alignItems="center" gap={1}>
                                                            {!record.error && (
                                                                <>
                                                                    <Chip
                                                                        label={`${record.accuracy?.toFixed(1) || 0}%`}
                                                                        color={getAccuracyColor(record.accuracy || 0)}
                                                                        size="small"
                                                                    />
                                                                    <Typography variant="body2" color="text.secondary">
                                                                        {record.comparison?.metricComparisons?.length || 0} metrics
                                                                    </Typography>
                                                                </>
                                                            )}
                                                        </Box>
                                                    </Box>
                                                </AccordionSummary>

                                                <AccordionDetails>
                                                    {record.error ? (
                                                        <Alert severity="error">
                                                            Analysis failed: {record.error}
                                                        </Alert>
                                                    ) : (
                                                        <Box>
                                                            {/* LLM Analysis Response */}
                                                            <Accordion>
                                                                <AccordionSummary expandIcon={<ExpandMore />}>
                                                                    <Typography variant="subtitle1">
                                                                        🧠 AI Analysis Response
                                                                    </Typography>
                                                                </AccordionSummary>
                                                                <AccordionDetails>
                                                                    <Paper variant="outlined" sx={{ p: 2, bgcolor: 'grey.50' }}>
                                                                        <Typography variant="body2" style={{ whiteSpace: 'pre-wrap' }}>
                                                                            {typeof record.analysisResponse === 'object' && record.analysisResponse !== null
                                                                                ? (
                                                                                    <pre style={{ whiteSpace: 'pre-wrap', margin: 0 }}>
                                                                                        {JSON.stringify(record.analysisResponse, null, 2)}
                                                                                    </pre>
                                                                                )
                                                                                : (record.analysisResponse || 'No response available')
                                                                            }
                                                                        </Typography>
                                                                    </Paper>
                                                                </AccordionDetails>
                                                            </Accordion>

                                                            {/* Extracted Predictions */}
                                                            {record.extractedResult && (
                                                                <Accordion>
                                                                    <AccordionSummary expandIcon={<ExpandMore />}>
                                                                        <Typography variant="subtitle1">
                                                                            🎯 Extracted Predictions
                                                                        </Typography>
                                                                    </AccordionSummary>
                                                                    <AccordionDetails>
                                                                        <TableContainer component={Paper} variant="outlined">
                                                                            <Table size="small">
                                                                                <TableHead>
                                                                                    <TableRow>
                                                                                        <TableCell>Prediction Type</TableCell>
                                                                                        <TableCell>AI Prediction</TableCell>
                                                                                    </TableRow>
                                                                                </TableHead>
                                                                                <TableBody>
                                                                                    {Object.entries(record.extractedResult).map(([key, value]) => (
                                                                                        <TableRow key={key}>
                                                                                            <TableCell>
                                                                                                {key.replace(/_/g, ' ').toUpperCase()}
                                                                                            </TableCell>
                                                                                            <TableCell>
                                                                                                {typeof value === 'object' && value !== null
                                                                                                    ? (
                                                                                                        <pre style={{ whiteSpace: 'pre-wrap', margin: 0 }}>
                                                                                                            {JSON.stringify(value, null, 2)}
                                                                                                        </pre>
                                                                                                    )
                                                                                                    : String(value)
                                                                                                }
                                                                                            </TableCell>
                                                                                        </TableRow>
                                                                                    ))}
                                                                                </TableBody>
                                                                            </Table>
                                                                        </TableContainer>
                                                                    </AccordionDetails>
                                                                </Accordion>
                                                            )}

                                                            {/* Metric Comparisons */}
                                                            {record.comparison?.metricComparisons && (
                                                                <Accordion defaultExpanded>
                                                                    <AccordionSummary expandIcon={<ExpandMore />}>
                                                                        <Typography variant="subtitle1">
                                                                            ⚖️ Accuracy Comparison
                                                                        </Typography>
                                                                    </AccordionSummary>
                                                                    <AccordionDetails>
                                                                        <TableContainer component={Paper} variant="outlined">
                                                                            <Table size="small">
                                                                                <TableHead>
                                                                                    <TableRow>
                                                                                        <TableCell>Metric</TableCell>
                                                                                        <TableCell>AI Predicted</TableCell>
                                                                                        <TableCell>Dataset Actual</TableCell>
                                                                                        <TableCell>Match</TableCell>
                                                                                        <TableCell>Accuracy</TableCell>
                                                                                    </TableRow>
                                                                                </TableHead>
                                                                                <TableBody>
                                                                                    {record.comparison.metricComparisons.map((comparison, idx) => (
                                                                                        <TableRow key={idx}>
                                                                                            <TableCell>
                                                                                                <Box display="flex" alignItems="center" gap={1}>
                                                                                                    {getMetricIcon(comparison.metric)}
                                                                                                    {comparison.metric.replace(/_/g, ' ')}
                                                                                                </Box>
                                                                                            </TableCell>
                                                                                            <TableCell>
                                                                                                <Typography variant="body2" noWrap>
                                                                                                    {String(comparison.predicted).substring(0, 50)}
                                                                                                    {String(comparison.predicted).length > 50 && '...'}
                                                                                                </Typography>
                                                                                            </TableCell>
                                                                                            <TableCell>
                                                                                                <Typography variant="body2" noWrap>
                                                                                                    {String(comparison.actual).substring(0, 50)}
                                                                                                    {String(comparison.actual).length > 50 && '...'}
                                                                                                </Typography>
                                                                                            </TableCell>
                                                                                            <TableCell>
                                                                                                {comparison.isCorrect ? (
                                                                                                    <CheckCircle color="success" />
                                                                                                ) : (
                                                                                                    <Error color="error" />
                                                                                                )}
                                                                                            </TableCell>
                                                                                            <TableCell>
                                                                                                <Chip
                                                                                                    label={`${comparison.accuracy?.toFixed(1) || 0}%`}
                                                                                                    color={getAccuracyColor(comparison.accuracy || 0)}
                                                                                                    size="small"
                                                                                                />
                                                                                            </TableCell>
                                                                                        </TableRow>
                                                                                    ))}
                                                                                </TableBody>
                                                                            </Table>
                                                                        </TableContainer>
                                                                    </AccordionDetails>
                                                                </Accordion>
                                                            )}
                                                        </Box>
                                                    )}
                                                </AccordionDetails>
                                            </Accordion>
                                        ))}
                                    </Box>
                                ) : (
                                    <Alert severity="info">
                                        No individual record results available.
                                    </Alert>
                                )}
                            </CardContent>
                        </Card>
                    </Grid>
                </Grid>
            )}

            {activeTab === 2 && (
                <Grid container spacing={3}>
                    {/* Analytics */}
                    <Grid item xs={12} md={6}>
                        <Card>
                            <CardContent>
                                <Typography variant="h6" gutterBottom>
                                    📈 Performance Distribution
                                </Typography>

                                {results.analytics?.recordPerformanceDistribution && (
                                    <Box>
                                        {Object.entries(results.analytics.recordPerformanceDistribution).map(([level, count]) => (
                                            <Box key={level} mb={2}>
                                                <Box display="flex" justifyContent="space-between" mb={1}>
                                                    <Typography variant="body2" sx={{ textTransform: 'capitalize' }}>
                                                        {level} ({count} records)
                                                    </Typography>
                                                    <Typography variant="body2" color="text.secondary">
                                                        {((count / results.totalRecords) * 100).toFixed(1)}%
                                                    </Typography>
                                                </Box>
                                                <LinearProgress
                                                    variant="determinate"
                                                    value={(count / results.totalRecords) * 100}
                                                    color={
                                                        level === 'excellent' ? 'success' :
                                                            level === 'good' ? 'primary' :
                                                                level === 'fair' ? 'warning' : 'error'
                                                    }
                                                />
                                            </Box>
                                        ))}
                                    </Box>
                                )}
                            </CardContent>
                        </Card>
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <Card>
                            <CardContent>
                                <Typography variant="h6" gutterBottom>
                                    ⏱️ Performance Metrics
                                </Typography>

                                {results.analytics?.metricPerformanceRanking && (
                                    <List>
                                        {results.analytics.metricPerformanceRanking.slice(0, 5).map((metric, index) => (
                                            <ListItem key={index}>
                                                <ListItemIcon>
                                                    {getMetricIcon(metric.metric)}
                                                </ListItemIcon>
                                                <ListItemText
                                                    primary={
                                                        <Box display="flex" justifyContent="space-between">
                                                            <Typography variant="body2">
                                                                {metric.metric.replace(/_/g, ' ')}
                                                            </Typography>
                                                            <Chip
                                                                label={`${metric.accuracy?.toFixed(1)}%`}
                                                                color={getAccuracyColor(metric.accuracy)}
                                                                size="small"
                                                            />
                                                        </Box>
                                                    }
                                                    secondary={`${metric.totalTests} tests performed`}
                                                />
                                            </ListItem>
                                        ))}
                                    </List>
                                )}

                                <Divider sx={{ my: 2 }} />

                                <Typography variant="body2" color="text.secondary">
                                    <strong>Avg Time per Record:</strong> {Math.round(results.analytics?.timeAnalysis?.averageTimePerRecord || 0)}ms
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    <strong>Est. Time for 100 Records:</strong> {Math.round((results.analytics?.timeAnalysis?.estimatedTimeFor100Records || 0) / 1000)}s
                                </Typography>
                            </CardContent>
                        </Card>
                    </Grid>

                    <Grid item xs={12}>
                        <Card>
                            <CardContent>
                                <Typography variant="h6" gutterBottom>
                                    🔧 Evaluation Configuration
                                </Typography>

                                <Grid container spacing={2}>
                                    <Grid item xs={12} md={6}>
                                        <Typography variant="body2" color="text.secondary" gutterBottom>
                                            Selected Metrics:
                                        </Typography>
                                        <Box display="flex" flexWrap="wrap" gap={1}>
                                            {results.validatedMetrics?.map((metric, index) => (
                                                <Chip
                                                    key={index}
                                                    label={`${metric.metric} (${metric.column})`}
                                                    size="small"
                                                    variant="outlined"
                                                />
                                            ))}
                                        </Box>
                                    </Grid>

                                    <Grid item xs={12} md={6}>
                                        <Typography variant="body2" color="text.secondary" gutterBottom>
                                            Configuration:
                                        </Typography>
                                        <Typography variant="body2">
                                            Mode: {results.evaluationConfig?.evaluationMode}
                                        </Typography>
                                        <Typography variant="body2">
                                            Max Records: {results.evaluationConfig?.maxRecords}
                                        </Typography>
                                        <Typography variant="body2">
                                            Custom Rules: {results.evaluationConfig?.customRules?.length || 0}
                                        </Typography>
                                    </Grid>
                                </Grid>
                            </CardContent>
                        </Card>
                    </Grid>
                </Grid>
            )}
        </Box>
    );
};

export default DetailedEvaluationResults;