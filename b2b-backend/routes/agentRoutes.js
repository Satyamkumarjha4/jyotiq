
const express = require('express');
const router = express.Router();
const agentService = require('../services/agentService');
const { authenticate } = require('../middleware/auth');
const Agent = require('../models/Agent');
const AnalysisFramework = require('../models/AnalysisFramework');

// Get all available agents for frontend
router.get('/available', async (req, res) => {
  try {
    const includeFrameworks = req.query.includeFrameworks === 'true';
    const agents = await Agent.getAvailableAgents(includeFrameworks);
    res.json({ success: true, agents });
  } catch (error) {
    console.error('Error fetching available agents:', error);
    res.status(500).json({ error: error.message });
  }
});
// List all frameworks (for admin UI)
router.get('/frameworks/all', authenticate, async (req, res) => {
  try {
    const frameworks = await AnalysisFramework.find({}, 'title category description mainQuestionAddressed complexityLevel');
    res.json({ success: true, frameworks });
  } catch (error) {
    console.error('Error fetching frameworks:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get frameworks filtered by agent assignment status
router.get('/frameworks/by-assignment', authenticate, async (req, res) => {
  try {
    const { agentId, assignmentStatus } = req.query; // assignmentStatus: 'assigned', 'unassigned', 'all'
    
    let frameworks;
    
    if (assignmentStatus === 'unassigned') {
      // Get frameworks that are not assigned to any agent
      const assignedFrameworkIds = await Agent.distinct('assignedFrameworks');
      frameworks = await AnalysisFramework.find({
        _id: { $nin: assignedFrameworkIds }
      }, 'title category description mainQuestionAddressed complexityLevel');
    } else if (agentId && assignmentStatus === 'assigned') {
      // Get frameworks assigned to a specific agent
      const agent = await Agent.findById(agentId).populate('assignedFrameworks', 'title category description mainQuestionAddressed complexityLevel');
      frameworks = agent ? agent.assignedFrameworks : [];
    } else {
      // Get all frameworks with assignment info
      frameworks = await AnalysisFramework.aggregate([
        {
          $lookup: {
            from: 'agents',
            localField: '_id',
            foreignField: 'assignedFrameworks',
            as: 'assignedAgents'
          }
        },
        {
          $project: {
            title: 1,
            category: 1,
            description: 1,
            mainQuestionAddressed: 1,
            complexityLevel: 1,
            assignedAgents: {
              $map: {
                input: '$assignedAgents',
                as: 'agent',
                in: {
                  _id: '$$agent._id',
                  name: '$$agent.name',
                  displayName: '$$agent.displayName',
                  category: '$$agent.category',
                  isActive: '$$agent.isActive'
                }
              }
            },
            assignmentCount: { $size: '$assignedAgents' },
            isAssigned: { $gt: [{ $size: '$assignedAgents' }, 0] }
          }
        }
      ]);
    }
    
    res.json({ success: true, frameworks });
  } catch (error) {
    console.error('Error fetching frameworks by assignment:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get frameworks with their agent assignments for mapping view
router.get('/frameworks/mapping', authenticate, async (req, res) => {
  try {
    const frameworks = await AnalysisFramework.aggregate([
      {
        $lookup: {
          from: 'agents',
          localField: '_id',
          foreignField: 'assignedFrameworks',
          as: 'assignedAgents'
        }
      },
      {
        $project: {
          title: 1,
          category: 1,
          description: 1,
          mainQuestionAddressed: 1,
          complexityLevel: 1,
          tags: 1,
          assignedAgents: {
            $map: {
              input: '$assignedAgents',
              as: 'agent',
              in: {
                _id: '$$agent._id',
                name: '$$agent.name',
                displayName: '$$agent.displayName',
                category: '$$agent.category',
                color: '$$agent.color',
                icon: '$$agent.icon',
                isActive: '$$agent.isActive'
              }
            }
          }
        }
      },
      { $sort: { category: 1, title: 1 } }
    ]);

    // Also get all active agents for the assignment interface
    const agents = await Agent.find({ isActive: true }, 'name displayName category color icon assignedFrameworks')
      .populate('assignedFrameworks', '_id title');

    res.json({ 
      success: true, 
      frameworks,
      agents,
      stats: {
        totalFrameworks: frameworks.length,
        assignedFrameworks: frameworks.filter(f => f.assignedAgents.length > 0).length,
        unassignedFrameworks: frameworks.filter(f => f.assignedAgents.length === 0).length,
        totalAgents: agents.length
      }
    });
  } catch (error) {
    console.error('Error fetching framework mapping data:', error);
    res.status(500).json({ error: error.message });
  }
});
// Get all agents (admin only)
router.get('/all', authenticate, async (req, res) => {
  try {
    const { page = 1, limit = 10, category, search, isActive } = req.query;
    
    const filter = {};
    if (category && category !== 'all') filter.category = category;
    if (search) {
      filter.$or = [
        { displayName: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { name: { $regex: search, $options: 'i' } }
      ];
    }
    if (isActive !== undefined) filter.isActive = isActive === 'true';

    const agents = await Agent.find(filter)
      .populate({
        path: 'assignedFrameworks',
        select: 'title category description'
      })
      .populate({
        path: 'createdBy',
        select: 'name email'
      })
      .sort({ isSystemAgent: -1, createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Agent.countDocuments(filter);

    res.json({
      success: true,
      agents,
      pagination: {
        current: parseInt(page),
        total: Math.ceil(total / limit),
        count: total
      }
    });
  } catch (error) {
    console.error('Error fetching all agents:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get single agent by ID
router.get('/:id', authenticate, async (req, res) => {
  try {
    const agent = await Agent.findById(req.params.id)
      .populate({
        path: 'assignedFrameworks',
        select: 'title category description mainQuestionAddressed'
      })
      .populate({
        path: 'createdBy',
        select: 'name email'
      });

    if (!agent) {
      return res.status(404).json({ error: 'Agent not found' });
    }

    res.json({ success: true, agent });
  } catch (error) {
    console.error('Error fetching agent:', error);
    res.status(500).json({ error: error.message });
  }
});

// Create new agent (admin only)
router.post('/create', authenticate, async (req, res) => {
  try {
    const {
      name,
      displayName,
      description,
      icon,
      color,
      category,
      assignedFrameworks,
      capabilities,
      modelConfig,
      specializations,
      tokensRequired
    } = req.body;

    // Check if agent name already exists
    const existingAgent = await Agent.findOne({ name: name.toLowerCase() });
    if (existingAgent) {
      return res.status(400).json({ error: 'Agent with this name already exists' });
    }

    // Validate assigned frameworks exist
    if (assignedFrameworks && assignedFrameworks.length > 0) {
      const validFrameworks = await AnalysisFramework.find({
        _id: { $in: assignedFrameworks }
      });
      
      if (validFrameworks.length !== assignedFrameworks.length) {
        return res.status(400).json({ error: 'Some assigned frameworks do not exist' });
      }
    }

    const agent = new Agent({
      name: name.toLowerCase(),
      displayName,
      description,
      icon: icon || 'PsychologyIcon',
      color: color || 'primary',
      category: category || 'custom',
      assignedFrameworks: assignedFrameworks || [],
      capabilities: capabilities || {},
      modelConfig: {
        ...agent.modelConfig,
        ...modelConfig
      },
      specializations: specializations || [],
      tokensRequired: tokensRequired || 1,
      createdBy: req.user._id,
      isSystemAgent: false
    });

    await agent.save();

    // Populate the created agent
    const populatedAgent = await Agent.findById(agent._id)
      .populate('assignedFrameworks', 'title category')
      .populate('createdBy', 'name email');

    res.status(201).json({ success: true, agent: populatedAgent });
  } catch (error) {
    console.error('Error creating agent:', error);
    res.status(500).json({ error: error.message });
  }
});

// Update agent
router.put('/:id', authenticate, async (req, res) => {
  try {
    const {
      displayName,
      description,
      icon,
      color,
      category,
      assignedFrameworks,
      capabilities,
      modelConfig,
      specializations,
      tokensRequired,
      isActive
    } = req.body;

    const agent = await Agent.findById(req.params.id);
    if (!agent) {
      return res.status(404).json({ error: 'Agent not found' });
    }

    // Validate assigned frameworks exist
    if (assignedFrameworks && assignedFrameworks.length > 0) {
      const validFrameworks = await AnalysisFramework.find({
        _id: { $in: assignedFrameworks }
      });
      
      if (validFrameworks.length !== assignedFrameworks.length) {
        return res.status(400).json({ error: 'Some assigned frameworks do not exist' });
      }
    }

    // Update fields
    if (displayName) agent.displayName = displayName;
    if (description) agent.description = description;
    if (icon) agent.icon = icon;
    if (color) agent.color = color;
    if (category) agent.category = category;
    if (assignedFrameworks !== undefined) agent.assignedFrameworks = assignedFrameworks;
    if (capabilities) agent.capabilities = { ...agent.capabilities, ...capabilities };
    if (modelConfig) agent.modelConfig = { ...agent.modelConfig, ...modelConfig };
    if (specializations) agent.specializations = specializations;
    if (tokensRequired) agent.tokensRequired = tokensRequired;
    if (isActive !== undefined) agent.isActive = isActive;

    await agent.save();

    // Populate the updated agent
    const populatedAgent = await Agent.findById(agent._id)
      .populate('assignedFrameworks', 'title category description')
      .populate('createdBy', 'name email');

    res.json({ success: true, agent: populatedAgent });
  } catch (error) {
    console.error('Error updating agent:', error);
    res.status(500).json({ error: error.message });
  }
});

// Delete agent (soft delete - mark as inactive)
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const agent = await Agent.findById(req.params.id);
    if (!agent) {
      return res.status(404).json({ error: 'Agent not found' });
    }

    // Prevent deletion of system agents
    if (agent.isSystemAgent) {
      return res.status(400).json({ error: 'Cannot delete system agents' });
    }

    agent.isActive = false;
    await agent.save();

    res.json({ success: true, message: 'Agent deactivated successfully' });
  } catch (error) {
    console.error('Error deleting agent:', error);
    res.status(500).json({ error: error.message });
  }
});

// Add frameworks to agent
router.post('/:id/frameworks', authenticate, async (req, res) => {
  try {
    const { frameworkIds } = req.body;
    const agent = await Agent.findById(req.params.id);
    
    if (!agent) {
      return res.status(404).json({ error: 'Agent not found' });
    }

    // Validate frameworks exist
    const validFrameworks = await AnalysisFramework.find({
      _id: { $in: frameworkIds }
    });

    if (validFrameworks.length !== frameworkIds.length) {
      return res.status(400).json({ error: 'Some frameworks do not exist' });
    }

    // Add frameworks (avoid duplicates)
    frameworkIds.forEach(frameworkId => {
      if (!agent.assignedFrameworks.includes(frameworkId)) {
        agent.assignedFrameworks.push(frameworkId);
      }
    });

    await agent.save();

    const populatedAgent = await Agent.findById(agent._id)
      .populate('assignedFrameworks', 'title category description');

    res.json({ success: true, agent: populatedAgent });
  } catch (error) {
    console.error('Error adding frameworks to agent:', error);
    res.status(500).json({ error: error.message });
  }
});

// Remove frameworks from agent
router.delete('/:id/frameworks', authenticate, async (req, res) => {
  try {
    const { frameworkIds } = req.body;
    const agent = await Agent.findById(req.params.id);
    
    if (!agent) {
      return res.status(404).json({ error: 'Agent not found' });
    }

    // Remove frameworks
    agent.assignedFrameworks = agent.assignedFrameworks.filter(
      frameworkId => !frameworkIds.includes(frameworkId.toString())
    );

    await agent.save();

    const populatedAgent = await Agent.findById(agent._id)
      .populate('assignedFrameworks', 'title category description');

    res.json({ success: true, agent: populatedAgent });
  } catch (error) {
    console.error('Error removing frameworks from agent:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get agent statistics
router.get('/:id/stats', authenticate, async (req, res) => {
  try {
    const agent = await Agent.findById(req.params.id);
    if (!agent) {
      return res.status(404).json({ error: 'Agent not found' });
    }

    res.json({
      success: true,
      stats: agent.usageSummary
    });
  } catch (error) {
    console.error('Error fetching agent stats:', error);
    res.status(500).json({ error: error.message });
  }
});

// Bulk framework assignment operations
router.post('/frameworks/bulk-assign', authenticate, async (req, res) => {
  try {
    const { agentId, frameworkIds, action } = req.body; // action: 'assign' or 'unassign'
    
    if (!agentId || !frameworkIds || !Array.isArray(frameworkIds)) {
      return res.status(400).json({ error: 'Agent ID and framework IDs array are required' });
    }

    const agent = await Agent.findById(agentId);
    if (!agent) {
      return res.status(404).json({ error: 'Agent not found' });
    }

    // Validate frameworks exist
    const validFrameworks = await AnalysisFramework.find({
      _id: { $in: frameworkIds }
    });

    if (validFrameworks.length !== frameworkIds.length) {
      return res.status(400).json({ error: 'Some frameworks do not exist' });
    }

    if (action === 'assign') {
      // Add frameworks (avoid duplicates)
      frameworkIds.forEach(frameworkId => {
        if (!agent.assignedFrameworks.includes(frameworkId)) {
          agent.assignedFrameworks.push(frameworkId);
        }
      });
    } else if (action === 'unassign') {
      // Remove frameworks
      agent.assignedFrameworks = agent.assignedFrameworks.filter(
        frameworkId => !frameworkIds.includes(frameworkId.toString())
      );
    }

    await agent.save();

    const populatedAgent = await Agent.findById(agent._id)
      .populate('assignedFrameworks', 'title category description');

    res.json({ 
      success: true, 
      message: `${frameworkIds.length} frameworks ${action}ed successfully`,
      agent: populatedAgent 
    });
  } catch (error) {
    console.error('Error in bulk framework assignment:', error);
    res.status(500).json({ error: error.message });
  }
});

// Move framework between agents
router.post('/frameworks/transfer', authenticate, async (req, res) => {
  try {
    const { fromAgentId, toAgentId, frameworkIds } = req.body;
    
    if (!fromAgentId || !toAgentId || !frameworkIds || !Array.isArray(frameworkIds)) {
      return res.status(400).json({ error: 'Source agent, target agent, and framework IDs are required' });
    }

    const [fromAgent, toAgent] = await Promise.all([
      Agent.findById(fromAgentId),
      Agent.findById(toAgentId)
    ]);

    if (!fromAgent || !toAgent) {
      return res.status(404).json({ error: 'One or both agents not found' });
    }

    // Remove from source agent
    fromAgent.assignedFrameworks = fromAgent.assignedFrameworks.filter(
      frameworkId => !frameworkIds.includes(frameworkId.toString())
    );

    // Add to target agent (avoid duplicates)
    frameworkIds.forEach(frameworkId => {
      if (!toAgent.assignedFrameworks.includes(frameworkId)) {
        toAgent.assignedFrameworks.push(frameworkId);
      }
    });

    await Promise.all([fromAgent.save(), toAgent.save()]);

    const [updatedFromAgent, updatedToAgent] = await Promise.all([
      Agent.findById(fromAgentId).populate('assignedFrameworks', 'title category'),
      Agent.findById(toAgentId).populate('assignedFrameworks', 'title category')
    ]);

    res.json({ 
      success: true, 
      message: `${frameworkIds.length} frameworks transferred successfully`,
      fromAgent: updatedFromAgent,
      toAgent: updatedToAgent
    });
  } catch (error) {
    console.error('Error transferring frameworks:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get assignment analytics
router.get('/analytics/assignments', authenticate, async (req, res) => {
  try {
    const agents = await Agent.find({ isActive: true })
      .populate('assignedFrameworks', 'category');

    const analytics = {
      totalAgents: agents.length,
      totalFrameworks: await AnalysisFramework.countDocuments(),
      agentStats: agents.map(agent => ({
        _id: agent._id,
        name: agent.displayName,
        category: agent.category,
        frameworkCount: agent.assignedFrameworks.length,
        frameworksByCategory: agent.assignedFrameworks.reduce((acc, fw) => {
          acc[fw.category] = (acc[fw.category] || 0) + 1;
          return acc;
        }, {})
      })),
      unassignedFrameworks: 0, // Will be calculated below
      categoryDistribution: {}
    };

    // Calculate unassigned frameworks
    const allAssignedFrameworkIds = agents.flatMap(agent => 
      agent.assignedFrameworks.map(fw => fw._id.toString())
    );
    const uniqueAssignedIds = [...new Set(allAssignedFrameworkIds)];
    analytics.unassignedFrameworks = analytics.totalFrameworks - uniqueAssignedIds.length;

    // Calculate category distribution
    const allFrameworks = await AnalysisFramework.find({}, 'category');
    analytics.categoryDistribution = allFrameworks.reduce((acc, fw) => {
      acc[fw.category] = (acc[fw.category] || 0) + 1;
      return acc;
    }, {});

    res.json({ success: true, analytics });
  } catch (error) {
    console.error('Error fetching assignment analytics:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get comprehensive mapping data including rules
router.get('/frameworks/comprehensive-mapping', authenticate, async (req, res) => {
  try {
    // Get frameworks with their agent assignments and rule information
    const frameworks = await AnalysisFramework.aggregate([
      {
        $lookup: {
          from: 'agents',
          localField: '_id',
          foreignField: 'assignedFrameworks',
          as: 'assignedAgents'
        }
      },
      {
        $project: {
          _id: 1,
          title: 1,
          category: 1,
          description: 1,
          mainQuestionAddressed: 1,
          complexityLevel: 1,
          tags: 1,
          analysisSteps: 1,
          assignedAgents: {
            $map: {
              input: '$assignedAgents',
              as: 'agent',
              in: {
                _id: '$$agent._id',
                name: '$$agent.name',
                displayName: '$$agent.displayName',
                category: '$$agent.category',
                color: '$$agent.color',
                icon: '$$agent.icon',
                isActive: '$$agent.isActive'
              }
            }
          },
          totalRules: {
            $sum: {
              $map: {
                input: '$analysisSteps',
                as: 'step',
                in: { $size: { $ifNull: ['$$step.rulesToApplyRef', []] } }
              }
            }
          }
        }
      },
      { $sort: { category: 1, title: 1 } }
    ]);

    // Get all active agents
    const agents = await Agent.find({ isActive: true }, 'name displayName category color icon assignedFrameworks')
      .populate('assignedFrameworks', '_id title');

    // Get all rules for mapping analysis with full details
    const AstrologyRule = require('../models/AstrologyRule');
    const rules = await AstrologyRule.find({}, '_id conditionDescription effectDescription category tags housesInvolved planetsInvolved subCategory probabilityOrStrength')
      .lean();

    // Calculate comprehensive statistics
    const totalRules = rules.length;
    const mappedRules = new Set();
    const ruleFrameworkCount = {};
    const frameworkRuleMap = {};

    frameworks.forEach(framework => {
      frameworkRuleMap[framework._id] = [];
      framework.analysisSteps.forEach(step => {
        if (step.rulesToApplyRef) {
          step.rulesToApplyRef.forEach(ruleId => {
            mappedRules.add(ruleId.toString());
            frameworkRuleMap[framework._id].push(ruleId.toString());
            
            if (!ruleFrameworkCount[ruleId.toString()]) {
              ruleFrameworkCount[ruleId.toString()] = 0;
            }
            ruleFrameworkCount[ruleId.toString()]++;
          });
        }
      });
    });

    const multiFrameworkRules = Object.values(ruleFrameworkCount).filter(count => count > 1).length;
    const unmappedRules = totalRules - mappedRules.size;
    const averageRulesPerFramework = frameworks.length > 0 ? 
      frameworks.reduce((sum, fw) => sum + fw.totalRules, 0) / frameworks.length : 0;
    const averageFrameworksPerAgent = agents.length > 0 ? 
      agents.reduce((sum, agent) => sum + agent.assignedFrameworks.length, 0) / agents.length : 0;

    res.json({ 
      success: true, 
      frameworks,
      agents,
      rules,
      stats: {
        totalAgents: agents.length,
        totalFrameworks: frameworks.length,
        totalRules: totalRules,
        mappedRules: mappedRules.size,
        unmappedRules: unmappedRules,
        multiFrameworkRules: multiFrameworkRules,
        averageRulesPerFramework: Math.round(averageRulesPerFramework * 100) / 100,
        averageFrameworksPerAgent: Math.round(averageFrameworksPerAgent * 100) / 100,
        assignedFrameworks: frameworks.filter(f => f.assignedAgents.length > 0).length,
        unassignedFrameworks: frameworks.filter(f => f.assignedAgents.length === 0).length
      },
      mappingData: {
        frameworkRuleMap,
        ruleFrameworkCount
      }
    });
  } catch (error) {
    console.error('Error fetching comprehensive mapping data:', error);
    res.status(500).json({ error: error.message });
  }
});

// Legacy prediction endpoint (for backward compatibility)
router.post('/prediction', authenticate, async (req, res) => {
  try {
    const { agentName, kundaliData } = req.body;
    const apiKey = req.headers['x-api-key'];
    
    const prediction = await agentService.getPrediction(agentName, kundaliData, apiKey);
    res.json(prediction);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;
