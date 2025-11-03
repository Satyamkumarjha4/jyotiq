// routes/chatRoutes.js - Updated with token system
const express = require('express');
const router = express.Router();
const planRouterService = require('../services/planRouterService');
const { authenticate } = require('../middleware/auth');
const { checkTokens, validateApiKey, deductTokens, trackRequestTime } = require('../middleware/tokenAuth');
const { messageFilter } = require('../middleware/messageFilter');
const { ChatSession, TokenPackage } = require('../models');
const TokenService = require('../services/TokenService');
const Razorpay = require('razorpay');
const crypto = require('crypto');

// Initialize Razorpay
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});
// Apply API key validation and request tracking to all routes
router.use(trackRequestTime);
router.use(validateApiKey);

// Send message to AI agent - now with token checking and message filtering
router.post('/message',
  authenticate, // Regular auth or API key auth
  messageFilter, // Filter jailbreaking attempts and handle generic messages
  checkTokens(1), // Check if user has at least 1 token
  deductTokens(1), // Deduct 1 token after successful response
  async (req, res) => {
    try {
      const {
        message,
        astrouid,
        sessionId,
        agentType,
        userChart,
        apitoken
      } = req.body;

      console.log('Received message:', {
        message,
        astrouid,
        sessionId,
        agentType,
        userChart,
        apitoken,
        isApiKeyRequest: req.isApiKeyRequest,
        userId: req.user._id
      });

      if (!message) {
        return res.status(400).json({ error: 'Message is required' });
      }

      const response = await planRouterService.routeUserMessage({
        userId: req.user._id,
        message,
        astrouid,
        sessionId,
        agentType,
        userChart,
        apitoken
      });

      res.json(response);
    } catch (error) {
      console.error('Error in chat:', error);
      res.status(500).json({ error: 'Failed to process message' });
    }
  });
// Get user's token balance
router.get('/tokens/balance', authenticate, async (req, res) => {
  try {
    const tokenBalance = await TokenService.checkUserTokens(req.user._id);

    res.json({
      success: true,
      balance: {
        freeTokensRemaining: tokenBalance.freeTokensRemaining,
        paidTokensRemaining: tokenBalance.paidTokensRemaining,
        totalAvailable: tokenBalance.freeTokensRemaining + tokenBalance.paidTokensRemaining,
        hasTokens: tokenBalance.hasTokens
      }
    });
  } catch (error) {
    console.error('Error getting token balance:', error);
    res.status(500).json({ error: 'Failed to get token balance' });
  }
});

// Get user's plan information
router.get('/plan/info', authenticate, async (req, res) => {
  try {
    const planInfo = await planRouterService.getPlanInfo(req.user._id);
    
    res.json({
      success: true,
      planInfo
    });
  } catch (error) {
    console.error('Error getting plan info:', error);
    res.status(500).json({ error: 'Failed to get plan information' });
  }
});

// Get service health status for all plans
router.get('/plan/health', async (req, res) => {
  try {
    const healthStatus = planRouterService.getServiceHealthStatus();
    
    res.json({
      success: true,
      healthStatus
    });
  } catch (error) {
    console.error('Error getting service health:', error);
    res.status(500).json({ error: 'Failed to get service health status' });
  }
});

// Get token packages
router.get('/tokens/packages', async (req, res) => {
  try {
    const packages = await TokenPackage.find({ isActive: true })
      .sort({ tokens: 1 })
      .lean();

    res.json({
      success: true,
      packages
    });
  } catch (error) {
    console.error('Error getting token packages:', error);
    res.status(500).json({ error: 'Failed to get token packages' });
  }
});

router.post('/tokens/create-order', authenticate, async (req, res) => {
  try {
    const { packageId } = req.body;

    // Try to find package by ID or code
    const package = await TokenPackage.findOne({
      $or: [
        { _id: packageId }, // For MongoDB ObjectIds
        { code: packageId }, // For string codes like 'starter'
        { id: packageId }    // For string IDs
      ]
    });

    if (!package) {
      return res.status(404).json({ error: 'Package not found' });
    }

    const options = {
      amount: package.price * 100, // Razorpay expects amount in paise
      currency: 'INR',
      receipt: `receipt_${Date.now()}`,
      payment_capture: 1
    };

    const order = await razorpay.orders.create(options);

    res.json({
      success: true,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      package: package
    });
  } catch (error) {
    console.error('Error creating order:', error);
    res.status(500).json({ error: 'Failed to create order' });
  }
});

// Verify payment and process purchase
router.post('/tokens/purchase', authenticate, async (req, res) => {
  try {
    const {
      packageId,
      paymentMethod,
      razorpay_payment_id,
      razorpay_order_id,
      razorpay_signature
    } = req.body;

    console.log('Purchase request:', {
      packageId,
      paymentMethod,
      razorpay_payment_id,
      razorpay_order_id,
      userId: req.user._id
    });

    if (!packageId) {
      return res.status(400).json({ error: 'Package ID is required' });
    }

    if (paymentMethod === 'razorpay') {
      // Verify Razorpay signature
      const body = razorpay_order_id + "|" + razorpay_payment_id;
      const expectedSignature = crypto
        .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
        .update(body.toString())
        .digest("hex");

      if (expectedSignature !== razorpay_signature) {
        return res.status(400).json({ error: 'Invalid payment signature' });
      }

      // Payment verified, process purchase
      const paymentDetails = {
        paymentId: razorpay_payment_id,
        orderId: razorpay_order_id,
        method: 'razorpay',
        status: 'success'
      };

      const result = await TokenService.purchaseTokenPackage(
        req.user._id,
        packageId,
        paymentDetails
      );

      res.json({
        success: true,
        message: 'Token package purchased successfully',
        package: result.package,
        tokenBalance: result.tokenBalance,
        paymentDetails
      });
    } else {
      // Mock payment (existing logic)
      const mockPaymentDetails = {
        paymentId: `pay_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        orderId: `order_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        method: paymentMethod || 'mock',
        status: 'success'
      };

      await new Promise(resolve => setTimeout(resolve, 1000));

      const result = await TokenService.purchaseTokenPackage(
        req.user._id,
        packageId,
        mockPaymentDetails
      );

      res.json({
        success: true,
        message: 'Token package purchased successfully',
        package: result.package,
        tokenBalance: result.tokenBalance,
        paymentDetails: mockPaymentDetails
      });
    }
  } catch (error) {
    console.error('Error purchasing tokens:', error);
    res.status(500).json({ error: 'Failed to purchase tokens' });
  }
});

// Get token transaction history
router.get('/tokens/history', authenticate, async (req, res) => {
  try {
    const { page = 1, limit = 20, type, startDate, endDate } = req.query;

    const history = await TokenService.getUserTokenHistory(req.user._id, {
      page: parseInt(page),
      limit: parseInt(limit),
      type,
      startDate,
      endDate
    });

    res.json({
      success: true,
      ...history
    });
  } catch (error) {
    console.error('Error getting token history:', error);
    res.status(500).json({ error: 'Failed to get token history' });
  }
});

// API Key Management
router.get('/api-keys', authenticate, async (req, res) => {
  try {
    const apiKeys = await TokenService.getUserApiKeys(req.user._id);

    res.json({
      success: true,
      apiKeys
    });
  } catch (error) {
    console.error('Error getting API keys:', error);
    res.status(500).json({ error: 'Failed to get API keys' });
  }
});

// Generate new API key
router.post('/api-keys/generate', authenticate, async (req, res) => {
  try {
    const { name, description, permissions, expiresIn } = req.body;

    const options = {
      name,
      description,
      permissions: permissions || ['chat']
    };

    if (expiresIn) {
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + parseInt(expiresIn));
      options.expiresAt = expiresAt;
    }

    const result = await TokenService.generateApiKey(req.user._id, options);

    res.json({
      success: true,
      message: 'API key generated successfully',
      apiKey: {
        id: result.apiKey._id,
        key: result.key, // Only returned during creation
        name: result.apiKey.name,
        permissions: result.apiKey.permissions,
        createdAt: result.apiKey.createdAt
      }
    });
  } catch (error) {
    console.error('Error generating API key:', error);
    res.status(500).json({ error: 'Failed to generate API key' });
  }
});

// Revoke API key
router.delete('/api-keys/:keyId', authenticate, async (req, res) => {
  try {
    const ApiKey = require('../models/ApiKey');
    const apiKey = await ApiKey.findOne({
      _id: req.params.keyId,
      userId: req.user._id
    });

    if (!apiKey) {
      return res.status(404).json({ error: 'API key not found' });
    }

    apiKey.status = 'revoked';
    await apiKey.save();

    res.json({
      success: true,
      message: 'API key revoked successfully'
    });
  } catch (error) {
    console.error('Error revoking API key:', error);
    res.status(500).json({ error: 'Failed to revoke API key' });
  }
});

// Get API usage statistics
router.get('/api-keys/:keyId/usage', authenticate, async (req, res) => {
  try {
    const { days = 30 } = req.query;

    const stats = await TokenService.getApiUsageStats(
      req.user._id,
      req.params.keyId,
      parseInt(days)
    );

    res.json({
      success: true,
      stats
    });
  } catch (error) {
    console.error('Error getting API usage stats:', error);
    res.status(500).json({ error: 'Failed to get usage statistics' });
  }
});

// --- NEW STREAMING ROUTE ---
router.post('/message/stream', authenticate,
  messageFilter, // Filter jailbreaking attempts and handle generic messages
  checkTokens(1), // Check if user has at least 1 token
  async (req, res) => {
    try {
      const { message, astrouid, sessionId, agentType, userChart, apitoken } = req.body;

      if (!message) {
        return res.status(400).json({ error: 'Message is required' });
      }

      // Set headers for Server-Sent Events (SSE)
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');
      res.flushHeaders(); // Flush the headers to establish the connection

      const stream = planRouterService.routeUserMessageStream({
        userId: req.user._id,
        message,
        astrouid,
        sessionId,
        agentType,
        userChart,
        apitoken
      });

      let streamCompleted = false;
      let tokenDeducted = false;

      try {
        for await (const chunk of stream) {
          res.write(`data: ${JSON.stringify(chunk)}\n\n`);

          // Mark stream as started successfully on first content chunk
          if (chunk.type === 'chunk' && !tokenDeducted) {
            tokenDeducted = true;
          }
        }
        streamCompleted = true;
      } catch (streamError) {
        console.error('Stream processing error:', streamError);
        res.write(`data: ${JSON.stringify({ type: 'error', content: 'Stream processing failed.' })}\n\n`);
      }

      // Deduct tokens after successful stream completion
      if (streamCompleted && tokenDeducted) {
        try {
          const TokenService = require('../services/TokenService');
          const metadata = {
            endpoint: req.path,
            method: req.method,
            sessionId: sessionId,
            agentType: agentType,
            ipAddress: req.ip,
            userAgent: req.headers['user-agent']
          };

          if (req.isApiKeyRequest) {
            metadata.apiKeyId = req.apiKey._id;
          }

          const deductResult = await TokenService.deductTokens(req.user._id, 1, metadata);

          // Send token information as completion event
          const tokenInfo = {
            tokensUsed: 1,
            remainingTokens: deductResult.remainingPaidTokens,
            remainingFreeTokens: deductResult.remainingFreeTokens,
            tokenType: deductResult.tokenType,
            totalRemaining: (deductResult.remainingFreeTokens || 0) + (deductResult.remainingPaidTokens || 0)
          };

          res.write(`data: ${JSON.stringify({
            type: 'complete',
            tokenInfo: tokenInfo,
            message: 'Stream completed successfully'
          })}\n\n`);

          // Record API request for API key users
          if (req.isApiKeyRequest) {
            await TokenService.recordApiRequest({
              userId: req.user._id,
              apiKeyId: req.apiKey._id,
              endpoint: req.path,
              method: req.method,
              statusCode: 200,
              responseTime: Date.now() - req.startTime,
              tokensUsed: 1,
              metadata: {
                ipAddress: req.ip,
                userAgent: req.headers['user-agent'],
                agentType: agentType,
                sessionId: sessionId,
                streamingRequest: true
              }
            });
          }
        } catch (tokenError) {
          console.error('Token deduction error in stream:', tokenError);
          res.write(`data: ${JSON.stringify({
            type: 'error',
            content: 'Token deduction failed',
            message: tokenError.message
          })}\n\n`);
        }
      }

      res.end();

    } catch (error) {
      console.error('Error in chat stream:', error);
      // If headers are not sent, send an error response. Otherwise, just log.
      if (!res.headersSent) {
        res.status(500).json({ error: 'Failed to process message stream' });
      } else {
        res.write(`data: ${JSON.stringify({ type: 'error', content: 'An unexpected error occurred.' })}\n\n`);
        res.end();
      }
    }
  });



// Get specific chart data from a message
router.get('/message/:sessionId/:messageIndex/chart/:chartType',
  authenticate,
  checkTokens(0), // Read operations don't consume tokens
  async (req, res) => {
    try {
      const { sessionId, messageIndex, chartType } = req.params;
      const { expand = false } = req.query;

      const session = await ChatSession.findById(sessionId);

      if (!session || session.userId.toString() !== req.user._id.toString()) {
        return res.status(404).json({ error: 'Session not found' });
      }

      const messageIdx = parseInt(messageIndex);
      if (messageIdx < 0 || messageIdx >= session.messages.length) {
        return res.status(404).json({ error: 'Message not found' });
      }

      const message = session.messages[messageIdx];

      // if (message.role !== 'assistant') {
      //   return res.status(400).json({ error: 'Only assistant messages have chart data' });
      // }

      const chartData = message.metadata?.additionalChartData?.[chartType];

      if (!chartData) {
        return res.status(404).json({ error: 'Chart data not found' });
      }

      res.json({
        success: true,
        chartType,
        data: chartData,
        isOptimized: chartData.dataSize === 'optimized',
        timestamp: message.timestamp
      });

    } catch (error) {
      console.error('Error getting chart data:', error);
      res.status(500).json({ error: 'Failed to get chart data' });
    }
  });

// Get all available chart types for a specific message
router.get('/message/:sessionId/:messageIndex/charts', authenticate, async (req, res) => {
  try {
    const { sessionId, messageIndex } = req.params;

    const session = await ChatSession.findById(sessionId);

    if (!session || session.userId.toString() !== req.user._id.toString()) {
      return res.status(404).json({ error: 'Session not found' });
    }

    const messageIdx = parseInt(messageIndex);
    if (messageIdx < 0 || messageIdx >= session.messages.length) {
      return res.status(404).json({ error: 'Message not found' });
    }

    const message = session.messages[messageIdx];

    // if (message.role !== 'assistant') {
    //   return res.status(400).json({ error: 'Only assistant messages have chart data' });
    // }

    const additionalChartData = message.metadata?.additionalChartData || {};

    // Return summary of available charts
    const availableCharts = Object.entries(additionalChartData).map(([chartType, chartInfo]) => ({
      chartType,
      label: chartInfo.label,
      fetchedAt: chartInfo.fetchedAt,
      isOptimized: chartInfo.dataSize === 'optimized',
      hasData: !!chartInfo.essential || !!chartInfo.data
    }));

    res.json({
      success: true,
      availableCharts,
      totalCharts: availableCharts.length,
      messageIndex: messageIdx,
      timestamp: message.timestamp
    });

  } catch (error) {
    console.error('Error getting available charts:', error);
    res.status(500).json({ error: 'Failed to get available charts' });
  }
});

// Get session storage statistics
router.get('/session/:sessionId/storage-stats', authenticate, async (req, res) => {
  try {
    const { sessionId } = req.params;

    const session = await ChatSession.findById(sessionId);

    if (!session || session.userId.toString() !== req.user._id.toString()) {
      return res.status(404).json({ error: 'Session not found' });
    }

    // Calculate storage statistics
    let totalMessages = session.messages.length;
    let messagesWithChartData = 0;
    let totalChartDataSize = 0;
    let optimizedMessages = 0;
    let chartTypesUsed = new Set();

    session.messages.forEach(message => {
      if (message.metadata?.additionalChartData) {
        messagesWithChartData++;

        const chartDataSize = JSON.stringify(message.metadata.additionalChartData).length;
        totalChartDataSize += chartDataSize;

        if (message.metadata.processingSteps?.dataOptimized) {
          optimizedMessages++;
        }

        Object.keys(message.metadata.additionalChartData).forEach(chartType => {
          chartTypesUsed.add(chartType);
        });
      }
    });

    res.json({
      success: true,
      sessionId,
      statistics: {
        totalMessages,
        messagesWithChartData,
        optimizedMessages,
        totalChartDataSize,
        averageChartDataPerMessage: messagesWithChartData > 0 ? Math.round(totalChartDataSize / messagesWithChartData) : 0,
        chartTypesUsed: Array.from(chartTypesUsed),
        optimizationRate: messagesWithChartData > 0 ? Math.round((optimizedMessages / messagesWithChartData) * 100) : 0
      }
    });

  } catch (error) {
    console.error('Error getting storage statistics:', error);
    res.status(500).json({ error: 'Failed to get storage statistics' });
  }
});

// Optimize old sessions (background job endpoint)
router.post('/admin/optimize-sessions', authenticate, async (req, res) => {
  try {
    // This would typically be an admin-only endpoint
    const { daysOld = 7, limit = 100 } = req.body;

    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysOld);

    // Find sessions that haven't been optimized
    const sessionsToOptimize = await ChatSession.find({
      lastActiveAt: { $lt: cutoffDate },
      'messages.metadata.processingSteps.dataOptimized': { $ne: true }
    }).limit(limit);

    let optimizedCount = 0;
    let totalSavings = 0;

    for (const session of sessionsToOptimize) {
      let sessionModified = false;

      for (let i = 0; i < session.messages.length; i++) {
        const message = session.messages[i];

        if (message.metadata?.additionalChartData &&
          !message.metadata.processingSteps?.dataOptimized) {

          // Find the original framework for this message
          const framework = await AnalysisFramework.findById(message.metadata.frameworkUsed);
          if (framework) {
            const originalSize = JSON.stringify(message.metadata.additionalChartData).length;

            // Optimize the chart data
            const optimizedData = aiAgentService.optimizeChartDataForStorage(
              message.metadata.additionalChartData,
              framework,
              'optimization' // Generic query for old messages
            );

            const optimizedSize = JSON.stringify(optimizedData).length;
            const savings = originalSize - optimizedSize;

            if (savings > 0) {
              message.metadata.additionalChartData = optimizedData;
              message.metadata.processingSteps = message.metadata.processingSteps || {};
              message.metadata.processingSteps.dataOptimized = true;
              message.metadata.processingSteps.optimizedAt = new Date();

              totalSavings += savings;
              sessionModified = true;
            }
          }
        }
      }

      if (sessionModified) {
        await session.save();
        optimizedCount++;
      }
    }

    res.json({
      success: true,
      message: `Optimized ${optimizedCount} sessions`,
      statistics: {
        sessionsOptimized: optimizedCount,
        totalCharactersSaved: totalSavings,
        averageSavingsPerSession: optimizedCount > 0 ? Math.round(totalSavings / optimizedCount) : 0
      }
    });

  } catch (error) {
    console.error('Error optimizing sessions:', error);
    res.status(500).json({ error: 'Failed to optimize sessions' });
  }
});

// Updated get session details route with optimized data handling
router.get('/session/:sessionId', authenticate, async (req, res) => {
  try {
    const { sessionId } = req.params;
    const { includeChartData = false } = req.query; // Option to include chart data

    let session;

    if (includeChartData === 'true') {
      session = await ChatSession.findById(sessionId)
        .populate('context.currentFramework', 'title description')
        .populate('messages.metadata.frameworkUsed', 'title');
    } else {
      // Exclude chart data from messages to reduce response size
      session = await ChatSession.findById(sessionId)
        .populate('context.currentFramework', 'title description')
        .populate('messages.metadata.frameworkUsed', 'title')
        .lean();

      // Remove chart data from messages to reduce response size
      if (session && session.messages) {
        session.messages.forEach(message => {
          if (message.metadata?.additionalChartData) {
            // Replace with just a summary
            message.metadata.chartDataSummary = {
              chartsAvailable: Object.keys(message.metadata.additionalChartData),
              totalCharts: Object.keys(message.metadata.additionalChartData).length,
              isOptimized: message.metadata.processingSteps?.dataOptimized || false
            };
            delete message.metadata.additionalChartData;
          }
        });
      }
    }

    if (!session || session.userId.toString() !== req.user._id.toString()) {
      return res.status(404).json({ error: 'Session not found' });
    }

    res.json({
      success: true,
      session: {
        ...session,
        summary: session.summary || {
          id: session._id,
          title: session.title,
          agentType: session.agentType,
          status: session.status,
          messageCount: session.messages?.length || 0
        }
      }
    });
  } catch (error) {
    console.error('Error getting session:', error);
    res.status(500).json({ error: 'Failed to get session' });
  }
});

// Helper function to estimate storage savings
function estimateStorageSavings(originalData, optimizedData) {
  const originalSize = JSON.stringify(originalData).length;
  const optimizedSize = JSON.stringify(optimizedData).length;
  const savings = originalSize - optimizedSize;
  const savingsPercentage = originalSize > 0 ? Math.round((savings / originalSize) * 100) : 0;

  return {
    originalSize,
    optimizedSize,
    savings,
    savingsPercentage
  };
}

// Get all sessions for a user (with pagination)
router.get('/sessions', authenticate, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      status = 'active',
      agentType,
      search
    } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Build query
    let query = { userId: req.user._id };

    if (status !== 'all') {
      query.status = status;
    }

    if (agentType && agentType !== 'all') {
      query.agentType = agentType;
    }

    if (search) {
      query.title = { $regex: search, $options: 'i' };
    }

    const [sessions, totalCount] = await Promise.all([
      ChatSession.find(query)
        .select('_id title agentType status lastActiveAt startedAt metrics.totalMessages context.totalFrameworksUsed')
        .sort({ lastActiveAt: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      ChatSession.countDocuments(query)
    ]);

    // Add summary data to each session
    const sessionsWithSummary = sessions.map(session => ({
      ...session,
      messageCount: session.metrics?.totalMessages || 0,
      hasFrameworkAnalysis: (session.context?.totalFrameworksUsed || 0) > 0,
      lastActiveFormatted: formatRelativeTime(session.lastActiveAt)
    }));

    res.json({
      success: true,
      sessions: sessionsWithSummary,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalCount / parseInt(limit)),
        totalCount,
        hasNext: skip + sessions.length < totalCount,
        hasPrevious: parseInt(page) > 1
      }
    });
  } catch (error) {
    console.error('Error getting sessions:', error);
    res.status(500).json({ error: 'Failed to get sessions' });
  }
});

// Get active sessions (quick access)
router.get('/sessions/active', authenticate, async (req, res) => {
  try {
    const sessions = await ChatSession.getActiveSessions(req.user._id, 10);

    const sessionsWithSummary = sessions.map(session => ({
      ...session,
      messageCount: session.messages?.length || 0,
      lastActiveFormatted: formatRelativeTime(session.lastActiveAt)
    }));

    res.json({
      success: true,
      sessions: sessionsWithSummary
    });
  } catch (error) {
    console.error('Error getting active sessions:', error);
    res.status(500).json({ error: 'Failed to get active sessions' });
  }
});

// Get sessions by agent type
router.get('/sessions/agent/:agentType', authenticate, async (req, res) => {
  try {
    const { agentType } = req.params;
    const { limit = 10 } = req.query;

    const sessions = await ChatSession.getSessionsByAgent(
      req.user._id,
      agentType,
      parseInt(limit)
    );

    res.json({
      success: true,
      sessions,
      agentType
    });
  } catch (error) {
    console.error('Error getting sessions by agent:', error);
    res.status(500).json({ error: 'Failed to get sessions' });
  }
});

// Search sessions
router.get('/sessions/search', authenticate, async (req, res) => {
  try {
    const { q: searchTerm, limit = 10 } = req.query;

    if (!searchTerm) {
      return res.status(400).json({ error: 'Search term is required' });
    }

    const sessions = await ChatSession.searchSessions(
      req.user._id,
      searchTerm,
      parseInt(limit)
    );

    res.json({
      success: true,
      sessions,
      searchTerm
    });
  } catch (error) {
    console.error('Error searching sessions:', error);
    res.status(500).json({ error: 'Failed to search sessions' });
  }
});

// Update session title
router.patch('/session/:sessionId/title', authenticate, async (req, res) => {
  try {
    const { sessionId } = req.params;
    const { title } = req.body;

    if (!title) {
      return res.status(400).json({ error: 'Title is required' });
    }

    const session = await ChatSession.findById(sessionId);

    if (!session || session.userId.toString() !== req.user._id.toString()) {
      return res.status(404).json({ error: 'Session not found' });
    }

    await session.updateTitle(title);

    res.json({
      success: true,
      message: 'Session title updated',
      title: session.title
    });
  } catch (error) {
    console.error('Error updating session title:', error);
    res.status(500).json({ error: 'Failed to update session title' });
  }
});

// End chat session
router.post('/session/:sessionId/end', authenticate, async (req, res) => {
  try {
    const { sessionId } = req.params;
    const session = await ChatSession.findById(sessionId);

    if (!session || session.userId.toString() !== req.user._id.toString()) {
      return res.status(404).json({ error: 'Session not found' });
    }

    session.status = 'ended';
    session.endedAt = new Date();
    await session.save();

    res.json({
      success: true,
      message: 'Session ended successfully',
      sessionId: session._id
    });
  } catch (error) {
    console.error('Error ending session:', error);
    res.status(500).json({ error: 'Failed to end session' });
  }
});

// Archive session
router.post('/session/:sessionId/archive', authenticate, async (req, res) => {
  try {
    const { sessionId } = req.params;
    const session = await ChatSession.findById(sessionId);

    if (!session || session.userId.toString() !== req.user._id.toString()) {
      return res.status(404).json({ error: 'Session not found' });
    }

    session.status = 'archived';
    await session.save();

    res.json({
      success: true,
      message: 'Session archived successfully',
      sessionId: session._id
    });
  } catch (error) {
    console.error('Error archiving session:', error);
    res.status(500).json({ error: 'Failed to archive session' });
  }
});

// Delete chat session and all related data
router.delete('/session/:sessionId', authenticate, async (req, res) => {
  try {
    const { sessionId } = req.params;

    // Find and verify session ownership
    const session = await ChatSession.findOne({
      _id: sessionId,
      userId: req.user._id
    });

    if (!session) {
      return res.status(404).json({ 
        success: false, 
        error: 'Session not found or access denied' 
      });
    }

    // Delete related data in parallel
    const deletePromises = [];

    // Delete reports associated with this session
    const { Report } = require('../models');
    deletePromises.push(
      Report.deleteMany({ sessionId: sessionId })
    );

    // Delete thinking processes associated with this session
    const { ThinkingProcess } = require('../models');
    deletePromises.push(
      ThinkingProcess.deleteMany({ sessionId: sessionId })
    );

    // Delete the session itself
    deletePromises.push(
      ChatSession.findByIdAndDelete(sessionId)
    );

    // Execute all deletions
    const [reportsDeleted, thinkingProcessesDeleted, deletedSession] = await Promise.all(deletePromises);

    console.log(`[CHAT_DELETE] Session ${sessionId} deleted:`, {
      reportsDeleted: reportsDeleted.deletedCount,
      thinkingProcessesDeleted: thinkingProcessesDeleted.deletedCount,
      sessionDeleted: !!deletedSession
    });

    res.json({
      success: true,
      message: 'Chat session deleted successfully',
      deletedData: {
        session: !!deletedSession,
        reports: reportsDeleted.deletedCount,
        thinkingProcesses: thinkingProcessesDeleted.deletedCount
      }
    });

  } catch (error) {
    console.error('Error deleting session:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to delete session' 
    });
  }
});

// Get user chat analytics
router.get('/analytics', authenticate, async (req, res) => {
  try {
    const analytics = await ChatSession.getUserAnalytics(req.user._id);

    // Calculate additional metrics
    const totalSessions = await ChatSession.countDocuments({ userId: req.user._id });
    const activeSessions = await ChatSession.countDocuments({
      userId: req.user._id,
      status: 'active'
    });

    res.json({
      success: true,
      analytics: {
        totalSessions,
        activeSessions,
        byAgentType: analytics,
        summary: {
          mostUsedAgent: analytics[0]?.agentType || 'general',
          totalMessages: analytics.reduce((sum, agent) => sum + agent.totalMessages, 0),
          averageSessionLength: analytics.reduce((sum, agent) => sum + agent.averageMessagesPerSession, 0) / analytics.length || 0
        }
      }
    });
  } catch (error) {
    console.error('Error getting analytics:', error);
    res.status(500).json({ error: 'Failed to get analytics' });
  }
});

// Get detailed response (for expanded view)
router.get('/message/:sessionId/:messageIndex/detailed', authenticate, async (req, res) => {
  try {
    const { sessionId, messageIndex } = req.params;
    const session = await ChatSession.findById(sessionId);

    if (!session || session.userId.toString() !== req.user._id.toString()) {
      return res.status(404).json({ error: 'Session not found' });
    }

    const messageIdx = parseInt(messageIndex);
    if (messageIdx < 0 || messageIdx >= session.messages.length) {
      return res.status(404).json({ error: 'Message not found' });
    }

    const message = session.messages[messageIdx];

    if (message.role !== 'assistant') {
      return res.status(400).json({ error: 'Only assistant messages have detailed versions' });
    }

    res.json({
      success: true,
      message: {
        content: message.content, // Original detailed response
        processedResponse: message.metadata?.processedResponse, // User-friendly version
        metadata: message.metadata,
        timestamp: message.timestamp
      }
    });
  } catch (error) {
    console.error('Error getting detailed message:', error);
    res.status(500).json({ error: 'Failed to get detailed message' });
  }
});

// Helper function to format relative time
function formatRelativeTime(date) {
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins} minutes ago`;
  if (diffHours < 24) return `${diffHours} hours ago`;
  if (diffDays < 7) return `${diffDays} days ago`;
  return date.toLocaleDateString();
}

module.exports = router;