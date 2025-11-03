// routes/simpleChatRoutes.js - Simple Chat Routes with Astrology Integration
const express = require('express');
const router = express.Router();
const ThinkingProcess = require('../models/ThinkingProcess');
const { authenticate } = require('../middleware/auth');

// Simple chat message endpoint
router.post('/message', authenticate, async (req, res) => {
  try {
    const { message, agentType = 'general', astrouid, apitoken } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    if (!apitoken) {
      return res.status(400).json({ error: 'Astrology API token is required' });
    }

    console.log('Processing chat message:', {
      message: message.substring(0, 100),
      agentType,
      userId: req.user._id
    });

    // Process message with astrology integration
    const result = await ThinkingProcess.ChatService.processMessage(
      message,
      astrouid || req.user._id,
      agentType,
      apitoken
    );

    if (result.success) {
      res.json({
        success: true,
        response: result.response,
        thinkingProcessId: result.thinkingProcessId,
        astrologyData: result.astrologyData
      });
    } else {
      res.status(500).json({
        success: false,
        error: result.error,
        thinkingProcessId: result.thinkingProcessId
      });
    }

  } catch (error) {
    console.error('Error in simple chat:', error);
    res.status(500).json({ error: 'Failed to process message' });
  }
});

// Streaming chat endpoint
router.post('/message/stream', authenticate, async (req, res) => {
  try {
    const { message, agentType = 'general', astrouid, apitoken } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    if (!apitoken) {
      return res.status(400).json({ error: 'Astrology API token is required' });
    }

    console.log('Starting streaming chat:', {
      message: message.substring(0, 100),
      agentType,
      userId: req.user._id
    });

    // Set headers for Server-Sent Events (SSE)
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();

    // Process message stream
    const stream = ThinkingProcess.ChatService.processMessageStream(
      message,
      astrouid || req.user._id,
      agentType,
      apitoken
    );

    for await (const chunk of stream) {
      res.write(`data: ${JSON.stringify(chunk)}\n\n`);
    }

    res.end();

  } catch (error) {
    console.error('Error in streaming chat:', error);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Failed to process message stream' });
    } else {
      res.write(`data: ${JSON.stringify({ type: 'error', content: 'An unexpected error occurred.' })}\n\n`);
      res.end();
    }
  }
});

// Get astrology data for a user
router.get('/astrology/:userId', authenticate, async (req, res) => {
  try {
    const { userId } = req.params;
    const { agentType = 'general', apitoken } = req.query;

    if (!apitoken) {
      return res.status(400).json({ error: 'Astrology API token is required' });
    }

    console.log('Fetching astrology data:', { userId, agentType });

    const astrologyData = await ThinkingProcess.ChatService.fetchRelevantAstrologyData(
      userId,
      agentType,
      apitoken
    );

    res.json({
      success: true,
      data: astrologyData,
      agentType
    });

  } catch (error) {
    console.error('Error fetching astrology data:', error);
    res.status(500).json({ error: 'Failed to fetch astrology data' });
  }
});

// Get birth chart specifically
router.get('/astrology/:userId/birth-chart', authenticate, async (req, res) => {
  try {
    const { userId } = req.params;
    const { language = 'english', apitoken } = req.query;

    if (!apitoken) {
      return res.status(400).json({ error: 'Astrology API token is required' });
    }

    const result = await ThinkingProcess.AstrologyService.getBirthChart(userId, language, apitoken);

    if (result.success) {
      res.json(result);
    } else {
      res.status(500).json(result);
    }

  } catch (error) {
    console.error('Error fetching birth chart:', error);
    res.status(500).json({ error: 'Failed to fetch birth chart' });
  }
});

// Get dasha data specifically
router.get('/astrology/:userId/dasha', authenticate, async (req, res) => {
  try {
    const { userId } = req.params;
    const { language = 'english', apitoken } = req.query;

    if (!apitoken) {
      return res.status(400).json({ error: 'Astrology API token is required' });
    }

    const result = await ThinkingProcess.AstrologyService.getDashaData(userId, language, apitoken);

    if (result.success) {
      res.json(result);
    } else {
      res.status(500).json(result);
    }

  } catch (error) {
    console.error('Error fetching dasha data:', error);
    res.status(500).json({ error: 'Failed to fetch dasha data' });
  }
});

// Get thinking process details
router.get('/thinking-process/:processId', authenticate, async (req, res) => {
  try {
    const { processId } = req.params;

    const thinkingProcess = await ThinkingProcess.findById(processId);

    if (!thinkingProcess) {
      return res.status(404).json({ error: 'Thinking process not found' });
    }

    res.json({
      success: true,
      data: thinkingProcess
    });

  } catch (error) {
    console.error('Error fetching thinking process:', error);
    res.status(500).json({ error: 'Failed to fetch thinking process' });
  }
});

module.exports = router;
