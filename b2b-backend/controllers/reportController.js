// controllers/reportController.js
const reportService = require('../services/reportService');
const { ChatSession, Report } = require('../models');
const Kundali = require('../models/Kundali');
const User = require('../models/User'); // Add this at the top

class ReportController {
  /**
   * Generate and download astrology report for the first message in a session
   */
  async generateReport(req, res) {
    try {
      const { sessionId } = req.params;
      const userId = req.user._id;

      // console.log(`[REPORT_CONTROLLER] Generating report for session: ${sessionId}`);

      // Fetch the session
      const session = await ChatSession.findById(sessionId)
        .populate('context.currentFramework')
        .populate('messages.metadata.frameworkUsed')
        .populate('messages.metadata.rulesApplied');

      if (!session || session.userId.toString() !== userId.toString()) {
        return res.status(404).json({
          success: false,
          error: 'Session not found or unauthorized'
        });
      }

      // Check if this session has any user messages (first question exists)
      const userMessages = session.messages.filter(msg => msg.role === 'user');
      const assistantMessages = session.messages.filter(msg => msg.role === 'assistant');

      if (userMessages.length === 0) {
        return res.status(400).json({
          success: false,
          error: 'No questions found in this session'
        });
      }

      if (assistantMessages.length === 0) {
        return res.status(400).json({
          success: false,
          error: 'No analysis available yet. Please wait for the AI response.'
        });
      }

      // Get the first question and its corresponding response
      const firstUserMessage = userMessages[0];
      const firstAssistantMessage = assistantMessages[0];
      
      // Fetch the full user object and extract user profile early (needed for existing report retrieval)
      const user = await User.findById(req.user._id).lean();
      if (!user) {
        return res.status(404).json({ success: false, error: 'User not found' });
      }
      // Extract user profile
      const userProfile = await ReportController.prototype.extractUserProfile(session, user, req);
      
      // Check if report already exists for this session
      if (session.reportGenerated) {
        // console.log(`[REPORT_CONTROLLER] Report already exists for session: ${sessionId}`);
        
        // If report exists, fetch it from storage or regenerate if requested
        const forceRegenerate = req.query.regenerate === 'true';
        if (!forceRegenerate) {
          try {
            // Get existing report from database
            const existingReport = await reportService.getExistingReport(sessionId);
            
            if (existingReport) {
              // Generate PDF from existing report content
              const pdfBuffer = await reportService.generatePDFFromExistingReport(existingReport, userProfile);
              
              // Set headers for PDF download
              res.setHeader('Content-Type', 'application/pdf');
              res.setHeader('Content-Disposition', `attachment; filename="astrology-report-${session._id.toString().slice(-6)}.pdf"`);
              res.setHeader('Content-Length', pdfBuffer.length);
              
              // Send the PDF
              res.send(pdfBuffer);
              
              // console.log(`[REPORT_CONTROLLER] Existing report retrieved and sent for session: ${sessionId}`);
              return;
            }
          } catch (error) {
            console.warn(`[REPORT_CONTROLLER] Failed to retrieve existing report, will regenerate: ${error.message}`);
            // Continue to regenerate if retrieval fails
          }
        } else {
          // Force regeneration requested - use stored parameters if available
          try {
            const existingReport = await reportService.getExistingReport(sessionId);
            if (existingReport) {
              // console.log(`[REPORT_CONTROLLER] Force regenerating report for session: ${sessionId}`);
              
              // Use regeneration service
              const regeneratedReport = await reportService.regenerateReport(sessionId);
              
              if (regeneratedReport.success) {
                // Update session metadata
                session.reportMetadata = regeneratedReport.metadata;
                await session.save();
                
                // Set headers for PDF download
                res.setHeader('Content-Type', 'application/pdf');
                res.setHeader('Content-Disposition', `attachment; filename="astrology-report-${session._id.toString().slice(-6)}.pdf"`);
                res.setHeader('Content-Length', regeneratedReport.pdfBuffer.length);
                
                // Send the PDF
                res.send(regeneratedReport.pdfBuffer);
                
                // console.log(`[REPORT_CONTROLLER] Report regenerated and sent for session: ${sessionId}`);
                return;
              }
            }
          } catch (error) {
            console.warn(`[REPORT_CONTROLLER] Failed to regenerate report, will generate new: ${error.message}`);
            // Continue to generate new report if regeneration fails
          }
        }
      }

      // Get coordinates for transit data (you can get this from user profile or request)
      const latitude = req.body.latitude || user.latitude || 28.6139; // Default to Delhi
      const longitude = req.body.longitude || user.longitude || 77.209; // Default to Delhi

      // Prepare report generation parameters
      const reportParams = {
        userId: userId, // Add userId for report storage
        userQuestion: firstUserMessage.content,
        userProfile: userProfile,
        agentType: session.agentType,
        agentResponse: firstAssistantMessage.content,
        framework: firstAssistantMessage.metadata?.frameworkUsed || session.context.currentFramework,
        userChart: session.context.userChart,
        rulesApplied: firstAssistantMessage.metadata?.rulesApplied || [],
        confidence: firstAssistantMessage.metadata?.confidence || 'medium',
        additionalChartData: firstAssistantMessage.metadata?.additionalChartData || {},
        sessionId: session._id,
        // Add new parameters for chart data
        astroId: req.body.astro_id || null,
        latitude: latitude,
        longitude: longitude
      };

      // Generate the report
      const reportResult = await reportService.generateReport(reportParams);

      if (!reportResult.success) {
        return res.status(500).json({
          success: false,
          error: 'Failed to generate report'
        });
      }

      // Update session to mark report as generated
      session.reportGenerated = true;
      session.reportGeneratedAt = new Date();
      session.reportMetadata = reportResult.metadata;
      await session.save();

      // Set headers for PDF download
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="astrology-report-${session._id.toString().slice(-6)}.pdf"`);
      res.setHeader('Content-Length', reportResult.pdfBuffer.length);

      // Send the PDF
      res.send(reportResult.pdfBuffer);

      // console.log(`[REPORT_CONTROLLER] Report generated and sent for session: ${sessionId}`);

    } catch (error) {
      console.error('[REPORT_CONTROLLER] Error generating report:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error while generating report',
        details: error.message
      });
    }
  }

  /**
   * Check if a report exists for a session
   */
  async checkReportStatus(req, res) {
    try {
      const { sessionId } = req.params;
      const userId = req.user._id;

      const session = await ChatSession.findById(sessionId);

      if (!session || session.userId.toString() !== userId.toString()) {
        return res.status(404).json({
          success: false,
          error: 'Session not found or unauthorized'
        });
      }

      const userMessages = session.messages.filter(msg => msg.role === 'user');
      const assistantMessages = session.messages.filter(msg => msg.role === 'assistant');

      res.json({
        success: true,
        sessionId: session._id,
        reportAvailable: session.reportGenerated || false,
        reportGeneratedAt: session.reportGeneratedAt || null,
        hasFirstQuestion: userMessages.length > 0,
        hasFirstResponse: assistantMessages.length > 0,
        canGenerateReport: userMessages.length > 0 && assistantMessages.length > 0,
        agentType: session.agentType,
        sessionTitle: session.title
      });

    } catch (error) {
      console.error('[REPORT_CONTROLLER] Error checking report status:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to check report status'
      });
    }
  }

  /**
   * Get report metadata without downloading
   */
  async getReportMetadata(req, res) {
    try {
      const { sessionId } = req.params;
      const userId = req.user._id;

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
          error: 'No report generated for this session'
        });
      }

      res.json({
        success: true,
        reportMetadata: session.reportMetadata,
        generatedAt: session.reportGeneratedAt,
        sessionInfo: {
          id: session._id,
          title: session.title,
          agentType: session.agentType,
          messageCount: session.messages.length
        }
      });

    } catch (error) {
      console.error('[REPORT_CONTROLLER] Error getting report metadata:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to get report metadata'
      });
    }
  }

  /**
   * Get preview of report content (without generating PDF)
   */
  async getReportPreview(req, res) {
    try {
      const { sessionId } = req.params;
      const userId = req.user._id;

      const session = await ChatSession.findById(sessionId)
        .populate('context.currentFramework')
        .populate('messages.metadata.frameworkUsed');

      if (!session || session.userId.toString() !== userId.toString()) {
        return res.status(404).json({
          success: false,
          error: 'Session not found or unauthorized'
        });
      }

      // Check if report already exists and get preview from stored content
      if (session.reportGenerated) {
        const existingReportContent = await reportService.getReportContent(sessionId);
        
        if (existingReportContent) {
          return res.json({
            success: true,
            reportPreview: existingReportContent.reportContent,
            sessionInfo: {
              id: session._id,
              title: session.title,
              agentType: session.agentType
            },
            fromStoredReport: true,
            generatedAt: existingReportContent.metadata.generatedAt
          });
        }
      }

      // If no stored report, generate preview from scratch
      const userMessages = session.messages.filter(msg => msg.role === 'user');
      const assistantMessages = session.messages.filter(msg => msg.role === 'assistant');

      if (userMessages.length === 0 || assistantMessages.length === 0) {
        return res.status(400).json({
          success: false,
          error: 'Insufficient data to generate report preview'
        });
      }

      const firstUserMessage = userMessages[0];
      const firstAssistantMessage = assistantMessages[0];
      // Fetch the full user object
      const user = await User.findById(req.user._id).lean();
      if (!user) {
        return res.status(404).json({ success: false, error: 'User not found' });
      }
      // Extract user profile
      const userProfile = await ReportController.prototype.extractUserProfile(session, user, req);

      const reportParams = {
        userQuestion: firstUserMessage.content,
        userProfile: userProfile,
        agentType: session.agentType,
        agentResponse: firstAssistantMessage.content,
        framework: firstAssistantMessage.metadata?.frameworkUsed || session.context.currentFramework,
        userChart: session.context.userChart,
        rulesApplied: firstAssistantMessage.metadata?.rulesApplied || [],
        confidence: firstAssistantMessage.metadata?.confidence || 'medium',
        additionalChartData: firstAssistantMessage.metadata?.additionalChartData || {},
        sessionId: session._id
      };

      // Generate only the content structure (without PDF)
      const reportContent = await reportService.generateReportContent(reportParams);

      res.json({
        success: true,
        reportPreview: reportContent,
        sessionInfo: {
          id: session._id,
          title: session.title,
          agentType: session.agentType
        },
        fromStoredReport: false
      });

    } catch (error) {
      console.error('[REPORT_CONTROLLER] Error generating report preview:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to generate report preview'
      });
    }
  }

  /**
   * Extract user profile information from request body and user data
   */
  extractUserProfile(session, user, req) {
    // Prefer frontend-provided details
    const birthDate = req.body.birth_date || user.dateOfBirth || 'Not provided';
    const birthTime = req.body.birth_time || user.timeOfBirth || 'Not provided';
    const birthPlace = req.body.birth_place || user.placeOfBirth || 'Not provided';
    const gender = req.body.gender || user.gender || 'Not provided';

    return {
      name: user.name || user.email || 'Client',
      email: user.email,
      dateOfBirth: birthDate,
      timeOfBirth: birthTime,
      placeOfBirth: birthPlace,
      gender: gender
    };
  }

  /**
   * Delete report for a session (admin function)
   */
  async deleteReport(req, res) {
    try {
      const { sessionId } = req.params;
      const userId = req.user._id;

      const session = await ChatSession.findById(sessionId);

      if (!session || session.userId.toString() !== userId.toString()) {
        return res.status(404).json({
          success: false,
          error: 'Session not found or unauthorized'
        });
      }

      // Reset report flags in session
      session.reportGenerated = false;
      session.reportGeneratedAt = null;
      session.reportMetadata = null;
      await session.save();

      // Also delete the stored report from database
      try {
        await reportService.deleteStoredReport(sessionId);
        // console.log(`[REPORT_CONTROLLER] Stored report deleted for session: ${sessionId}`);
      } catch (error) {
        console.warn(`[REPORT_CONTROLLER] Failed to delete stored report: ${error.message}`);
      }

      res.json({
        success: true,
        message: 'Report data cleared successfully',
        sessionId: session._id
      });

    } catch (error) {
      console.error('[REPORT_CONTROLLER] Error deleting report:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to delete report'
      });
    }
  }

  /**
   * Get user's report history
   */
  async getUserReportHistory(req, res) {
    try {
      const userId = req.user._id;
      const { page = 1, limit = 10 } = req.query;
      const skip = (parseInt(page) - 1) * parseInt(limit);

      // Get reports from the Report model for better performance
      const [reports, totalCount] = await Promise.all([
        Report.find({
          userId,
          status: 'active'
        })
        .select('sessionId metadata generationParams createdAt')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
        
        Report.countDocuments({
          userId,
          status: 'active'
        })
      ]);

      // Get session details for each report
      const sessionIds = reports.map(report => report.sessionId);
      const sessions = await ChatSession.find({
        _id: { $in: sessionIds }
      })
      .select('_id title agentType messages')
      .lean();

      const sessionMap = sessions.reduce((map, session) => {
        map[session._id.toString()] = session;
        return map;
      }, {});

      const reportsHistory = reports.map(report => {
        const session = sessionMap[report.sessionId.toString()];
        return {
          sessionId: report.sessionId,
          title: session?.title || 'Unknown Session',
          agentType: session?.agentType || 'general',
          generatedAt: report.metadata?.generatedAt || report.createdAt,
          metadata: report.metadata,
          messageCount: session?.messages?.length || 0,
          firstQuestion: report.generationParams?.userQuestion?.substring(0, 100) + '...' || 'Question not available'
        };
      });

      res.json({
        success: true,
        reports: reportsHistory,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(totalCount / parseInt(limit)),
          totalCount,
          hasNext: skip + reports.length < totalCount,
          hasPrevious: parseInt(page) > 1
        }
      });

    } catch (error) {
      console.error('[REPORT_CONTROLLER] Error getting user report history:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to get report history'
      });
    }
  }

  /**
   * Get user's report statistics
   */
  async getReportStatistics(req, res) {
    try {
      const userId = req.user._id;

      const statistics = await reportService.getReportStatistics(userId);

      res.json({
        success: true,
        statistics
      });

    } catch (error) {
      console.error('[REPORT_CONTROLLER] Error getting report statistics:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to get report statistics'
      });
    }
  }
}

module.exports = new ReportController();