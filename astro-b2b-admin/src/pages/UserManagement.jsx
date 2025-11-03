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
  People as PeopleIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  AdminPanelSettings as AdminIcon,
  Person as PersonIcon,
  Block as BlockIcon,
  CheckCircle as ActiveIcon,
} from '@mui/icons-material';
import { adminApiService } from '../services/adminApiService';
import { ADMIN_CONFIG } from '../config';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRole, setFilterRole] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    role: 'user',
    status: 'active',
    password: '',
  });
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'info'
  });

  const theme = useTheme();

  // Fetch users data
  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await adminApiService.getUsers({
        search: searchQuery,
        role: filterRole,
        status: filterStatus,
        page: 1,
        limit: 100
      });

      // Map API user data to DataGrid row format
      const mappedUsers = (response.users || []).map((user) => ({
        id: user._id || user.userId,
        name: user.userId || user.email,  // fallback to userId/email
        email: user.email || 'N/A',
        phone: user.phone || 'N/A',
        role: user.role || 'user',  // default since API doesn’t send
        status: user.status || 'active',  // default since API doesn’t send
        tokenBalance: user.availableTokens ?? user.totalTokens ?? 0,
        usedTokens: user.usedTokens ?? 0,
        freeTokensUsed: user.freeTokensUsed ?? 0,
        apiKeyCount: user.apiKeyCount ?? 0,
        lastPurchaseAt: user.lastPurchaseAt,
        tokenExpiry: user.tokenExpiry,
        createdAt: user.createdAt,
      }));

      setUsers(mappedUsers);
      console.log(mappedUsers);
    } catch (error) {
      console.error('Failed to fetch users:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  // Refetch when filters change
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchUsers();
    }, 300); // Debounce search
    return () => clearTimeout(timer);
  }, [searchQuery, filterRole, filterStatus]);

  const handleSearch = (event) => {
    setSearchQuery(event.target.value);
  };

  const handleRoleFilter = (event) => {
    setFilterRole(event.target.value);
  };

  const handleStatusFilter = (event) => {
    setFilterStatus(event.target.value);
  };

  const handleAddUser = () => {
    setSelectedUser(null);
    setFormData({
      name: '',
      email: '',
      phone: '',
      role: 'user',
      status: 'active',
      password: '',
    });
    setDialogOpen(true);
  };

  const handleEditUser = (user) => {
    setSelectedUser(user);
    setFormData({
      name: user.name,
      email: user.email,
      phone: user.phone || '',
      role: user.role,
      status: user.status,
      password: '',
    });
    setDialogOpen(true);
  };

  const handleDeleteUser = (user) => {
    setUserToDelete(user);
    setDeleteDialogOpen(true);
  };

  const handleSaveUser = async () => {
    try {
      const endpoint = selectedUser
        ? `${API_BASE_URL}${API_ENDPOINTS.USERS.UPDATE.replace(':id', selectedUser.id)}`
        : `${API_BASE_URL}${API_ENDPOINTS.USERS.CREATE}`;

      const method = selectedUser ? 'PUT' : 'POST';

      // In development, simulate API call
      if (import.meta.env.MODE === 'development') {
        setTimeout(() => {
          if (selectedUser) {
            setUsers(users.map(user =>
              user.id === selectedUser.id
                ? { ...user, ...formData, id: user.id }
                : user
            ));
            showNotification('User updated successfully', 'success');
          } else {
            const newUser = {
              ...formData,
              id: Date.now().toString(),
              createdAt: new Date().toISOString(),
              tokenBalance: 0,
              subscriptionType: 'basic'
            };
            setUsers([...users, newUser]);
            showNotification('User created successfully', 'success');
          }
          setDialogOpen(false);
        }, 500);
        return;
      }

      const response = await adminAuthService.makeAuthenticatedRequest(endpoint, {
        method,
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        const data = await response.json();
        if (selectedUser) {
          setUsers(users.map(user =>
            user.id === selectedUser.id ? data.user : user
          ));
          showNotification('User updated successfully', 'success');
        } else {
          setUsers([...users, data.user]);
          showNotification('User created successfully', 'success');
        }
        setDialogOpen(false);
      } else {
        throw new Error('Failed to save user');
      }
    } catch (err) {
      console.error('Error saving user:', err);
      showNotification('Failed to save user', 'error');
    }
  };

  const handleConfirmDelete = async () => {
    try {
      // In development, simulate API call
      if (import.meta.env.MODE === 'development') {
        setTimeout(() => {
          setUsers(users.filter(user => user.id !== userToDelete.id));
          showNotification('User deleted successfully', 'success');
          setDeleteDialogOpen(false);
          setUserToDelete(null);
        }, 500);
        return;
      }

      const response = await adminAuthService.makeAuthenticatedRequest(
        `${API_BASE_URL}${API_ENDPOINTS.USERS.DELETE.replace(':id', userToDelete.id)}`,
        { method: 'DELETE' }
      );

      if (response.ok) {
        setUsers(users.filter(user => user.id !== userToDelete.id));
        showNotification('User deleted successfully', 'success');
        setDeleteDialogOpen(false);
        setUserToDelete(null);
      } else {
        throw new Error('Failed to delete user');
      }
    } catch (err) {
      console.error('Error deleting user:', err);
      showNotification('Failed to delete user', 'error');
    }
  };

  const showNotification = (message, severity = 'info') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleNotificationClose = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  // Filter users based on search and filters
  const filteredUsers = users.filter(user => {
    const matchesSearch = !searchQuery ||
      user.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.phone?.includes(searchQuery);

    const matchesRole = !filterRole || user.role === filterRole;
    const matchesStatus = !filterStatus || user.status === filterStatus;

    return matchesSearch && matchesRole && matchesStatus;
  });

  // DataGrid columns
  const columns = [
    {
      field: 'name',
      headerName: 'Name/User ID',
      width: 220,
      renderCell: (params) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <PersonIcon color="primary" />
          <Typography variant="body2">{params.value}</Typography>
        </Box>
      ),
    },
    {
      field: 'email',
      headerName: 'Email',
      width: 220,
      renderCell: (params) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <EmailIcon color="secondary" />
          <Typography variant="body2">{params.value}</Typography>
        </Box>
      ),
    },
    {
      field: 'tokenBalance',
      headerName: 'Available Tokens',
      width: 140,
      type: 'number',
    },
    {
      field: 'usedTokens',
      headerName: 'Used Tokens',
      width: 120,
      type: 'number',
    },
    {
      field: 'freeTokensUsed',
      headerName: 'Free Tokens Used',
      width: 140,
      type: 'number',
    },
    {
      field: 'apiKeyCount',
      headerName: 'API Keys',
      width: 100,
      type: 'number',
    },
    {
      field: 'lastPurchaseAt',
      headerName: 'Last Purchase',
      width: 140,
      // valueFormatter: (params) => params.value ? new Date(params.value).toLocaleDateString() : 'N/A',
    },
    {
      field: 'tokenExpiry',
      headerName: 'Token Expiry',
      width: 140,
      // valueFormatter: (params) => params.value ? new Date(params.value).toLocaleDateString() : 'N/A',
    },
    {
      field: 'createdAt',
      headerName: 'Created',
      width: 120,
      // valueFormatter: (params) => params.value ? new Date(params.value).toLocaleDateString() : 'N/A',
    },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 120,
      sortable: false,
      renderCell: (params) => (
        <Box>
          <Tooltip title="Edit User">
            <IconButton
              size="small"
              onClick={() => handleEditUser(params.row)}
              color="primary"
            >
              <EditIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Delete User">
            <IconButton
              size="small"
              onClick={() => handleDeleteUser(params.row)}
              color="error"
            >
              <DeleteIcon />
            </IconButton>
          </Tooltip>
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
        onClick={fetchUsers}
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
            <PeopleIcon sx={{ fontSize: 32, color: 'primary.main' }} />
            <Box>
              <Typography variant="h4" component="h1" fontWeight={600}>
                User Management
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Manage users, roles, and permissions
              </Typography>
            </Box>
          </Box>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleAddUser}
            size="large"
          >
            Add User
          </Button>
        </Box>

        {/* Error Alert */}
        {error && (
          <Alert severity="error" onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        {/* Filters and Search */}
        <Paper sx={{ p: 2 }}>
          <Grid container spacing={2} alignItems="center">
            <Grid>
              <TextField
                fullWidth
                placeholder="Search users..."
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
            <Grid>
              <FormControl fullWidth>
                <InputLabel>Role</InputLabel>
                <Select
                  value={filterRole}
                  label="Role"
                  onChange={handleRoleFilter}
                >
                  <MenuItem value="">All Roles</MenuItem>
                  <MenuItem value="user">User</MenuItem>
                  <MenuItem value="admin">Admin</MenuItem>
                  <MenuItem value="manager">Manager</MenuItem>
                  <MenuItem value="operator">Operator</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid>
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
                  <MenuItem value="banned">Banned</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid>
              <Button
                fullWidth
                variant="outlined"
                startIcon={<FilterIcon />}
                onClick={() => {
                  setFilterRole('');
                  setFilterStatus('');
                  setSearchQuery('');
                }}
              >
                Clear
              </Button>
            </Grid>
          </Grid>
        </Paper>

        {/* Users Table */}
        <Card>
          <CardHeader
            title={`Users (${filteredUsers.length})`}
            subheader="Manage user accounts and permissions"
          />
          <CardContent sx={{ p: 0 }}>
            <DataGrid
              rows={filteredUsers}
              columns={columns}
              pageSize={ADMIN_CONFIG.DEFAULT_PAGE_SIZE}
              pageSizeOptions={ADMIN_CONFIG.PAGE_SIZE_OPTIONS}
              checkboxSelection
              disableRowSelectionOnClick
              components={{
                Toolbar: CustomToolbar,
              }}
              getRowId={(row) => row.id || row._id}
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
          </CardContent>
        </Card>
      </Stack>

      {/* Add/Edit User Dialog */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          {selectedUser ? 'Edit User' : 'Add New User'}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              fullWidth
              label="Name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
            <TextField
              fullWidth
              label="Email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
            />
            <TextField
              fullWidth
              label="Phone"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            />
            <FormControl fullWidth>
              <InputLabel>Role</InputLabel>
              <Select
                value={formData.role}
                label="Role"
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
              >
                <MenuItem value="user">User</MenuItem>
                <MenuItem value="admin">Admin</MenuItem>
                <MenuItem value="manager">Manager</MenuItem>
                <MenuItem value="operator">Operator</MenuItem>
              </Select>
            </FormControl>
            <FormControl fullWidth>
              <InputLabel>Status</InputLabel>
              <Select
                value={formData.status}
                label="Status"
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              >
                <MenuItem value="active">Active</MenuItem>
                <MenuItem value="inactive">Inactive</MenuItem>
                <MenuItem value="banned">Banned</MenuItem>
              </Select>
            </FormControl>
            {!selectedUser && (
              <TextField
                fullWidth
                label="Password"
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
                helperText="Minimum 8 characters"
              />
            )}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button
            onClick={handleSaveUser}
            variant="contained"
            disabled={!formData.name || !formData.email || (!selectedUser && !formData.password)}
          >
            {selectedUser ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete user "{userToDelete?.name}"? This action cannot be undone.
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

export default UserManagement;
