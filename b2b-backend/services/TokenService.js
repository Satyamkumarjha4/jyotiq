// services/tokenService.js
const crypto = require('crypto');
const { TokenBalance, TokenTransaction, ApiKey, TokenPackage, ApiRequest } = require('../models');

class TokenService {
  /**
   * Initialize token balance for new user
   */
  async initializeUserTokens(userId) {
    try {
      const existingBalance = await TokenBalance.findOne({ userId });
      if (existingBalance) {
        return existingBalance;
      }

      const tokenBalance = new TokenBalance({
        userId,
        totalTokens: 0,
        usedTokens: 0,
        availableTokens: 0,
        freeTokensUsed: 0,
        freeTokensLimit: 10 // 10 free requests for new users
      });

      await tokenBalance.save();
      console.log(`[TOKEN_SERVICE] Initialized token balance for user ${userId}`);
      return tokenBalance;
    } catch (error) {
      console.error('[TOKEN_SERVICE] Error initializing user tokens:', error);
      throw error;
    }
  }

  /**
   * Check if user has sufficient tokens
   */
  async checkUserTokens(userId, requiredTokens = 1) {
    try {
      let tokenBalance = await TokenBalance.findOne({ userId });
      
      if (!tokenBalance) {
        tokenBalance = await this.initializeUserTokens(userId);
      }

      const hasFreeTokens = tokenBalance.freeTokensUsed < tokenBalance.freeTokensLimit;
      const hasPaidTokens = tokenBalance.availableTokens >= requiredTokens;

      return {
        hasTokens: hasFreeTokens || hasPaidTokens,
        freeTokensRemaining: Math.max(0, tokenBalance.freeTokensLimit - tokenBalance.freeTokensUsed),
        paidTokensRemaining: tokenBalance.availableTokens,
        tokenBalance
      };
    } catch (error) {
      console.error('[TOKEN_SERVICE] Error checking user tokens:', error);
      throw error;
    }
  }

  /**
   * Deduct tokens for API usage
   */
  async deductTokens(userId, amount = 1, metadata = {}) {
    try {
      const tokenBalance = await TokenBalance.findOne({ userId });
      
      if (!tokenBalance) {
        throw new Error('Token balance not found');
      }

      const balanceBefore = tokenBalance.availableTokens;
      const deductResult = await tokenBalance.deductTokens(amount);

      if (!deductResult.success) {
        return deductResult;
      }

      // Record transaction
      await this.recordTransaction({
        userId,
        type: 'usage',
        amount: -amount,
        balance: {
          before: balanceBefore,
          after: tokenBalance.availableTokens
        },
        description: `API usage: ${metadata.endpoint || 'chat/message'}`,
        metadata,
        status: 'completed'
      });

      // Check for low token alert
      if (tokenBalance.lowTokenAlert.enabled && 
          tokenBalance.availableTokens <= tokenBalance.lowTokenAlert.threshold) {
        await this.sendLowTokenAlert(userId, tokenBalance);
      }

      return deductResult;
    } catch (error) {
      console.error('[TOKEN_SERVICE] Error deducting tokens:', error);
      throw error;
    }
  }

  /**
   * Add tokens to user balance (purchase/admin credit)
   */
  async addTokens(userId, amount, metadata = {}) {
    try {
      let tokenBalance = await TokenBalance.findOne({ userId });
      
      if (!tokenBalance) {
        tokenBalance = await this.initializeUserTokens(userId);
      }

      const balanceBefore = tokenBalance.availableTokens;
      await tokenBalance.addTokens(amount, metadata.validityDays);

      // Record transaction
      await this.recordTransaction({
        userId,
        type: metadata.type || 'purchase',
        amount: amount,
        balance: {
          before: balanceBefore,
          after: tokenBalance.availableTokens
        },
        description: metadata.description || `Added ${amount} tokens`,
        metadata,
        status: 'completed'
      });

      console.log(`[TOKEN_SERVICE] Added ${amount} tokens for user ${userId}`);
      return tokenBalance;
    } catch (error) {
      console.error('[TOKEN_SERVICE] Error adding tokens:', error);
      throw error;
    }
  }

  /**
   * Purchase token package
   */
  async purchaseTokenPackage(userId, packageId, paymentDetails) {
    try {
      console.log('[TOKEN_SERVICE] Purchasing token package:', packageId);
      
      // Enhanced package lookup
      const tokenPackage = await TokenPackage.findOne({
        $or: [
          { _id: packageId },
          { code: packageId }
        ]
      });

      console.log('Token package:', tokenPackage);
      console.log('Payment details:', paymentDetails);
      console.log('User ID:', userId);

      if (!tokenPackage) {
        throw new Error('Token package not found');
      }

      if (!tokenPackage.isActive) {
        throw new Error('Token package is not active');
      }

      const totalTokens = tokenPackage.tokens + (tokenPackage.bonusTokens || 0);

      // Add tokens to user balance
      const result = await this.addTokens(userId, totalTokens, {
        type: 'purchase',
        packageId,
        validityDays: tokenPackage.validityDays,
        description: `Purchased ${tokenPackage.name} - ${totalTokens} tokens`,
        paymentId: paymentDetails.paymentId,
        orderId: paymentDetails.orderId
      });

      console.log(`[TOKEN_SERVICE] User ${userId} purchased ${tokenPackage.name}`);
      return {
        success: true,
        package: tokenPackage,
        tokenBalance: result,
        totalTokens
      };
    } catch (error) {
      console.error('[TOKEN_SERVICE] Error purchasing token package:', error);
      throw error;
    }
  }

  /**
   * Generate API key for user
   */
  async generateApiKey(userId, options = {}) {
    try {
      const keyString = this.generateSecureKey();
      
      const apiKey = new ApiKey({
        userId,
        key: keyString,
        name: options.name || 'Default API Key',
        description: options.description,
        permissions: options.permissions || ['chat'],
        rateLimit: options.rateLimit || {
          requestsPerMinute: 10,
          requestsPerHour: 100,
          requestsPerDay: 1000
        },
        expiresAt: options.expiresAt
      });

      await apiKey.save();
      console.log(`[TOKEN_SERVICE] Generated API key for user ${userId}`);
      
      return {
        apiKey: apiKey,
        key: keyString // Return the key only once during creation
      };
    } catch (error) {
      console.error('[TOKEN_SERVICE] Error generating API key:', error);
      throw error;
    }
  }

  /**
   * Validate API key
   */
  async validateApiKey(key) {
    try {
      const apiKey = await ApiKey.findOne({ key, status: 'active' }).populate('userId');
      
      if (!apiKey) {
        return { valid: false, error: 'Invalid API key' };
      }

      if (apiKey.expiresAt && new Date() > apiKey.expiresAt) {
        apiKey.status = 'expired';
        await apiKey.save();
        return { valid: false, error: 'API key expired' };
      }

      // Update last used
      apiKey.metadata.lastUsedAt = new Date();
      apiKey.metadata.totalRequests = (apiKey.metadata.totalRequests || 0) + 1;
      await apiKey.save();

      return {
        valid: true,
        apiKey,
        userId: apiKey.userId._id,
        permissions: apiKey.permissions
      };
    } catch (error) {
      console.error('[TOKEN_SERVICE] Error validating API key:', error);
      return { valid: false, error: 'Error validating API key' };
    }
  }

  /**
   * Check rate limits for API key
   */
  async checkRateLimit(apiKeyId, endpoint) {
    try {
      const now = new Date();
      const oneMinuteAgo = new Date(now - 60 * 1000);
      const oneHourAgo = new Date(now - 60 * 60 * 1000);
      const oneDayAgo = new Date(now - 24 * 60 * 60 * 1000);

      const apiKey = await ApiKey.findById(apiKeyId);
      if (!apiKey) {
        return { allowed: false, error: 'API key not found' };
      }

      // Count requests in different time windows
      const [minuteCount, hourCount, dayCount] = await Promise.all([
        ApiRequest.countDocuments({
          apiKeyId,
          timestamp: { $gte: oneMinuteAgo }
        }),
        ApiRequest.countDocuments({
          apiKeyId,
          timestamp: { $gte: oneHourAgo }
        }),
        ApiRequest.countDocuments({
          apiKeyId,
          timestamp: { $gte: oneDayAgo }
        })
      ]);

      const limits = apiKey.rateLimit;
      
      if (minuteCount >= limits.requestsPerMinute) {
        return {
          allowed: false,
          error: `Rate limit exceeded: ${limits.requestsPerMinute} requests per minute`,
          retryAfter: 60
        };
      }
      
      if (hourCount >= limits.requestsPerHour) {
        return {
          allowed: false,
          error: `Rate limit exceeded: ${limits.requestsPerHour} requests per hour`,
          retryAfter: 3600
        };
      }
      
      if (dayCount >= limits.requestsPerDay) {
        return {
          allowed: false,
          error: `Rate limit exceeded: ${limits.requestsPerDay} requests per day`,
          retryAfter: 86400
        };
      }

      return { allowed: true };
    } catch (error) {
      console.error('[TOKEN_SERVICE] Error checking rate limit:', error);
      return { allowed: false, error: 'Error checking rate limit' };
    }
  }

  /**
   * Record API request
   */
  async recordApiRequest(requestData) {
    try {
      const apiRequest = new ApiRequest(requestData);
      await apiRequest.save();
      return apiRequest;
    } catch (error) {
      console.error('[TOKEN_SERVICE] Error recording API request:', error);
      // Don't throw - logging failure shouldn't break the API
    }
  }

  /**
   * Get user's token history
   */
  async getUserTokenHistory(userId, options = {}) {
    try {
      const {
        page = 1,
        limit = 20,
        type = null,
        startDate = null,
        endDate = null
      } = options;

      const query = { userId };
      
      if (type) {
        query.type = type;
      }
      
      if (startDate || endDate) {
        query.createdAt = {};
        if (startDate) query.createdAt.$gte = new Date(startDate);
        if (endDate) query.createdAt.$lte = new Date(endDate);
      }

      const skip = (page - 1) * limit;

      const [transactions, totalCount] = await Promise.all([
        TokenTransaction.find(query)
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit)
          .populate('metadata.packageId', 'name')
          .lean(),
        TokenTransaction.countDocuments(query)
      ]);

      return {
        transactions,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(totalCount / limit),
          totalCount,
          hasNext: skip + transactions.length < totalCount,
          hasPrevious: page > 1
        }
      };
    } catch (error) {
      console.error('[TOKEN_SERVICE] Error getting token history:', error);
      throw error;
    }
  }

  /**
   * Get user's API keys
   */
  async getUserApiKeys(userId) {
    try {
      const apiKeys = await ApiKey.find({ userId, status: { $ne: 'revoked' } })
        .select('-key') // Don't return the actual key
        .sort({ createdAt: -1 })
        .lean();

      return apiKeys;
    } catch (error) {
      console.error('[TOKEN_SERVICE] Error getting user API keys:', error);
      throw error;
    }
  }

  /**
   * Get API usage statistics
   */
  async getApiUsageStats(userId, apiKeyId = null, days = 30) {
    try {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);

      const query = { userId, timestamp: { $gte: startDate } };
      if (apiKeyId) {
        query.apiKeyId = apiKeyId;
      }

      const stats = await ApiRequest.aggregate([
        { $match: query },
        {
          $group: {
            _id: {
              date: { $dateToString: { format: '%Y-%m-%d', date: '$timestamp' } },
              endpoint: '$endpoint'
            },
            count: { $sum: 1 },
            avgResponseTime: { $avg: '$responseTime' },
            tokensUsed: { $sum: '$tokensUsed' }
          }
        },
        { $sort: { '_id.date': 1 } }
      ]);

      const totalStats = await ApiRequest.aggregate([
        { $match: query },
        {
          $group: {
            _id: null,
            totalRequests: { $sum: 1 },
            totalTokensUsed: { $sum: '$tokensUsed' },
            avgResponseTime: { $avg: '$responseTime' },
            successfulRequests: {
              $sum: { $cond: [{ $lt: ['$statusCode', 400] }, 1, 0] }
            }
          }
        }
      ]);

      return {
        daily: stats,
        total: totalStats[0] || {
          totalRequests: 0,
          totalTokensUsed: 0,
          avgResponseTime: 0,
          successfulRequests: 0
        }
      };
    } catch (error) {
      console.error('[TOKEN_SERVICE] Error getting API usage stats:', error);
      throw error;
    }
  }

  /**
   * Admin functions
   */
  async adminGetAllUsers(options = {}) {
    try {
      const {
        page = 1,
        limit = 50,
        search = '',
        sortBy = 'createdAt',
        sortOrder = -1
      } = options;

      const skip = (page - 1) * limit;

      // Build search query
      const searchQuery = search ? {
        $or: [
          { email: { $regex: search, $options: 'i' } },
          { userName: { $regex: search, $options: 'i' } }
        ]
      } : {};

      // Aggregate to get user token info
      const users = await TokenBalance.aggregate([
        {
          $lookup: {
            from: 'users',
            localField: 'userId',
            foreignField: '_id',
            as: 'user'
          }
        },
        { $unwind: '$user' },
        { $match: searchQuery },
        {
          $lookup: {
            from: 'apikeys',
            localField: 'userId',
            foreignField: 'userId',
            as: 'apiKeys'
          }
        },
        {
          $project: {
            userId: 1,
            email: '$user.email',
            userName: '$user.userName',
            totalTokens: 1,
            usedTokens: 1,
            availableTokens: 1,
            freeTokensUsed: 1,
            lastPurchaseAt: 1,
            tokenExpiry: 1,
            apiKeyCount: { $size: '$apiKeys' },
            createdAt: '$user.createdAt'
          }
        },
        { $sort: { [sortBy]: sortOrder } },
        { $skip: skip },
        { $limit: limit }
      ]);

      const totalCount = await TokenBalance.countDocuments();

      return {
        users,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(totalCount / limit),
          totalCount,
          hasNext: skip + users.length < totalCount,
          hasPrevious: page > 1
        }
      };
    } catch (error) {
      console.error('[TOKEN_SERVICE] Error getting all users:', error);
      throw error;
    }
  }

  async adminGetUserDetails(userId) {
    try {
      const [tokenBalance, apiKeys, recentTransactions, usageStats] = await Promise.all([
        TokenBalance.findOne({ userId }).lean(),
        ApiKey.find({ userId }).select('-key').lean(),
        TokenTransaction.find({ userId })
          .sort({ createdAt: -1 })
          .limit(10)
          .lean(),
        this.getApiUsageStats(userId, null, 30)
      ]);

      return {
        tokenBalance,
        apiKeys,
        recentTransactions,
        usageStats
      };
    } catch (error) {
      console.error('[TOKEN_SERVICE] Error getting user details:', error);
      throw error;
    }
  }

  async adminCreditTokens(userId, amount, reason) {
    try {
      const result = await this.addTokens(userId, amount, {
        type: 'admin_credit',
        description: reason || `Admin credited ${amount} tokens`
      });

      console.log(`[TOKEN_SERVICE] Admin credited ${amount} tokens to user ${userId}`);
      return result;
    } catch (error) {
      console.error('[TOKEN_SERVICE] Error crediting tokens:', error);
      throw error;
    }
  }

  /**
   * Helper functions
   */
  generateSecureKey(length = 32) {
    return 'sk_' + crypto.randomBytes(length).toString('hex');
  }

  async recordTransaction(transactionData) {
    try {
      const transaction = new TokenTransaction(transactionData);
      await transaction.save();
      return transaction;
    } catch (error) {
      console.error('[TOKEN_SERVICE] Error recording transaction:', error);
      throw error;
    }
  }

  async sendLowTokenAlert(userId, tokenBalance) {
    // Implement email/notification logic here
    console.log(`[TOKEN_SERVICE] Low token alert for user ${userId}: ${tokenBalance.availableTokens} tokens remaining`);
    
    tokenBalance.lowTokenAlert.lastAlertSent = new Date();
    await tokenBalance.save();
  }

  /**
   * Create default token packages
   */
  async createDefaultPackages() {
    const packages = [
      {
        name: 'Starter Pack',
        description: 'Perfect for trying out our AI astrology services',
        tokens: 50,
        price: 99,
        features: ['50 AI consultations', 'All agent types', 'Email support'],
        bonusTokens: 0,
        validityDays: 365
      },
      {
        name: 'Popular Pack',
        description: 'Most popular choice for regular users',
        tokens: 200,
        price: 349,
        features: ['200 AI consultations', 'All agent types', 'Priority support', '10% bonus tokens'],
        bonusTokens: 20,
        validityDays: 365,
        popular: true
      },
      {
        name: 'Professional Pack',
        description: 'For astrology professionals and businesses',
        tokens: 500,
        price: 799,
        features: ['500 AI consultations', 'API access', 'All agent types', 'Priority support', '20% bonus tokens'],
        bonusTokens: 100,
        validityDays: 365
      },
      {
        name: 'Enterprise Pack',
        description: 'Custom solutions for large scale usage',
        tokens: 2000,
        price: 2999,
        features: ['2000 AI consultations', 'API access', 'Dedicated support', 'Custom integrations', '25% bonus tokens'],
        bonusTokens: 500,
        validityDays: 365
      }
    ];

    for (const pkg of packages) {
      await TokenPackage.findOneAndUpdate(
        { name: pkg.name },
        pkg,
        { upsert: true, new: true }
      );
    }

    console.log('[TOKEN_SERVICE] Default token packages created');
  }
}

module.exports = new TokenService();