// middleware/tokenAuth.js
/**
 * Token authentication and management middleware
 * Handles token checking, API key validation, and token deduction
 */
const TokenService = require('../services/TokenService');

/**
 * Middleware to check if user has sufficient tokens
 */
const checkTokens = (requiredTokens = 1) => {
  return async (req, res, next) => {
    try {
      // Check if it's an API key request
      if (req.headers['x-api-key']) {
        return next(); // API key validation handled separately
      }

      // For regular users
      if (!req.user || !req.user._id) {
        return res.status(401).json({ error: 'Authentication required' });
      }

      const tokenCheck = await TokenService.checkUserTokens(req.user._id, requiredTokens);

      if (!tokenCheck.hasTokens) {
        return res.status(402).json({
          error: 'Insufficient tokens',
          message: 'You have run out of tokens. Please purchase more to continue.',
          tokenInfo: {
            freeTokensRemaining: tokenCheck.freeTokensRemaining,
            paidTokensRemaining: tokenCheck.paidTokensRemaining,
            requiredTokens
          }
        });
      }

      // Attach token info to request
      req.tokenInfo = tokenCheck;
      next();
    } catch (error) {
      console.error('[TOKEN_AUTH] Token check error:', error);
      res.status(500).json({ 
        error: 'Token validation failed',
        message: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  };
};

/**
 * Middleware to validate API key and check tokens
 */
const validateApiKey = async (req, res, next) => {
  try {
    const apiKey = req.headers['x-api-key'];
    
    if (!apiKey) {
      return next(); // Not an API key request
    }

    // Validate API key
    const validation = await TokenService.validateApiKey(apiKey);
    
    if (!validation.valid) {
      return res.status(401).json({
        error: 'Invalid API key',
        message: validation.error
      });
    }

    // Check rate limits
    const rateLimitCheck = await TokenService.checkRateLimit(
      validation.apiKey._id,
      req.path
    );

    if (!rateLimitCheck.allowed) {
      return res.status(429).json({
        error: 'Rate limit exceeded',
        message: rateLimitCheck.error,
        retryAfter: rateLimitCheck.retryAfter
      });
    }

    // Check if endpoint is allowed for this API key
    const endpoint = req.path.split('/').pop();
    if (!validation.permissions.includes('all') && !validation.permissions.includes(endpoint)) {
      return res.status(403).json({
        error: 'Permission denied',
        message: `This API key does not have permission to access ${endpoint}`
      });
    }

    // Check user's token balance
    const tokenCheck = await TokenService.checkUserTokens(validation.userId, 1);
    
    if (!tokenCheck.hasTokens) {
      return res.status(402).json({
        error: 'Insufficient tokens',
        message: 'The account associated with this API key has insufficient tokens',
        tokenInfo: {
          freeTokensRemaining: tokenCheck.freeTokensRemaining,
          paidTokensRemaining: tokenCheck.paidTokensRemaining
        }
      });
    }

    // Attach to request
    req.apiKey = validation.apiKey;
    req.user = { _id: validation.userId };
    req.tokenInfo = tokenCheck;
    req.isApiKeyRequest = true;

    next();
  } catch (error) {
    console.error('[TOKEN_AUTH] API key validation error:', error);
    res.status(500).json({ 
      error: 'API key validation failed',
      message: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

/**
 * Middleware to deduct tokens after successful response
 */
const deductTokens = (tokensToDeduct = 1) => {
  return async (req, res, next) => {
    // Store original res.json
    const originalJson = res.json;

    res.json = async function(data) {
      // Only deduct tokens on successful responses
      if (res.statusCode < 400) {
        try {
          const metadata = {
            endpoint: req.path,
            method: req.method,
            sessionId: req.body?.sessionId,
            agentType: req.body?.agentType,
            ipAddress: req.ip,
            userAgent: req.headers['user-agent']
          };

          if (req.isApiKeyRequest) {
            metadata.apiKeyId = req.apiKey._id;
          }

          const deductResult = await TokenService.deductTokens(
            req.user._id,
            tokensToDeduct,
            metadata
          );

          // Add token info to response
          if (data && typeof data === 'object') {
            data.tokenInfo = {
              tokensUsed: tokensToDeduct,
              remainingTokens: deductResult.remainingPaidTokens,
              remainingFreeTokens: deductResult.remainingFreeTokens,
              tokenType: deductResult.tokenType
            };
          }

          // Record API request
          if (req.isApiKeyRequest) {
            await TokenService.recordApiRequest({
              userId: req.user._id,
              apiKeyId: req.apiKey._id,
              endpoint: req.path,
              method: req.method,
              statusCode: res.statusCode,
              responseTime: Date.now() - req.startTime,
              tokensUsed: tokensToDeduct,
              metadata: {
                ipAddress: req.ip,
                userAgent: req.headers['user-agent'],
                agentType: req.body?.agentType,
                frameworkUsed: data?.frameworkUsed,
                chartsRequested: data?.additionalChartData ? Object.keys(data.additionalChartData) : []
              }
            });
          }
        } catch (error) {
          console.error('[TOKEN_AUTH] Token deduction error:', error);
          // Don't fail the response if token deduction fails
          // Log error for monitoring but continue with response
        }
      }

      // Call original res.json
      return originalJson.call(this, data);
    };

    next();
  };
};

/**
 * Middleware to track request timing
 */
const trackRequestTime = (req, res, next) => {
  req.startTime = Date.now();
  next();
};

/**
 * Admin authentication middleware
 */
const adminAuth = async (req, res, next) => {
  try {
    if (!req.user || !req.user._id) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    // Check if user is admin (you'll need to implement this based on your user model)
    const user = await require('../models/User').findById(req.user._id);
    
    if (!user || !user.isAdmin) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    next();
  } catch (error) {
    console.error('Admin auth error:', error);
    res.status(500).json({ error: 'Authorization failed' });
  }
};

module.exports = {
  checkTokens,
  validateApiKey,
  deductTokens,
  trackRequestTime,
  adminAuth
};