const { AnalysisFramework } = require('../models');
const { buildFilterQuery, buildPaginationOptions } = require('../services/utilityService');

/**
 * Create a new analysis framework.
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 */
const createFramework = async (req, res) => {
  try {
    const framework = new AnalysisFramework(req.body);
    await framework.save();
    res.status(201).json(framework);
  } catch (error) {
    console.error('Error creating framework:', error);
    res.status(500).json({ error: 'Failed to create framework' });
  }
};

/**
 * Get all frameworks with filtering and pagination.
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 */
const getFrameworks = async (req, res) => {
  try {
    const { agentFilter, assignmentStatus, includeAgents } = req.query;

    // Define filter options for rules
    const filterOptions = {
      fieldMappings: {
        // Add any field mappings if needed
      },
      textSearchFields: ['title', 'category', 'description', 'mainQuestionAddressed'],
      arrayFields: ['tags', 'keyAstrologicalFactorsSummary'],
      dateFields: ['createdAt', 'updatedAt'],
      numberFields: ['confidenceLevel']
    };
    // Remove includeAgents from query before building Mongo query
    const queryObj = { ...req.query };
    delete queryObj.includeAgents;
    delete queryObj.page;
    delete queryObj.limit;
    delete queryObj.agentFilter;
    delete queryObj.assignmentStatus;
    const query = buildFilterQuery(queryObj, filterOptions);

    const { page, limit, skip } = buildPaginationOptions(req.query);

    let frameworks;
    let total;

    // Logging for debugging
    // console.log('--- getFrameworks called ---');
    // console.log('Query params:', req.query);
    // console.log('Mongo query:', JSON.stringify(query, null, 2));
    // console.log('Pagination:', { page, limit, skip });
    // console.log('includeAgents:', includeAgents);

    // If agent-based filtering is requested
    if (agentFilter || assignmentStatus) {
      const Agent = require('../models/Agent');

      if (assignmentStatus === 'unassigned') {
        const assignedFrameworkIds = await Agent.distinct('assignedFrameworks');
        query._id = { $nin: assignedFrameworkIds };

        // console.log('Unassigned frameworks query:', JSON.stringify(query, null, 2));

        total = await AnalysisFramework.countDocuments(query);
        frameworks = await AnalysisFramework.find(query)
          .skip(skip)
          .limit(limit)
          .populate('sourceRef', 'title sourceType confidenceLevel')
          .sort({ category: 1, title: 1 });

      } else if (agentFilter) {
        const agent = await Agent.findById(agentFilter);
        if (!agent) {
          // console.log('Agent not found for agentFilter:', agentFilter);
          return res.status(404).json({ error: 'Agent not found' });
        }

        query._id = { $in: agent.assignedFrameworks };
        // console.log('Agent filter query:', JSON.stringify(query, null, 2));

        total = await AnalysisFramework.countDocuments(query);
        frameworks = await AnalysisFramework.find(query)
          .skip(skip)
          .limit(limit)
          .populate('sourceRef', 'title sourceType confidenceLevel')
          .sort({ category: 1, title: 1 });

      } else {
        // Standard query with agent information included
        // console.log('Aggregate query for agent info:', JSON.stringify(query, null, 2));
        frameworks = await AnalysisFramework.aggregate([
          { $match: query },
          {
            $lookup: {
              from: 'agents',
              localField: '_id',
              foreignField: 'assignedFrameworks',
              as: 'assignedAgents'
            }
          },
          {
            $addFields: {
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
                    isActive: '$$agent.isActive'
                  }
                }
              },
              assignmentCount: { $size: '$assignedAgents' }
            }
          },
          { $sort: { category: 1, title: 1 } },
          { $skip: skip },
          { $limit: limit }
        ]);

        total = await AnalysisFramework.countDocuments(query);
      }
    } else {
      // Standard query without agent filtering
      if (includeAgents === 'true') {
        // FIX: Use the built query for $match instead of an empty object
        // console.log('Aggregate query for includeAgents:', JSON.stringify(query, null, 2));
        frameworks = await AnalysisFramework.aggregate([
          { $match: query },
          {
            $lookup: {
              from: 'agents',
              localField: '_id',
              foreignField: 'assignedFrameworks',
              as: 'assignedAgents'
            }
          },
          {
            $addFields: {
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
                    isActive: '$$agent.isActive'
                  }
                }
              },
              assignmentCount: { $size: '$assignedAgents' }
            }
          },
          { $sort: { category: 1, title: 1 } },
          { $skip: skip },
          { $limit: limit }
        ]);
      } else {
        // console.log('Standard find query:', JSON.stringify(query, null, 2));
        frameworks = await AnalysisFramework.find(query)
          .skip(skip)
          .limit(limit)
          .populate('sourceRef', 'title sourceType confidenceLevel')
          .sort({ category: 1, title: 1 });
      }

      total = await AnalysisFramework.countDocuments(query);
    }

    // console.log('Frameworks found:', frameworks.length);
    res.json({
      total,
      page,
      totalPages: Math.ceil(total / limit),
      limit,
      frameworks
    });
  } catch (error) {
    console.error('Error fetching frameworks:', error);
    res.status(500).json({ error: 'Failed to fetch frameworks' });
  }
};

/**
 * Get a specific framework by ID.
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 */
const getFrameworkById = async (req, res) => {
  try {
    const framework = await AnalysisFramework.findById(req.params.id)
      .populate('sourceRef');
    
    if (!framework) {
      return res.status(404).json({ error: 'Framework not found' });
    }
    
    res.json(framework);
  } catch (error) {
    console.error('Error fetching framework:', error);
    res.status(500).json({ error: 'Failed to fetch framework' });
  }
};

/**
 * Get multiple analysis frameworks by their IDs.
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 */
const getFrameworksByIds = async (req, res) => {
  try {
    const { ids } = req.body;
    
    // Validate input
    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ error: 'Please provide an array of framework IDs' });
    }

    // Validate that all IDs are valid MongoDB ObjectIds
    const mongoose = require('mongoose');
    const invalidIds = ids.filter(id => !mongoose.Types.ObjectId.isValid(id));
    if (invalidIds.length > 0) {
      return res.status(400).json({ 
        error: 'Invalid framework IDs provided', 
        invalidIds 
      });
    }

    // Fetch frameworks by IDs
    const frameworks = await AnalysisFramework.find({
      _id: { $in: ids }
    })
    .populate('sourceRef', 'title sourceType confidenceLevel')
    .sort({ category: 1, title: 1 });

    // Check if all requested frameworks were found
    const foundIds = frameworks.map(framework => framework._id.toString());
    const notFoundIds = ids.filter(id => !foundIds.includes(id));

    const response = {
      frameworks,
      total: frameworks.length,
      requested: ids.length,
      found: foundIds.length
    };

    // Include info about missing frameworks if any
    if (notFoundIds.length > 0) {
      response.notFound = notFoundIds;
      response.message = `${foundIds.length} out of ${ids.length} frameworks found`;
    }

    res.json(response);
  } catch (error) {
    console.error('Error fetching frameworks by IDs:', error);
    res.status(500).json({ error: 'Failed to fetch frameworks by IDs' });
  }
};

/**
 * Update an existing framework.
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 */
const updateFramework = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    
    // Add updatedAt timestamp
    updates.updatedAt = new Date();
    
    const framework = await AnalysisFramework.findByIdAndUpdate(
      id, 
      updates, 
      { new: true }
    );
    
    if (!framework) {
      return res.status(404).json({ error: 'Framework not found' });
    }
    
    res.json(framework);
  } catch (error) {
    console.error('Error updating framework:', error);
    res.status(500).json({ error: 'Failed to update framework' });
  }
};

/**
 * Delete a framework.
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 */
const deleteFramework = async (req, res) => {
  try {
    const { id } = req.params;
    const framework = await AnalysisFramework.findByIdAndDelete(id);
    
    if (!framework) {
      return res.status(404).json({ error: 'Framework not found' });
    }
    
    res.json({ message: 'Framework deleted successfully' });
  } catch (error) {
    console.error('Error deleting framework:', error);
    res.status(500).json({ error: 'Failed to delete framework' });
  }
};

module.exports = {
  createFramework,
  getFrameworks,
  getFrameworkById,
  getFrameworksByIds, // New function
  updateFramework,
  deleteFramework
};