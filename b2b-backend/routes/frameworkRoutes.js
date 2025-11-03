const express = require('express');
const { 
  createFramework, 
  getFrameworks, 
  getFrameworkById, 
  getFrameworksByIds, // New import
  updateFramework, 
  deleteFramework 
} = require('../controllers/frameworkController');

const router = express.Router();

// Create a new framework
router.post('/', createFramework);

// Get all frameworks with filtering
router.get('/', getFrameworks);

// Get multiple frameworks by IDs (POST request with body containing IDs)
router.post('/by-ids', getFrameworksByIds);

// Get a specific framework by ID
router.get('/:id', getFrameworkById);

// Update a framework
router.put('/:id', updateFramework);

// Delete a framework
router.delete('/:id', deleteFramework);

// Update framework rule configuration (Plan C feature)
router.put('/:id/rule-config', async (req, res) => {
  try {
    const { id } = req.params;
    const { ruleConfiguration } = req.body;
    
    // Validate Plan C access
    const planRouterService = require('../services/planRouterService');
    const planInfo = await planRouterService.getPlanInfo(req.user?.id || 'default_user');
    
    if (planInfo.currentPlan !== 'C') {
      return res.status(403).json({
        success: false,
        message: 'Rule configuration is only available in Plan C'
      });
    }
    
    // Update the framework in database
    const AnalysisFramework = require('../models/AnalysisFramework');
    
    const updatedFramework = await AnalysisFramework.findByIdAndUpdate(
      id,
      { ruleConfiguration },
      { new: true, runValidators: true }
    );
    
    if (!updatedFramework) {
      return res.status(404).json({
        success: false,
        message: 'Framework not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Rule configuration updated successfully',
      framework: updatedFramework
    });
  } catch (error) {
    console.error('Error updating rule configuration:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update rule configuration',
      error: error.message
    });
  }
});

module.exports = router;