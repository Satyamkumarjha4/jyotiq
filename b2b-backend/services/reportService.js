
// services/reportService.js
const { getGeminiApiCustom } = require('./llmService');
const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');
const axios = require('axios'); // Add this import
const { Report } = require('../models');

class ReportService {
  constructor() {
    this.companyInfo = {
      name: "AstroRaag AI Solutions",
      tagline: "Professional Vedic Astrology Analysis",
      website: "https://astroraag.com/",
      email: "query@astroraag.com",
      logo: "../assets/astroRaag.png"
    };
  }

  /**
   * Generate a comprehensive astrology report for the first question
   * @param {Object} params - Report generation parameters
   * @returns {Promise<Object>} - Report data and PDF buffer
   */
  async generateReport(params) {
    const {
      userQuestion,
      userProfile,
      agentType,
      agentResponse,
      framework,
      userChart,
      rulesApplied,
      confidence,
      additionalChartData,
      sessionId,
      astroId, // Add this parameter
      latitude,
      longitude
    } = params;

    // console.log(`[REPORT_SERVICE] Generating report for session: ${sessionId}`);

    try {
      // Fetch chart data if astroId is provided
      let chartData = null;
      if (astroId) {
        chartData = await this.fetchChartData(astroId, latitude, longitude);
      } else {
        console.warn('[REPORT_SERVICE] No astroId provided, skipping chart data fetch');
      }

      // Generate report content using Gemini API
      const reportContent = await this.generateReportContent({
        userQuestion,
        userProfile,
        agentType,
        agentResponse,
        framework,
        userChart,
        rulesApplied,
        confidence,
        additionalChartData,
        chartData // Add chart data to content generation
      });

      // Generate PDF report
      const pdfBuffer = await this.generatePDFReport(reportContent, userProfile, chartData);

      // Store report metadata
      const reportMetadata = {
        sessionId,
        generatedAt: new Date(),
        reportType: agentType,
        confidence,
        frameworkUsed: framework?.title,
        rulesAppliedCount: rulesApplied?.length || 0,
        chartDataUsed: Object.keys(additionalChartData || {}).length,
        reportId: `RPT_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        hasChartData: !!chartData
      };

      // Save report to database for future retrieval
      await this.saveReport(params, reportContent, chartData, reportMetadata);

      return {
        success: true,
        reportContent,
        pdfBuffer,
        metadata: reportMetadata,
        chartData
      };

    } catch (error) {
      console.error('[REPORT_SERVICE] Error generating report:', error);
      throw new Error(`Report generation failed: ${error.message}`);
    }
  }

  /**
   * Save report to database for future retrieval
   */
  async saveReport(params, reportContent, chartData, metadata) {
    try {
      const reportData = {
        sessionId: params.sessionId,
        userId: params.userId || params.sessionId, // Fallback for backward compatibility
        reportContent,
        chartData,
        metadata,
        generationParams: {
          userQuestion: params.userQuestion,
          userProfile: params.userProfile,
          agentType: params.agentType,
          agentResponse: params.agentResponse,
          framework: params.framework,
          userChart: params.userChart,
          rulesApplied: params.rulesApplied,
          confidence: params.confidence,
          additionalChartData: params.additionalChartData,
          astroId: params.astroId,
          latitude: params.latitude,
          longitude: params.longitude
        }
      };

      // Use upsert to either create new or update existing
      await Report.findOneAndUpdate(
        { sessionId: params.sessionId },
        reportData,
        { upsert: true, new: true }
      );

      // console.log(`[REPORT_SERVICE] Report saved to database for session: ${params.sessionId}`);
    } catch (error) {
      console.error('[REPORT_SERVICE] Error saving report to database:', error);
      // Don't throw error as this is not critical for report generation
    }
  }

  /**
   * Retrieve existing report from database
   */
  async getExistingReport(sessionId) {
    try {
      const report = await Report.findOne({ 
        sessionId, 
        status: 'active' 
      }).lean();

      if (report) {
        // console.log(`[REPORT_SERVICE] Found existing report for session: ${sessionId}`);
        return report;
      }
      return null;
    } catch (error) {
      console.error('[REPORT_SERVICE] Error retrieving existing report:', error);
      return null;
    }
  }

  /**
   * Generate PDF from existing report content
   */
  async generatePDFFromExistingReport(existingReport, userProfile) {
    try {
      // console.log('[REPORT_SERVICE] Generating PDF from existing report content');
      
      const pdfBuffer = await this.generatePDFReport(
        existingReport.reportContent, 
        userProfile, 
        existingReport.chartData
      );

      return pdfBuffer;
    } catch (error) {
      console.error('[REPORT_SERVICE] Error generating PDF from existing report:', error);
      throw new Error(`PDF generation from existing report failed: ${error.message}`);
    }
  }

  /**
   * Delete stored report from database
   */
  async deleteStoredReport(sessionId) {
    try {
      const result = await Report.findOneAndUpdate(
        { sessionId },
        { status: 'deleted' },
        { new: true }
      );

      if (result) {
        // console.log(`[REPORT_SERVICE] Report marked as deleted for session: ${sessionId}`);
        return true;
      }
      return false;
    } catch (error) {
      console.error('[REPORT_SERVICE] Error deleting stored report:', error);
      throw error;
    }
  }

  /**
   * Regenerate report using stored parameters
   */
  async regenerateReport(sessionId) {
    try {
      const existingReport = await Report.findOne({ 
        sessionId, 
        status: 'active' 
      }).lean();

      if (!existingReport) {
        throw new Error('No existing report found for regeneration');
      }

      // console.log(`[REPORT_SERVICE] Regenerating report for session: ${sessionId}`);

      // Use stored parameters to regenerate
      const reportParams = {
        ...existingReport.generationParams,
        sessionId,
        userId: existingReport.userId
      };

      // Fetch fresh chart data if available
      if (reportParams.astroId) {
        reportParams.chartData = await this.fetchChartData(
          reportParams.astroId, 
          reportParams.latitude, 
          reportParams.longitude
        );
      }

      // Generate fresh report content
      const reportContent = await this.generateReportContent({
        userQuestion: reportParams.userQuestion,
        userProfile: reportParams.userProfile,
        agentType: reportParams.agentType,
        agentResponse: reportParams.agentResponse,
        framework: reportParams.framework,
        userChart: reportParams.userChart,
        rulesApplied: reportParams.rulesApplied,
        confidence: reportParams.confidence,
        additionalChartData: reportParams.additionalChartData,
        chartData: reportParams.chartData
      });

      // Generate PDF
      const pdfBuffer = await this.generatePDFReport(
        reportContent, 
        reportParams.userProfile, 
        reportParams.chartData
      );

      // Update stored report with new content
      const updatedMetadata = {
        ...existingReport.metadata,
        generatedAt: new Date(),
        reportId: `RPT_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      };

      await Report.findOneAndUpdate(
        { sessionId },
        {
          reportContent,
          chartData: reportParams.chartData,
          metadata: updatedMetadata,
          updatedAt: new Date()
        }
      );

      return {
        success: true,
        reportContent,
        pdfBuffer,
        metadata: updatedMetadata,
        chartData: reportParams.chartData
      };

    } catch (error) {
      console.error('[REPORT_SERVICE] Error regenerating report:', error);
      throw new Error(`Report regeneration failed: ${error.message}`);
    }
  }

  /**
   * Fetch chart data from the API endpoints
   */
  async fetchChartData(astroId, latitude, longitude) {
    try {
      // console.log(`[REPORT_SERVICE] Fetching chart data for ID: ${astroId}`);
      
      const baseUrl = 'https://app.astroraag.com/api';
      
      // Prepare requests
      const requests = [
        axios.post(`${baseUrl}/birth-chart`, {
          id: astroId,
          language: "english"
        }),
        axios.post(`${baseUrl}/dasha-data`, {
          id: astroId,
          language: "english"
        })
      ];

      // Add transit data request if coordinates are available
      if (latitude && longitude) {
        requests.push(
          axios.post(`${baseUrl}/transit-data`, {
            id: astroId,
            latitude: parseFloat(latitude),
            longitude: parseFloat(longitude),
            language: "english"
          })
        );
      }

      // Execute all requests
      const responses = await Promise.allSettled(requests);
      
      const chartData = {
        birthChart: null,
        dashaData: null,
        transitData: null,
        fetchErrors: []
      };

      // Process birth chart data
      if (responses[0].status === 'fulfilled') {
        chartData.birthChart = responses[0].value.data;
      } else {
        chartData.fetchErrors.push('Birth chart data unavailable');
        console.warn('[REPORT_SERVICE] Birth chart fetch failed:', responses[0].reason?.message);
      }

      // Process dasha data
      if (responses[1].status === 'fulfilled') {
        chartData.dashaData = responses[1].value.data;
      } else {
        chartData.fetchErrors.push('Dasha data unavailable');
        console.warn('[REPORT_SERVICE] Dasha data fetch failed:', responses[1].reason?.message);
      }

      // Process transit data (if requested)
      if (responses[2]) {
        if (responses[2].status === 'fulfilled') {
          chartData.transitData = responses[2].value.data;
        } else {
          chartData.fetchErrors.push('Transit data unavailable');
          console.warn('[REPORT_SERVICE] Transit data fetch failed:', responses[2].reason?.message);
        }
      }

      // console.log(`[REPORT_SERVICE] Chart data fetched successfully. Errors: ${chartData.fetchErrors.length}`);
      return chartData;

    } catch (error) {
      console.error('[REPORT_SERVICE] Error fetching chart data:', error);
      return {
        birthChart: null,
        dashaData: null,
        transitData: null,
        fetchErrors: ['Failed to fetch chart data']
      };
    }
  }

  /**
   * Get report content without generating PDF (for preview)
   */
  async getReportContent(sessionId) {
    try {
      const existingReport = await this.getExistingReport(sessionId);
      
      if (!existingReport) {
        return null;
      }

      return {
        success: true,
        reportContent: existingReport.reportContent,
        metadata: existingReport.metadata,
        chartData: existingReport.chartData
      };
    } catch (error) {
      console.error('[REPORT_SERVICE] Error getting report content:', error);
      return null;
    }
  }

  /**
   * Get report statistics for a user
   */
  async getReportStatistics(userId) {
    try {
      const stats = await Report.aggregate([
        { $match: { userId: userId, status: 'active' } },
        {
          $group: {
            _id: null,
            totalReports: { $sum: 1 },
            totalChartDataUsed: { $sum: { $cond: [{ $eq: ['$metadata.hasChartData', true] }, 1, 0] } },
            averageConfidence: { $avg: { $cond: [{ $eq: ['$metadata.confidence', 'high'] }, 1, { $cond: [{ $eq: ['$metadata.confidence', 'medium'] }, 0.5, 0] }] } },
            reportsByType: {
              $push: {
                type: '$metadata.reportType',
                confidence: '$metadata.confidence',
                hasChartData: '$metadata.hasChartData'
              }
            }
          }
        }
      ]);

      if (stats.length === 0) {
        return {
          totalReports: 0,
          totalChartDataUsed: 0,
          averageConfidence: 0,
          reportsByType: {}
        };
      }

      const stat = stats[0];
      const reportsByType = stat.reportsByType.reduce((acc, report) => {
        acc[report.type] = (acc[report.type] || 0) + 1;
        return acc;
      }, {});

      return {
        totalReports: stat.totalReports,
        totalChartDataUsed: stat.totalChartDataUsed,
        averageConfidence: Math.round(stat.averageConfidence * 100) / 100,
        reportsByType
      };
    } catch (error) {
      console.error('[REPORT_SERVICE] Error getting report statistics:', error);
      throw error;
    }
  }

  /**
   * Generate structured report content using Gemini API
   */
  async generateReportContent(params) {
    const {
      userQuestion,
      userProfile,
      agentType,
      agentResponse,
      framework,
      userChart,
      rulesApplied,
      confidence,
      additionalChartData,
      chartData
    } = params;

    const reportPrompt = this.buildReportGenerationPrompt({
      userQuestion,
      userProfile,
      agentType,
      agentResponse,
      framework,
      userChart,
      rulesApplied,
      confidence,
      additionalChartData,
      chartData
    });

    // console.log('[REPORT_SERVICE] Calling Gemini API for report content generation');

    const reportData = await getGeminiApiCustom()(reportPrompt, {
      temperature: 0.3,
      maxOutputTokens: 4000,
      responseType: 'json'
    });

    return this.validateAndEnhanceReportContent(reportData);
  }

  /**
   * Build comprehensive report generation prompt
   */
  buildReportGenerationPrompt(params) {
    const {
      userQuestion,
      userProfile,
      agentType,
      agentResponse,
      framework,
      userChart,
      rulesApplied,
      confidence,
      additionalChartData,
      chartData
    } = params;

    // Add chart data section to the prompt
    let chartDataSection = '';
    if (chartData) {
      chartDataSection = `
CURRENT CHART DATA AVAILABLE:
Ascendant: ${chartData.birthChart?.ascendant?.sign || 'Not available'} (${chartData.birthChart?.ascendant?.position || 'N/A'}°)
Current Dasha: ${chartData.dashaData?.current_dasha?.mahadasha || 'Not available'} - ${chartData.dashaData?.current_dasha?.antardasha || 'Not available'}
Key Transits: ${chartData.transitData?.transit_table?.slice(0, 3).map(t => `${t.Planet} in ${t.Zodiac_Sign}`).join(', ') || 'Not available'}
`;
    }

    return `You are an expert astrology report writer creating a comprehensive consultation report. Generate a structured, professional report based on the astrological analysis performed.

USER PROFILE:
Name: ${userProfile?.name || 'Client'}
Date of Birth: ${userProfile?.dateOfBirth || 'Not provided'}
Time of Birth: ${userProfile?.timeOfBirth || 'Not provided'}
Place of Birth: ${userProfile?.placeOfBirth || 'Not provided'}

CONSULTATION DETAILS:
Original Question: "${userQuestion}"
Consultation Type: ${agentType} astrology
Framework Used: ${framework?.title || 'General Analysis'}
Analysis Confidence: ${confidence}
Charts Analyzed: ${Object.keys(additionalChartData || {}).join(', ') || 'Birth Chart'}

${chartDataSection}

ASTROLOGICAL ANALYSIS PERFORMED:
Agent Response: ${agentResponse}

FRAMEWORK METHODOLOGY:
${framework?.description || 'Comprehensive Vedic astrology analysis'}

CHART DATA AVAILABLE:
${JSON.stringify(userChart || {}, null, 2)}

RULES APPLIED:
${rulesApplied?.length || 0} astrological rules were applied during analysis

Generate a comprehensive report in JSON format with the following structure:
{
  "reportSummary": {
    "consultationType": "${agentType} Astrology Consultation",
    "analysisDate": "current_date",
    "confidenceLevel": "${confidence}",
    "chartsAnalyzed": "list_of_charts",
    "keyFindings": "3-4 sentence summary of main findings"
  },
  "clientProfile": {
    "basicDetails": "formatted client details",
    "astrological_significance": "brief note about birth details significance"
  },
  "originalQuery": {
    "question": "${userQuestion}",
    "questionCategory": "categorize the question type",
    "astrologicalContext": "why this question is significant astrologically"
  },
  "detailedAnalysis": {
    "primaryFindings": [
      "finding 1 with astrological reasoning",
      "finding 2 with astrological reasoning",
      "finding 3 with astrological reasoning"
    ],
    "chartInsights": {
      "ascendant": "analysis of ascendant if available",
      "planetaryInfluences": "key planetary influences observed",
      "houseAnalysis": "relevant house analysis",
      "dashaInsights": "current dasha period insights if available"
    },
    "strengths": [
      "strength 1 with astrological basis",
      "strength 2 with astrological basis"
    ],
    "challenges": [
      "challenge 1 with astrological explanation",
      "challenge 2 with astrological explanation"
    ]
  },
  "remediesAndRecommendations": {
    "immediateActions": [
      "action 1 with reasoning",
      "action 2 with reasoning"
    ],
    "gemstoneRecommendations": [
      "gemstone recommendations if applicable"
    ],
    "mantras": [
      "relevant mantras if applicable"
    ],
    "lifestyleChanges": [
      "lifestyle recommendations"
    ],
    "timingConsiderations": [
      "timing advice if relevant"
    ]
  },
  "methodologyTransparency": {
    "frameworkUsed": "${framework?.title || 'Vedic Astrology Principles'}",
    "analysisApproach": "brief explanation of analysis methodology",
    "dataSourcesUsed": "what charts and data were consulted",
    "limitationsAndDisclaimer": "any limitations of the analysis"
  },
  "followUpGuidance": {
    "additionalQuestions": [
      "suggested follow-up question 1",
      "suggested follow-up question 2"
    ],
    "monitoringAdvice": "what to observe going forward",
    "nextConsultationTiming": "when to consider next consultation"
  },
  "professionalNotes": {
    "astrologerInsights": "additional professional insights",
    "confidenceFactors": "why this confidence level was assigned",
    "uniqueAspects": "any unique aspects of this chart or question"
  }
}

Ensure the report is:
1. Professional and comprehensive
2. Educational for the client
3. Actionable with clear recommendations
4. Transparent about methodology
5. Respectful of Vedic astrology traditions
6. Appropriate for the specific question asked
7. Realistic about what astrology can and cannot predict

Maintain a warm, professional tone throughout while being informative and practical.`;
  }

  /**
   * Validate and enhance the generated report content
   */
  validateAndEnhanceReportContent(reportData) {
    // console.log('[REPORT_SERVICE] Validating and enhancing report content');

    // Ensure all required sections are present
    const requiredSections = [
      'reportSummary',
      'clientProfile', 
      'originalQuery',
      'detailedAnalysis',
      'remediesAndRecommendations',
      'methodologyTransparency'
    ];

    requiredSections.forEach(section => {
      if (!reportData[section]) {
        reportData[section] = this.getDefaultSectionContent(section);
      }
    });

    // Add timestamp and report ID
    reportData.metadata = {
      generatedAt: new Date().toISOString(),
      reportVersion: '1.0',
      disclaimer: 'This report is for guidance purposes only. Astrology should not replace professional medical, legal, or financial advice.'
    };

    return reportData;
  }

  /**
   * Generate PDF report from structured content
   */
  async generatePDFReport(reportContent, userProfile, chartData) {
    return new Promise((resolve, reject) => {
      try {
        // console.log('[REPORT_SERVICE] Generating PDF report');

        const doc = new PDFDocument({
          size: 'A4',
          margins: { top: 50, bottom: 50, left: 50, right: 50 }
        });

        const buffers = [];
        doc.on('data', buffers.push.bind(buffers));
        doc.on('end', () => {
          const pdfBuffer = Buffer.concat(buffers);
          resolve(pdfBuffer);
        });

        // Add content to PDF
        this.addPDFHeader(doc);
        this.addClientInfo(doc, reportContent.clientProfile, userProfile);
        
        // Add new chart data section
        if (chartData) {
          this.addChartDataSection(doc, chartData);
        }
        
        this.addReportSummary(doc, reportContent.reportSummary);
        this.addOriginalQuery(doc, reportContent.originalQuery);
        this.addDetailedAnalysis(doc, reportContent.detailedAnalysis);
        this.addRemediesSection(doc, reportContent.remediesAndRecommendations);
        this.addMethodologySection(doc, reportContent.methodologyTransparency);
        this.addFollowUpGuidance(doc, reportContent.followUpGuidance);
        this.addProfessionalNotes(doc, reportContent.professionalNotes);
        this.addDisclaimer(doc, reportContent.metadata);
        this.addFooter(doc);

        doc.end();
      } catch (error) {
        reject(error);
      }
    });
  }

  /**
   * Add PDF header with company branding and logo
   */
  addPDFHeader(doc) {
    // Company header
    doc.fillColor('#6366f1')
       .fontSize(24)
       .font('Helvetica-Bold')
       .text(this.companyInfo.name, 50, 50, { continued: true });

    // Add logo on the right
    const logoPath = path.join(__dirname, this.companyInfo.logo);
    if (fs.existsSync(logoPath)) {
      doc.image(logoPath, 400, 40, { width: 120, align: 'right' });
    }

    doc.fillColor('#666666')
       .fontSize(12)
       .font('Helvetica')
       .text(this.companyInfo.tagline, 50, 80);

    // Add decorative line
    doc.moveTo(50, 100)
       .lineTo(545, 100)
       .strokeColor('#6366f1')
       .lineWidth(2)
       .stroke();

    // Report title
    doc.fillColor('#333333')
       .fontSize(20)
       .font('Helvetica-Bold')
       .text('Astrological Consultation Report', 50, 120);

    doc.moveDown(2);
  }

  /**
   * Add client information section
   */
  addClientInfo(doc, clientProfile, userProfile) {
    doc.addPage();
    
    this.addSectionHeader(doc, 'Client Information');
    
    doc.fontSize(12)
       .font('Helvetica')
       .fillColor('#333333');

    const clientInfo = [
      `Name: ${userProfile?.name || 'Client'}`,
      `Date of Birth: ${userProfile?.dateOfBirth || 'Not provided'}`,
      `Time of Birth: ${userProfile?.timeOfBirth || 'Not provided'}`,
      `Place of Birth: ${userProfile?.placeOfBirth || 'Not provided'}`,
      `Report Generated: ${new Date().toLocaleDateString()}`
    ];

    clientInfo.forEach((info, index) => {
      doc.text(info, 50, doc.y + (index > 0 ? 20 : 0));
    });

    if (clientProfile?.astrological_significance) {
      doc.moveDown()
         .fontSize(10)
         .fillColor('#666666')
         .text(clientProfile.astrological_significance, 50, doc.y, {
           width: 495,
           align: 'justify'
         });
    }

    doc.moveDown(2);
  }

  /**
   * Add chart data section to PDF
   */
  addChartDataSection(doc, chartData) {
    this.addSectionHeader(doc, 'Astrological Chart Summary');
    
    doc.fontSize(12)
       .font('Helvetica')
       .fillColor('#333333');

    // Birth Chart Information
    if (chartData.birthChart?.ascendant) {
      const ascendant = chartData.birthChart.ascendant;
      doc.text('Ascendant (Rising Sign):', 50, doc.y + 15);
      doc.fontSize(11)
         .text(`${ascendant.sign} at ${ascendant.position}°`, 180, doc.y);
    }

    // Current Dasha Information
    if (chartData.dashaData?.current_dasha) {
      const dasha = chartData.dashaData.current_dasha;
      doc.fontSize(12)
         .text('Current Dasha Period:', 50, doc.y + 15);
      doc.fontSize(11)
         .text(`${dasha.mahadasha} - ${dasha.antardasha}`, 180, doc.y);
      
      if (dasha.start_date && dasha.end_date) {
        doc.text(`Period: ${dasha.start_date} to ${dasha.end_date}`, 180, doc.y + 12);
      }
    }

    // Key Transit Information
    if (chartData.transitData?.transit_table && chartData.transitData.transit_table.length > 0) {
      doc.fontSize(12)
         .text('Current Key Transits:', 50, doc.y + 20);
      
      // Show first 4 planets
      const keyPlanets = chartData.transitData.transit_table.slice(0, 4);
      keyPlanets.forEach((transit, index) => {
        doc.fontSize(10)
           .text(`${transit.Planet}: ${transit.Zodiac_Sign} (${transit.Nakshatra})`, 70, doc.y + 12);
      });
    }

    // Show any fetch errors (if data couldn't be retrieved)
    if (chartData.fetchErrors && chartData.fetchErrors.length > 0) {
      doc.fontSize(10)
         .fillColor('#999999')
         .text('Note: Some chart data may not be available at the time of report generation.', 50, doc.y + 15);
    }

    doc.moveDown(2);
  }

  /**
   * Add report summary section
   */
  addReportSummary(doc, reportSummary) {
    this.addSectionHeader(doc, 'Report Summary');
    
    doc.fontSize(12)
       .font('Helvetica')
       .fillColor('#333333');

    if (reportSummary?.keyFindings) {
      doc.text('Key Findings:', 50, doc.y);
      doc.moveDown(0.5)
         .fontSize(11)
         .text(reportSummary.keyFindings, 50, doc.y, {
           width: 495,
           align: 'justify'
         });
    }

    // Summary details in a table-like format
    const summaryDetails = [
      ['Consultation Type:', reportSummary?.consultationType || 'General'],
      ['Analysis Date:', new Date().toLocaleDateString()],
      ['Confidence Level:', reportSummary?.confidenceLevel || 'Medium'],
      ['Charts Analyzed:', reportSummary?.chartsAnalyzed || 'Birth Chart']
    ];

    doc.moveDown();
    summaryDetails.forEach(([label, value]) => {
      doc.fontSize(11)
         .font('Helvetica-Bold')
         .text(label, 50, doc.y + 15)
         .font('Helvetica')
         .text(value, 180, doc.y);
    });

    doc.moveDown(2);
  }

  /**
   * Add original query section
   */
  addOriginalQuery(doc, originalQuery) {
    this.addSectionHeader(doc, 'Your Question');
    
    doc.fontSize(12)
       .font('Helvetica-Bold')
       .fillColor('#6366f1')
       .text('"' + (originalQuery?.question || 'No question recorded') + '"', 50, doc.y, {
         width: 495,
         align: 'left'
       });

    if (originalQuery?.astrologicalContext) {
      doc.moveDown()
         .fontSize(11)
         .font('Helvetica')
         .fillColor('#333333')
         .text('Astrological Context:', 50, doc.y);
      
      doc.moveDown(0.5)
         .text(originalQuery.astrologicalContext, 50, doc.y, {
           width: 495,
           align: 'justify'
         });
    }

    doc.moveDown(2);
  }

  /**
   * Add detailed analysis section
   */
  addDetailedAnalysis(doc, detailedAnalysis) {
    this.addSectionHeader(doc, 'Detailed Analysis');

    // Primary Findings
    if (detailedAnalysis?.primaryFindings) {
      doc.fontSize(14)
         .font('Helvetica-Bold')
         .fillColor('#333333')
         .text('Primary Findings', 50, doc.y);

      doc.moveDown();
      detailedAnalysis.primaryFindings.forEach((finding, index) => {
        doc.fontSize(11)
           .font('Helvetica')
           .text(`${index + 1}. ${finding}`, 70, doc.y + 10, {
             width: 475,
             align: 'justify'
           });
      });
    }

    // Chart Insights
    if (detailedAnalysis?.chartInsights) {
      doc.moveDown()
         .fontSize(14)
         .font('Helvetica-Bold')
         .text('Chart Insights', 50, doc.y);

      const insights = detailedAnalysis.chartInsights;
      Object.entries(insights).forEach(([key, value]) => {
        if (value) {
          doc.moveDown(0.5)
             .fontSize(12)
             .font('Helvetica-Bold')
             .text(this.formatLabel(key) + ':', 70, doc.y);
          
          doc.moveDown(0.3)
             .fontSize(11)
             .font('Helvetica')
             .text(value, 70, doc.y, {
               width: 475,
               align: 'justify'
             });
        }
      });
    }

    // Strengths and Challenges
    this.addStrengthsChallenges(doc, detailedAnalysis);

    doc.moveDown(2);
  }

  /**
   * Add strengths and challenges subsection
   */
  addStrengthsChallenges(doc, detailedAnalysis) {
    if (detailedAnalysis?.strengths || detailedAnalysis?.challenges) {
      doc.moveDown()
         .fontSize(14)
         .font('Helvetica-Bold')
         .text('Strengths & Challenges', 50, doc.y);

      // Strengths
      if (detailedAnalysis.strengths) {
        doc.moveDown()
           .fontSize(12)
           .font('Helvetica-Bold')
           .fillColor('#10b981')
           .text('✓ Strengths:', 70, doc.y);

        doc.fillColor('#333333');
        detailedAnalysis.strengths.forEach(strength => {
          doc.moveDown(0.3)
             .fontSize(11)
             .font('Helvetica')
             .text(`• ${strength}`, 90, doc.y, {
               width: 455,
               align: 'justify'
             });
        });
      }

      // Challenges
      if (detailedAnalysis.challenges) {
        doc.moveDown()
           .fontSize(12)
           .font('Helvetica-Bold')
           .fillColor('#ef4444')
           .text('⚠ Areas for Attention:', 70, doc.y);

        doc.fillColor('#333333');
        detailedAnalysis.challenges.forEach(challenge => {
          doc.moveDown(0.3)
             .fontSize(11)
             .font('Helvetica')
             .text(`• ${challenge}`, 90, doc.y, {
               width: 455,
               align: 'justify'
             });
        });
      }
    }
  }

  /**
   * Add remedies and recommendations section
   */
  addRemediesSection(doc, remedies) {
    this.addSectionHeader(doc, 'Remedies & Recommendations');

    const remedyCategories = [
      { key: 'immediateActions', title: 'Immediate Actions', icon: '🎯' },
      { key: 'gemstoneRecommendations', title: 'Gemstone Recommendations', icon: '💎' },
      { key: 'mantras', title: 'Recommended Mantras', icon: '🕉️' },
      { key: 'lifestyleChanges', title: 'Lifestyle Adjustments', icon: '🌟' },
      { key: 'timingConsiderations', title: 'Timing Considerations', icon: '⏰' }
    ];

    remedyCategories.forEach(category => {
      if (remedies?.[category.key] && remedies[category.key].length > 0) {
        doc.fontSize(12)
           .font('Helvetica-Bold')
           .fillColor('#6366f1')
           .text(`${category.icon} ${category.title}`, 50, doc.y + 15);

        doc.fillColor('#333333');
        remedies[category.key].forEach(item => {
          doc.moveDown(0.3)
             .fontSize(11)
             .font('Helvetica')
             .text(`• ${item}`, 70, doc.y, {
               width: 475,
               align: 'justify'
             });
        });
        doc.moveDown();
      }
    });

    doc.moveDown(2);
  }

  /**
   * Add methodology transparency section
   */
  addMethodologySection(doc, methodology) {
    this.addSectionHeader(doc, 'Analysis Methodology');

    if (methodology?.frameworkUsed) {
      doc.fontSize(12)
         .font('Helvetica-Bold')
         .text('Framework Used:', 50, doc.y);
      
      doc.moveDown(0.3)
         .fontSize(11)
         .font('Helvetica')
         .text(methodology.frameworkUsed, 50, doc.y);
    }

    if (methodology?.analysisApproach) {
      doc.moveDown()
         .fontSize(12)
         .font('Helvetica-Bold')
         .text('Analysis Approach:', 50, doc.y);
      
      doc.moveDown(0.3)
         .fontSize(11)
         .font('Helvetica')
         .text(methodology.analysisApproach, 50, doc.y, {
           width: 495,
           align: 'justify'
         });
    }

    if (methodology?.dataSourcesUsed) {
      doc.moveDown()
         .fontSize(12)
         .font('Helvetica-Bold')
         .text('Data Sources:', 50, doc.y);
      
      doc.moveDown(0.3)
         .fontSize(11)
         .font('Helvetica')
         .text(methodology.dataSourcesUsed, 50, doc.y, {
           width: 495,
           align: 'justify'
         });
    }

    doc.moveDown(2);
  }

  /**
   * Add follow-up guidance section
   */
  addFollowUpGuidance(doc, followUp) {
    if (followUp) {
      this.addSectionHeader(doc, 'Follow-up Guidance');

      if (followUp.additionalQuestions) {
        doc.fontSize(12)
           .font('Helvetica-Bold')
           .text('Suggested Questions for Next Consultation:', 50, doc.y);

        followUp.additionalQuestions.forEach(question => {
          doc.moveDown(0.3)
             .fontSize(11)
             .font('Helvetica')
             .text(`• ${question}`, 70, doc.y, {
               width: 475,
               align: 'justify'
             });
        });
      }

      if (followUp.monitoringAdvice) {
        doc.moveDown()
           .fontSize(12)
           .font('Helvetica-Bold')
           .text('What to Monitor:', 50, doc.y);
        
        doc.moveDown(0.3)
           .fontSize(11)
           .font('Helvetica')
           .text(followUp.monitoringAdvice, 50, doc.y, {
             width: 495,
             align: 'justify'
           });
      }

      doc.moveDown(2);
    }
  }

  /**
   * Add professional notes section
   */
  addProfessionalNotes(doc, professionalNotes) {
    if (professionalNotes) {
      this.addSectionHeader(doc, 'Professional Notes');

      Object.entries(professionalNotes).forEach(([key, value]) => {
        if (value) {
          doc.fontSize(12)
             .font('Helvetica-Bold')
             .text(this.formatLabel(key) + ':', 50, doc.y + 10);
          
          doc.moveDown(0.3)
             .fontSize(11)
             .font('Helvetica')
             .text(value, 50, doc.y, {
               width: 495,
               align: 'justify'
             });
        }
      });

      doc.moveDown(2);
    }
  }

  /**
   * Add disclaimer section
   */
  addDisclaimer(doc, metadata) {
    this.addSectionHeader(doc, 'Important Disclaimer');

    const disclaimer = metadata?.disclaimer || 
      'This astrological consultation is provided for guidance and educational purposes only. ' +
      'Astrology should not be used as a substitute for professional medical, legal, financial, ' +
      'or psychological advice. The insights provided are based on traditional Vedic astrology ' +
      'principles and should be considered as one factor among many in making life decisions.';

    doc.fontSize(10)
       .font('Helvetica')
       .fillColor('#666666')
       .text(disclaimer, 50, doc.y, {
         width: 495,
         align: 'justify'
       });

    doc.moveDown(2);
  }

  /**
   * Add footer with company information
   */
  addFooter(doc) {
    doc.fontSize(10)
       .font('Helvetica')
       .fillColor('#666666')
       .text(`Generated by ${this.companyInfo.name}`, 50, doc.page.height - 100);
    
    doc.text(`${this.companyInfo.website} | ${this.companyInfo.email}`, 50, doc.y + 10);
    
    doc.text(`Report ID: RPT_${Date.now()}`, 50, doc.y + 10);
  }

  /**
   * Helper method to add section headers
   */
  addSectionHeader(doc, title) {
    doc.fontSize(16)
       .font('Helvetica-Bold')
       .fillColor('#6366f1')
       .text(title, 50, doc.y + 20);

    // Add underline
    const textWidth = doc.widthOfString(title);
    doc.moveTo(50, doc.y + 5)
       .lineTo(50 + textWidth, doc.y + 5)
       .strokeColor('#6366f1')
       .lineWidth(1)
       .stroke();

    doc.moveDown();
  }

  /**
   * Helper method to format labels
   */
  formatLabel(key) {
    return key.replace(/([A-Z])/g, ' $1')
              .replace(/^./, str => str.toUpperCase())
              .trim();
  }

  /**
   * Get default content for missing sections
   */
  getDefaultSectionContent(section) {
    const defaults = {
      reportSummary: {
        consultationType: 'General Astrology Consultation',
        analysisDate: new Date().toLocaleDateString(),
        confidenceLevel: 'Medium',
        chartsAnalyzed: 'Birth Chart',
        keyFindings: 'Analysis completed successfully.'
      },
      clientProfile: {
        basicDetails: 'Client information provided',
        astrological_significance: 'Chart details used for analysis'
      },
      originalQuery: {
        question: 'Astrological consultation requested',
        questionCategory: 'General inquiry',
        astrologicalContext: 'Question addressed through Vedic astrology principles'
      },
      detailedAnalysis: {
        primaryFindings: ['Analysis completed'],
        chartInsights: { general: 'Chart reviewed successfully' },
        strengths: ['Positive planetary influences noted'],
        challenges: ['Areas for attention identified']
      },
      remediesAndRecommendations: {
        immediateActions: ['Continue following Vedic principles'],
        lifestyleChanges: ['Maintain positive outlook']
      },
      methodologyTransparency: {
        frameworkUsed: 'Traditional Vedic Astrology',
        analysisApproach: 'Comprehensive chart analysis performed',
        dataSourcesUsed: 'Birth chart and planetary positions',
        limitationsAndDisclaimer: 'Analysis based on available birth data'
      }
    };

    return defaults[section] || {};
  }
}

module.exports = new ReportService();