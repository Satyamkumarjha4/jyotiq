// src/components/ValidationDashboard.jsx
import React, { useState, useEffect } from 'react';
import {
    Container,
    Grid,
    Card,
    CardContent,
    CardHeader,
    Tabs,
    Tab,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Alert,
    Button,
    Box,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Typography,
    CircularProgress,
} from '@mui/material';
import {
    LineChart,
    Line,
    BarChart,
    Bar,
    PieChart,
    Pie,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    Cell,
} from 'recharts';
import axios from 'axios';
import DatePicker from 'react-datepicker'; // Using react-datepicker for simplicity, could integrate with MUI alternatives
import 'react-datepicker/dist/react-datepicker.css';
import { styled } from '@mui/system';

// Basic styling adjustments for DatePicker to fit within MUI forms
const DatePickerWrapper = styled(FormControl)({
    width: '100%',
    '& .react-datepicker-wrapper': {
        width: '100%',
    },
    '& .react-datepicker__input-container input': {
        padding: '10px 12px',
        border: '1px solid #ced4da', // Bootstrap-like border, adjust as needed
        borderRadius: '4px',
        width: '100%',
        boxSizing: 'border-box',
        '&:focus': {
            borderColor: '#007bff', // Bootstrap-like focus color, adjust as needed
            boxShadow: '0 0 0 0.2rem rgba(0, 123, 255, 0.25)', // Bootstrap-like focus shadow
            outline: 'none',
        },
    },
});

/**
 * Dashboard component for the Validation Module
 * Displays metrics, charts, and insights about prediction accuracy
 */
const ValidationDashboard = () => {
    // State for metrics data
    const [metrics, setMetrics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // State for filters
    const [category, setCategory] = useState('');
    const [startDate, setStartDate] = useState(null);
    const [endDate, setEndDate] = useState(null);
    const [categories, setCategories] = useState([]);
    // State for active tab
    const [activeTab, setActiveTab] = useState('accuracy');
    // Handle tab change
    const handleTabChange = (event, newValue) => {
        setActiveTab(newValue);
    };
    // Colors for charts
    const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

    // Load all categories for filter dropdown
    useEffect(() => {
        const fetchCategories = async () => {
            try {
                // In a real implementation, this would be a request to your API
                // For now, we'll use mock data
                setCategories(['Marriage', 'Career', 'Health', 'Finance', 'Education']);
            } catch (err) {
                console.error('Error fetching categories:', err);
            }
        };

        fetchCategories();
    }, []);

    // Load dashboard metrics
    useEffect(() => {
        const fetchMetrics = async () => {
            setLoading(true);
            setError(null);

            try {
                // Build query parameters
                const params = new URLSearchParams();
                if (category) params.append('category', category);
                if (startDate) params.append('startDate', startDate.toISOString());
                if (endDate) params.append('endDate', endDate.toISOString());

                // In a real implementation, this would be a request to your API
                // For now, we'll use mock data
                setTimeout(() => {
                    setMetrics(getMockDashboardData());
                    setLoading(false);
                }, 1000);

                // Real implementation would be:
                // const response = await axios.get('/api/validation/metrics?' + params.toString());
                // setMetrics(response.data.metrics);
                // setLoading(false);
            } catch (err) {
                setError('Error loading dashboard metrics');
                setLoading(false);
                console.error('Error fetching dashboard metrics:', err);
            }
        };

        fetchMetrics();
    }, [category, startDate, endDate]);

    // Apply filters
    const handleFilterApply = () => {
        // This will trigger the useEffect above because we're changing state
    };

    // Reset filters
    const handleFilterReset = () => {
        setCategory('');
        setStartDate(null);
        setEndDate(null);
    };

    // Generate filter UI
    const renderFilters = () => (
        <Box sx={{ mb: 4 }}>
            <Box sx={{ 
                display: 'flex', 
                gap: 2, 
                alignItems: 'flex-end',
                flexWrap: 'wrap',
                p: 3,
                backgroundColor: 'white',
                borderRadius: 2,
                border: '1px solid #e2e8f0',
                boxShadow: 'none'
            }}>
                <FormControl sx={{ minWidth: 150 }}>
                    <InputLabel id="category-label">Category</InputLabel>
                    <Select
                        labelId="category-label"
                        id="category-select"
                        value={category}
                        label="Category"
                        onChange={(e) => setCategory(e.target.value)}
                        sx={{
                            '& .MuiOutlinedInput-notchedOutline': {
                                borderColor: '#e2e8f0',
                            },
                            '&:hover .MuiOutlinedInput-notchedOutline': {
                                borderColor: '#cbd5e0',
                            },
                            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                                borderColor: '#4299e1',
                            }
                        }}
                    >
                        <MenuItem value="">All Categories</MenuItem>
                        {categories.map(cat => (
                            <MenuItem key={cat} value={cat}>{cat}</MenuItem>
                        ))}
                    </Select>
                </FormControl>

                <DatePickerWrapper sx={{ minWidth: 200 }}>
                    <DatePicker
                        selected={startDate}
                        onChange={date => setStartDate(date)}
                        selectsStart
                        startDate={startDate}
                        endDate={endDate}
                        maxDate={new Date()}
                        placeholderText="Select start date"
                        dateFormat="MMMM d, yyyy"
                    />
                    <InputLabel shrink htmlFor="start-date-picker" sx={{ 
                        position: 'absolute', 
                        top: '-8px', 
                        left: '12px', 
                        bgcolor: 'white', 
                        px: '4px',
                        fontSize: '0.75rem',
                        color: '#718096'
                    }}>
                        Start Date
                    </InputLabel>
                </DatePickerWrapper>

                <DatePickerWrapper sx={{ minWidth: 200 }}>
                    <DatePicker
                        selected={endDate}
                        onChange={date => setEndDate(date)}
                        selectsEnd
                        startDate={startDate}
                        endDate={endDate}
                        minDate={startDate}
                        maxDate={new Date()}
                        placeholderText="Select end date"
                        dateFormat="MMMM d, yyyy"
                    />
                    <InputLabel shrink htmlFor="end-date-picker" sx={{ 
                        position: 'absolute', 
                        top: '-8px', 
                        left: '12px', 
                        bgcolor: 'white', 
                        px: '4px',
                        fontSize: '0.75rem',
                        color: '#718096'
                    }}>
                        End Date
                    </InputLabel>
                </DatePickerWrapper>

                <Button
                    variant="contained"
                    onClick={() => { }}
                    sx={{ 
                        mr: 1,
                        backgroundColor: '#4299e1',
                        '&:hover': {
                            backgroundColor: '#3182ce',
                        },
                        px: 3,
                        py: 1.5,
                        borderRadius: 2,
                        textTransform: 'none',
                        fontWeight: 500
                    }}
                >
                    Apply
                </Button>
                <Button
                    variant="outlined"
                    onClick={handleFilterReset}
                    sx={{
                        borderColor: '#e2e8f0',
                        color: '#718096',
                        '&:hover': {
                            borderColor: '#cbd5e0',
                            backgroundColor: '#f7fafc',
                        },
                        px: 3,
                        py: 1.5,
                        borderRadius: 2,
                        textTransform: 'none',
                        fontWeight: 500
                    }}
                >
                    Reset
                </Button>
            </Box>
        </Box>
    );

    // Overview section
    const renderOverviewSection = () => {
        if (!metrics) return null;

        const {
            totalPredictions,
            correctPredictions,
            overallAccuracy,
            avgTemporalAccuracy
        } = metrics.overallMetrics;

        return (
            <Box sx={{ 
                display: 'flex', 
                gap: 2, 
                flexWrap: 'wrap',
                mb: 4 
            }}>
                <Card sx={{
                    flex: '1 1 200px',
                    minWidth: '200px',
                    p: 3,
                    backgroundColor: 'white',
                    borderRadius: 2,
                    border: '1px solid #e2e8f0',
                    boxShadow: 'none',
                    height: '120px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    alignItems: 'center',
                    textAlign: 'center'
                }}>
                    <Typography variant="h3" sx={{ 
                        fontWeight: 700, 
                        color: '#2d3748', 
                        fontSize: '2.5rem',
                        lineHeight: 1,
                        mb: 1 
                    }}>
                        {totalPredictions.toLocaleString()}
                    </Typography>
                    <Typography variant="body1" sx={{ 
                        color: '#718096',
                        fontSize: '0.95rem',
                        fontWeight: 500
                    }}>
                        Total Predictions
                    </Typography>
                </Card>

                <Card sx={{
                    flex: '1 1 200px',
                    minWidth: '200px',
                    p: 3,
                    backgroundColor: 'white',
                    borderRadius: 2,
                    border: '1px solid #e2e8f0',
                    boxShadow: 'none',
                    height: '120px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    alignItems: 'center',
                    textAlign: 'center'
                }}>
                    <Typography variant="h3" sx={{ 
                        fontWeight: 700, 
                        color: '#2d3748', 
                        fontSize: '2.5rem',
                        lineHeight: 1,
                        mb: 1 
                    }}>
                        {correctPredictions.toLocaleString()}
                    </Typography>
                    <Typography variant="body1" sx={{ 
                        color: '#718096',
                        fontSize: '0.95rem',
                        fontWeight: 500
                    }}>
                        Correct Predictions
                    </Typography>
                </Card>

                <Card sx={{
                    flex: '1 1 200px',
                    minWidth: '200px',
                    p: 3,
                    backgroundColor: 'white',
                    borderRadius: 2,
                    border: '1px solid #e2e8f0',
                    boxShadow: 'none',
                    height: '120px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    alignItems: 'center',
                    textAlign: 'center'
                }}>
                    <Typography variant="h3" sx={{ 
                        fontWeight: 700, 
                        color: '#2d3748', 
                        fontSize: '2.5rem',
                        lineHeight: 1,
                        mb: 1 
                    }}>
                        {(overallAccuracy * 100).toFixed(1)}%
                    </Typography>
                    <Typography variant="body1" sx={{ 
                        color: '#718096',
                        fontSize: '0.95rem',
                        fontWeight: 500
                    }}>
                        Overall Accuracy
                    </Typography>
                </Card>

                <Card sx={{
                    flex: '1 1 200px',
                    minWidth: '200px',
                    p: 3,
                    backgroundColor: 'white',
                    borderRadius: 2,
                    border: '1px solid #e2e8f0',
                    boxShadow: 'none',
                    height: '120px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    alignItems: 'center',
                    textAlign: 'center'
                }}>
                    <Typography variant="h3" sx={{ 
                        fontWeight: 700, 
                        color: '#2d3748', 
                        fontSize: '2.5rem',
                        lineHeight: 1,
                        mb: 1 
                    }}>
                        {(avgTemporalAccuracy * 100).toFixed(1)}%
                    </Typography>
                    <Typography variant="body1" sx={{ 
                        color: '#718096',
                        fontSize: '0.95rem',
                        fontWeight: 500
                    }}>
                        Temporal Accuracy
                    </Typography>
                </Card>
            </Box>
        );
    };

    // Category accuracy chart
    const renderCategoryAccuracyChart = () => {
        if (!metrics) return null;

        return (
            <Card sx={{ 
                p: 3,
                backgroundColor: 'white',
                borderRadius: 2,
                border: '1px solid #e2e8f0',
                boxShadow: 'none',
                height: '400px'
            }}>
                <Typography variant="h6" sx={{ 
                    color: '#2d3748', 
                    fontWeight: 600, 
                    mb: 3,
                    fontSize: '1.1rem'
                }}>
                    Accuracy by Category
                </Typography>
                <ResponsiveContainer width="100%" height={320}>
                    <BarChart data={metrics.categoryMetrics}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis 
                            dataKey="category" 
                            stroke="#718096" 
                            fontSize={12}
                            tickLine={false}
                            axisLine={false}
                        />
                        <YAxis 
                            tickFormatter={(value) => `${(value * 100).toFixed(0)}%`}
                            stroke="#718096" 
                            fontSize={12}
                            tickLine={false}
                            axisLine={false}
                            domain={[0, 1]}
                            ticks={[0, 0.2, 0.4, 0.6, 0.8, 1]}
                        />
                        <Tooltip
                            formatter={(value) => [`${(value * 100).toFixed(1)}%`, 'Accuracy']}
                            labelFormatter={(value) => `Category: ${value}`}
                            contentStyle={{
                                backgroundColor: 'white',
                                border: '1px solid #e2e8f0',
                                borderRadius: '8px',
                                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                            }}
                        />
                        <Bar
                            dataKey="accuracy"
                            name="Accuracy"
                            radius={[4, 4, 0, 0]}
                        >
                            {metrics.categoryMetrics.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </Card>
        );
    };

    // Temporal accuracy chart
    const renderTemporalAccuracyChart = () => {
        if (!metrics) return null;

        return (
            <Card sx={{ 
                p: 3,
                backgroundColor: 'white',
                borderRadius: 2,
                border: '1px solid #e2e8f0',
                boxShadow: 'none',
                height: '400px'
            }}>
                <Typography variant="h6" sx={{ 
                    color: '#2d3748', 
                    fontWeight: 600, 
                    mb: 3,
                    fontSize: '1.1rem'
                }}>
                    Temporal Accuracy Over Time
                </Typography>
                <ResponsiveContainer width="100%" height={320}>
                    <LineChart data={metrics.temporalTrend}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis
                            dataKey="month"
                            stroke="#718096" 
                            fontSize={12}
                            tickLine={false}
                            axisLine={false}
                            tickFormatter={(value, index) => {
                                const item = metrics.temporalTrend[index];
                                return item ? `${item.month}/${item.year}` : '';
                            }}
                        />
                        <YAxis 
                            tickFormatter={(value) => `${(value * 100).toFixed(0)}%`}
                            stroke="#718096" 
                            fontSize={12}
                            tickLine={false}
                            axisLine={false}
                            domain={[0, 1]}
                            ticks={[0, 0.25, 0.5, 0.75, 1]}
                        />
                        <Tooltip
                            formatter={(value) => [`${(value * 100).toFixed(1)}%`, 'Accuracy']}
                            labelFormatter={(value, payload) => {
                                if (payload && payload.length) {
                                    const item = payload[0].payload;
                                    return `${item.month}/${item.year}`;
                                }
                                return '';
                            }}
                            contentStyle={{
                                backgroundColor: 'white',
                                border: '1px solid #e2e8f0',
                                borderRadius: '8px',
                                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                            }}
                        />
                        <Line
                            type="monotone"
                            dataKey="avgTemporalAccuracy"
                            stroke="#8884d8"
                            name="Temporal Accuracy"
                            strokeWidth={2}
                            dot={{ fill: '#8884d8', strokeWidth: 2, r: 4 }}
                        />
                        <Line
                            type="monotone"
                            dataKey="accuracyRate"
                            stroke="#82ca9d"
                            name="Prediction Accuracy"
                            strokeWidth={2}
                            dot={{ fill: '#82ca9d', strokeWidth: 2, r: 4 }}
                        />
                    </LineChart>
                </ResponsiveContainer>
            </Card>
        );
    };

    // Rule performance table
    const renderRulePerformanceTable = () => {
        if (!metrics) return null;

        return (
            <Card sx={{ mb: 4 }}>
                <CardHeader title="Top Performing Rules" />
                <CardContent>
                    <TableContainer>
                        <Table stickyHeader aria-label="rule performance table">
                            <TableHead>
                                <TableRow>
                                    <TableCell>Category</TableCell>
                                    <TableCell>Condition</TableCell>
                                    <TableCell>Effect</TableCell>
                                    <TableCell align="right">Total Usage</TableCell>
                                    <TableCell align="right">Accuracy</TableCell>
                                    <TableCell align="right">Confidence</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {metrics.rulePerformance.map((rule, index) => (
                                    <TableRow
                                        key={index}
                                        sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
                                    >
                                        <TableCell component="th" scope="row">{rule.category}</TableCell>
                                        <TableCell>{rule.condition}</TableCell>
                                        <TableCell>{rule.effect}</TableCell>
                                        <TableCell align="right">{rule.totalUsage}</TableCell>
                                        <TableCell align="right">{(rule.accuracyScore * 100).toFixed(1)}%</TableCell>
                                        <TableCell align="right">{(rule.confidenceScore * 100).toFixed(1)}%</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </CardContent>
            </Card>
        );
    };

    // Feedback statistics
    const renderFeedbackStats = () => {
        if (!metrics) return null;

        const { totalFeedback, positiveFeedback, negativeFeedback } = metrics.feedbackStats;

        const pieData = [
            { name: 'Positive', value: positiveFeedback },
            { name: 'Negative', value: negativeFeedback }
        ];

        return (
            <Card sx={{ mb: 4 }}>
                <CardHeader title="User Feedback" />
                <CardContent>
                    <Grid container spacing={3}>
                        <Grid item xs={12} md={5}>
                            <Box sx={{ textAlign: 'center', mb: 3 }}>
                                <Typography variant="h6" component="div">Feedback Distribution</Typography>
                                <ResponsiveContainer width="100%" height={200}>
                                    <PieChart>
                                        <Pie
                                            data={pieData}
                                            cx="50%"
                                            cy="50%"
                                            labelLine={false}
                                            outerRadius={80}
                                            dataKey="value"
                                            label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                                        >
                                            {pieData.map((entry, index) => (
                                                <Cell
                                                    key={`cell-${index}`}
                                                    fill={index === 0 ? '#00C49F' : '#FF8042'}
                                                />
                                            ))}
                                        </Pie>
                                        <Tooltip
                                            formatter={(value) => [value, 'Count']}
                                        />
                                    </PieChart>
                                </ResponsiveContainer>
                                <Typography variant="body1" sx={{ mt: 2 }}>
                                    <strong>Total Feedback:</strong> {totalFeedback}
                                </Typography>
                            </Box>
                        </Grid>
                        <Grid item xs={12} md={7}>
                            <Typography variant="h6" component="div" sx={{ mb: 2 }}>Rules with Most Negative Feedback</Typography>
                            <TableContainer>
                                <Table striped bordered hover size="small">
                                    <TableHead>
                                        <TableRow>
                                            <TableCell>Category</TableCell>
                                            <TableCell>Condition</TableCell>
                                            <TableCell align="right">Negative Count</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {metrics.feedbackStats.problematicRules.slice(0, 5).map((rule, index) => (
                                            <TableRow
                                                key={index}
                                                sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
                                            >
                                                <TableCell component="th" scope="row">{rule.category}</TableCell>
                                                <TableCell>{rule.condition}</TableCell>
                                                <TableCell align="right">{rule.negativeFeedbackCount}</TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </Grid>
                    </Grid>
                </CardContent>
            </Card>
        );
    };

    // Main dashboard container
    return (
        <Container maxWidth="lg" sx={{ py: 4, backgroundColor: '#f7fafc', minHeight: '100vh' }}>
            <Typography variant="h4" component="h1" sx={{ 
                fontWeight: 600, 
                color: '#2d3748', 
                mb: 4,
                fontSize: '2rem'
            }}>
                Validation Dashboard
            </Typography>

            {renderFilters()}

            {loading ? (
                <Box sx={{ textAlign: 'center', py: 5 }}>
                    <CircularProgress />
                    <Typography variant="body1" sx={{ mt: 2 }}>Loading dashboard metrics...</Typography>
                </Box>
            ) : error ? (
                <Alert severity="error">{error}</Alert>
            ) : (
                <Box>
                    {renderOverviewSection()}

                    <Box sx={{ 
                        borderBottom: 1, 
                        borderColor: '#e2e8f0', 
                        mb: 4,
                        backgroundColor: 'white',
                        borderRadius: 2,
                        border: '1px solid #e2e8f0',
                        boxShadow: 'none'
                    }}>
                        <Tabs 
                            value={activeTab} 
                            onChange={handleTabChange} 
                            aria-label="dashboard tabs"
                            sx={{
                                '& .MuiTab-root': {
                                    textTransform: 'none',
                                    fontWeight: 500,
                                    color: '#718096',
                                    '&.Mui-selected': {
                                        color: '#2d3748',
                                    }
                                },
                                '& .MuiTabs-indicator': {
                                    backgroundColor: '#4299e1',
                                    height: 3,
                                    borderRadius: '2px 2px 0 0'
                                }
                            }}
                        >
                            <Tab label="ACCURACY ANALYSIS" value="accuracy" />
                            <Tab label="RULE PERFORMANCE" value="rules" />
                            <Tab label="USER FEEDBACK" value="feedback" />
                        </Tabs>
                    </Box>

                    {activeTab === 'accuracy' && (
                        <Box sx={{ 
                            display: 'flex', 
                            gap: 2, 
                            flexWrap: 'wrap' 
                        }}>
                            <Box sx={{ flex: '1 1 400px', minWidth: '400px' }}>
                                {renderCategoryAccuracyChart()}
                            </Box>
                            <Box sx={{ flex: '1 1 400px', minWidth: '400px' }}>
                                {renderTemporalAccuracyChart()}
                            </Box>
                        </Box>
                    )}

                    {activeTab === 'rules' && renderRulePerformanceTable()}

                    {activeTab === 'feedback' && renderFeedbackStats()}

                    <Card sx={{
                        mt: 4,
                        p: 3,
                        backgroundColor: 'white',
                        borderRadius: 2,
                        border: '1px solid #e2e8f0',
                        boxShadow: 'none'
                    }}>
                        <Typography variant="h6" sx={{ 
                            color: '#2d3748', 
                            fontWeight: 600, 
                            mb: 3,
                            fontSize: '1.1rem'
                        }}>
                            Validation Actions
                        </Typography>
                        <Box sx={{ 
                            display: 'flex', 
                            gap: 2, 
                            flexWrap: 'wrap' 
                        }}>
                            <Button 
                                variant="contained" 
                                sx={{ 
                                    flex: '1 1 200px',
                                    backgroundColor: '#4299e1',
                                    '&:hover': {
                                        backgroundColor: '#3182ce',
                                    },
                                    py: 1.5,
                                    borderRadius: 2,
                                    textTransform: 'none',
                                    fontWeight: 500
                                }}
                            >
                                Run Validation on Dataset
                            </Button>
                            <Button 
                                variant="contained" 
                                sx={{ 
                                    flex: '1 1 200px',
                                    backgroundColor: '#48bb78',
                                    '&:hover': {
                                        backgroundColor: '#38a169',
                                    },
                                    py: 1.5,
                                    borderRadius: 2,
                                    textTransform: 'none',
                                    fontWeight: 500
                                }}
                            >
                                Generate Validation Report
                            </Button>
                            <Button 
                                variant="contained" 
                                sx={{ 
                                    flex: '1 1 200px',
                                    backgroundColor: '#ed8936',
                                    '&:hover': {
                                        backgroundColor: '#dd6b20',
                                    },
                                    py: 1.5,
                                    borderRadius: 2,
                                    textTransform: 'none',
                                    fontWeight: 500
                                }}
                            >
                                Schedule Automated Validation
                            </Button>
                        </Box>
                    </Card>
                </Box>
            )}
        </Container>
    );
};

/**
 * Generate mock data for dashboard development
 * @returns {Object} - Mock dashboard data
 */
const getMockDashboardData = () => {
    // Overall metrics
    const overallMetrics = {
        totalPredictions: 1243,
        correctPredictions: 867,
        overallAccuracy: 0.697,
        avgTemporalAccuracy: 0.812
    };

    // Category metrics
    const categoryMetrics = [
        { category: 'Marriage', totalPredictions: 450, correctPredictions: 315, accuracy: 0.7 },
        { category: 'Career', totalPredictions: 320, correctPredictions: 240, accuracy: 0.75 },
        { category: 'Health', totalPredictions: 210, correctPredictions: 126, accuracy: 0.6 },
        { category: 'Finance', totalPredictions: 180, correctPredictions: 135, accuracy: 0.75 },
        { category: 'Education', totalPredictions: 83, correctPredictions: 51, accuracy: 0.614 }
    ];

    // Temporal trend
    const temporalTrend = [];
    const currentDate = new Date();
    for (let i = 6; i >= 0; i--) {
        const monthDate = new Date(currentDate);
        monthDate.setMonth(currentDate.getMonth() - i);

        temporalTrend.push({
            year: monthDate.getFullYear(),
            month: monthDate.getMonth() + 1,
            avgTemporalAccuracy: 0.6 + Math.random() * 0.3,
            accuracyRate: 0.5 + Math.random() * 0.4,
            totalPredictions: Math.floor(50 + Math.random() * 100)
        });
    }

    // Rule performance
    const rulePerformance = [
        {
            ruleId: '1',
            category: 'Marriage',
            condition: 'Venus in 7th house with aspect from Jupiter',
            effect: 'Happy marriage with supportive spouse',
            totalUsage: 87,
            correctUsage: 71,
            incorrectUsage: 16,
            accuracyScore: 0.816,
            confidenceScore: 0.85
        },
        {
            ruleId: '2',
            category: 'Career',
            condition: 'Strong Saturn in 10th house',
            effect: 'Stable career with gradual progress and authority',
            totalUsage: 63,
            correctUsage: 51,
            incorrectUsage: 12,
            accuracyScore: 0.809,
            confidenceScore: 0.81
        },
        {
            ruleId: '3',
            category: 'Finance',
            condition: 'Jupiter in 2nd or 11th house with aspect from Venus',
            effect: 'Steady financial growth and wealth accumulation',
            totalUsage: 52,
            correctUsage: 41,
            incorrectUsage: 11,
            accuracyScore: 0.788,
            confidenceScore: 0.79
        },
        {
            ruleId: '4',
            category: 'Health',
            condition: 'Mars afflicted in 6th house with aspect from Saturn',
            effect: 'Chronic inflammatory conditions and joint issues',
            totalUsage: 42,
            correctUsage: 32,
            incorrectUsage: 10,
            accuracyScore: 0.761,
            confidenceScore: 0.75
        },
        {
            ruleId: '5',
            category: 'Education',
            condition: 'Mercury and Jupiter conjunction in 5th house',
            effect: 'Excellence in higher education and research',
            totalUsage: 38,
            correctUsage: 28,
            incorrectUsage: 10,
            accuracyScore: 0.736,
            confidenceScore: 0.73
        }
    ];

    // Feedback statistics
    const feedbackStats = {
        totalFeedback: 842,
        positiveFeedback: 625,
        negativeFeedback: 217,
        positiveRate: 0.742,
        problematicRules: [
            {
                ruleId: '101',
                category: 'Health',
                condition: 'Saturn in 8th house aspecting lagna',
                negativeFeedbackCount: 23
            },
            {
                ruleId: '102',
                category: 'Career',
                condition: 'Mars in 10th house in debilitation',
                negativeFeedbackCount: 19
            },
            {
                ruleId: '103',
                category: 'Marriage',
                condition: 'Rahu in 7th house conjunct Moon',
                negativeFeedbackCount: 17
            },
            {
                ruleId: '104',
                category: 'Finance',
                condition: 'Saturn and Ketu in 2nd house',
                negativeFeedbackCount: 14
            },
            {
                ruleId: '105',
                category: 'Education',
                condition: 'Mercury combust in 12th house',
                negativeFeedbackCount: 12
            }
        ],
        feedbackTrend: temporalTrend.map(item => ({
            year: item.year,
            month: item.month,
            totalFeedback: Math.floor(30 + Math.random() * 50),
            positiveFeedback: Math.floor(20 + Math.random() * 30),
            negativeFeedback: Math.floor(5 + Math.random() * 15),
            positiveRate: 0.6 + Math.random() * 0.3
        }))
    };

    return {
        overallMetrics,
        categoryMetrics,
        temporalTrend,
        rulePerformance,
        feedbackStats
    };
};

export default ValidationDashboard;