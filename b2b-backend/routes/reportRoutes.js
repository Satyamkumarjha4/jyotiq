// routes/reportRoutes.js
const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const { authenticate } = require('../middleware/auth');
const { checkTokens, validateApiKey, deductTokens, trackRequestTime } = require('../middleware/tokenAuth');

// Apply middleware to all routes
router.use(trackRequestTime);
router.use(validateApiKey);
router.use(authenticate);

/**
 * Generate and download astrology report for a session
 * POST /api/reports/generate/:sessionId
 * Consumes 2 tokens as it's a premium feature
 */
router.post('/generate/:sessionId',
  checkTokens(2), // Report generation costs 2 tokens
  deductTokens(2),
  reportController.generateReport
);

/**
 * Check report status for a session
 * GET /api/reports/status/:sessionId
 * Free endpoint - doesn't consume tokens
 */
router.get('/status/:sessionId',
  checkTokens(0),
  reportController.checkReportStatus
);

/**
 * Get report metadata without downloading
 * GET /api/reports/metadata/:sessionId
 * Free for existing reports
 */
router.get('/metadata/:sessionId',
  checkTokens(0),
  reportController.getReportMetadata
);

/**
 * Get report content preview (without PDF generation)
 * GET /api/reports/preview/:sessionId
 * Consumes 1 token as it generates content
 */
router.get('/preview/:sessionId',
  checkTokens(1),
  deductTokens(1),
  reportController.getReportPreview
);

/**
 * Download existing report (if already generated)
 * GET /api/reports/download/:sessionId
 * Free for existing reports
 */
router.get('/download/:sessionId',
  checkTokens(0),
  async (req, res, next) => {
    // Check if report exists first
    try {
      const reportController = require('../controllers/reportController');
      const { sessionId } = req.params;
      const userId = req.user._id;
      const { ChatSession } = require('../models');

      const session = await ChatSession.findById(sessionId);
      
      if (!session || session.userId.toString() !== userId.toString()) {
        return res.status(404).json({
          success: false,
          error: 'Session not found or unauthorized'
        });
      }

      if (!session.reportGenerated) {
        return res.status(404).json({
          success: false,
          error: 'No report available for this session. Please generate one first.'
        });
      }

      // If report exists, proceed to generation without token deduction
      next();
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Failed to check report status'
      });
    }
  },
  reportController.generateReport
);

/**
 * Delete report for a session
 * DELETE /api/reports/:sessionId
 * Free operation
 */
router.delete('/:sessionId',
  checkTokens(0),
  reportController.deleteReport
);

/**
 * Get user's report history
 * GET /api/reports/history
 * Free operation
 */
router.get('/history',
  checkTokens(0),
  reportController.getUserReportHistory
);

module.exports = router;