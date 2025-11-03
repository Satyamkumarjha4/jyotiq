const express = require('express');
const router = express.Router();
const validationController = require('../controllers/validationController');
const auth = require('../middleware/auth');
const adminAuth = require('../middleware/adminAuth');

/**
 * Validation Module API Routes
 */

// Dataset management routes
router.post('/datasets', auth, validationController.createDataset);
router.get('/datasets', auth, validationController.listDatasets);
router.get('/datasets/:id', auth, validationController.getDataset);
router.post('/datasets/:id/cases', auth, validationController.addCaseToDataset);
router.get('/datasets/:id/cases', auth, validationController.listDatasetCases);
router.delete('/datasets/:id', auth, adminAuth, validationController.deleteDataset);

// Validation execution routes
router.post('/datasets/:id/validate', auth, validationController.validateDataset);
router.get('/datasets/:id/metrics', auth, validationController.getDatasetMetrics);

// Rule validation and feedback routes
router.post('/rules/:id/verify', auth, validationController.verifyRule);
router.post('/rules/:id/feedback', auth, validationController.addRuleFeedback);
router.get('/rules/:id/feedback', auth, validationController.getRuleFeedbackHistory);

// Prediction validation routes
router.post('/predictions/validate', auth, validationController.validatePrediction);
router.get('/metrics', auth, adminAuth, validationController.getSystemMetrics);

// Blacklist management routes
router.post('/blacklist', auth, adminAuth, validationController.addBlacklistRule);
router.get('/blacklist', auth, validationController.listBlacklistRules);
router.delete('/blacklist/:id', auth, adminAuth, validationController.removeBlacklistRule);

module.exports = router;