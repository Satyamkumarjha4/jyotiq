import React, { useState, useEffect } from 'react';
import {
  Box,
  TextField,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Checkbox,
  Typography,
  Chip,
  Divider,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress,
  Alert,
  Paper,
  Card,
  CardContent,
  CardActions,
  Button,
  IconButton,
  Collapse,
  Badge
} from '@mui/material';
import {
  Search as SearchIcon,
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon,
  Category as CategoryIcon,
  Assignment as AssignmentIcon,
  CheckCircle as CheckCircleIcon,
  RadioButtonUnchecked as RadioButtonUncheckedIcon
} from '@mui/icons-material';
import axios from 'axios';
import { API_BASE_URL } from '../config';

const FrameworkSelector = ({ 
  selectedFrameworks = [], 
  onSelectionChange, 
  showSelected = true,
  maxHeight = 400,
  authToken = null 
}) => {
  const [frameworks, setFrameworks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [expandedCategories, setExpandedCategories] = useState({});

  useEffect(() => {
    fetchFrameworks();
  }, []);

  const fetchFrameworks = async () => {
    try {
      setLoading(true);
      const headers = {};
      if (authToken) {
        headers['Authorization'] = `Bearer ${authToken}`;
      } else if (localStorage.getItem('local_token')) {
        headers['Authorization'] = `Bearer ${localStorage.getItem('local_token')}`;
      }

      const response = await axios.get(`${API_BASE_URL}/api/frameworks`, { headers });

      if (response.data.success) {
        setFrameworks(response.data.frameworks || []);
      } else {
        setError('Failed to fetch frameworks');
      }
    } catch (error) {
      console.error('Error fetching frameworks:', error);
      setError('Failed to load frameworks');
    } finally {
      setLoading(false);
    }
  };

  const handleFrameworkToggle = (frameworkId) => {
    const newSelection = selectedFrameworks.includes(frameworkId)
      ? selectedFrameworks.filter(id => id !== frameworkId)
      : [...selectedFrameworks, frameworkId];
    
    onSelectionChange(newSelection);
  };

  const handleSelectAll = () => {
    const filtered = getFilteredFrameworks();
    const allFilteredIds = filtered.map(f => f._id);
    onSelectionChange([...new Set([...selectedFrameworks, ...allFilteredIds])]);
  };

  const handleDeselectAll = () => {
    const filtered = getFilteredFrameworks();
    const allFilteredIds = filtered.map(f => f._id);
    onSelectionChange(selectedFrameworks.filter(id => !allFilteredIds.includes(id)));
  };

  const toggleCategoryExpansion = (category) => {
    setExpandedCategories(prev => ({
      ...prev,
      [category]: !prev[category]
    }));
  };

  const getFilteredFrameworks = () => {
    return frameworks.filter(framework => {
      const matchesSearch = !searchTerm || 
        framework.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        framework.description.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesCategory = categoryFilter === 'all' || framework.category === categoryFilter;
      
      return matchesSearch && matchesCategory;
    });
  };

  const getFrameworksByCategory = () => {
    const filtered = getFilteredFrameworks();
    const grouped = {};
    
    filtered.forEach(framework => {
      const category = framework.category || 'uncategorized';
      if (!grouped[category]) {
        grouped[category] = [];
      }
      grouped[category].push(framework);
    });
    
    return grouped;
  };

  const getCategories = () => {
    const categories = [...new Set(frameworks.map(f => f.category))].filter(Boolean);
    return categories.sort();
  };

  const getSelectedFrameworksInfo = () => {
    return frameworks.filter(f => selectedFrameworks.includes(f._id));
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ mb: 2 }}>
        {error}
        <Button size="small" onClick={fetchFrameworks} sx={{ ml: 1 }}>
          Retry
        </Button>
      </Alert>
    );
  }

  const filteredFrameworks = getFilteredFrameworks();
  const frameworksByCategory = getFrameworksByCategory();
  const categories = getCategories();
  const selectedFrameworksInfo = getSelectedFrameworksInfo();

  return (
    <Box>
      {/* Search and Filter Controls */}
      <Box sx={{ mb: 3 }}>
        <TextField
          fullWidth
          placeholder="Search frameworks..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          sx={{ mb: 2 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            )
          }}
        />
        
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel>Category</InputLabel>
            <Select
              value={categoryFilter}
              label="Category"
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <MenuItem value="all">All Categories</MenuItem>
              {categories.map(category => (
                <MenuItem key={category} value={category}>
                  {category.charAt(0).toUpperCase() + category.slice(1)}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          
          <Box>
            <Button size="small" onClick={handleSelectAll} sx={{ mr: 1 }}>
              Select All Visible
            </Button>
            <Button size="small" onClick={handleDeselectAll}>
              Deselect All Visible
            </Button>
          </Box>
        </Box>

        <Typography variant="body2" color="text.secondary">
          {selectedFrameworks.length} of {frameworks.length} frameworks selected
          {filteredFrameworks.length !== frameworks.length && 
            ` (${filteredFrameworks.length} visible)`
          }
        </Typography>
      </Box>

      {/* Selected Frameworks Summary */}
      {showSelected && selectedFrameworksInfo.length > 0 && (
        <Paper sx={{ p: 2, mb: 3, bgcolor: 'primary.light', color: 'primary.contrastText' }}>
          <Typography variant="subtitle2" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <CheckCircleIcon />
            Selected Frameworks ({selectedFrameworksInfo.length})
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {selectedFrameworksInfo.map(framework => (
              <Chip
                key={framework._id}
                label={framework.title}
                size="small"
                onDelete={() => handleFrameworkToggle(framework._id)}
                color="primary"
                variant="outlined"
                sx={{ bgcolor: 'rgba(255,255,255,0.1)' }}
              />
            ))}
          </Box>
        </Paper>
      )}

      {/* Frameworks List */}
      <Paper sx={{ maxHeight, overflow: 'auto' }}>
        {Object.keys(frameworksByCategory).length === 0 ? (
          <Box sx={{ p: 4, textAlign: 'center' }}>
            <Typography variant="body2" color="text.secondary">
              No frameworks found matching your criteria
            </Typography>
          </Box>
        ) : (
          Object.entries(frameworksByCategory).map(([category, categoryFrameworks]) => (
            <Box key={category}>
              {/* Category Header */}
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  p: 2,
                  bgcolor: 'grey.100',
                  cursor: 'pointer',
                  '&:hover': { bgcolor: 'grey.200' }
                }}
                onClick={() => toggleCategoryExpansion(category)}
              >
                <CategoryIcon sx={{ mr: 1 }} />
                <Typography variant="subtitle2" sx={{ flexGrow: 1 }}>
                  {category.charAt(0).toUpperCase() + category.slice(1)}
                </Typography>
                <Badge badgeContent={categoryFrameworks.length} color="primary" sx={{ mr: 2 }}>
                  <Typography variant="caption">frameworks</Typography>
                </Badge>
                {expandedCategories[category] ? <ExpandLessIcon /> : <ExpandMoreIcon />}
              </Box>

              {/* Category Frameworks */}
              <Collapse in={expandedCategories[category] !== false}>
                <List>
                  {categoryFrameworks.map(framework => (
                    <ListItem
                      key={framework._id}
                      button
                      onClick={() => handleFrameworkToggle(framework._id)}
                      sx={{
                        pl: 4,
                        '&:hover': { bgcolor: 'action.hover' }
                      }}
                    >
                      <ListItemIcon>
                        <Checkbox
                          checked={selectedFrameworks.includes(framework._id)}
                          onChange={() => handleFrameworkToggle(framework._id)}
                          icon={<RadioButtonUncheckedIcon />}
                          checkedIcon={<CheckCircleIcon />}
                        />
                      </ListItemIcon>
                      <ListItemText
                        primary={framework.title}
                        secondary={
                          <Box>
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                              {framework.description}
                            </Typography>
                            {framework.mainQuestionAddressed && (
                              <Typography variant="caption" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                                Primary Focus: {framework.mainQuestionAddressed}
                              </Typography>
                            )}
                            <Box sx={{ mt: 1 }}>
                              <Chip 
                                label={framework.category} 
                                size="small" 
                                variant="outlined" 
                                sx={{ mr: 1 }}
                              />
                              {framework.complexityLevel && (
                                <Chip 
                                  label={framework.complexityLevel} 
                                  size="small" 
                                  color={
                                    framework.complexityLevel === 'Beginner' ? 'success' :
                                    framework.complexityLevel === 'Intermediate' ? 'warning' : 'error'
                                  }
                                />
                              )}
                            </Box>
                          </Box>
                        }
                      />
                    </ListItem>
                  ))}
                </List>
              </Collapse>
              <Divider />
            </Box>
          ))
        )}
      </Paper>
    </Box>
  );
};

export default FrameworkSelector;
