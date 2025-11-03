const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const { authenticate } = require('../middleware/auth');
const ChatReview = require('../models/ChatReview');
const ThinkingProcessReview = require('../models/ThinkingProcessReview');
const { ChatSession, User, ThinkingProcess } = require('../models');

// Middleware to check admin role
// const requireAdmin = (req, res, next) => {
//   if (!req.user || req.user.role !== 'admin') {
//     return res.status(403).json({ error: 'Admin access required' });
//   }
//   next();
// };

// Apply authentication and admin check to all routes
router.use(authenticate);
// router.use(requireAdmin);

// ===== USER MANAGEMENT ROUTES =====

// Get all users with chat statistics
router.get('/users', async (req, res) => {
  try {
    const { page = 1, limit = 20, search = '', sortBy = 'createdAt', sortOrder = 'desc' } = req.query;
    
    // Build search query
    const searchQuery = search ? {
      $or: [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ]
    } : {};
    
    // Get users with pagination
    const users = await User.find(searchQuery)
      .select('name email role createdAt lastLoginAt isActive')
      .sort({ [sortBy]: sortOrder === 'desc' ? -1 : 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .lean();
    
    // Get chat statistics for each user
    const userIds = users.map(user => user._id);
    const chatStats = await ChatSession.aggregate([
      { $match: { userId: { $in: userIds } } },
      {
        $group: {
          _id: '$userId',
          totalSessions: { $sum: 1 },
          activeSessions: {
            $sum: { $cond: [{ $eq: ['$status', 'active'] }, 1, 0] }
          },
          totalMessages: { $sum: '$metrics.totalMessages' },
          lastActiveAt: { $max: '$lastActiveAt' }
        }
      }
    ]);
    
    // Get review statistics
    const reviewStats = await ChatReview.aggregate([
      { $match: { userId: { $in: userIds } } },
      {
        $group: {
          _id: '$userId',
          totalReviews: { $sum: 1 },
          avgRating: { $avg: '$overallRating' },
          flaggedCount: {
            $sum: { $cond: ['$flagged', 1, 0] }
          }
        }
      }
    ]);
    
    // Merge data
    const statsMap = new Map();
    chatStats.forEach(stat => statsMap.set(stat._id.toString(), { ...stat }));
    reviewStats.forEach(stat => {
      const existing = statsMap.get(stat._id.toString()) || {};
      statsMap.set(stat._id.toString(), { ...existing, ...stat });
    });
    
    const usersWithStats = users.map(user => ({
      ...user,
      stats: statsMap.get(user._id.toString()) || {
        totalSessions: 0,
        activeSessions: 0,
        totalMessages: 0,
        totalReviews: 0,
        avgRating: 0,
        flaggedCount: 0
      }
    }));
    
    const total = await User.countDocuments(searchQuery);
    
    res.json({
      success: true,
      users: usersWithStats,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// Get detailed user information
router.get('/users/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    
    // Get user details
    const user = await User.findById(userId)
      .select('-password')
      .lean();
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Get chat sessions
    const sessions = await ChatSession.find({ userId })
      .select('title agentType status startedAt lastActiveAt metrics')
      .sort({ lastActiveAt: -1 })
      .limit(10)
      .lean();
    
    // Get reviews
    const reviews = await ChatReview.find({ userId })
      .populate('sessionId', 'title agentType')
      .populate('reviewerId', 'name')
      .sort({ reviewedAt: -1 })
      .limit(5)
      .lean();
    
    // Get thinking processes
    const thinkingProcesses = await ThinkingProcess.find({
      sessionId: { $in: sessions.map(s => s._id) }
    })
      .select('messageId agentType startTime totalDuration success status')
      .sort({ startTime: -1 })
      .limit(10)
      .lean();
    
    res.json({
      success: true,
      user: {
        ...user,
        sessions,
        reviews,
        thinkingProcesses
      }
    });
  } catch (error) {
    console.error('Error fetching user details:', error);
    res.status(500).json({ error: 'Failed to fetch user details' });
  }
});

// ===== CHAT REVIEW ROUTES =====

// Get all chat reviews
router.get('/reviews/chats', async (req, res) => {
  try {
    const { page = 1, limit = 20, status, flagged, agentType, minRating, maxRating } = req.query;
    
    // Build filter query
    const filterQuery = {};
    if (status) filterQuery.reviewStatus = status;
    if (flagged !== undefined) filterQuery.flagged = flagged === 'true';
    if (minRating) filterQuery.overallRating = { $gte: parseFloat(minRating) };
    if (maxRating) {
      filterQuery.overallRating = {
        ...filterQuery.overallRating,
        $lte: parseFloat(maxRating)
      };
    }
    
    const reviews = await ChatReview.find(filterQuery)
      .populate('sessionId', 'title agentType startedAt')
      .populate('userId', 'name email')
      .populate('reviewerId', 'name')
      .sort({ reviewedAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .lean();
    
    const total = await ChatReview.countDocuments(filterQuery);
    
    res.json({
      success: true,
      reviews,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching chat reviews:', error);
    res.status(500).json({ error: 'Failed to fetch chat reviews' });
  }
});

// Create or update chat review
router.post('/reviews/chats', async (req, res) => {
  try {
    const {
      sessionId,
      overallRating,
      sessionSummary,
      agentPerformance,
      messageReviews = [],
      strengths = [],
      weaknesses = [],
      improvements = [],
      reviewNotes,
      tags = [],
      flagged = false,
      flagReason,
      reviewStatus = 'draft'
    } = req.body;
    
    // Validate required fields
    if (!sessionId || !overallRating || !sessionSummary || !agentPerformance) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    
    // Check if session exists
    const session = await ChatSession.findById(sessionId).populate('userId', 'name email');
    if (!session) {
      return res.status(404).json({ error: 'Chat session not found' });
    }
    
    // Check if review already exists
    let review = await ChatReview.findOne({ sessionId });
    
    if (review) {
      // Update existing review
      Object.assign(review, {
        overallRating,
        sessionSummary,
        agentPerformance,
        messageReviews,
        strengths,
        weaknesses,
        improvements,
        reviewNotes,
        tags,
        flagged,
        flagReason,
        reviewStatus,
        reviewerId: req.user._id
      });
    } else {
      // Create new review
      review = new ChatReview({
        sessionId,
        userId: session.userId._id,
        reviewerId: req.user._id,
        overallRating,
        sessionSummary,
        agentPerformance,
        messageReviews,
        strengths,
        weaknesses,
        improvements,
        reviewNotes,
        tags,
        flagged,
        flagReason,
        reviewStatus
      });
    }
    
    await review.save();
    
    // Populate the review for response
    await review.populate([
      { path: 'sessionId', select: 'title agentType startedAt' },
      { path: 'userId', select: 'name email' },
      { path: 'reviewerId', select: 'name' }
    ]);
    
    res.json({
      success: true,
      review
    });
  } catch (error) {
    console.error('Error saving chat review:', error);
    res.status(500).json({ error: 'Failed to save chat review' });
  }
});

// Get specific chat review
router.get('/reviews/chats/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;
    
    const review = await ChatReview.findOne({ sessionId })
      .populate('sessionId', 'title agentType startedAt messages')
      .populate('userId', 'name email')
      .populate('reviewerId', 'name')
      .lean();
    
    if (!review) {
      return res.status(404).json({ error: 'Review not found' });
    }
    
    res.json({
      success: true,
      review
    });
  } catch (error) {
    console.error('Error fetching chat review:', error);
    res.status(500).json({ error: 'Failed to fetch chat review' });
  }
});

// ===== THINKING PROCESS REVIEW ROUTES =====

// Get all thinking process reviews
router.get('/reviews/thinking-processes', async (req, res) => {
  try {
    const { page = 1, limit = 20, status, flagged, agentType, trainingData } = req.query;
    
    // Build filter query
    const filterQuery = {};
    if (status) filterQuery.reviewStatus = status;
    if (flagged !== undefined) filterQuery.flagged = flagged === 'true';
    if (trainingData !== undefined) filterQuery.trainingDataCandidate = trainingData === 'true';
    
    const reviews = await ThinkingProcessReview.find(filterQuery)
      .populate('thinkingProcessId', 'userQuery agentType startTime totalDuration success')
      .populate('sessionId', 'title agentType startedAt')
      .populate('reviewerId', 'name')
      .sort({ reviewedAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .lean();
    
    const total = await ThinkingProcessReview.countDocuments(filterQuery);
    
    res.json({
      success: true,
      reviews,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching thinking process reviews:', error);
    res.status(500).json({ error: 'Failed to fetch thinking process reviews' });
  }
});

// Create or update thinking process review
router.post('/reviews/thinking-processes', async (req, res) => {
  try {
    const {
      thinkingProcessId,
      overallRating,
      processSummary,
      processPerformance,
      technicalAnalysis,
      stepReviews = [],
      processStrengths = [],
      processWeaknesses = [],
      optimizationRecommendations = [],
      agentSpecificAnalysis,
      reviewNotes,
      tags = [],
      flagged = false,
      flagReason,
      trainingDataCandidate = false,
      trainingDataType,
      reviewStatus = 'draft',
      reviewType = 'routine'
    } = req.body;
    
    // Validate required fields
    if (!thinkingProcessId || !overallRating || !processSummary || !processPerformance) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    
    // Clean up optional enum fields - remove empty strings to avoid validation errors
    const cleanedTrainingDataType = trainingDataType && trainingDataType.trim() !== '' ? trainingDataType : undefined;
    const cleanedFlagReason = flagReason && flagReason.trim() !== '' ? flagReason : undefined;
    
    // Check if thinking process exists and get the actual ObjectId
    let thinkingProcess;
    let actualThinkingProcessId;
    
    if (mongoose.Types.ObjectId.isValid(thinkingProcessId)) {
      thinkingProcess = await ThinkingProcess.findById(thinkingProcessId);
      actualThinkingProcessId = thinkingProcessId;
    } else {
      thinkingProcess = await ThinkingProcess.findOne({ messageId: thinkingProcessId });
      actualThinkingProcessId = thinkingProcess?._id;
    }
    
    if (!thinkingProcess) {
      return res.status(404).json({ error: 'Thinking process not found' });
    }
    
    // Check if review already exists
    let review = await ThinkingProcessReview.findOne({ thinkingProcessId: actualThinkingProcessId });
    
    if (review) {
      // Update existing review
      Object.assign(review, {
        overallRating,
        processSummary,
        processPerformance,
        technicalAnalysis,
        stepReviews,
        processStrengths,
        processWeaknesses,
        optimizationRecommendations,
        agentSpecificAnalysis,
        reviewNotes,
        tags,
        flagged,
        flagReason: cleanedFlagReason,
        trainingDataCandidate,
        trainingDataType: cleanedTrainingDataType,
        reviewStatus,
        reviewType,
        reviewerId: req.user._id
      });
    } else {
      // Create new review
      review = new ThinkingProcessReview({
        thinkingProcessId: actualThinkingProcessId,
        sessionId: thinkingProcess.sessionId,
        messageId: thinkingProcess.messageId,
        reviewerId: req.user._id,
        overallRating,
        processSummary,
        processPerformance,
        technicalAnalysis,
        stepReviews,
        processStrengths,
        processWeaknesses,
        optimizationRecommendations,
        agentSpecificAnalysis,
        reviewNotes,
        tags,
        flagged,
        flagReason: cleanedFlagReason,
        trainingDataCandidate,
        trainingDataType: cleanedTrainingDataType,
        reviewStatus,
        reviewType
      });
    }
    
    await review.save();
    
    // Populate the review for response
    await review.populate([
      { path: 'thinkingProcessId', select: 'userQuery agentType startTime totalDuration success' },
      { path: 'sessionId', select: 'title agentType startedAt' },
      { path: 'reviewerId', select: 'name' }
    ]);
    
    res.json({
      success: true,
      review
    });
  } catch (error) {
    console.error('Error saving thinking process review:', error);
    res.status(500).json({ error: 'Failed to save thinking process review' });
  }
});

// Get specific thinking process review
router.get('/reviews/thinking-processes/:thinkingProcessId', async (req, res) => {
  try {
    const { thinkingProcessId } = req.params;
    
    let review;
    
    // Check if the parameter is a valid ObjectId
    if (mongoose.Types.ObjectId.isValid(thinkingProcessId)) {
      // Query by thinkingProcessId (ObjectId)
      review = await ThinkingProcessReview.findOne({ thinkingProcessId })
        .populate('thinkingProcessId')
        .populate('sessionId', 'title agentType startedAt')
        .populate('reviewerId', 'name')
        .lean();
    } else {
      // Treat as messageId and find the thinking process first
      const thinkingProcess = await ThinkingProcess.findOne({ messageId: thinkingProcessId });
      if (thinkingProcess) {
        review = await ThinkingProcessReview.findOne({ thinkingProcessId: thinkingProcess._id })
          .populate('thinkingProcessId')
          .populate('sessionId', 'title agentType startedAt')
          .populate('reviewerId', 'name')
          .lean();
      }
    }
    
    if (!review) {
      return res.status(404).json({ error: 'Review not found' });
    }
    
    res.json({
      success: true,
      review
    });
  } catch (error) {
    console.error('Error fetching thinking process review:', error);
    res.status(500).json({ error: 'Failed to fetch thinking process review' });
  }
});

// ===== THINKING PROCESS DATA ROUTES =====

// Get specific thinking process by ID for admin review
router.get('/thinking-processes/:thinkingProcessId', async (req, res) => {
  try {
    const { thinkingProcessId } = req.params;
    
    let thinkingProcess;
    
    // Check if the parameter is a valid ObjectId
    if (mongoose.Types.ObjectId.isValid(thinkingProcessId)) {
      thinkingProcess = await ThinkingProcess.findById(thinkingProcessId)
        .populate('sessionId', 'title agentType userId')
        .lean();
    } else {
      // Treat as messageId
      thinkingProcess = await ThinkingProcess.findOne({ messageId: thinkingProcessId })
        .populate('sessionId', 'title agentType userId')
        .lean();
    }
    
    if (!thinkingProcess) {
      return res.status(404).json({
        success: false, 
        error: 'Thinking process not found' 
      });
    }

    res.json({
      success: true,
      thinkingProcess: {
        ...thinkingProcess,
        summary: {
          totalSteps: thinkingProcess.steps.length,
          totalDuration: thinkingProcess.totalDuration,
          success: thinkingProcess.success,
          agentType: thinkingProcess.agentType,
          userQuery: thinkingProcess.userQuery,
          stepTypes: thinkingProcess.steps.reduce((acc, step) => {
            acc[step.stepType] = (acc[step.stepType] || 0) + 1;
            return acc;
          }, {}),
          levelCounts: thinkingProcess.steps.reduce((acc, step) => {
            acc[step.level] = (acc[step.level] || 0) + 1;
            return acc;
          }, {})
        }
      }
    });
  } catch (error) {
    console.error('Error fetching thinking process:', error);
    res.status(500).json({ error: 'Failed to fetch thinking process' });
  }
});

// ===== ANALYTICS ROUTES =====

// Get overall analytics dashboard data
router.get('/analytics/dashboard', async (req, res) => {
  try {
    const { dateRange = 30 } = req.query;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(dateRange));
    
    // Get chat review analytics
    const chatAnalytics = await ChatReview.getPerformanceAnalytics(parseInt(dateRange));
    
    // Get thinking process analytics
    const processAnalytics = await ThinkingProcessReview.getPerformanceAnalytics(parseInt(dateRange));
    
    // Get agent type analytics
    const agentAnalytics = await ChatReview.getAgentTypeAnalytics(parseInt(dateRange));
    
    // Get optimization insights
    const optimizationInsights = await ThinkingProcessReview.getOptimizationInsights(parseInt(dateRange));
    
    // Get recent activity
    const recentReviews = await ChatReview.find({ reviewedAt: { $gte: startDate } })
      .populate('sessionId', 'title agentType')
      .populate('userId', 'name')
      .populate('reviewerId', 'name')
      .sort({ reviewedAt: -1 })
      .limit(10)
      .lean();
    
    // Get flagged items
    const flaggedChats = await ChatReview.find({ flagged: true })
      .populate('sessionId', 'title agentType')
      .populate('userId', 'name')
      .sort({ reviewedAt: -1 })
      .limit(5)
      .lean();
    
    const flaggedProcesses = await ThinkingProcessReview.find({ flagged: true })
      .populate('thinkingProcessId', 'userQuery agentType')
      .sort({ reviewedAt: -1 })
      .limit(5)
      .lean();
    
    res.json({
      success: true,
      analytics: {
        chatAnalytics: chatAnalytics[0] || {},
        processAnalytics: processAnalytics[0] || {},
        agentAnalytics,
        optimizationInsights,
        recentReviews,
        flaggedItems: {
          chats: flaggedChats,
          processes: flaggedProcesses
        }
      }
    });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    res.status(500).json({ error: 'Failed to fetch analytics' });
  }
});

// Get training data candidates
router.get('/analytics/training-data', async (req, res) => {
  try {
    const { page = 1, limit = 20, type } = req.query;
    
    const filterQuery = { trainingDataCandidate: true };
    if (type) filterQuery.trainingDataType = type;
    
    const trainingData = await ThinkingProcessReview.find(filterQuery)
      .populate('thinkingProcessId', 'userQuery agentType startTime totalDuration success')
      .populate('sessionId', 'title agentType')
      .sort({ reviewedAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .lean();
    
    const total = await ThinkingProcessReview.countDocuments(filterQuery);
    
    res.json({
      success: true,
      trainingData,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching training data:', error);
    res.status(500).json({ error: 'Failed to fetch training data' });
  }
});

// ===== BULK OPERATIONS =====

// Flag multiple reviews
router.post('/reviews/bulk-flag', async (req, res) => {
  try {
    const { reviewIds, reviewType, flagReason, notes } = req.body; // reviewType: 'chat' | 'process'
    
    if (!reviewIds || !Array.isArray(reviewIds) || reviewIds.length === 0) {
      return res.status(400).json({ error: 'Review IDs are required' });
    }
    
    const Model = reviewType === 'chat' ? ChatReview : ThinkingProcessReview;
    
    const result = await Model.updateMany(
      { _id: { $in: reviewIds } },
      {
        $set: {
          flagged: true,
          flagReason,
          reviewNotes: notes,
          lastUpdatedAt: new Date()
        }
      }
    );
    
    res.json({
      success: true,
      modifiedCount: result.modifiedCount
    });
  } catch (error) {
    console.error('Error bulk flagging reviews:', error);
    res.status(500).json({ error: 'Failed to flag reviews' });
  }
});

// Export reviews for external analysis
router.post('/reviews/export', async (req, res) => {
  try {
    const { reviewType, filters = {} } = req.body;
    
    const Model = reviewType === 'chat' ? ChatReview : ThinkingProcessReview;
    
    const reviews = await Model.find(filters)
      .populate(reviewType === 'chat' ? 'sessionId userId reviewerId' : 'thinkingProcessId sessionId reviewerId')
      .lean();
    
    res.json({
      success: true,
      data: reviews,
      count: reviews.length,
      exportedAt: new Date()
    });
  } catch (error) {
    console.error('Error exporting reviews:', error);
    res.status(500).json({ error: 'Failed to export reviews' });
  }
});

// ===== NEW PLAN-AWARE ROUTES FOR FRAMEWORK MANAGEMENT =====

// Route for thinking process review and visualization
router.get('/sessions/:sessionId/thinking-process', async (req, res) => {
  try {
    const { sessionId } = req.params;
    
    // Try to fetch real session and thinking process data
    let session = null;
    let actualThinkingProcess = null;
    
    try {
      const ChatSession = require('../models/ChatSession');
      const ThinkingProcess = require('../models/ThinkingProcess');
      const AnalysisFramework = require('../models/AnalysisFramework');
      const AstrologyRule = require('../models/AstrologyRule');
      
      // Fetch the actual session
      session = await ChatSession.findById(sessionId)
        .populate('userId', 'name email')
        .lean();
        
      // Try to find actual thinking process
      if (session && session.messages) {
        const lastMessage = session.messages[session.messages.length - 1];
        if (lastMessage && lastMessage.metadata && lastMessage.metadata.thinkingProcessId) {
          actualThinkingProcess = await ThinkingProcess.findOne({
            messageId: lastMessage.metadata.thinkingProcessId
          }).lean();
        }
      }
    } catch (dbError) {
      console.log('Database fetch failed, using mock data:', dbError.message);
    }
    
    // Enhanced mock data with comprehensive framework and rule details
    const mockFrameworkDetails = {
      _id: 'framework_67890',
      title: 'Marriage Timing Analysis Framework',
      category: 'Marriage Timing',
      description: 'Comprehensive framework for analyzing marriage timing using multiple astrological indicators including house lords, dashas, transits, and yogas.',
      mainQuestionAddressed: 'When is the most favorable time for marriage based on astrological indicators?',
      complexityLevel: 'Advanced',
      keyAstrologicalFactorsSummary: [
        '7th House Analysis',
        'Venus Position & Strength',
        'Jupiter Transit Effects',
        'Dasha Analysis',
        'Upapada Lagna',
        'D-9 Chart Assessment'
      ],
      analysisSteps: [
        {
          stepNumber: 1,
          stepTitle: 'Primary House Assessment',
          description: 'Analyze 7th house, its lord, and related significators for marriage indicators',
          expectedOutcome: 'Determine basic marriage potential and timing windows',
          rulesToApplyRef: ['rule_001', 'rule_002', 'rule_003']
        },
        {
          stepNumber: 2,
          stepTitle: 'Planetary Strength Evaluation',
          description: 'Evaluate Venus, Jupiter, and 7th lord strength in various charts',
          expectedOutcome: 'Assess planetary support for marriage timing',
          rulesToApplyRef: ['rule_004', 'rule_005']
        },
        {
          stepNumber: 3,
          stepTitle: 'Dasha & Transit Analysis',
          description: 'Analyze current and upcoming dashas with transit impacts',
          expectedOutcome: 'Identify specific timing windows for marriage',
          rulesToApplyRef: ['rule_006', 'rule_007', 'rule_008']
        },
        {
          stepNumber: 4,
          stepTitle: 'Yoga & Combination Assessment',
          description: 'Check for specific marriage yogas and auspicious combinations',
          expectedOutcome: 'Confirm or modify timing based on special combinations',
          rulesToApplyRef: ['rule_009', 'rule_010']
        }
      ],
      tags: ['marriage', 'timing', 'relationships', 'vedic astrology'],
      createdAt: new Date(Date.now() - 2592000000), // 30 days ago
      ruleConfiguration: {
        mode: 'hybrid',
        prioritizeCustom: true,
        fallbackToSystem: true,
        autoGenerate: false
      }
    };
    
    const mockRulesDatabase = {
      'rule_001': {
        _id: 'rule_001',
        ruleId: 'MAR_001',
        category: 'Marriage Timing',
        subCategory: 'House Analysis',
        chartsConsidered: ['D-1', 'D-9'],
        housesInvolved: ['7th House', 'Lagna'],
        planetsInvolved: ['7th Lord', 'Venus'],
        conditionDescription: 'If 7th house is occupied by benefic planets or aspected by Jupiter, and 7th lord is strong in D-1 and D-9',
        effectDescription: 'Indicates favorable marriage timing within 2 years, especially during beneficial dashas',
        probabilityOrStrength: 'High',
        tags: ['7th house', 'benefics', 'strength'],
        metadata: {
          isCustomRule: false,
          validated: true,
          effectGenerated: true
        },
        validationMetrics: {
          accuracy: 0.78,
          casesApplied: 156,
          notes: 'Consistently reliable for marriage timing predictions'
        }
      },
      'rule_002': {
        _id: 'rule_002',
        ruleId: 'MAR_002',
        category: 'Marriage Timing',
        subCategory: 'Planetary Positions',
        chartsConsidered: ['D-1'],
        housesInvolved: ['7th House', '2nd House', '11th House'],
        planetsInvolved: ['Venus', '7th Lord'],
        conditionDescription: 'When Venus is in own sign or exaltation, and placed in kendra or trikona from lagna',
        effectDescription: 'Strong indication for marriage, timing depends on Venus dasha or sub-periods',
        probabilityOrStrength: 'Very High',
        dashaContext: ['Venus Mahadasha', 'Venus Antardasha in benefic Mahadasha'],
        tags: ['venus', 'exaltation', 'kendra', 'trikona'],
        metadata: {
          isCustomRule: false,
          validated: true,
          effectGenerated: true
        },
        validationMetrics: {
          accuracy: 0.85,
          casesApplied: 89,
          notes: 'Excellent accuracy for Venus-based predictions'
        }
      },
      'rule_003': {
        _id: 'rule_003',
        ruleId: 'MAR_003',
        category: 'Marriage Timing',
        subCategory: 'Upapada Analysis',
        chartsConsidered: ['D-1', 'D-12'],
        housesInvolved: ['Upapada Lagna', '2nd from Upapada'],
        planetsInvolved: ['Upapada Lord'],
        yogasInvolved: ['Upapada combinations'],
        conditionDescription: 'If Upapada lagna is strong and its lord is well-placed, with beneficial aspects',
        effectDescription: 'Marriage likely during Upapada lord dasha or when transiting benefics aspect Upapada',
        probabilityOrStrength: 'Medium',
        dashaContext: ['Upapada Lord Dasha', 'Upapada Lord Antardasha'],
        transitContext: ['Jupiter transit over Upapada', 'Benefic transits to 2nd from Upapada'],
        tags: ['upapada', 'marriage timing', 'special lagna'],
        metadata: {
          isCustomRule: true,
          validated: true,
          effectGenerated: true,
          createdBy: 'admin_user',
          businessId: 'business_001'
        }
      }
      // Additional rules would be here...
    };

    const comprehensiveThinkingProcess = {
      sessionId,
      query: actualThinkingProcess?.userQuery || 'When will I get married? I am 28 years old and looking for the right timing.',
      originalQuery: actualThinkingProcess?.userQuery || 'When will I get married? I am 28 years old and looking for the right timing.',
      analysisStartTime: new Date(Date.now() - 125000).toISOString(),
      analysisEndTime: new Date(Date.now() - 3000).toISOString(),
      
      // Detailed Framework Information
      frameworkUsed: mockFrameworkDetails,
      frameworkMetadata: {
        selectionReason: 'Query matched marriage timing keywords and user age context',
        confidence: 0.94,
        alternativeFrameworks: [
          { title: 'General Life Events Framework', matchScore: 0.67 },
          { title: 'Relationship Compatibility Framework', matchScore: 0.45 }
        ]
      },
      
      planUsed: actualThinkingProcess?.planType || 'C',
      planConfiguration: {
        name: 'Plan C - Advanced Analytics',
        features: ['Custom Rules', 'Hybrid Processing', 'Advanced Yogas', 'Transit Analysis'],
        ruleProcessingMode: 'hybrid_prioritize_custom'
      },
      
      // User Context & Chart Data
      userContext: {
        age: 28,
        gender: 'Not specified',
        chartDataUsed: {
          hasD1: true,
          hasD9: true,
          hasD12: false,
          planetaryPositions: 'Available',
          houseStrengths: 'Calculated',
          currentDasha: 'Jupiter-Saturn (assumed)',
          upcomingTransits: 'Analyzed'
        },
        previousQueries: [
          'Career timing questions (3 months ago)',
          'Health concerns (6 months ago)'
        ]
      },
      
      // Comprehensive Analysis Steps
      totalSteps: 4,
      rulesEvaluated: 24,
      rulesApplied: 10,
      confidence: 87,
      
      steps: [
        {
          stepNumber: 1,
          stepTitle: 'Primary House Assessment',
          frameworkStepRef: mockFrameworkDetails.analysisSteps[0],
          startTime: new Date(Date.now() - 125000).toISOString(),
          endTime: new Date(Date.now() - 95000).toISOString(),
          processingTime: '30 seconds',
          
          rulesEvaluated: [
            {
              ...mockRulesDatabase.rule_001,
              evaluationResult: {
                applied: true,
                conditionMet: true,
                confidence: 92,
                specificFindings: '7th house has Jupiter aspect, 7th lord Venus is strong in D-1, moderately placed in D-9',
                result: 'Strong marriage indicators present - favorable timing window identified',
                contributionToFinalAnswer: 'High - Primary positive indicator',
                processingTime: '8.2 seconds'
              }
            },
            {
              ...mockRulesDatabase.rule_002,
              evaluationResult: {
                applied: true,
                conditionMet: true,
                confidence: 88,
                specificFindings: 'Venus in own sign Taurus in 10th house, forming good yoga',
                result: 'Excellent Venus placement supports marriage timing',
                contributionToFinalAnswer: 'High - Strong supportive factor',
                processingTime: '5.1 seconds'
              }
            },
            {
              ...mockRulesDatabase.rule_003,
              evaluationResult: {
                applied: false,
                conditionMet: false,
                confidence: 0,
                specificFindings: 'Upapada calculation inconclusive due to missing birth time precision',
                result: 'Unable to evaluate - insufficient data',
                contributionToFinalAnswer: 'None - Skipped',
                processingTime: '2.3 seconds'
              }
            }
          ],
          
          stepOutput: 'Primary marriage indicators are very strong. 7th house shows excellent potential with Jupiter\'s benefic aspect and strong 7th lord Venus placement. Marriage timing appears highly favorable.',
          stepConclusion: 'Foundation analysis confirms strong marriage potential',
          keyInsights: [
            'Benefic Jupiter aspects 7th house',
            'Venus (7th lord) is powerfully placed',
            'No major obstacles detected in primary indicators'
          ],
          status: 'completed'
        },
        {
          stepNumber: 2,
          stepTitle: 'Planetary Strength Evaluation',
          frameworkStepRef: mockFrameworkDetails.analysisSteps[1],
          startTime: new Date(Date.now() - 95000).toISOString(),
          endTime: new Date(Date.now() - 65000).toISOString(),
          processingTime: '30 seconds',
          
          rulesEvaluated: [
            // Additional detailed rule evaluations...
          ],
          
          stepOutput: 'Venus and Jupiter both show strong dignity and favorable positioning. Current planetary strength supports marriage manifestation within upcoming periods.',
          stepConclusion: 'Planetary support is excellent for marriage timing',
          keyInsights: [
            'Venus strength score: 85/100',
            'Jupiter benefic influence: Strong',
            'No malefic interference detected'
          ],
          status: 'completed'
        },
        {
          stepNumber: 3,
          stepTitle: 'Dasha & Transit Analysis',
          frameworkStepRef: mockFrameworkDetails.analysisSteps[2],
          startTime: new Date(Date.now() - 65000).toISOString(),
          endTime: new Date(Date.now() - 25000).toISOString(),
          processingTime: '40 seconds',
          
          stepOutput: 'Current Jupiter-Saturn dasha period with upcoming Venus antardasha shows excellent marriage timing. Jupiter transit over 7th house in next 8 months creates ideal window.',
          stepConclusion: 'Timing analysis points to 6-14 months as optimal period',
          keyInsights: [
            'Venus antardasha begins in 4 months',
            'Jupiter transit activates 7th house',
            'No major malefic transits interfering'
          ],
          status: 'completed'
        },
        {
          stepNumber: 4,
          stepTitle: 'Final Integration & Timing Precision',
          frameworkStepRef: mockFrameworkDetails.analysisSteps[3],
          startTime: new Date(Date.now() - 25000).toISOString(),
          endTime: new Date(Date.now() - 3000).toISOString(),
          processingTime: '22 seconds',
          
          stepOutput: 'All indicators align for marriage timing between 6-12 months from now, with peak probability during Venus antardasha period.',
          stepConclusion: 'High confidence marriage timing prediction established',
          keyInsights: [
            'Confidence level: 87%',
            'Optimal window: 6-12 months',
            'Peak period: During Venus antardasha'
          ],
          status: 'completed'
        }
      ],
      
      // Comprehensive Final Response
      finalResponse: 'Based on comprehensive astrological analysis using the Marriage Timing Framework, your chart shows very favorable indicators for marriage. The analysis reveals strong 7th house support, excellent Venus placement, and beneficial Jupiter influences. The timing appears optimal in the next 6-12 months, particularly during the upcoming Venus antardasha period. The confidence level for this prediction is 87% based on multiple confirming factors across different analytical dimensions.',
      
      // Detailed Metadata
      metadata: {
        processingTime: '122 seconds',
        rulesEvaluated: 24,
        rulesApplied: 10,
        rulesSkipped: 14,
        frameworkSteps: 4,
        confidenceLevel: 87,
        chartDataSources: ['D-1 Chart', 'D-9 Chart', 'Current Dasha', 'Upcoming Transits'],
        computationDetails: {
          houseStrengthCalculations: 12,
          planetaryStrengthAssessments: 9,
          dashaCalculations: 6,
          transitProjections: 18,
          yogaEvaluations: 8
        },
        qualityMetrics: {
          dataCompleteness: 0.85,
          ruleReliability: 0.91,
          frameworkApplicability: 0.94,
          overallConfidence: 0.87
        },
        systemInfo: {
          frameworkVersion: '2.1.3',
          ruleEngineVersion: '1.8.2',
          analysisEngine: 'Advanced Vedic Analysis Engine',
          processedAt: new Date().toISOString(),
          processingNode: 'analysis-server-03'
        }
      },
      
      // Analysis Summary
      analysisSummary: {
        primaryIndicators: 'Strongly Positive',
        secondaryIndicators: 'Supportive',
        timingPrecision: 'High',
        overallAssessment: 'Highly Favorable',
        keyStrengths: [
          'Excellent 7th house configuration',
          'Strong Venus placement and dignity',
          'Favorable dasha periods approaching',
          'Benefic Jupiter transit support'
        ],
        minorConcerns: [
          'Birth time precision could enhance accuracy',
          'D-12 chart analysis incomplete'
        ],
        recommendations: [
          'Consider auspicious timing during Venus antardasha',
          'Monitor Jupiter transit for optimal dates',
          'Perform additional rituals for Venus strengthening'
        ]
      }
    };

    // Response payload with session info
    const responsePayload = {
      success: true,
      session: session || {
        id: sessionId,
        createdAt: new Date(Date.now() - 3600000),
        title: 'Marriage Timing Consultation',
        agentType: 'marriage',
        userId: 'user_sample'
      },
      thinkingProcess: comprehensiveThinkingProcess,
      
      // Additional context for frontend
      displayMetadata: {
        showFrameworkDetails: true,
        showRuleDetails: true,
        showTimingAnalysis: true,
        showConfidenceMetrics: true,
        enableDetailedView: true
      }
    };

    res.json(responsePayload);
    
  } catch (error) {
    console.error('Error fetching thinking process:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch thinking process',
      error: error.message
    });
  }
});

// Route for plan information
router.get('/plan/info', async (req, res) => {
  try {
    // Get plan info from plan router service
    const planRouterService = require('../services/planRouterService');
    const planInfo = await planRouterService.getPlanInfo(req.user?.id || 'default_user');
    
    res.json({
      success: true,
      ...planInfo
    });
  } catch (error) {
    console.error('Error fetching plan info:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch plan information',
      error: error.message
    });
  }
});

// Route for service health status
router.get('/plan/health', async (req, res) => {
  try {
    const planRouterService = require('../services/planRouterService');
    const healthStatus = planRouterService.getServiceHealthStatus();
    
    res.json({
      success: true,
      health: healthStatus
    });
  } catch (error) {
    console.error('Error fetching service health:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch service health status',
      error: error.message
    });
  }
});

// Route for admin chat testing
router.post('/admin/test-query', async (req, res) => {
  try {
    const { query, frameworkId, agentType, testConfig } = req.body;
    
    // Simulate processing based on test configuration
    const mockResponse = {
      response: `Test response for: "${query}". This is a simulated response for admin testing.`,
      sessionId: `test_${Date.now()}`,
      frameworkUsed: frameworkId || 'default_framework',
      agentType: agentType || 'general',
      confidence: Math.floor(Math.random() * 20) + 80,
      processingTime: Math.random() * 3000 + 1000,
      rulesApplied: [
        {
          id: 'test_rule_1',
          title: 'Test Rule Application',
          applied: true,
          result: 'Mock rule result',
          confidence: 85
        }
      ],
      thinkingProcess: {
        steps: [
          {
            stepNumber: 1,
            title: 'Query Processing',
            output: 'Admin test query processed successfully'
          }
        ]
      },
      planInfo: {
        plan: testConfig?.planOverride || 'C',
        planName: 'Admin Testing Mode'
      }
    };
    
    res.json({
      success: true,
      ...mockResponse
    });
  } catch (error) {
    console.error('Error processing admin test query:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to process admin test query',
      error: error.message
    });
  }
});

module.exports = router;