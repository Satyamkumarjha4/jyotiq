// routes/adminRoutes.js
const express = require('express');
const router = express.Router();
const TokenService = require('../services/TokenService');
const { authenticate } = require('../middleware/auth');
const { adminAuth } = require('../middleware/tokenAuth');
const { TokenBalance, TokenTransaction, ApiKey, ApiRequest, TokenPackage } = require('../models');
const prisma = require('../config/prismaClient');
const TokenWallet = require('../models/S_TokenWallet');
const TokenAudit = require('../models/S_TokenAudit');
const mongoose = require('mongoose');

// Apply authentication and admin check to all routes
router.use(authenticate);
router.use(adminAuth);

function prismaReady() {
  return prisma && typeof prisma.sso_login?.findMany === 'function';
}

function mongoReady() {
  // 1 = connected
  return mongoose.connection && mongoose.connection.readyState === 1;
}

function buildSsoUserSearchWhere(search) {
  if (!search) return {};
  return {
    OR: [
      { email: { contains: search } },
      { name: { contains: search } },
      { mobile_no: { contains: search } },
      { parentAccountId: { contains: search } }
    ]
  };
}

async function attachMongoTokenBalances(ssoUsers) {
  if (!mongoReady()) {
    // Don't break user list if Mongo is down; tokens will show as 0.
    if (process.env.NODE_ENV !== 'test') {
      console.warn('[ADMIN_USERS] MongoDB not connected. Token balances will show as 0.');
    }
    return (ssoUsers || []).map(u => ({ ...u, availableTokens: 0 }));
  }
  // Wallets may be keyed by:
  // - sso_login.id (numeric string) OR
  // - parentAccountId OR
  // - email OR
  // - mobile
  const idKeys = (ssoUsers || []).map(u => u.id.toString());
  const parentKeys = (ssoUsers || [])
    .map(u => (u.parentAccountId ? u.parentAccountId.toString() : null))
    .filter(Boolean);
  const emailKeys = (ssoUsers || []).map(u => (u.email ? u.email.toString() : null)).filter(Boolean);
  const mobileKeys = (ssoUsers || []).map(u => (u.mobile_no ? u.mobile_no.toString() : null)).filter(Boolean);

  const lookupKeys = Array.from(new Set([...idKeys, ...parentKeys, ...emailKeys, ...mobileKeys]));

  const wallets = await TokenWallet.find({ userId: { $in: lookupKeys } })
    .select({ userId: 1, balance: 1 })
    .lean();
  const byUserId = new Map(wallets.map(w => [w.userId, w.balance || 0]));
  return ssoUsers.map(u => ({
    ...u,
    availableTokens:
      byUserId.get(u.id.toString()) ??
      (u.parentAccountId ? byUserId.get(u.parentAccountId.toString()) : undefined) ??
      (u.email ? byUserId.get(u.email.toString()) : undefined) ??
      (u.mobile_no ? byUserId.get(u.mobile_no.toString()) : undefined) ??
      0
  }));
}

// Dashboard statistics
router.get('/dashboard', async (req, res) => {
  try {
    if (!prismaReady()) {
      return res.status(503).json({ error: 'Prisma not initialized', message: 'Astroraag DB connection not available (DATABASE_URL/prisma client).' });
    }

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [
      totalUsers,
      activeUsers,
      totalTokensSold,
      totalRevenue,
      todayStats,
      monthStats,
      popularPackages
    ] = await Promise.all([
      prisma.sso_login.count(),
      prisma.sso_login.count({
        where: {
          OR: [
            { account_status: { equals: 'active' } },
            { account_status: { equals: 'Active' } },
            { account_status: { equals: 'A' } }
          ]
        }
      }),
      TokenTransaction.aggregate([
        { $match: { type: 'purchase', status: 'completed' } },
        { $group: { _id: null, total: { $sum: { $abs: '$amount' } } } }
      ]),
      TokenTransaction.aggregate([
        { $match: { type: 'purchase', status: 'completed' } },
        {
          $lookup: {
            from: 'tokenpackages',
            localField: 'metadata.packageId',
            foreignField: '_id',
            as: 'package'
          }
        },
        { $unwind: '$package' },
        { $group: { _id: null, total: { $sum: '$package.price' } } }
      ]),
      ApiRequest.aggregate([
        { $match: { timestamp: { $gte: today } } },
        {
          $group: {
            _id: null,
            requests: { $sum: 1 },
            tokensUsed: { $sum: '$tokensUsed' }
          }
        }
      ]),
      ApiRequest.aggregate([
        { $match: { timestamp: { $gte: thisMonth } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$timestamp' } },
            requests: { $sum: 1 },
            tokensUsed: { $sum: '$tokensUsed' }
          }
        },
        { $sort: { _id: 1 } }
      ]),
      TokenTransaction.aggregate([
        { $match: { type: 'purchase', status: 'completed' } },
        { $group: { _id: '$metadata.packageId', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 5 },
        {
          $lookup: {
            from: 'tokenpackages',
            localField: '_id',
            foreignField: '_id',
            as: 'package'
          }
        },
        { $unwind: '$package' }
      ])
    ]);

    res.json({
      success: true,
      stats: {
        totalUsers,
        activeUsers,
        totalTokensSold: totalTokensSold[0]?.total || 0,
        totalRevenue: totalRevenue[0]?.total || 0,
        today: todayStats[0] || { requests: 0, tokensUsed: 0 },
        monthlyChart: monthStats,
        popularPackages: popularPackages.map(p => ({
          name: p.package.name,
          sold: p.count
        }))
      }
    });
  } catch (error) {
    console.error('Error getting dashboard stats:', error);
    res.status(500).json({ error: 'Failed to get dashboard statistics' });
  }
});

// Get all users with token info
router.get('/users', async (req, res) => {
  try {
    // IMPORTANT: User management must come from Astroraag main DB (Prisma)
    // Token data is attached from Mongo (S_TokenWallet)
    if (!prismaReady()) {
      return res.status(503).json({ error: 'Prisma not initialized', message: 'Astroraag DB connection not available (DATABASE_URL/prisma client).' });
    }

    const {
      page = 1,
      limit = 50,
      search = '',
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const where = buildSsoUserSearchWhere(search);

    const [totalCount, ssoUsers] = await Promise.all([
      prisma.sso_login.count({ where }),
      prisma.sso_login.findMany({
        where,
        skip,
        take: limitNum,
        orderBy: { id: sortOrder === 'desc' ? 'desc' : 'asc' },
        select: {
          id: true,
          parentAccountId: true,
          name: true,
          email: true,
          mobile_no: true,
          country_code: true,
          account_status: true
        }
      })
    ]);

    const withTokens = await attachMongoTokenBalances(ssoUsers);

    // Shape compatible with existing admin UI mapping
    const users = withTokens.map(u => ({
      _id: u.id.toString(),
      userId: u.id.toString(),
      parentAccountId: u.parentAccountId,
      name: u.name,
      email: u.email,
      phone: u.mobile_no,
      countryCode: u.country_code,
      status: u.account_status,
      // token fields (NoSQL)
      availableTokens: u.availableTokens,
      tokenBalance: u.availableTokens, // alias for UI compatibility
      usedTokens: 0,
      freeTokensUsed: 0,
      apiKeyCount: 0,
      createdAt: null
    }));

    res.json({
      success: true,
      users,
      pagination: {
        currentPage: pageNum,
        totalPages: Math.ceil(totalCount / limitNum),
        totalCount
      }
    });
  } catch (error) {
    console.error('Error getting users:', error);
    res.status(500).json({ error: 'Failed to get users' });
  }
});

// Get specific user details
router.get('/users/:userId', async (req, res) => {
  try {
    if (!prismaReady()) {
      return res.status(503).json({ error: 'Prisma not initialized', message: 'Astroraag DB connection not available (DATABASE_URL/prisma client).' });
    }

    const ssoId = parseInt(req.params.userId, 10);
    if (!Number.isFinite(ssoId)) {
      return res.status(400).json({ error: 'Invalid userId' });
    }

    const user = await prisma.sso_login.findUnique({
      where: { id: ssoId },
      select: {
        id: true,
        parentAccountId: true,
        name: true,
        email: true,
        mobile_no: true,
        country_code: true,
        account_status: true,
        birth_date: true,
        birth_time: true,
        birth_place: true
      }
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const wallet =
      await TokenWallet.findOne({ userId: user.id.toString() }).lean() ||
      (user.parentAccountId ? await TokenWallet.findOne({ userId: user.parentAccountId.toString() }).lean() : null) ||
      (user.email ? await TokenWallet.findOne({ userId: user.email.toString() }).lean() : null) ||
      (user.mobile_no ? await TokenWallet.findOne({ userId: user.mobile_no.toString() }).lean() : null);

    res.json({
      success: true,
      user: {
        _id: user.id.toString(),
        userId: user.id.toString(),
        parentAccountId: user.parentAccountId,
        name: user.name,
        email: user.email,
        phone: user.mobile_no,
        countryCode: user.country_code,
        status: user.account_status,
        birth: {
          birth_date: user.birth_date,
          birth_time: user.birth_time,
          birth_place: user.birth_place
        },
        // token (NoSQL)
        availableTokens: (wallet?.balance ?? 0),
        tokenBalance: (wallet?.balance ?? 0)
      }
    });
  } catch (error) {
    console.error('Error getting user details:', error);
    res.status(500).json({ error: 'Failed to get user details' });
  }
});

// Credit tokens to user
router.post('/users/:userId/credit-tokens', async (req, res) => {
  try {
    const { amount, reason } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({ error: 'Valid amount is required' });
    }

    const result = await TokenService.adminCreditTokens(
      req.params.userId,
      parseInt(amount),
      reason
    );

    res.json({
      success: true,
      message: `Successfully credited ${amount} tokens`,
      tokenBalance: result
    });
  } catch (error) {
    console.error('Error crediting tokens:', error);
    res.status(500).json({ error: 'Failed to credit tokens' });
  }
});

// Debit tokens from user
router.post('/users/:userId/debit-tokens', async (req, res) => {
  try {
    const { amount, reason } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({ error: 'Valid amount is required' });
    }

    const result = await TokenService.addTokens(
      req.params.userId,
      -parseInt(amount),
      {
        type: 'admin_debit',
        description: reason || `Admin debited ${amount} tokens`
      }
    );

    res.json({
      success: true,
      message: `Successfully debited ${amount} tokens`,
      tokenBalance: result
    });
  } catch (error) {
    console.error('Error debiting tokens:', error);
    res.status(500).json({ error: 'Failed to debit tokens' });
  }
});

// Manage API keys
router.get('/api-keys', async (req, res) => {
  try {
    const { page = 1, limit = 50, status = 'active' } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const query = status !== 'all' ? { status } : {};

    const [apiKeys, totalCount] = await Promise.all([
      ApiKey.find(query)
        .populate('userId', 'email userName')
        .select('-key')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      ApiKey.countDocuments(query)
    ]);

    res.json({
      success: true,
      apiKeys,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalCount / parseInt(limit)),
        totalCount
      }
    });
  } catch (error) {
    console.error('Error getting API keys:', error);
    res.status(500).json({ error: 'Failed to get API keys' });
  }
});

// Suspend/Activate API key
router.patch('/api-keys/:keyId/status', async (req, res) => {
  try {
    const { status } = req.body;

    if (!['active', 'suspended'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const apiKey = await ApiKey.findByIdAndUpdate(
      req.params.keyId,
      { status, updatedAt: new Date() },
      { new: true }
    );

    if (!apiKey) {
      return res.status(404).json({ error: 'API key not found' });
    }

    res.json({
      success: true,
      message: `API key ${status === 'active' ? 'activated' : 'suspended'}`,
      apiKey
    });
  } catch (error) {
    console.error('Error updating API key status:', error);
    res.status(500).json({ error: 'Failed to update API key status' });
  }
});

// Token packages management
router.get('/packages', async (req, res) => {
  try {
    const packages = await TokenPackage.find().sort({ tokens: 1 }).lean();

    res.json({
      success: true,
      packages
    });
  } catch (error) {
    console.error('Error getting packages:', error);
    res.status(500).json({ error: 'Failed to get packages' });
  }
});

// Create/Update token package
router.post('/packages', async (req, res) => {
  try {
    const packageData = req.body;

    if (packageData._id) {
      // Update existing
      const updated = await TokenPackage.findByIdAndUpdate(
        packageData._id,
        packageData,
        { new: true }
      );

      res.json({
        success: true,
        message: 'Package updated successfully',
        package: updated
      });
    } else {
      // Create new
      const newPackage = new TokenPackage(packageData);
      await newPackage.save();

      res.json({
        success: true,
        message: 'Package created successfully',
        package: newPackage
      });
    }
  } catch (error) {
    console.error('Error saving package:', error);
    res.status(500).json({ error: 'Failed to save package' });
  }
});

// Transaction history
router.get('/transactions', async (req, res) => {
  try {
    const {
      page = 1,
      limit = 50,
      type,
      startDate,
      endDate,
      userId
    } = req.query;

    const query = {};
    if (type) query.type = type;
    if (userId) query.userId = userId;
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [transactions, totalCount] = await Promise.all([
      TokenTransaction.find(query)
        .populate('userId', 'email userName')
        .populate('metadata.packageId', 'name')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      TokenTransaction.countDocuments(query)
    ]);

    res.json({
      success: true,
      transactions,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalCount / parseInt(limit)),
        totalCount
      }
    });
  } catch (error) {
    console.error('Error getting transactions:', error);
    res.status(500).json({ error: 'Failed to get transactions' });
  }
});

router.get('/analytics/dashboard', adminAuth, async (req, res) => {
  try {
    const { range = '30d' } = req.query;
    let days = 30;
    
    switch(range) {
      case '7d': days = 7; break;
      case '30d': days = 30; break;
      case '90d': days = 90; break;
      case '1y': days = 365; break;
    }

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    // Summary Statistics
    const [
      totalUsers,
      activeUsers,
      totalRevenue,
      totalTokenTransactions,
      totalApiRequests
    ] = await Promise.all([
      prismaReady() ? prisma.sso_login.count() : 0,
      prismaReady()
        ? prisma.sso_login.count({
            where: {
              OR: [
                { account_status: { equals: 'active' } },
                { account_status: { equals: 'Active' } },
                { account_status: { equals: 'A' } }
              ]
            }
          })
        : 0,
      TokenTransaction.aggregate([
        { $match: { type: 'purchase', status: 'completed' } },
        { $lookup: { from: 'tokenpackages', localField: 'metadata.packageId', foreignField: '_id', as: 'package' } },
        { $unwind: '$package' },
        { $group: { _id: null, total: { $sum: '$package.price' } } }
      ]),
      TokenTransaction.countDocuments({ createdAt: { $gte: startDate } }),
      ApiRequest.countDocuments({ timestamp: { $gte: startDate } })
    ]);

    // User Growth Data (Astroraag DB doesn't expose createdAt in sso_login schema)
    // Keep empty to avoid misleading data.
    const userGrowth = [];

    // Token Usage Analytics from NoSQL wallet audits (S_TokenAudit)
    const tokenUsage = mongoReady()
      ? await TokenAudit.aggregate([
          { $match: { createdAt: { $gte: startDate }, delta: { $lt: 0 } } },
          {
            $group: {
              _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
              tokensUsed: { $sum: { $abs: '$delta' } },
              requests: { $sum: 1 }
            }
          },
          { $sort: { _id: 1 } }
        ])
      : [];

    // Revenue Data by Package
    const revenueByPackage = await TokenTransaction.aggregate([
      { $match: { type: 'purchase', status: 'completed', createdAt: { $gte: startDate } } },
      { $lookup: { from: 'tokenpackages', localField: 'metadata.packageId', foreignField: '_id', as: 'package' } },
      { $unwind: '$package' },
      {
        $group: {
          _id: '$package.name',
          revenue: { $sum: '$package.price' },
          sales: { $sum: 1 },
          tokens: { $sum: '$package.tokens' }
        }
      },
      { $sort: { revenue: -1 } }
    ]);

    // API Endpoint Usage
    const endpointUsage = await ApiRequest.aggregate([
      { $match: { timestamp: { $gte: startDate } } },
      {
        $group: {
          _id: '$endpoint',
          requests: { $sum: 1 },
          tokensUsed: { $sum: '$tokensUsed' },
          avgResponseTime: { $avg: '$responseTime' },
          uniqueUsers: { $addToSet: '$userId' }
        }
      },
      {
        $project: {
          endpoint: '$_id',
          requests: 1,
          tokensUsed: 1,
          avgResponseTime: { $round: ['$avgResponseTime', 2] },
          uniqueUsers: { $size: '$uniqueUsers' }
        }
      },
      { $sort: { requests: -1 } },
      { $limit: 10 }
    ]);

    // Top Users by Token Usage (audit-based; enrich with Astroraag user email/name)
    const topUsersAgg = mongoReady()
      ? await TokenAudit.aggregate([
          { $match: { createdAt: { $gte: startDate }, delta: { $lt: 0 } } },
          {
            $group: {
              _id: '$userId',
              tokensUsed: { $sum: { $abs: '$delta' } },
              requests: { $sum: 1 }
            }
          },
          { $sort: { tokensUsed: -1 } },
          { $limit: 10 }
        ])
      : [];

    let topUsers = topUsersAgg;
    if (prismaReady() && topUsersAgg.length) {
      const ids = topUsersAgg
        .map(u => parseInt(u._id, 10))
        .filter(n => Number.isFinite(n));
      const sso = await prisma.sso_login.findMany({
        where: { id: { in: ids } },
        select: { id: true, email: true, name: true }
      });
      const ssoMap = new Map(sso.map(u => [u.id.toString(), u]));
      topUsers = topUsersAgg.map(u => ({
        ...u,
        userId: u._id,
        email: ssoMap.get(u._id)?.email,
        userName: ssoMap.get(u._id)?.name
      }));
    }

    // Monthly Revenue Trend
    const monthlyRevenue = await TokenTransaction.aggregate([
      { $match: { type: 'purchase', status: 'completed' } },
      { $lookup: { from: 'tokenpackages', localField: 'metadata.packageId', foreignField: '_id', as: 'package' } },
      { $unwind: '$package' },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          revenue: { $sum: '$package.price' },
          transactions: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } },
      { $limit: 12 }
    ]);

    // User Activity Pattern (hourly)
    const userActivity = await ApiRequest.aggregate([
      { $match: { timestamp: { $gte: startDate } } },
      {
        $group: {
          _id: { $hour: '$timestamp' },
          sessions: { $sum: 1 },
          uniqueUsers: { $addToSet: '$userId' }
        }
      },
      {
        $project: {
          hour: { $toString: '$_id' },
          sessions: 1,
          uniqueUsers: { $size: '$uniqueUsers' }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Calculate growth rate
    const previousPeriodStart = new Date(startDate);
    previousPeriodStart.setDate(previousPeriodStart.getDate() - days);
    
    const currentPeriodUsers = await TokenBalance.countDocuments({ createdAt: { $gte: startDate } });
    const previousPeriodUsers = await TokenBalance.countDocuments({ 
      createdAt: { $gte: previousPeriodStart, $lt: startDate } 
    });
    
    const growthRate = previousPeriodUsers > 0 
      ? ((currentPeriodUsers - previousPeriodUsers) / previousPeriodUsers * 100).toFixed(1)
      : 0;

    res.json({
      success: true,
      summary: {
        totalUsers: totalUsers,
        activeUsers: activeUsers,
        totalRevenue: totalRevenue[0]?.total || 0,
        totalApiRequests: totalApiRequests,
        growthRate: parseFloat(growthRate)
      },
      userGrowth: userGrowth.map(item => ({
        date: item._id,
        newUsers: item.newUsers,
        totalUsers: item.totalUsers
      })),
      tokenUsage: tokenUsage.map(item => ({
        date: item._id,
        tokensUsed: item.tokensUsed,
        requests: item.requests
      })),
      revenueByPackage: revenueByPackage.map(item => ({
        name: item._id,
        revenue: item.revenue,
        sales: item.sales,
        tokens: item.tokens
      })),
      endpointUsage: endpointUsage.map(item => ({
        name: item.endpoint,
        usage: item.requests,
        tokensUsed: item.tokensUsed,
        avgResponseTime: item.avgResponseTime,
        uniqueUsers: item.uniqueUsers
      })),
      topUsers: topUsers,
      monthlyRevenue: monthlyRevenue.map(item => ({
        month: item._id,
        revenue: item.revenue,
        transactions: item.transactions
      })),
      userActivity: userActivity.map(item => ({
        hour: item.hour.padStart(2, '0'),
        sessions: item.sessions,
        uniqueUsers: item.uniqueUsers
      }))
    });

  } catch (error) {
    console.error('Error getting dashboard analytics:', error);
    res.status(500).json({ error: 'Failed to get dashboard analytics' });
  }
});

// API usage analytics
router.get('/analytics/usage', adminAuth, async (req, res) => {
  try {
    const { days = 30 } = req.query;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    const usageByEndpoint = await ApiRequest.aggregate([
      { $match: { timestamp: { $gte: startDate } } },
      {
        $group: {
          _id: '$endpoint',
          count: { $sum: 1 },
          tokensUsed: { $sum: '$tokensUsed' },
          avgResponseTime: { $avg: '$responseTime' }
        }
      },
      { $sort: { count: -1 } }
    ]);

    const usageByDay = await ApiRequest.aggregate([
      { $match: { timestamp: { $gte: startDate } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$timestamp' } },
          requests: { $sum: 1 },
          tokensUsed: { $sum: '$tokensUsed' },
          uniqueUsers: { $addToSet: '$userId' }
        }
      },
      {
        $project: {
          _id: 1,
          requests: 1,
          tokensUsed: 1,
          uniqueUsers: { $size: '$uniqueUsers' }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    const topUsers = await ApiRequest.aggregate([
        { $match: { timestamp: { $gte: startDate } } },
        { 
            $group: {
                _id: '$userId',
                totalRequests: { $sum: 1 },
                totalTokensUsed: { $sum: '$tokensUsed' }
            }
        },
        { $sort: { totalTokensUsed: -1 } },
        { $limit: 10 },
        {
            $lookup: {
                from: 'users',
                localField: '_id',
                foreignField: '_id',
                as: 'user'
            }
        },
        { $unwind: '$user' },
        {
            $project: {
                _id: 1,
                totalRequests: 1,
                totalTokensUsed: 1,
                email: '$user.email',
                userName: '$user.userName'
            }
        }
    ]);

    res.json({
      success: true,
      analytics: {
        days: parseInt(days),
        usageByEndpoint,
        usageByDay,
        topUsers
      }
    });
  } catch (error) {
    console.error('Error getting API usage analytics:', error);
    res.status(500).json({ error: 'Failed to get API usage analytics' });
  }
});

// Get comprehensive session analytics
router.get('/analytics/sessions', adminAuth, async (req, res) => {
  try {
    const { days = 30 } = req.query;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    // Import ChatSession model
    const { ChatSession } = require('../models');

    // Get session statistics
    const sessionStats = await ChatSession.aggregate([
      { $match: { startedAt: { $gte: startDate } } },
      {
        $group: {
          _id: null,
          totalSessions: { $sum: 1 },
          activeSessions: { $sum: { $cond: [{ $eq: ['$status', 'active'] }, 1, 0] } },
          completedSessions: { $sum: { $cond: [{ $eq: ['$status', 'ended'] }, 1, 0] } },
          avgMessagesPerSession: { $avg: '$metrics.totalMessages' },
          avgSessionTime: { $avg: { $subtract: ['$lastActiveAt', '$startedAt'] } }
        }
      }
    ]);

    // Get agent type performance
    const agentPerformance = await ChatSession.aggregate([
      { $match: { startedAt: { $gte: startDate } } },
      {
        $group: {
          _id: '$agentType',
          sessions: { $sum: 1 },
          avgMessages: { $avg: '$metrics.totalMessages' },
          avgRating: { $avg: '$metrics.userSatisfactionRating' },
          frameworkUsage: { $avg: '$context.totalFrameworksUsed' }
        }
      }
    ]);

    // Get daily session trends
    const sessionTrends = await ChatSession.aggregate([
      { $match: { startedAt: { $gte: startDate } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$startedAt' } },
          sessions: { $sum: 1 },
          uniqueUsers: { $addToSet: '$userId' },
          avgMessages: { $avg: '$metrics.totalMessages' }
        }
      },
      {
        $project: {
          date: '$_id',
          sessions: 1,
          uniqueUsers: { $size: '$uniqueUsers' },
          avgMessages: { $round: ['$avgMessages', 1] }
        }
      },
      { $sort: { date: 1 } }
    ]);

    // Get user engagement metrics
    const userEngagement = await ChatSession.aggregate([
      { $match: { startedAt: { $gte: startDate } } },
      {
        $group: {
          _id: '$userId',
          sessions: { $sum: 1 },
          totalMessages: { $sum: '$metrics.totalMessages' },
          avgRating: { $avg: '$metrics.userSatisfactionRating' },
          lastSession: { $max: '$lastActiveAt' }
        }
      },
      {
        $group: {
          _id: null,
          totalUsers: { $sum: 1 },
          avgSessionsPerUser: { $avg: '$sessions' },
          avgMessagesPerUser: { $avg: '$totalMessages' },
          avgUserRating: { $avg: '$avgRating' }
        }
      }
    ]);

    res.json({
      success: true,
      analytics: {
        sessionStats: sessionStats[0] || {},
        agentPerformance,
        sessionTrends,
        userEngagement: userEngagement[0] || {}
      }
    });
  } catch (error) {
    console.error('Error getting session analytics:', error);
    res.status(500).json({ error: 'Failed to get session analytics' });
  }
});

// Seed default agents
router.post('/seed-agents', authenticate, async (req, res) => {
  try {
    const seedDefaultAgents = require('../scripts/seedDefaultAgents');
    await seedDefaultAgents();
    res.json({ success: true, message: 'Default agents seeded successfully' });
  } catch (error) {
    console.error('Error seeding default agents:', error);
    res.status(500).json({ error: 'Failed to seed default agents' });
  }
});

// Get current user's plan info
router.get('/current-plan', async (req, res) => {
  try {
    const planRouterService = require('../services/planRouterService');
    const planInfo = await planRouterService.getPlanInfo(req.user?.id || req.user?._id);
    res.json(planInfo);
  } catch (error) {
    console.error('Error fetching current plan:', error);
    res.status(500).json({ error: 'Failed to fetch plan information' });
  }
});

// Get plan info for a specific user (admin only)
router.get('/plan-info', async (req, res) => {
  try {
    const planRouterService = require('../services/planRouterService');
    const userId = req.user?.id || req.user?._id;
    const planInfo = await planRouterService.getPlanInfo(userId);
    res.json(planInfo);
  } catch (error) {
    console.error('Error fetching plan info:', error);
    res.status(500).json({ error: 'Failed to fetch plan information' });
  }
});

// Get plan info for a specific user by ID (admin only)
router.get('/plan-info/:userId', async (req, res) => {
  try {
    const planRouterService = require('../services/planRouterService');
    const userId = req.params.userId;
    const planInfo = await planRouterService.getPlanInfo(userId);
    res.json(planInfo);
  } catch (error) {
    console.error('Error fetching plan info:', error);
    res.status(500).json({ error: 'Failed to fetch plan information' });
  }
});

module.exports = router;
