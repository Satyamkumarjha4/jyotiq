const express = require('express');
const { 
  submitRawInput, 
  getRawInputStatus, 
  getProcessingHistory // New import
} = require('../controllers/rawInputController');

const router = express.Router();

// Submit raw astrological text for processing
router.post('/', submitRawInput);

// Get processing history of all raw inputs
router.get('/history', getProcessingHistory);

// Get processing status of a raw input
router.get('/:id/status', getRawInputStatus);

module.exports = router;