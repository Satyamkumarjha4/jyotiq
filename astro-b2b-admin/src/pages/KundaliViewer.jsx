// pages/KundaliViewer.js - Enhanced with improved layouts and styling
import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Tabs,
  Tab,
  Paper,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  LinearProgress,
  Button,
  IconButton,
  Tooltip,
  Divider,
  ToggleButton,
  ToggleButtonGroup,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert
} from '@mui/material';
import {
  Refresh as RefreshIcon,
  Download as DownloadIcon,
  Share as ShareIcon,
  Info as InfoIcon,
  CropSquare,
  CropRotate,
  Visibility as ViewIcon,
  Star as StarIcon
} from '@mui/icons-material';
import { useUser } from '../contexts/UserContext';
import { cacheService } from '../services/cacheService';

const KundaliViewer = () => {
  const { user } = useUser();
  const [tabValue, setTabValue] = useState(0);
  const [loading, setLoading] = useState(true);
  const [chartLayout, setChartLayout] = useState('square');
  const [chartData, setChartData] = useState({
    birthChart: null,
    navamsa: null,
    dashaData: null,
    transitData: null
  });

  useEffect(() => {
    loadChartData();
  }, [user]);

  const loadChartData = async () => {
    try {
      setLoading(true);
      const userId = user?.id;
      const latitude = 28.6139;
      const longitude = 77.2090;

      const [birthChart, navamsa, dashaData, transitData] = await Promise.all([
        cacheService.getBirthChart(userId),
        cacheService.getDivisionalChart(userId, 'navamsa'),
        cacheService.getDashaData(userId),
        cacheService.getTransitData(userId, latitude, longitude)
      ]);

      setChartData({
        birthChart,
        navamsa,
        dashaData,
        transitData
      });
    } catch (error) {
      console.error('Error loading chart data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const handleLayoutChange = (event, newLayout) => {
    if (newLayout !== null) {
      setChartLayout(newLayout);
    }
  };

  const getPlanetsInHouse = (houseNum, chart) => {
    if (!chart?.planets) return [];
    return chart.planets.filter(planet => planet.house === houseNum);
  };

  const getHouseSign = (houseNum, chart) => {
    if (!chart?.planets) return '';
    const planet = chart.planets.find(p => p.house === houseNum);
    return planet?.sign || '';
  };

  const getPlanetColor = (planetName) => {
    const colors = {
      'Sun': '#FF9800',
      'Moon': '#2196F3', 
      'Mars': '#F44336',
      'Mercury': '#4CAF50',
      'Jupiter': '#FF9800',
      'Venus': '#E91E63',
      'Saturn': '#9C27B0',
      'Rahu': '#795548',
      'Ketu': '#607D8B'
    };
    return colors[planetName] || '#757575';
  };

  const renderSquareChart = (chart) => {
    if (!chart) {
      return (
        <Paper sx={{ p: 2, height: 450, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Alert severity="info">Chart data not available</Alert>
        </Paper>
      );
    }

    // South Indian style - proper layout
    const housePositions = [
      [12, 1, 2, 3],
      [11, '', '', 4],
      [10, '', '', 5],
      [9, 8, 7, 6]
    ];

    return (
      <Paper sx={{ p: 2, height: 600 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
          <CropSquare sx={{ mr: 1, color: 'primary.main' }} />
          <Typography variant="h6" textAlign="center">
            South Indian Style (Square Layout)
          </Typography>
        </Box>
        
        <Box 
          sx={{ 
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gridTemplateRows: 'repeat(4, 1fr)',
            gap: 1,
            border: 2,
            borderColor: 'primary.main',
            borderRadius: 2,
            height: 500,
            width: 800,
            mx: 'auto',
            p: 1,
            bgcolor: 'background.paper',
            boxShadow: 3
          }}
        >
          {housePositions.flat().map((houseNum, index) => {
            if (houseNum === '') {
              return (
                <Box 
                  key={index}
                  sx={{ 
                    bgcolor: 'grey.50',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: 1,
                    borderColor: 'grey.200',
                    borderRadius: 1
                  }}
                >
                  <Typography variant="h4" sx={{ opacity: 0.1, color: 'primary.main' }}>
                    ॐ
                  </Typography>
                </Box>
              );
            }

            const planetsInHouse = getPlanetsInHouse(houseNum, chart);
            const houseSign = chart.ascendant?.house === houseNum ? chart.ascendant.sign : getHouseSign(houseNum, chart);
            const isAscendant = houseNum === chart.ascendant?.house;

            return (
              <Paper
                key={houseNum}
                elevation={isAscendant ? 4 : 2}
                sx={{
                  p: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  bgcolor: isAscendant ? 'primary.light' : 'background.paper',
                  border: isAscendant ? 2 : 1,
                  borderColor: isAscendant ? 'primary.main' : 'grey.300',
                  borderRadius: 1,
                  minHeight: 75,
                  position: 'relative',
                  transition: 'all 0.2s ease-in-out',
                  '&:hover': {
                    elevation: 4,
                    transform: 'scale(1.02)'
                  }
                }}
              >
                {/* House Number */}
                <Typography 
                  variant="body2" 
                  sx={{ 
                    fontWeight: 'bold', 
                    textAlign: 'center', 
                    mb: 0.5,
                    color: isAscendant ? 'primary.main' : 'text.primary'
                  }}
                >
                  {houseNum}
                  {isAscendant && <StarIcon sx={{ ml: 0.5, fontSize: 12, color: 'warning.main' }} />}
                </Typography>

                {/* Sign Name */}
                {houseSign && (
                  <Typography 
                    variant="caption" 
                    sx={{ 
                      textAlign: 'center', 
                      fontSize: '0.7rem', 
                      mb: 0.5,
                      color: 'text.secondary',
                      fontStyle: 'italic'
                    }}
                  >
                    {houseSign.length > 8 ? houseSign.substring(0, 6) + '..' : houseSign}
                  </Typography>
                )}

                {/* Planets */}
                <Box sx={{ 
                  flexGrow: 1, 
                  display: 'flex', 
                  flexWrap: 'wrap', 
                  gap: 0.25, 
                  justifyContent: 'center', 
                  alignItems: 'center' 
                }}>
                  {planetsInHouse.map((planet, idx) => (
                    <Chip
                      key={idx}
                      label={planet.name.substring(0, 2)}
                      size="small"
                      sx={{ 
                        fontSize: '0.65rem', 
                        height: 20,
                        backgroundColor: getPlanetColor(planet.name),
                        color: 'white',
                        fontWeight: 'bold',
                        '& .MuiChip-label': { px: 0.5 }
                      }}
                    />
                  ))}
                </Box>
              </Paper>
            );
          })}
        </Box>
        
        <Box sx={{ mt: 2, textAlign: 'center' }}>
          <Typography variant="caption" color="text.secondary">
            South Indian style with fixed house positions in a square grid layout
          </Typography>
        </Box>
      </Paper>
    );
  };

  const renderDiamondChart = (chart) => {
    if (!chart) {
      return (
        <Paper sx={{ p: 2, height: 450, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Alert severity="info">Chart data not available</Alert>
        </Paper>
      );
    }

    return (
      <Paper sx={{ p: 2, height: 800 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
          <CropRotate sx={{ mr: 1, color: 'secondary.main' }} />
          <Typography variant="h6" textAlign="center">
            North Indian Style (Diamond Layout)
          </Typography>
        </Box>
        
        <Box 
          sx={{ 
            position: 'relative',
            width: 600,
            height: 300,
            mx: 'auto',
            border: 3,
            borderColor: 'secondary.main',
            bgcolor: 'grey.50',
            transform: 'rotate(45deg)',
            borderRadius: 3,
            boxShadow: 4
          }}
        >
          {/* Corner houses (1, 4, 7, 10) */}
          {[
            { house: 1, style: { position: 'absolute', top: '-30px', left: '50%', transform: 'translateX(-50%) rotate(-45deg)' }},
            { house: 4, style: { position: 'absolute', right: '-30px', top: '50%', transform: 'translateY(-50%) rotate(-45deg)' }},
            { house: 7, style: { position: 'absolute', bottom: '-30px', left: '50%', transform: 'translateX(-50%) rotate(-45deg)' }},
            { house: 10, style: { position: 'absolute', left: '-30px', top: '50%', transform: 'translateY(-50%) rotate(-45deg)' }}
          ].map(({ house, style }) => {
            const planetsInHouse = getPlanetsInHouse(house, chart);
            const isAscendant = house === chart.ascendant?.house;
            
            return (
              <Paper
                key={house}
                elevation={isAscendant ? 6 : 3}
                sx={{
                  ...style,
                  width: 60,
                  height: 60,
                  p: 0.5,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  bgcolor: isAscendant ? 'secondary.light' : 'background.paper',
                  border: isAscendant ? 2 : 1,
                  borderColor: isAscendant ? 'secondary.main' : 'grey.300',
                  borderRadius: 2,
                  transition: 'all 0.2s ease-in-out',
                  '&:hover': {
                    transform: style.transform + ' scale(1.1)',
                    zIndex: 10
                  }
                }}
              >
                <Typography variant="body2" sx={{ fontWeight: 'bold', fontSize: '0.8rem' }}>
                  {house}
                  {isAscendant && <StarIcon sx={{ ml: 0.2, fontSize: 10, color: 'warning.main' }} />}
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.2, justifyContent: 'center', mt: 0.5 }}>
                  {planetsInHouse.slice(0, 3).map((planet, idx) => (
                    <Box 
                      key={idx} 
                      sx={{ 
                        fontSize: '0.5rem', 
                        backgroundColor: getPlanetColor(planet.name),
                        color: 'white', 
                        px: 0.3, 
                        py: 0.1,
                        borderRadius: 0.5,
                        fontWeight: 'bold'
                      }}
                    >
                      {planet.name.substring(0, 2)}
                    </Box>
                  ))}
                </Box>
              </Paper>
            );
          })}

          {/* Side houses (2, 3, 5, 6, 8, 9, 11, 12) */}
          {[
            { house: 12, style: { position: 'absolute', top: '20%', left: '20%', transform: 'rotate(-45deg)' }},
            { house: 2, style: { position: 'absolute', top: '20%', right: '20%', transform: 'rotate(-45deg)' }},
            { house: 3, style: { position: 'absolute', top: '35%', right: '5%', transform: 'rotate(-45deg)' }},
            { house: 5, style: { position: 'absolute', bottom: '35%', right: '5%', transform: 'rotate(-45deg)' }},
            { house: 6, style: { position: 'absolute', bottom: '20%', right: '20%', transform: 'rotate(-45deg)' }},
            { house: 8, style: { position: 'absolute', bottom: '20%', left: '20%', transform: 'rotate(-45deg)' }},
            { house: 9, style: { position: 'absolute', bottom: '35%', left: '5%', transform: 'rotate(-45deg)' }},
            { house: 11, style: { position: 'absolute', top: '35%', left: '5%', transform: 'rotate(-45deg)' }}
          ].map(({ house, style }) => {
            const planetsInHouse = getPlanetsInHouse(house, chart);
            const isAscendant = house === chart.ascendant?.house;
            
            return (
              <Paper
                key={house}
                elevation={isAscendant ? 4 : 2}
                sx={{
                  ...style,
                  width: 50,
                  height: 50,
                  p: 0.3,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  bgcolor: isAscendant ? 'secondary.light' : 'background.paper',
                  border: isAscendant ? 2 : 1,
                  borderColor: isAscendant ? 'secondary.main' : 'grey.300',
                  borderRadius: 1,
                  transition: 'all 0.2s ease-in-out',
                  '&:hover': {
                    transform: style.transform + ' scale(1.1)',
                    zIndex: 10
                  }
                }}
              >
                <Typography variant="caption" sx={{ fontWeight: 'bold', fontSize: '0.7rem' }}>
                  {house}
                  {isAscendant && <StarIcon sx={{ ml: 0.2, fontSize: 8, color: 'warning.main' }} />}
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.1, justifyContent: 'center', mt: 0.2 }}>
                  {planetsInHouse.slice(0, 2).map((planet, idx) => (
                    <Box 
                      key={idx} 
                      sx={{ 
                        fontSize: '0.4rem', 
                        backgroundColor: getPlanetColor(planet.name),
                        color: 'white', 
                        px: 0.2, 
                        py: 0.1,
                        borderRadius: 0.3,
                        fontWeight: 'bold'
                      }}
                    >
                      {planet.name.substring(0, 2)}
                    </Box>
                  ))}
                </Box>
              </Paper>
            );
          })}

          {/* Center OM symbol */}
          <Box
            sx={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%) rotate(-45deg)',
              width: 50,
              height: 50,
              bgcolor: 'secondary.light',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: 2,
              borderColor: 'secondary.main',
              boxShadow: 2
            }}
          >
            <Typography variant="h5" color="secondary.main">
              ॐ
            </Typography>
          </Box>
        </Box>
        
        <Box sx={{ mt: 2, textAlign: 'center' }}>
          <Typography variant="caption" color="text.secondary">
            North Indian style with houses arranged in a diamond pattern around center
          </Typography>
        </Box>
      </Paper>
    );
  };

  const renderChartWithToggle = (chart) => {
    return (
      <Box>
        {/* Layout Toggle */}
        <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
          <ToggleButtonGroup
            value={chartLayout}
            exclusive
            onChange={handleLayoutChange}
            aria-label="chart layout"
            size="small"
            sx={{ 
              bgcolor: 'background.paper',
              '& .MuiToggleButton-root': {
                border: 1,
                borderColor: 'divider'
              }
            }}
          >
            {/* <ToggleButton value="square" aria-label="square layout">
              <CropSquare sx={{ mr: 1 }} />
              Square
            </ToggleButton> */}
            {/* <ToggleButton value="diamond" aria-label="diamond layout">
              <CropRotate sx={{ mr: 1 }} />
              Diamond
            </ToggleButton> */}
          </ToggleButtonGroup>
        </Box>

        {/* Chart Display */}
        {/* {chartLayout === 'square' ? renderSquareChart(chart) : renderDiamondChart(chart)} */}
      </Box>
    );
  };

  const renderPlanetaryTable = () => {
    if (!chartData.birthChart?.planets) return null;

    return (
      <TableContainer component={Paper} sx={{ maxHeight: 350 }}>
        <Table size="small" stickyHeader>
          <TableHead>
            <TableRow>
              <TableCell sx={{ fontWeight: 'bold' }}>Planet</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Sign</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>House</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Nakshatra</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Degree</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Status</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {chartData.birthChart.planets.map((planet, index) => (
              <TableRow key={index} sx={{ '&:hover': { bgcolor: 'action.hover' } }}>
                <TableCell sx={{ 
                  fontWeight: 'bold',
                  color: getPlanetColor(planet.name)
                }}>
                  {planet.name}
                </TableCell>
                <TableCell>{planet.sign}</TableCell>
                <TableCell>{planet.house}</TableCell>
                <TableCell>{planet.nakshatra}</TableCell>
                <TableCell>{planet.position?.toFixed(2)}°</TableCell>
                <TableCell>
                  {planet.isRetro ? (
                    <Chip label="Retrograde" size="small" color="warning" />
                  ) : (
                    <Chip label="Direct" size="small" color="success" />
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    );
  };

  const renderDashaTable = () => {
    if (!chartData.dashaData?.dasha_list) return null;

    const currentDasha = chartData.dashaData.current_dasha;
    const upcomingDashas = chartData.dashaData.dasha_list.slice(0, 5);

    return (
      <Box>
        {/* Current Dasha Highlight */}
        <Card sx={{ mb: 3, bgcolor: 'primary.light', elevation: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
              <StarIcon sx={{ mr: 1, color: 'warning.main' }} />
              Current Planetary Period
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={4}>
                <Typography variant="subtitle1">
                  <strong>Mahadasha:</strong> {currentDasha?.mahadasha || 'N/A'}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={4}>
                <Typography variant="subtitle1">
                  <strong>Antardasha:</strong> {currentDasha?.antardasha || 'N/A'}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={4}>
                <Typography variant="subtitle1">
                  <strong>Until:</strong> {currentDasha?.end_date || 'N/A'}
                </Typography>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* Upcoming Periods */}
        <Typography variant="h6" gutterBottom>
          Upcoming Dasha Periods
        </Typography>
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 'bold' }}>Mahadasha</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Start Date</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>End Date</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Duration</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {upcomingDashas.map((dasha, index) => (
                <TableRow key={index} sx={{ '&:hover': { bgcolor: 'action.hover' } }}>
                  <TableCell sx={{ fontWeight: 'bold' }}>
                    {dasha.mahadasha || 'N/A'}
                  </TableCell>
                  <TableCell>{dasha.start_date || 'N/A'}</TableCell>
                  <TableCell>{dasha.end_date || 'N/A'}</TableCell>
                  <TableCell>
                    {dasha.duration ? `${dasha.duration} years` : 'N/A'}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
    );
  };

  const renderTransitTable = () => {
    if (!chartData.transitData?.transit_table) {
      return (
        <Alert severity="info">
          Transit data not available. Using sample data for demonstration.
        </Alert>
      );
    }

    const getTransitColor = (tara) => {
      if (tara.includes('Janma') || tara.includes('Sampat') || tara.includes('Kshema') || tara.includes('Parama Mitra')) return 'success';
      if (tara.includes('Vipat') || tara.includes('Naidhana')) return 'error';
      if (tara.includes('Pratyak')) return 'warning';
      if (tara.includes('Mitra')) return 'info';
      return 'default';
    };

    // Sample data if transit data is not available
    const transitData = chartData.transitData?.transit_table || [
      {
        "Planet": "Sun",
        "Longitude": "89.11",
        "Nakshatra": "Punarvasu",
        "Planet_Tara": "Naidhana (Death)",
        "Zodiac_Sign": "Gemini",
        "Nakshatra_End": "20-07-2025 05:07"
      },
      {
        "Planet": "Moon",
        "Longitude": "327.23",
        "Nakshatra": "Purva Bhadrapada",
        "Planet_Tara": "Naidhana (Death)",
        "Zodiac_Sign": "Aquarius",
        "Nakshatra_End": "16-07-2025 05:07"
      }
    ];

    return (
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell sx={{ fontWeight: 'bold' }}>Planet</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Sign</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Nakshatra</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Tara Effect</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Nakshatra End</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {transitData.map((transit, index) => (
              <TableRow key={index} sx={{ '&:hover': { bgcolor: 'action.hover' } }}>
                <TableCell sx={{ 
                  fontWeight: 'bold',
                  color: getPlanetColor(transit.Planet)
                }}>
                  {transit.Planet}
                </TableCell>
                <TableCell>{transit.Zodiac_Sign}</TableCell>
                <TableCell>{transit.Nakshatra}</TableCell>
                <TableCell>
                  <Chip
                    label={transit.Planet_Tara}
                    color={getTransitColor(transit.Planet_Tara)}
                    size="small"
                    sx={{ fontWeight: 'medium' }}
                  />
                </TableCell>
                <TableCell sx={{ fontSize: '0.875rem' }}>
                  {new Date(transit.Nakshatra_End).toLocaleDateString()}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    );
  };

  const tabPanels = [
    {
      label: 'Birth Chart',
      content: (
        <Grid container spacing={3}>
          <Grid item xs={12} lg={7}>
            {renderChartWithToggle(chartData.birthChart)}
          </Grid>
          <Grid item xs={12} lg={5}>
            <Paper sx={{ p: 2, height: 450, overflow: 'auto' }}>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                <StarIcon sx={{ mr: 1, color: 'warning.main' }} />
                Planetary Positions
              </Typography>
              {chartData.birthChart?.ascendant && (
                <Box sx={{ mb: 2, p: 2, bgcolor: 'primary.light', borderRadius: 2, border: 1, borderColor: 'primary.main' }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                    Ascendant (Lagna): {chartData.birthChart.ascendant.sign}
                  </Typography>
                  <Typography variant="body2">
                    Position: {chartData.birthChart.ascendant.position?.toFixed(2)}°
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Rising sign determines personality and life approach
                  </Typography>
                </Box>
              )}
              <Divider sx={{ my: 2 }} />
              {renderPlanetaryTable()}
            </Paper>
          </Grid>
        </Grid>
      )
    },
    {
      label: 'Planetary Periods',
      content: renderDashaTable()
    },
    {
      label: 'Current Transits',
      content: (
        <Box>
          <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
            <ViewIcon sx={{ mr: 1, color: 'info.main' }} />
            Current Planetary Transits
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            How current planetary positions are affecting your birth chart
          </Typography>
          {renderTransitTable()}
        </Box>
      )
    },
    {
      label: 'Divisional Charts',
      content: (
        <Box>
          <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
            <CropSquare sx={{ mr: 1, color: 'secondary.main' }} />
            Navamsa Chart (D-9)
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Marriage and spiritual evolution chart
          </Typography>
          {chartData.navamsa ? (
            <Grid container spacing={3}>
              <Grid item xs={12} lg={7}>
                {renderChartWithToggle(chartData.navamsa)}
              </Grid>
              <Grid item xs={12} lg={5}>
                <TableContainer component={Paper} sx={{ maxHeight: 400 }}>
                  <Table size="small" stickyHeader>
                    <TableHead>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 'bold' }}>Planet</TableCell>
                        <TableCell sx={{ fontWeight: 'bold' }}>House</TableCell>
                        <TableCell sx={{ fontWeight: 'bold' }}>Sign</TableCell>
                        <TableCell sx={{ fontWeight: 'bold' }}>Status</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {Object.entries(chartData.navamsa.output || {}).map(([key, planet]) => {
                        if (!planet.name) return null;
                        return (
                          <TableRow key={key} sx={{ '&:hover': { bgcolor: 'action.hover' } }}>
                            <TableCell sx={{ 
                              fontWeight: 'bold',
                              color: getPlanetColor(planet.name)
                            }}>
                              {planet.name}
                            </TableCell>
                            <TableCell>{planet.house_number}</TableCell>
                            <TableCell>{planet.current_sign}</TableCell>
                            <TableCell>
                              <Chip
                                label={planet.isRetro === 'true' ? 'Retrograde' : 'Direct'}
                                color={planet.isRetro === 'true' ? 'warning' : 'success'}
                                size="small"
                              />
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Grid>
            </Grid>
          ) : (
            <Alert severity="info" sx={{ mt: 2 }}>
              Navamsa chart data not available
            </Alert>
          )}
        </Box>
      )
    }
  ];

  if (loading) {
    return (
      <Box sx={{ p: 3, minHeight: '60vh', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <LinearProgress sx={{ mb: 2 }} />
        <Typography textAlign="center" variant="h6">Loading your Kundali...</Typography>
        <Typography textAlign="center" variant="body2" color="text.secondary">
          Please wait while we fetch your astrological data
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3, minHeight: '100vh', bgcolor: 'grey.50' }}>
      {/* Header */}
      <Paper sx={{ p: 3, mb: 3, elevation: 3, bgcolor: 'background.paper' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
          <Box>
            <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold', color: 'primary.main' }}>
              {user?.userName || 'Your'}'s Kundali
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Complete astrological chart analysis with planetary positions and predictions
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Tooltip title="Refresh Data">
              <IconButton 
                onClick={loadChartData}
                sx={{ 
                  bgcolor: 'primary.light',
                  '&:hover': { bgcolor: 'primary.main', color: 'white' }
                }}
              >
                <RefreshIcon />
              </IconButton>
            </Tooltip>
            <Tooltip title="Download Chart">
              <IconButton sx={{ 
                bgcolor: 'secondary.light',
                '&:hover': { bgcolor: 'secondary.main', color: 'white' }
              }}>
                <DownloadIcon />
              </IconButton>
            </Tooltip>
            <Tooltip title="Share Chart">
              <IconButton sx={{ 
                bgcolor: 'info.light',
                '&:hover': { bgcolor: 'info.main', color: 'white' }
              }}>
                <ShareIcon />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>
      </Paper>

      {/* Tabs */}
      <Paper sx={{ mb: 3, elevation: 2 }}>
        <Tabs
          value={tabValue}
          onChange={handleTabChange}
          variant="fullWidth"
          textColor="primary"
          indicatorColor="primary"
          sx={{
            '& .MuiTab-root': {
              fontWeight: 'bold',
              fontSize: '0.9rem',
              py: 2
            }
          }}
        >
          {tabPanels.map((panel, index) => (
            <Tab key={index} label={panel.label} />
          ))}
        </Tabs>
      </Paper>

      {/* Tab Content */}
      <Box sx={{ mt: 2 }}>
        {tabPanels[tabValue]?.content}
      </Box>

      {/* Quick Actions */}
      <Paper sx={{ p: 3, mt: 3, elevation: 2 }}>
        <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold', mb: 2 }}>
          Quick Analysis Tools
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6} md={3}>
            <Button 
              fullWidth 
              variant="outlined" 
              startIcon={<InfoIcon />}
              sx={{ 
                py: 1.5,
                '&:hover': { 
                  bgcolor: 'primary.light',
                  transform: 'translateY(-2px)',
                  boxShadow: 3
                },
                transition: 'all 0.2s ease-in-out'
              }}
            >
              Chart Summary
            </Button>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Button 
              fullWidth 
              variant="outlined" 
              startIcon={<StarIcon />}
              sx={{ 
                py: 1.5,
                '&:hover': { 
                  bgcolor: 'secondary.light',
                  transform: 'translateY(-2px)',
                  boxShadow: 3
                },
                transition: 'all 0.2s ease-in-out'
              }}
            >
              Strength Analysis
            </Button>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Button 
              fullWidth 
              variant="outlined" 
              startIcon={<ViewIcon />}
              sx={{ 
                py: 1.5,
                '&:hover': { 
                  bgcolor: 'info.light',
                  transform: 'translateY(-2px)',
                  boxShadow: 3
                },
                transition: 'all 0.2s ease-in-out'
              }}
            >
              Yogas Present
            </Button>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Button 
              fullWidth 
              variant="outlined" 
              startIcon={<InfoIcon />}
              sx={{ 
                py: 1.5,
                '&:hover': { 
                  bgcolor: 'warning.light',
                  transform: 'translateY(-2px)',
                  boxShadow: 3
                },
                transition: 'all 0.2s ease-in-out'
              }}
            >
              Remedies
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {/* Footer Info */}
      <Box sx={{ mt: 4, p: 2, textAlign: 'center' }}>
        <Typography variant="caption" color="text.secondary">
          Kundali generated based on Vedic astrology principles. 
          For detailed analysis, consult with a qualified astrologer.
        </Typography>
      </Box>
    </Box>
  );
};

export default KundaliViewer;