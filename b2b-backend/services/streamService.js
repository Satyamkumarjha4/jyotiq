// services/streamService.js - Stream handling logic
const sessionService = require('./sessionService');
const aiAgentService = require('./aiAgentService');

class StreamService {
  async handleMessageStream(req, res) {
    const { message, astrouid, sessionId, agentType, userChart, apitoken } = req.body;

    if (!message) {
      throw new Error('Message is required');
    }

    // Find and validate session
    const session = await sessionService.findOrCreateSession(sessionId, req.user._id);
    
    // Set SSE headers
    this.setupSSEHeaders(res);

    // Process stream
    const stream = aiAgentService.processUserMessageStream({
      userId: req.user._id,
      message,
      astrouid,
      sessionId: session._id,
      sessionStringId: session.sessionStringId,
      agentType: session.agentType || agentType,
      userChart,
      apitoken
    });

    try {
      for await (const chunk of stream) {
        if (chunk.type === 'metadata' && chunk.sessionId) {
          chunk.sessionStringId = session.sessionStringId;
        }
        res.write(`data: ${JSON.stringify(chunk)}\n\n`);
      }
      
      res.end();
      return { success: true };
      
    } catch (streamError) {
      if (!res.headersSent) {
        throw streamError;
      }
      res.write(`data: ${JSON.stringify({ type: 'error', content: 'Stream processing error' })}\n\n`);
      res.end();
      return { success: false };
    }
  }

  setupSSEHeaders(res) {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();
  }
}

module.exports = new StreamService();