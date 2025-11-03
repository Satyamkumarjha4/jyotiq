import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  CardActions,
  Typography,
  Button,
  Grid,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Alert,
  CircularProgress,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
  Paper,
  IconButton,
  Tooltip,
  Badge,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  LinearProgress,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Tabs,
  Tab
} from '@mui/material';
import {
  ShoppingCart as ShoppingCartIcon,
  CheckCircle as CheckCircleIcon,
  Star as StarIcon,
  Token as TokenIcon,
  Key as KeyIcon,
  ContentCopy as CopyIcon,
  Delete as DeleteIcon,
  Timeline as TimelineIcon,
  CreditCard as CreditCardIcon,
  AccountBalance as AccountBalanceIcon,
  LocalOffer as OfferIcon,
  Security as SecurityIcon,
  Speed as SpeedIcon
} from '@mui/icons-material';
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';

const TokenPurchase = ({ user, onTokenUpdate }) => {
  const [packages, setPackages] = useState([]);
  const [tokenBalance, setTokenBalance] = useState(null);
  const [loading, setLoading] = useState(false);
  const [purchaseDialog, setPurchaseDialog] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('mock');
  const [transactionHistory, setTransactionHistory] = useState([]);
  const [historyPagination, setHistoryPagination] = useState({
    page: 0,
    rowsPerPage: 10,
    totalCount: 0
  });
  const [apiKeys, setApiKeys] = useState([]);
  const [newApiKeyDialog, setNewApiKeyDialog] = useState(false);
  const [newApiKeyForm, setNewApiKeyForm] = useState({
    name: '',
    description: '',
    permissions: ['chat'],
    expiresIn: 365
  });
  const [generatedApiKey, setGeneratedApiKey] = useState(null);
  const [activeTab, setActiveTab] = useState(0);
  const [usageStats, setUsageStats] = useState(null);

  useEffect(() => {
    fetchTokenBalance();
    fetchPackages();
    fetchTransactionHistory();
    fetchApiKeys();
  }, []);

  const fetchTokenBalance = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/chat/tokens/balance`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('local_token')}` }
      });
      setTokenBalance(response.data.balance);
      if (onTokenUpdate) {
        onTokenUpdate(response.data.balance);
      }
    } catch (error) {
      console.error('Error fetching token balance:', error);
    }
  };

  const fetchPackages = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/chat/tokens/packages`);
      setPackages(response.data.packages);
    } catch (error) {
      console.error('Error fetching packages:', error);
    }
  };

  const fetchTransactionHistory = async (page = 0, rowsPerPage = 10) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/chat/tokens/history`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('local_token')}` },
        params: {
          page: page + 1,
          limit: rowsPerPage
        }
      });
      setTransactionHistory(response.data.transactions);
      setHistoryPagination({
        page,
        rowsPerPage,
        totalCount: response.data.pagination.totalCount
      });
    } catch (error) {
      console.error('Error fetching transaction history:', error);
    }
  };

  const fetchApiKeys = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/chat/api-keys`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('local_token')}` }
      });
      setApiKeys(response.data.apiKeys);
    } catch (error) {
      console.error('Error fetching API keys:', error);
    }
  };

  const fetchApiUsageStats = async (apiKeyId) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/chat/api-keys/${apiKeyId}/usage`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('local_token')}` }
      });
      setUsageStats(response.data.stats);
    } catch (error) {
      console.error('Error fetching usage stats:', error);
    }
  };

  const handlePurchaseClick = (pkg) => {
    setSelectedPackage(pkg);
    setPurchaseDialog(true);
  };

  const handlePurchaseConfirm = async () => {
    setLoading(true);
    try {
      const response = await axios.post(
        `${API_BASE_URL}/api/chat/tokens/purchase`,
        {
          packageId: selectedPackage._id,
          paymentMethod
        },
        {
          headers: { 'Authorization': `Bearer ${localStorage.getItem('local_token')}` }
        }
      );

      if (response.data.success) {
        await fetchTokenBalance();
        await fetchTransactionHistory();
        setPurchaseDialog(false);
        setSelectedPackage(null);
        
        // Show success notification
        alert('Tokens purchased successfully!');
      }
    } catch (error) {
      console.error('Error purchasing tokens:', error);
      alert('Failed to purchase tokens. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateApiKey = async () => {
    setLoading(true);
    try {
      const response = await axios.post(
        `${API_BASE_URL}/api/chat/api-keys/generate`,
        newApiKeyForm,
        {
          headers: { 'Authorization': `Bearer ${localStorage.getItem('local_token')}` }
        }
      );

      if (response.data.success) {
        setGeneratedApiKey(response.data.apiKey);
        await fetchApiKeys();
      }
    } catch (error) {
      console.error('Error generating API key:', error);
      alert('Failed to generate API key. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleRevokeApiKey = async (keyId) => {
    if (!window.confirm('Are you sure you want to revoke this API key?')) return;

    try {
      await axios.delete(`${API_BASE_URL}/api/chat/api-keys/${keyId}`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('local_token')}` }
      });
      await fetchApiKeys();
    } catch (error) {
      console.error('Error revoking API key:', error);
      alert('Failed to revoke API key.');
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert('Copied to clipboard!');
  };

  const getTransactionIcon = (type) => {
    switch (type) {
      case 'purchase': return <CreditCardIcon color="success" />;
      case 'usage': return <TokenIcon color="primary" />;
      case 'bonus': return <StarIcon color="secondary" />;
      case 'admin_credit': return <AccountBalanceIcon color="info" />;
      default: return <TokenIcon />;
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleString();
  };

  return (
    <Box sx={{ p: 3 }}>
      {/* Token Balance Card */}
      <Card sx={{ mb: 3, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
        <CardContent>
          <Grid container alignItems="center" spacing={2}>
            <Grid item xs={12} md={6}>
              <Typography variant="h4" color="white" gutterBottom>
                Your Token Balance
              </Typography>
              {tokenBalance && (
                <Box>
                  <Typography variant="h2" color="white">
                    {tokenBalance.totalAvailable}
                  </Typography>
                  <Typography variant="body1" color="white" sx={{ opacity: 0.9 }}>
                    {tokenBalance.freeTokensRemaining} free • {tokenBalance.paidTokensRemaining} paid
                  </Typography>
                </Box>
              )}
            </Grid>
            <Grid item xs={12} md={6} sx={{ textAlign: { md: 'right' } }}>
              <Typography variant="body2" color="white" sx={{ opacity: 0.8 }}>
                Each AI consultation uses 1 token
              </Typography>
              <Typography variant="body2" color="white" sx={{ opacity: 0.8 }}>
                Tokens expire 1 year from purchase
              </Typography>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Paper sx={{ mb: 3 }}>
        <Tabs value={activeTab} onChange={(e, v) => setActiveTab(v)}>
          <Tab label="Buy Tokens" icon={<ShoppingCartIcon />} />
          <Tab label="Transaction History" icon={<TimelineIcon />} />
          <Tab label="API Keys" icon={<KeyIcon />} />
        </Tabs>
      </Paper>

      {/* Buy Tokens Tab */}
      {activeTab === 0 && (
        <Grid container spacing={3}>
          {packages.map((pkg) => (
            <Grid item xs={12} sm={6} md={3} key={pkg._id}>
              <Card sx={{ 
                height: '100%', 
                display: 'flex', 
                flexDirection: 'column',
                position: 'relative',
                ...(pkg.popular && { border: '2px solid #667eea' })
              }}>
                {pkg.popular && (
                  <Chip
                    label="POPULAR"
                    color="primary"
                    size="small"
                    sx={{ position: 'absolute', top: 10, right: 10 }}
                  />
                )}
                <CardContent sx={{ flexGrow: 1 }}>
                  <Typography variant="h5" gutterBottom>
                    {pkg.name}
                  </Typography>
                  <Typography variant="h3" color="primary" gutterBottom>
                    ₹{pkg.price}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    {pkg.tokens + (pkg.bonusTokens || 0)} tokens
                    {pkg.bonusTokens > 0 && (
                      <Chip label={`+${pkg.bonusTokens} bonus`} size="small" color="success" sx={{ ml: 1 }} />
                    )}
                  </Typography>
                  <Divider sx={{ my: 2 }} />
                  <List dense>
                    {pkg.features.map((feature, index) => (
                      <ListItem key={index} disableGutters>
                        <ListItemIcon sx={{ minWidth: 30 }}>
                          <CheckCircleIcon color="success" fontSize="small" />
                        </ListItemIcon>
                        <ListItemText primary={feature} />
                      </ListItem>
                    ))}
                  </List>
                </CardContent>
                <CardActions>
                  <Button
                    fullWidth
                    variant={pkg.popular ? "contained" : "outlined"}
                    onClick={() => handlePurchaseClick(pkg)}
                  >
                    Buy Now
                  </Button>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Transaction History Tab */}
      {activeTab === 1 && (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Type</TableCell>
                <TableCell>Amount</TableCell>
                <TableCell>Description</TableCell>
                <TableCell>Date</TableCell>
                <TableCell>Status</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {transactionHistory.map((transaction) => (
                <TableRow key={transaction._id}>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      {getTransactionIcon(transaction.type)}
                      <Typography variant="body2">
                        {transaction.type.charAt(0).toUpperCase() + transaction.type.slice(1).replace('_', ' ')}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Typography
                      variant="body2"
                      color={transaction.amount > 0 ? 'success.main' : 'error.main'}
                    >
                      {transaction.amount > 0 ? '+' : ''}{Math.abs(transaction.amount)}
                    </Typography>
                  </TableCell>
                  <TableCell>{transaction.description}</TableCell>
                  <TableCell>{formatDate(transaction.createdAt)}</TableCell>
                  <TableCell>
                    <Chip
                      label={transaction.status}
                      size="small"
                      color={transaction.status === 'completed' ? 'success' : 'default'}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <TablePagination
            component="div"
            count={historyPagination.totalCount}
            page={historyPagination.page}
            onPageChange={(e, page) => fetchTransactionHistory(page, historyPagination.rowsPerPage)}
            rowsPerPage={historyPagination.rowsPerPage}
            onRowsPerPageChange={(e) => fetchTransactionHistory(0, parseInt(e.target.value))}
          />
        </TableContainer>
      )}

      {/* API Keys Tab */}
      {activeTab === 2 && (
        <Box>
          <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between' }}>
            <Typography variant="h6">Your API Keys</Typography>
            <Button
              variant="contained"
              startIcon={<KeyIcon />}
              onClick={() => setNewApiKeyDialog(true)}
            >
              Generate New Key
            </Button>
          </Box>

          <Grid container spacing={2}>
            {apiKeys.map((apiKey) => (
              <Grid item xs={12} key={apiKey._id}>
                <Paper sx={{ p: 2 }}>
                  <Grid container alignItems="center" spacing={2}>
                    <Grid item xs={12} md={4}>
                      <Typography variant="subtitle1" fontWeight="bold">
                        {apiKey.name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {apiKey.description || 'No description'}
                      </Typography>
                      <Box sx={{ mt: 1 }}>
                        {apiKey.permissions.map((perm) => (
                          <Chip key={perm} label={perm} size="small" sx={{ mr: 0.5 }} />
                        ))}
                      </Box>
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <Typography variant="body2">
                        <strong>Created:</strong> {formatDate(apiKey.createdAt)}
                      </Typography>
                      <Typography variant="body2">
                        <strong>Last Used:</strong> {apiKey.metadata?.lastUsedAt ? formatDate(apiKey.metadata.lastUsedAt) : 'Never'}
                      </Typography>
                      <Typography variant="body2">
                        <strong>Total Requests:</strong> {apiKey.metadata?.totalRequests || 0}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} md={4} sx={{ textAlign: 'right' }}>
                      <Chip
                        label={apiKey.status}
                        color={apiKey.status === 'active' ? 'success' : 'error'}
                        sx={{ mb: 1 }}
                      />
                      <Box>
                        <Button
                          size="small"
                          onClick={() => fetchApiUsageStats(apiKey._id)}
                          sx={{ mr: 1 }}
                        >
                          View Stats
                        </Button>
                        <IconButton
                          color="error"
                          onClick={() => handleRevokeApiKey(apiKey._id)}
                          disabled={apiKey.status !== 'active'}
                        >
                          <DeleteIcon />
                        </IconButton>
                      </Box>
                    </Grid>
                  </Grid>

                  {/* Usage Stats */}
                  {usageStats && (
                    <Box sx={{ mt: 2, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
                      <Typography variant="subtitle2" gutterBottom>Usage Statistics (Last 30 days)</Typography>
                      <Grid container spacing={2}>
                        <Grid item xs={3}>
                          <Typography variant="body2" color="text.secondary">Total Requests</Typography>
                          <Typography variant="h6">{usageStats.total.totalRequests}</Typography>
                        </Grid>
                        <Grid item xs={3}>
                          <Typography variant="body2" color="text.secondary">Tokens Used</Typography>
                          <Typography variant="h6">{usageStats.total.totalTokensUsed}</Typography>
                        </Grid>
                        <Grid item xs={3}>
                          <Typography variant="body2" color="text.secondary">Avg Response Time</Typography>
                          <Typography variant="h6">{Math.round(usageStats.total.avgResponseTime)}ms</Typography>
                        </Grid>
                        <Grid item xs={3}>
                          <Typography variant="body2" color="text.secondary">Success Rate</Typography>
                          <Typography variant="h6">
                            {Math.round((usageStats.total.successfulRequests / usageStats.total.totalRequests) * 100)}%
                          </Typography>
                        </Grid>
                      </Grid>
                    </Box>
                  )}
                </Paper>
              </Grid>
            ))}

            {apiKeys.length === 0 && (
              <Grid item xs={12}>
                <Alert severity="info">
                  No API keys found. Generate your first API key to integrate our services into your applications.
                </Alert>
              </Grid>
            )}
          </Grid>
        </Box>
      )}

      {/* Purchase Dialog */}
      <Dialog open={purchaseDialog} onClose={() => setPurchaseDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Confirm Purchase</DialogTitle>
        <DialogContent>
          {selectedPackage && (
            <Box>
              <Typography variant="h6" gutterBottom>
                {selectedPackage.name}
              </Typography>
              <Typography variant="body1" gutterBottom>
                Total tokens: {selectedPackage.tokens + (selectedPackage.bonusTokens || 0)}
              </Typography>
              <Typography variant="h4" color="primary" gutterBottom>
                ₹{selectedPackage.price}
              </Typography>
              
              <FormControl fullWidth sx={{ mt: 2 }}>
                <InputLabel>Payment Method</InputLabel>
                <Select
                  value={paymentMethod}
                  label="Payment Method"
                  onChange={(e) => setPaymentMethod(e.target.value)}
                >
                  <MenuItem value="mock">Mock Payment (Demo)</MenuItem>
                  <MenuItem value="card">Credit/Debit Card</MenuItem>
                  <MenuItem value="upi">UPI</MenuItem>
                  <MenuItem value="netbanking">Net Banking</MenuItem>
                </Select>
              </FormControl>

              <Alert severity="info" sx={{ mt: 2 }}>
                This is a demo environment. No real payment will be processed.
              </Alert>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPurchaseDialog(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handlePurchaseConfirm}
            disabled={loading}
            startIcon={loading ? <CircularProgress size={20} /> : <CreditCardIcon />}
          >
            {loading ? 'Processing...' : 'Confirm Purchase'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* New API Key Dialog */}
      <Dialog open={newApiKeyDialog} onClose={() => setNewApiKeyDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Generate New API Key</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Key Name"
            value={newApiKeyForm.name}
            onChange={(e) => setNewApiKeyForm({ ...newApiKeyForm, name: e.target.value })}
            margin="normal"
          />
          <TextField
            fullWidth
            label="Description"
            value={newApiKeyForm.description}
            onChange={(e) => setNewApiKeyForm({ ...newApiKeyForm, description: e.target.value })}
            margin="normal"
            multiline
            rows={2}
          />
          <FormControl fullWidth margin="normal">
            <InputLabel>Permissions</InputLabel>
            <Select
              multiple
              value={newApiKeyForm.permissions}
              onChange={(e) => setNewApiKeyForm({ ...newApiKeyForm, permissions: e.target.value })}
              renderValue={(selected) => selected.join(', ')}
            >
              <MenuItem value="chat">Chat</MenuItem>
              <MenuItem value="search">Search</MenuItem>
              <MenuItem value="frameworks">Frameworks</MenuItem>
              <MenuItem value="charts">Charts</MenuItem>
              <MenuItem value="all">All</MenuItem>
            </Select>
          </FormControl>
          <TextField
            fullWidth
            label="Expires In (days)"
            type="number"
            value={newApiKeyForm.expiresIn}
            onChange={(e) => setNewApiKeyForm({ ...newApiKeyForm, expiresIn: parseInt(e.target.value) })}
            margin="normal"
          />

          {generatedApiKey && (
            <Alert severity="success" sx={{ mt: 2 }}>
              <Typography variant="subtitle2" gutterBottom>
                API Key Generated Successfully!
              </Typography>
              <Box sx={{ 
                p: 1, 
                bgcolor: 'grey.100', 
                borderRadius: 1, 
                fontFamily: 'monospace',
                display: 'flex',
                alignItems: 'center',
                gap: 1
              }}>
                <Typography variant="body2" sx={{ flexGrow: 1 }}>
                  {generatedApiKey.key}
                </Typography>
                <IconButton size="small" onClick={() => copyToClipboard(generatedApiKey.key)}>
                  <CopyIcon />
                </IconButton>
              </Box>
              <Typography variant="caption" color="error" sx={{ mt: 1, display: 'block' }}>
                Save this key securely. You won't be able to see it again!
              </Typography>
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => {
            setNewApiKeyDialog(false);
            setGeneratedApiKey(null);
            setNewApiKeyForm({
              name: '',
              description: '',
              permissions: ['chat'],
              expiresIn: 365
            });
          }}>
            Close
          </Button>
          {!generatedApiKey && (
            <Button
              variant="contained"
              onClick={handleGenerateApiKey}
              disabled={loading || !newApiKeyForm.name}
              startIcon={loading ? <CircularProgress size={20} /> : <KeyIcon />}
            >
              {loading ? 'Generating...' : 'Generate Key'}
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default TokenPurchase;