const { Pinecone } = require('@pinecone-database/pinecone');

class VectorService {
  constructor() {
    this.pinecone = null;
    this.index = null;
  }

  async initialize() {
    try {
      // Check if Pinecone API key is configured
      if (!process.env.PINECONE_API_KEY || !process.env.PINECONE_INDEX_NAME) {
        console.warn('⚠️  Pinecone API key or index name not found. Vector service will be disabled.');
        console.warn('   Set PINECONE_API_KEY and PINECONE_INDEX_NAME to enable vector search.');
        this.pinecone = null;
        this.index = null;
        return;
      }

      // Initialize Pinecone
      this.pinecone = new Pinecone({
        apiKey: process.env.PINECONE_API_KEY,
      });

      // Get index
      this.index = this.pinecone.index(process.env.PINECONE_INDEX_NAME);
      // this.index = this.pinecone.index('astrology-rules-index');

      console.log('✅ Vector service initialized successfully');
    } catch (error) {
      console.warn('⚠️  Failed to initialize vector service:', error.message);
      console.warn('   Vector search will be disabled. Set PINECONE_API_KEY to enable.');
      // Don't throw - allow server to start without vector service
      this.pinecone = null;
      this.index = null;
    }
  }

  /**
   * Create comprehensive text representation of a framework for embedding
   * @param {Object} framework - Analysis framework object
   * @returns {string} - Comprehensive text representation
   */
  createFrameworkText(framework) {
    const parts = [];

    // Primary information - most important for semantic search
    parts.push(`Title: ${framework.title}`);
    parts.push(`Main Question: ${framework.mainQuestionAddressed}`);
    parts.push(`Category: ${framework.category}`);
    // parts.push(`Description: ${framework.description}`);
    
    // Key astrological factors
    // if (framework.keyAstrologicalFactorsSummary?.length > 0) {
    //   parts.push(`Key Factors: ${framework.keyAstrologicalFactorsSummary.join(', ')}`);
    // }
    
    // Analysis steps - include key information from each step
    // if (framework.analysisSteps?.length > 0) {
    //   const stepsText = framework.analysisSteps.map(step => {
    //     const stepParts = [];
    //     stepParts.push(`Step ${step.stepNumber}: ${step.stepTitle}`);
    //     stepParts.push(step.description);
        
    //     // Include key examination points
    //     if (step.housesToExamine?.length > 0) {
    //       stepParts.push(`Houses: ${step.housesToExamine.join(', ')}`);
    //     }
    //     if (step.planetsToExamine?.length > 0) {
    //       stepParts.push(`Planets: ${step.planetsToExamine.join(', ')}`);
    //     }
    //     if (step.yogasToCheck?.length > 0) {
    //       stepParts.push(`Yogas: ${step.yogasToCheck.join(', ')}`);
    //     }
    //     if (step.keyIndicatorsToNote?.length > 0) {
    //       stepParts.push(`Indicators: ${step.keyIndicatorsToNote.join(', ')}`);
    //     }
        
    //     return stepParts.join(' ');
    //   }).join(' | ');
      
    //   parts.push(`Analysis Steps: ${stepsText}`);
    // }
    
    // Tags for additional context
    if (framework.tags?.length > 0) {
      parts.push(`Tags: ${framework.tags.join(', ')}`);
    }
    
    // // Complexity level
    // if (framework.complexityLevel) {
    //   parts.push(`Complexity: ${framework.complexityLevel}`);
    // }

    return parts.join(' | ');
  }

  /**
   * Store a framework in Pinecone using inference API
   * @param {Object} framework - Analysis framework object
   * @returns {Promise<void>}
   */
  async storeFramework(framework) {
    try {
      // Create comprehensive text for embedding
      const frameworkText = this.createFrameworkText(framework);
      
      // Prepare metadata
      const metadata = {
        frameworkId: framework._id.toString(),
        title: framework.title,
        category: framework.category,
        description: framework.description,
        mainQuestionAddressed: framework.mainQuestionAddressed,
        keyAstrologicalFactorsSummary: framework.keyAstrologicalFactorsSummary || [],
        tags: framework.tags || [],
        complexityLevel: framework.complexityLevel || 'Intermediate',
        sourceRef: framework.sourceRef?.toString() || '',
        createdAt: framework.createdAt?.toISOString() || new Date().toISOString(),
        text: frameworkText, // Store the full text for reference
        // Store summarized steps information
        stepsCount: framework.analysisSteps?.length || 0,
        housesInvolved: [...new Set(framework.analysisSteps?.flatMap(s => s.housesToExamine || []) || [])],
        planetsInvolved: [...new Set(framework.analysisSteps?.flatMap(s => s.planetsToExamine || []) || [])],
        chartsUsed: [...new Set(framework.analysisSteps?.flatMap(s => s.chartsToExamine || []) || [])],
      };

      // Use Pinecone's inference API to generate embeddings and upsert
      const embeddingResponse = await this.pinecone.inference.embed(
        'multilingual-e5-large',
        [frameworkText],
        { inputType: 'passage' }
      );

      // Upsert to Pinecone
      await this.index.upsert([
        {
          id: framework._id.toString(),
          values: embeddingResponse.data[0].values,
          metadata: metadata,
        },
      ]);

      console.log(`✅ Framework ${framework._id} stored in vector database`);
    } catch (error) {
      console.error(`❌ Error storing framework ${framework._id} in vector database:`, error);
      throw error;
    }
  }

  /**
   * Store multiple frameworks in Pinecone (batch operation)
   * @param {Array<Object>} frameworks - Array of analysis framework objects
   * @returns {Promise<void>}
   */
  async storeFrameworksBatch(frameworks) {
    try {
      // Prepare texts and metadata for all frameworks
      const texts = [];
      const metadataList = [];
      
      for (const framework of frameworks) {
        const frameworkText = this.createFrameworkText(framework);
        texts.push(frameworkText);
        
        const metadata = {
          frameworkId: framework._id.toString(),
          title: framework.title,
          category: framework.category,
          description: framework.description,
          mainQuestionAddressed: framework.mainQuestionAddressed,
          keyAstrologicalFactorsSummary: framework.keyAstrologicalFactorsSummary || [],
          tags: framework.tags || [],
          complexityLevel: framework.complexityLevel || 'Intermediate',
          sourceRef: framework.sourceRef?.toString() || '',
          createdAt: framework.createdAt?.toISOString() || new Date().toISOString(),
          text: frameworkText,
          stepsCount: framework.analysisSteps?.length || 0,
          housesInvolved: [...new Set(framework.analysisSteps?.flatMap(s => s.housesToExamine || []) || [])],
          planetsInvolved: [...new Set(framework.analysisSteps?.flatMap(s => s.planetsToExamine || []) || [])],
          chartsUsed: [...new Set(framework.analysisSteps?.flatMap(s => s.chartsToExamine || []) || [])],
        };
        metadataList.push(metadata);
      }

      // Process in batches of 96 (Pinecone's limit for embedding API)
      const batchSize = 96;
      for (let i = 0; i < texts.length; i += batchSize) {
        const batchTexts = texts.slice(i, i + batchSize);
        const batchMetadata = metadataList.slice(i, i + batchSize);
        const batchFrameworks = frameworks.slice(i, i + batchSize);

        // Generate embeddings for batch
        const embeddingResponse = await this.pinecone.inference.embed(
          'multilingual-e5-large',
          batchTexts,
          { inputType: 'passage' }
        );

        // Prepare vectors for upsert
        const vectors = embeddingResponse.data.map((embedding, idx) => ({
          id: batchFrameworks[idx]._id.toString(),
          values: embedding.values,
          metadata: batchMetadata[idx],
        }));

        // Upsert batch (max 100 vectors per upsert)
        await this.index.upsert(vectors);
        
        console.log(`✅ Stored batch ${Math.floor(i / batchSize) + 1} of ${Math.ceil(texts.length / batchSize)}`);
      }

      console.log(`✅ Successfully stored ${frameworks.length} frameworks in vector database`);
    } catch (error) {
      console.error('❌ Error storing frameworks batch in vector database:', error);
      throw error;
    }
  }

  /**
   * Search for relevant frameworks based on user query
   * @param {string} query - User's question
   * @param {Object} userChart - User's birth chart details (optional)
   * @param {number} topK - Number of results to return
   * @param {Array} agentFrameworks - Array of framework IDs that the agent can access (optional)
   * @returns {Promise<Array>} - Array of relevant frameworks with scores
   */
  async searchFrameworks(query, userChart = null, topK = 5, agentFrameworks = null) {
    try {
      // Generate embedding for the query using Pinecone's inference API
      const queryEmbeddingResponse = await this.pinecone.inference.embed(
        'multilingual-e5-large',
        [query],
        { inputType: 'query' }
      );

      // Prepare filter based on user's chart and agent frameworks
      const filter = {};
      const filterConditions = [];

      // Agent framework filtering (highest priority)
      if (agentFrameworks && agentFrameworks.length > 0) {
        console.log(`[VECTOR_SERVICE] 🤖 Filtering by agent frameworks: ${agentFrameworks.length} frameworks`);
        filter.frameworkId = { $in: agentFrameworks };
      }

      if (userChart) {
        // Build filters based on user's chart
        const chartConditions = [];
        
        if (userChart.planetPositions) {
          // Filter for frameworks involving user's planetary positions
          const planets = Object.keys(userChart.planetPositions);
          if (planets.length > 0) {
            chartConditions.push({
              planetsInvolved: { $in: planets }
            });
          }
          
          // Filter for houses where user has planets
          const houses = Object.values(userChart.planetPositions)
            .map(pos => pos.house)
            .filter(Boolean);
          if (houses.length > 0) {
            chartConditions.push({
              housesInvolved: { $in: houses }
            });
          }
        }
        
        // Add chart conditions to filter
        if (chartConditions.length > 0) {
          if (filter.frameworkId) {
            // If agent filtering is active, combine with AND logic
            filter.$and = [
              { frameworkId: filter.frameworkId },
              { $or: chartConditions }
            ];
            delete filter.frameworkId;
          } else {
            // If no agent filtering, use chart conditions with OR logic
            filter.$or = chartConditions;
          }
        }
      }

      // Query Pinecone
      const results = await this.index.query({
        vector: queryEmbeddingResponse.data[0].values,
        topK: topK,
        includeMetadata: true,
        filter: Object.keys(filter).length > 0 ? filter : undefined,
      });

      return results.matches.map(match => ({
        score: match.score,
        framework: {
          _id: match.id,
          ...match.metadata,
        },
      }));
    } catch (error) {
      console.error('Error searching frameworks:', error);
      throw error;
    }
  }

  /**
   * Delete a framework from Pinecone
   * @param {string} frameworkId - ID of the framework to delete
   * @returns {Promise<void>}
   */
  async deleteFramework(frameworkId) {
    try {
      await this.index.deleteOne(frameworkId);
      console.log(`✅ Framework ${frameworkId} deleted from vector database`);
    } catch (error) {
      console.error(`❌ Error deleting framework ${frameworkId} from vector database:`, error);
      throw error;
    }
  }

  /**
   * Update a framework in Pinecone
   * @param {Object} framework - Updated framework object
   * @returns {Promise<void>}
   */
  async updateFramework(framework) {
    // Simply re-store the framework (upsert will update if exists)
    await this.storeFramework(framework);
  }
}

// Create singleton instance
const vectorService = new VectorService();

module.exports = vectorService;