// routes/thinkingProcessRoutes.js
const express = require('express');
const router = express.Router();
const { ThinkingProcess } = require('../models');
const { authenticate } = require('../middleware/auth');

// Get thinking process for a specific message
router.get('/message/:messageId', authenticate, async (req, res) => {
  try {
    const { messageId } = req.params;

    const thinkingProcess = await ThinkingProcess.findOne({ messageId })
      .populate('sessionId', 'title agentType userId')
      .lean();

    if (!thinkingProcess) {
      return res.status(404).json({
        success: false, 
        error: 'Thinking process not found' 
      });
    }

    // Verify user owns this thinking process
    if (thinkingProcess.sessionId.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ 
        success: false, 
        error: 'Access denied' 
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
    console.error('Error getting thinking process:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to get thinking process' 
    });
  }
});

// Get thinking process summary for a specific message (lightweight)
router.get('/message/:messageId/summary', authenticate, async (req, res) => {
  try {
    const { messageId } = req.params;

    const thinkingProcess = await ThinkingProcess.findOne({ messageId })
      .select('messageId userQuery agentType totalDuration success status steps.stepType steps.level createdAt')
      .populate('sessionId', 'userId')
      .lean();

    if (!thinkingProcess) {
      return res.status(404).json({ 
        success: false, 
        error: 'Thinking process not found' 
      });
    }

    // Verify user owns this thinking process
    if (thinkingProcess.sessionId.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ 
        success: false, 
        error: 'Access denied' 
      });
    }

    const summary = {
      messageId: thinkingProcess.messageId,
      userQuery: thinkingProcess.userQuery,
      agentType: thinkingProcess.agentType,
      totalDuration: thinkingProcess.totalDuration,
      success: thinkingProcess.success,
      status: thinkingProcess.status,
      createdAt: thinkingProcess.createdAt,
      totalSteps: thinkingProcess.steps.length,
      stepTypes: thinkingProcess.steps.reduce((acc, step) => {
        acc[step.stepType] = (acc[step.stepType] || 0) + 1;
        return acc;
      }, {}),
      levelCounts: thinkingProcess.steps.reduce((acc, step) => {
        acc[step.level] = (acc[step.level] || 0) + 1;
        return acc;
      }, {})
    };

    res.json({
      success: true,
      summary
    });
  } catch (error) {
    console.error('Error getting thinking process summary:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to get thinking process summary' 
    });
  }
});

// Get all thinking processes for a session
router.get('/session/:sessionId', authenticate, async (req, res) => {
  try {
    const { sessionId } = req.params;
    const { limit = 10, page = 1 } = req.query;

    // Verify user owns this session
    const { ChatSession } = require('../models');
    const session = await ChatSession.findById(sessionId).select('userId');
    
    if (!session || session.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ 
        success: false, 
        error: 'Access denied' 
      });
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [thinkingProcesses, totalCount] = await Promise.all([
      ThinkingProcess.find({ sessionId })
        .select('-steps.data -steps.metadata') // Exclude heavy data for list view
        .sort({ startTime: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      ThinkingProcess.countDocuments({ sessionId })
    ]);

    const processesWithSummary = thinkingProcesses.map(process => ({
      ...process,
      summary: {
        totalSteps: process.steps.length,
        stepTypes: process.steps.reduce((acc, step) => {
          acc[step.stepType] = (acc[step.stepType] || 0) + 1;
          return acc;
        }, {}),
        levelCounts: process.steps.reduce((acc, step) => {
          acc[step.level] = (acc[step.level] || 0) + 1;
          return acc;
        }, {})
      }
    }));

    res.json({
      success: true,
      thinkingProcesses: processesWithSummary,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalCount / parseInt(limit)),
        totalCount,
        hasNext: skip + thinkingProcesses.length < totalCount,
        hasPrevious: parseInt(page) > 1
      }
    });
  } catch (error) {
    console.error('Error getting session thinking processes:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to get thinking processes' 
    });
  }
});

// Get thinking process analytics for user
router.get('/analytics', authenticate, async (req, res) => {
  try {
    const { days = 30, agentType } = req.query;

    // Get user's sessions first
    const { ChatSession } = require('../models');
    const userSessions = await ChatSession.find({ userId: req.user._id }).select('_id');
    const sessionIds = userSessions.map(s => s._id);

    if (sessionIds.length === 0) {
      return res.json({
        success: true,
        analytics: {
          totalProcesses: 0,
          averageDuration: 0,
          successRate: 0,
          byAgentType: [],
          recentActivity: []
        }
      });
    }

    const match = {
      sessionId: { $in: sessionIds },
      startTime: { $gte: new Date(Date.now() - parseInt(days) * 24 * 60 * 60 * 1000) }
    };

    if (agentType && agentType !== 'all') {
      match.agentType = agentType;
    }

    const [analytics, recentProcesses] = await Promise.all([
      ThinkingProcess.aggregate([
        { $match: match },
        {
          $group: {
            _id: '$agentType',
            totalProcesses: { $sum: 1 },
            averageDuration: { $avg: '$totalDuration' },
            successRate: { 
              $avg: { $cond: ['$success', 1, 0] } 
            },
            averageSteps: { $avg: '$metadata.totalSteps' },
            lastProcess: { $max: '$startTime' }
          }
        },
        { $sort: { totalProcesses: -1 } }
      ]),
      ThinkingProcess.find(match)
        .select('messageId userQuery agentType totalDuration success startTime')
        .sort({ startTime: -1 })
        .limit(10)
        .lean()
    ]);

    const totalProcesses = analytics.reduce((sum, agent) => sum + agent.totalProcesses, 0);
    const overallSuccessRate = analytics.length > 0 
      ? analytics.reduce((sum, agent) => sum + agent.successRate * agent.totalProcesses, 0) / totalProcesses
      : 0;
    const overallAvgDuration = analytics.length > 0
      ? analytics.reduce((sum, agent) => sum + agent.averageDuration * agent.totalProcesses, 0) / totalProcesses
      : 0;

    res.json({
      success: true,
      analytics: {
        totalProcesses,
        averageDuration: Math.round(overallAvgDuration),
        successRate: Math.round(overallSuccessRate * 100),
        byAgentType: analytics,
        recentActivity: recentProcesses.map(process => ({
          messageId: process.messageId,
          userQuery: process.userQuery.substring(0, 50) + (process.userQuery.length > 50 ? '...' : ''),
          agentType: process.agentType,
          duration: process.totalDuration,
          success: process.success,
          startTime: process.startTime
        }))
      }
    });
  } catch (error) {
    console.error('Error getting thinking process analytics:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to get analytics' 
    });
  }
});

// Get step details for a specific step
router.get('/step/:stepId', authenticate, async (req, res) => {
  try {
    const { stepId } = req.params;

    const thinkingProcess = await ThinkingProcess.findOne({ 
      'steps.stepId': stepId 
    })
    .populate('sessionId', 'userId')
    .lean();

    if (!thinkingProcess) {
      return res.status(404).json({ 
        success: false, 
        error: 'Step not found' 
      });
    }

    // Verify user owns this thinking process
    if (thinkingProcess.sessionId.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ 
        success: false, 
        error: 'Access denied' 
      });
    }

    const step = thinkingProcess.steps.find(s => s.stepId === stepId);

    res.json({
      success: true,
      step: {
        ...step,
        processInfo: {
          messageId: thinkingProcess.messageId,
          userQuery: thinkingProcess.userQuery,
          agentType: thinkingProcess.agentType
        }
      }
    });
  } catch (error) {
    console.error('Error getting step details:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to get step details' 
    });
  }
});

// Delete old thinking processes (cleanup endpoint)
router.delete('/cleanup', authenticate, async (req, res) => {
  try {
    const { daysOld = 90 } = req.body;
    
    // Get user's sessions
    const { ChatSession } = require('../models');
    const userSessions = await ChatSession.find({ userId: req.user._id }).select('_id');
    const sessionIds = userSessions.map(s => s._id);

    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysOld);

    const deleteResult = await ThinkingProcess.deleteMany({
      sessionId: { $in: sessionIds },
      startTime: { $lt: cutoffDate },
      status: 'completed'
    });

    res.json({
      success: true,
      message: `Deleted ${deleteResult.deletedCount} old thinking processes`,
      deletedCount: deleteResult.deletedCount
    });
  } catch (error) {
    console.error('Error cleaning up thinking processes:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to cleanup thinking processes' 
    });
  }
});

module.exports = router;