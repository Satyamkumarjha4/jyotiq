// services/sessionService.js - Session business logic
const ChatSession = require('../models/ChatSession');

class SessionService {
  async findOrCreateSession(sessionId, userId) {
    let session;
    
    if (sessionId) {
      session = await ChatSession.findOne({
        $or: [
          { _id: sessionId },
          { sessionStringId: sessionId }
        ],
        userId: userId
      });
    }
    
    if (!session) {
      throw new Error('Session not found');
    }
    
    return session;
  }

  async getSessionDetails(sessionId, userId, options = {}) {
    const { includeChartData = false } = options;
    
    const query = {
      userId: userId,
      $or: [
        { _id: sessionId.match(/^[0-9a-fA-F]{24}$/) ? sessionId : null },
        { sessionStringId: sessionId }
      ]
    };

    let session;
    
    if (includeChartData === 'true') {
      session = await ChatSession.findOne(query)
        .populate('context.currentFramework', 'title description')
        .populate('messages.metadata.frameworkUsed', 'title');
    } else {
      session = await ChatSession.findOne(query)
        .populate('context.currentFramework', 'title description')
        .populate('messages.metadata.frameworkUsed', 'title')
        .lean();

      if (session?.messages) {
        session.messages.forEach(message => {
          if (message.metadata?.additionalChartData) {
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

    if (!session || session.userId.toString() !== userId.toString()) {
      throw new Error('Session not found');
    }

    return {
      ...session,
      summary: session.summary || {
        id: session._id,
        title: session.title,
        agentType: session.agentType,
        status: session.status,
        messageCount: session.messages?.length || 0
      }
    };
  }
}

module.exports = new SessionService();