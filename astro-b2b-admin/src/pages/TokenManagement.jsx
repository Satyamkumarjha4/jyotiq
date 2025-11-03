import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Stack,
  Grid,
  Card,
  CardContent,
  CardHeader,
  TextField,
  CircularProgress,
  Alert,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  IconButton,
  Tooltip,
  Paper,
  InputAdornment,
  Snackbar,
  useTheme,
  Tabs,
  Tab,
} from '@mui/material';
import {
  DataGrid,
  GridToolbarContainer,
  GridToolbarExport,
  GridToolbarFilterButton,
  GridToolbarColumnsButton,
} from '@mui/x-data-grid';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  Refresh as RefreshIcon,
  FilterList as FilterIcon,
  MonetizationOn as TokenIcon,
  TrendingUp as TrendingUpIcon,
  AccountBalance as BalanceIcon,
  Payment as PaymentIcon,
  Redeem as RedeemIcon,
  History as HistoryIcon,
  Download as DownloadIcon,
} from '@mui/icons-material';
import { adminApiService } from '../services/adminApiService';

const TokenManagement = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [tokenPackages, setTokenPackages] = useState([]);
  const [tokenTransactions, setTokenTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterType, setFilterType] = useState('');
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [packageToDelete, setPackageToDelete] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    tokens: 0,
    price: 0,
    description: '',
    isActive: true,
    discountPercentage: 0,
    validityDays: 0,
    bonusTokens: 0,
    features: [],
    popular: false,
    order: 1
  });
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'info'
  });
  const [tokenStats, setTokenStats] = useState({
    totalTokensSold: 0,
    totalRevenue: 0,
    activePackages: 0,
    averagePackageSize: 0,
  });

  const theme = useTheme();

  // Fetch data
  useEffect(() => {
    fetchTokenData();
  }, []);

  const fetchTokenData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch both packages and transactions using adminApiService methods
      const [packagesResponse, transactionsResponse] = await Promise.all([
        adminApiService.getTokenPackages(),
        adminApiService.getTransactions({ type: 'purchase', limit: 100 })
      ]);

      console.log('Packages Response:', packagesResponse);
      console.log('Transactions Response:', transactionsResponse);

      // Handle the actual API response structure
      const packages = packagesResponse?.packages || packagesResponse?.data?.packages || [];
      const transactions = transactionsResponse?.transactions || transactionsResponse?.data?.transactions || [];

      setTokenPackages(packages);
      setTokenTransactions(transactions);

      // Calculate stats from the actual data
      const totalTokensSold = transactions
        .filter(tx => tx.type === 'purchase' && tx.status === 'completed')
        .reduce((sum, tx) => sum + (tx.amount || 0), 0);
      
      const totalRevenue = transactions
        .filter(tx => tx.type === 'purchase' && tx.status === 'completed')
        .reduce((sum, tx) => {
          // Find the package price from the packages array
          const packageData = packages.find(pkg => pkg._id === tx.metadata?.packageId?._id);
          return sum + (packageData?.price || 0);
        }, 0);

      const activePackages = packages.filter(pkg => pkg.isActive).length;
      const averagePackageSize = packages.length > 0 
        ? Math.round(packages.reduce((sum, pkg) => sum + (pkg.tokens || 0), 0) / packages.length) 
        : 0;

      setTokenStats({
        totalTokensSold,
        totalRevenue,
        activePackages,
        averagePackageSize
      });

    } catch (error) {
      console.error('Failed to fetch token data:', error);
      setError(error.response?.data?.error || error.message);
      showNotification('Failed to load token data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (event) => {
    setSearchQuery(event.target.value);
  };

  const handleStatusFilter = (event) => {
    setFilterStatus(event.target.value);
  };

  const handleTypeFilter = (event) => {
    setFilterType(event.target.value);
  };

  const handleAddPackage = () => {
    setSelectedPackage(null);
    setFormData({
      name: '',
      tokens: 0,
      price: 0,
      description: '',
      isActive: true,
      discountPercentage: 0,
      validityDays: 0,
      bonusTokens: 0,
      features: [],
      popular: false,
      order: 1
    });
    setDialogOpen(true);
  };

  const handleEditPackage = (package_) => {
    setSelectedPackage(package_);
    setFormData({
      name: package_.name,
      tokens: package_.tokens,
      price: package_.price,
      description: package_.description,
      isActive: package_.isActive,
      discountPercentage: package_.discountPercentage || 0,
      validityDays: package_.validityDays || 0,
      bonusTokens: package_.bonusTokens || 0,
      features: package_.features || [],
      popular: package_.popular || false,
      order: package_.order || 1
    });
    setDialogOpen(true);
  };

  const handleDeletePackage = (package_) => {
    setPackageToDelete(package_);
    setDeleteDialogOpen(true);
  };

  const handleSavePackage = async () => {
    try {
      setLoading(true);

      const packageData = { ...formData };
      if (selectedPackage) {
        packageData._id = selectedPackage._id;
      }

      const response = await adminApiService.post('/admin/packages', packageData);

      if (response.data.success) {
        showNotification(
          selectedPackage ? 'Token package updated successfully' : 'Token package created successfully',
          'success'
        );
        setDialogOpen(false);
        await fetchTokenData();
      }
    } catch (err) {
      console.error('Error saving token package:', err);
      showNotification(
        err.response?.data?.error || 'Failed to save token package',
        'error'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmDelete = async () => {
    try {
      setLoading(true);

      // Note: You'll need to add a DELETE route in your backend
      await adminApiService.delete(`/admin/packages/${packageToDelete._id}`);

      showNotification('Token package deleted successfully', 'success');
      setDeleteDialogOpen(false);
      setPackageToDelete(null);
      await fetchTokenData();
    } catch (err) {
      console.error('Error deleting token package:', err);
      showNotification(
        err.response?.data?.error || 'Failed to delete token package',
        'error'
      );
    } finally {
      setLoading(false);
    }
  };

  const showNotification = (message, severity = 'info') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleNotificationClose = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  // Filter data based on search and filters
  const filteredPackages = tokenPackages.filter(pkg => {
    const matchesSearch = !searchQuery ||
      pkg.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pkg.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pkg.code?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = !filterStatus ||
      (filterStatus === 'active' && pkg.isActive) ||
      (filterStatus === 'inactive' && !pkg.isActive);

    return matchesSearch && matchesStatus;
  });

  const filteredTransactions = tokenTransactions.filter(tx => {
    const matchesSearch = !searchQuery ||
      tx.userId?.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tx.metadata?.packageId?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tx.description?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesType = !filterType || tx.type === filterType;
    const matchesStatus = !filterStatus || tx.status === filterStatus;

    return matchesSearch && matchesType && matchesStatus;
  });

  // Package columns
  const packageColumns = [
    {
      field: 'name',
      headerName: 'Package Name',
      width: 200,
      renderCell: (params) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <TokenIcon color="primary" />
          <Box>
            <Typography variant="body2" fontWeight={500}>{params.value}</Typography>
            <Typography variant="caption" color="text.secondary">
              Code: {params.row.code}
            </Typography>
          </Box>
        </Box>
      ),
    },
    {
      field: 'tokens',
      headerName: 'Tokens',
      width: 100,
      type: 'number',
      renderCell: (params) => (
        <Box sx={{ textAlign: 'center' }}>
          <Typography variant="body2" fontWeight={500}>
            {params.value}
          </Typography>
          {params.row.bonusTokens > 0 && (
            <Typography variant="caption" color="success.main">
              +{params.row.bonusTokens} bonus
            </Typography>
          )}
        </Box>
      ),
    },
    {
      field: 'price',
      headerName: 'Price',
      width: 120,
      renderCell: (params) => (
        <Typography variant="body2" fontWeight={500}>
          ₹{params.value?.toLocaleString()}
        </Typography>
      ),
    },
    {
      field: 'description',
      headerName: 'Description',
      width: 250,
      renderCell: (params) => (
        <Typography variant="body2" sx={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {params.value}
        </Typography>
      ),
    },
    {
      field: 'popular',
      headerName: 'Popular',
      width: 100,
      renderCell: (params) => (
        params.value ? <Chip label="Popular" color="primary" size="small" /> : ''
      ),
    },
    {
      field: 'isActive',
      headerName: 'Status',
      width: 100,
      renderCell: (params) => (
        <Chip
          label={params.value ? 'Active' : 'Inactive'}
          color={params.value ? 'success' : 'error'}
          size="small"
        />
      ),
    },
    {
      field: 'order',
      headerName: 'Order',
      width: 80,
      type: 'number',
    },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 120,
      sortable: false,
      renderCell: (params) => (
        <Box>
          <Tooltip title="Edit Package">
            <IconButton
              size="small"
              onClick={() => handleEditPackage(params.row)}
              color="primary"
            >
              <EditIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Delete Package">
            <IconButton
              size="small"
              onClick={() => handleDeletePackage(params.row)}
              color="error"
            >
              <DeleteIcon />
            </IconButton>
          </Tooltip>
        </Box>
      ),
    },
  ];

  // Transaction columns
  const transactionColumns = [
    {
      field: 'userInfo',
      headerName: 'User',
      width: 200,
      renderCell: (params) => (
        <Box>
          <Typography variant="body2" fontWeight={500}>
            {params.row.userId?.email?.split('@')[0] || 'Unknown User'}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {params.row.userId?.email || 'No email'}
          </Typography>
        </Box>
      ),
    },
    {
      field: 'packageName',
      headerName: 'Package',
      width: 150,
      renderCell: (params) => (
        <Box>
          <Typography variant="body2" fontWeight={500}>
            {params.row.metadata?.packageId?.name || 'N/A'}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {params.row.description}
          </Typography>
        </Box>
      ),
    },
    {
      field: 'type',
      headerName: 'Type',
      width: 100,
      renderCell: (params) => (
        <Chip
          label={params.value?.charAt(0).toUpperCase() + params.value?.slice(1)}
          color={params.value === 'purchase' ? 'primary' : 'secondary'}
          size="small"
          variant="outlined"
        />
      ),
    },
    {
      field: 'amount',
      headerName: 'Tokens',
      width: 100,
      type: 'number',
      renderCell: (params) => (
        <Typography variant="body2" fontWeight={500} color="primary.main">
          +{params.value}
        </Typography>
      ),
    },
    {
      field: 'balance',
      headerName: 'Balance Change',
      width: 140,
      renderCell: (params) => (
        <Box>
          <Typography variant="body2">
            {params.row.balance?.before || 0} → {params.row.balance?.after || 0}
          </Typography>
          <Typography variant="caption" color="success.main">
            +{(params.row.balance?.after || 0) - (params.row.balance?.before || 0)} tokens
          </Typography>
        </Box>
      ),
    },
    {
      field: 'price',
      headerName: 'Amount Paid',
      width: 120,
      renderCell: (params) => {
        // Find the package to get the price
        const packageData = tokenPackages.find(pkg => 
          pkg._id === params.row.metadata?.packageId?._id
        );
        const price = packageData?.price || 0;
        
        return (
          <Typography variant="body2" fontWeight={500} color="success.main">
            ₹{price.toLocaleString()}
          </Typography>
        );
      },
    },
    {
      field: 'status',
      headerName: 'Status',
      width: 120,
      renderCell: (params) => (
        <Chip
          label={params.value?.charAt(0).toUpperCase() + params.value?.slice(1)}
          color={
            params.value === 'completed' ? 'success' :
              params.value === 'pending' ? 'warning' : 'error'
          }
          size="small"
        />
      ),
    },
    {
      field: 'paymentInfo',
      headerName: 'Payment',
      width: 140,
      renderCell: (params) => (
        <Box>
          <Typography variant="body2">
            {params.row.metadata?.paymentId ? 'Razorpay' : 'Free'}
          </Typography>
          {params.row.metadata?.orderId && (
            <Typography variant="caption" color="text.secondary">
              {params.row.metadata.orderId.slice(-8)}
            </Typography>
          )}
        </Box>
      ),
    },
    {
      field: 'createdAt',
      headerName: 'Date',
      width: 140,
      renderCell: (params) => (
        <Box>
          <Typography variant="body2">
            {new Date(params.value).toLocaleDateString()}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {new Date(params.value).toLocaleTimeString()}
          </Typography>
        </Box>
      ),
    },
  ];

  const CustomToolbar = () => (
    <GridToolbarContainer>
      <GridToolbarColumnsButton />
      <GridToolbarFilterButton />
      <GridToolbarExport />
      <Box sx={{ flexGrow: 1 }} />
      <Button
        size="small"
        startIcon={<RefreshIcon />}
        onClick={fetchTokenData}
      >
        Refresh
      </Button>
    </GridToolbarContainer>
  );

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 400 }}>
        <CircularProgress size={60} />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Stack spacing={3}>
        {/* Header */}
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <TokenIcon sx={{ fontSize: 32, color: 'primary.main' }} />
            <Box>
              <Typography variant="h4" component="h1" fontWeight={600}>
                Token Management
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Manage token packages, pricing, and transaction history
              </Typography>
            </Box>
          </Box>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleAddPackage}
            size="large"
          >
            Add Package
          </Button>
        </Box>

        {/* Error Alert */}
        {error && (
          <Alert severity="error" onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        {/* Token Statistics */}
        <Grid container spacing={3}>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography variant="subtitle2" color="text.secondary">
                      Total Tokens Sold
                    </Typography>
                    <Typography variant="h4" component="div">
                      {tokenStats.totalTokensSold.toLocaleString()}
                    </Typography>
                  </Box>
                  <TrendingUpIcon sx={{ fontSize: 40, color: 'primary.main', opacity: 0.7 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography variant="subtitle2" color="text.secondary">
                      Total Revenue
                    </Typography>
                    <Typography variant="h4" component="div">
                      ₹{tokenStats.totalRevenue.toLocaleString()}
                    </Typography>
                  </Box>
                  <BalanceIcon sx={{ fontSize: 40, color: 'success.main', opacity: 0.7 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography variant="subtitle2" color="text.secondary">
                      Active Packages
                    </Typography>
                    <Typography variant="h4" component="div">
                      {tokenStats.activePackages}
                    </Typography>
                  </Box>
                  <RedeemIcon sx={{ fontSize: 40, color: 'secondary.main', opacity: 0.7 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography variant="subtitle2" color="text.secondary">
                      Avg Package Size
                    </Typography>
                    <Typography variant="h4" component="div">
                      {tokenStats.averagePackageSize}
                    </Typography>
                  </Box>
                  <PaymentIcon sx={{ fontSize: 40, color: 'warning.main', opacity: 0.7 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Tabs */}
        <Card>
          <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
            <Tabs value={activeTab} onChange={(e, newValue) => setActiveTab(newValue)}>
              <Tab label="Token Packages" />
              <Tab label="Transaction History" />
            </Tabs>
          </Box>

          {/* Filters and Search */}
          <CardContent>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  placeholder={activeTab === 0 ? "Search packages..." : "Search transactions..."}
                  value={searchQuery}
                  onChange={handleSearch}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon />
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>
              {activeTab === 0 ? (
                <Grid item xs={12} md={3}>
                  <FormControl fullWidth>
                    <InputLabel>Status</InputLabel>
                    <Select
                      value={filterStatus}
                      label="Status"
                      onChange={handleStatusFilter}
                    >
                      <MenuItem value="">All Status</MenuItem>
                      <MenuItem value="active">Active</MenuItem>
                      <MenuItem value="inactive">Inactive</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
              ) : (
                <>
                  <Grid item xs={12} md={2}>
                    <FormControl fullWidth>
                      <InputLabel>Type</InputLabel>
                      <Select
                        value={filterType}
                        label="Type"
                        onChange={handleTypeFilter}
                      >
                        <MenuItem value="">All Types</MenuItem>
                        <MenuItem value="purchase">Purchase</MenuItem>
                        <MenuItem value="usage">Usage</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={12} md={2}>
                    <FormControl fullWidth>
                      <InputLabel>Status</InputLabel>
                      <Select
                        value={filterStatus}
                        label="Status"
                        onChange={handleStatusFilter}
                      >
                        <MenuItem value="">All Status</MenuItem>
                        <MenuItem value="completed">Completed</MenuItem>
                        <MenuItem value="pending">Pending</MenuItem>
                        <MenuItem value="failed">Failed</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                </>
              )}
              <Grid item xs={12} md={2}>
                <Button
                  fullWidth
                  variant="outlined"
                  startIcon={<FilterIcon />}
                  onClick={() => {
                    setFilterStatus('');
                    setFilterType('');
                    setSearchQuery('');
                  }}
                >
                  Clear
                </Button>
              </Grid>
            </Grid>
          </CardContent>

          {/* Data Grid */}
          <CardContent sx={{ p: 0 }}>
            {activeTab === 0 ? (
              <DataGrid
                rows={filteredPackages}
                columns={packageColumns}
                initialState={{
                  pagination: {
                    paginationModel: { page: 0, pageSize: 10 },
                  },
                }}
                pageSizeOptions={[5, 10, 25, 50]}
                checkboxSelection
                disableRowSelectionOnClick
                getRowId={(row) => row._id}
                slots={{
                  toolbar: CustomToolbar,
                }}
                sx={{
                  border: 0,
                  '& .MuiDataGrid-cell': {
                    borderBottom: '1px solid #e2e8f0',
                  },
                  '& .MuiDataGrid-columnHeaders': {
                    backgroundColor: '#f8fafc',
                    borderBottom: '2px solid #e2e8f0',
                  },
                }}
                autoHeight
              />
            ) : (
              <DataGrid
                rows={filteredTransactions}
                columns={transactionColumns}
                initialState={{
                  pagination: {
                    paginationModel: { page: 0, pageSize: 10 },
                  },
                }}
                pageSizeOptions={[5, 10, 25, 50]}
                checkboxSelection
                disableRowSelectionOnClick
                getRowId={(row) => row._id}
                slots={{
                  toolbar: CustomToolbar,
                }}
                sx={{
                  border: 0,
                  '& .MuiDataGrid-cell': {
                    borderBottom: '1px solid #e2e8f0',
                  },
                  '& .MuiDataGrid-columnHeaders': {
                    backgroundColor: '#f8fafc',
                    borderBottom: '2px solid #e2e8f0',
                  },
                }}
                autoHeight
              />
            )}
          </CardContent>
        </Card>
      </Stack>

      {/* Add/Edit Package Dialog */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          {selectedPackage ? 'Edit Token Package' : 'Add New Token Package'}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              fullWidth
              label="Package Name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
            <TextField
              fullWidth
              label="Description"
              multiline
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              required
            />
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="Tokens"
                  type="number"
                  value={formData.tokens}
                  onChange={(e) => setFormData({ ...formData, tokens: parseInt(e.target.value) || 0 })}
                  required
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="Price (₹)"
                  type="number"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
                  required
                />
              </Grid>
            </Grid>
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="Bonus Tokens"
                  type="number"
                  value={formData.bonusTokens}
                  onChange={(e) => setFormData({ ...formData, bonusTokens: parseInt(e.target.value) || 0 })}
                  inputProps={{ min: 0 }}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="Order"
                  type="number"
                  value={formData.order}
                  onChange={(e) => setFormData({ ...formData, order: parseInt(e.target.value) || 1 })}
                  inputProps={{ min: 1 }}
                />
              </Grid>
            </Grid>
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <FormControl fullWidth>
                  <InputLabel>Status</InputLabel>
                  <Select
                    value={formData.isActive ? 'active' : 'inactive'}
                    label="Status"
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.value === 'active' })}
                  >
                    <MenuItem value="active">Active</MenuItem>
                    <MenuItem value="inactive">Inactive</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={6}>
                <FormControl fullWidth>
                  <InputLabel>Popular</InputLabel>
                  <Select
                    value={formData.popular ? 'yes' : 'no'}
                    label="Popular"
                    onChange={(e) => setFormData({ ...formData, popular: e.target.value === 'yes' })}
                  >
                    <MenuItem value="no">No</MenuItem>
                    <MenuItem value="yes">Yes</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button
            onClick={handleSavePackage}
            variant="contained"
            disabled={!formData.name || !formData.description || formData.tokens <= 0 || formData.price <= 0}
          >
            {selectedPackage ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete token package "{packageToDelete?.name}"? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleConfirmDelete} variant="contained" color="error">
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Notification Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={handleNotificationClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={handleNotificationClose}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default TokenManagement;