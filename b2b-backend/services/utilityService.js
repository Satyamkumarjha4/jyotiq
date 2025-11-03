// utilityService.js
// Various utility functions for the application

/**
 * Map source type string to standardized values
 * @param {string} sourceType - Raw source type string
 * @returns {string} - Standardized source type
 */
const mapSourceType = (sourceType) => {
  const mapping = {
    'book': 'book',
    'article': 'article',
    'manuscript': 'manuscript',
    'traditional_text': 'traditional_text',
    'classic_text': 'traditional_text',
    'consultation': 'consultation_notes',
    'consultation_notes': 'consultation_notes',
    'web': 'article',
    'blog': 'article',
    'audio': 'other',
    'video': 'other',
    'lecture': 'other',
    'workshop': 'other',
  };
  
  return mapping[sourceType.toLowerCase()] || 'other';
};

/**
 * Generate a unique rule ID
 * @param {string} category - Rule category
 * @returns {string} - Unique rule ID
 */
const generateRuleId = (category) => {
  const prefix = category
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '_')
    .substring(0, 10);
  
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 6);
  
  return `${prefix}_${timestamp}_${random}`;
};

/**
 * Sanitize and normalize text for comparison
 * @param {string} text - Input text
 * @returns {string} - Normalized text
 */
const normalizeText = (text) => {
  if (!text) return '';
  
  return text
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ');
};

/**
 * Calculate similarity score between two strings
 * Uses Levenshtein distance normalized to a 0-1 scale
 * @param {string} str1 - First string
 * @param {string} str2 - Second string
 * @returns {number} - Similarity score (0-1)
 */
const calculateStringSimilarity = (str1, str2) => {
  if (!str1 || !str2) return 0;
  
  // Use normalized text for comparison
  const normalStr1 = normalizeText(str1);
  const normalStr2 = normalizeText(str2);
  
  // If exact match after normalization
  if (normalStr1 === normalStr2) return 1;
  
  // Simple Levenshtein distance calculation
  const m = normalStr1.length;
  const n = normalStr2.length;
  
  // Handle edge cases
  if (!m) return n ? 0 : 1;
  if (!n) return 0;
  
  // Initialize distance matrix
  const matrix = Array(m + 1).fill().map(() => Array(n + 1).fill(0));
  
  // Fill the first row and column
  for (let i = 0; i <= m; i++) matrix[i][0] = i;
  for (let j = 0; j <= n; j++) matrix[0][j] = j;
  
  // Fill the matrix
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = normalStr1[i - 1] === normalStr2[j - 1] ? 0 : 1;
      matrix[i][j] = Math.min(
        matrix[i - 1][j] + 1,      // deletion
        matrix[i][j - 1] + 1,      // insertion
        matrix[i - 1][j - 1] + cost // substitution
      );
    }
  }
  
  // The bottom-right cell contains the Levenshtein distance
  const distance = matrix[m][n];
  
  // Normalize to a similarity score between 0 and 1
  // Formula: 1 - (distance / max(m, n))
  return 1 - (distance / Math.max(m, n));
};

/**
 * Format error message for API response
 * @param {Error} error - Error object
 * @returns {Object} - Formatted error object
 */
const formatError = (error) => {
  return {
    message: error.message,
    stack: process.env.NODE_ENV === 'production' ? undefined : error.stack,
    details: error.details || undefined
  };
};

/**
 * Build MongoDB filter query based on request parameters
 * @param {Object} params - Request query parameters
 * @param {Object} options - Configuration options
 * @param {Object} options.fieldMappings - Map of URL parameter names to DB field names
 * @param {Array} options.textSearchFields - Fields to include in text search
 * @param {Array} options.arrayFields - Fields that should be treated as arrays for filtering
 * @param {Array} options.dateFields - Fields that should be treated as dates for range filtering
 * @param {Array} options.numberFields - Fields that should be treated as numbers for range filtering
 * @returns {Object} - MongoDB filter query object
 */
const buildFilterQuery = (params, options = {}) => {
  const {
    fieldMappings = {},
    textSearchFields = [],
    arrayFields = [],
    dateFields = [],
    numberFields = []
  } = options;

  const query = {};

  // Process each parameter
  Object.entries(params).forEach(([key, value]) => {
    // Skip pagination, sorting and empty values
    if (['page', 'limit', 'sort', 'sortBy', 'sortOrder'].includes(key) || !value) {
      return;
    }

    // Map the parameter name to database field name if mapping exists
    const fieldName = fieldMappings[key] || key;

    // Handle special "q" or "search" parameter for text search
    if ((key === 'q' || key === 'search') && textSearchFields.length > 0) {
      query.$or = textSearchFields.map(field => ({
        [field]: { $regex: value, $options: 'i' }
      }));
      return;
    }

    // Handle array fields (e.g., tags, categories)
    if (arrayFields.includes(fieldName)) {
      // Handle comma-separated values for arrays
      const values = value.split(',').map(v => v.trim());
      if (values.length === 1) {
        query[fieldName] = { $in: [values[0]] };
      } else {
        query[fieldName] = { $in: values };
      }
      return;
    }

    // Handle date range fields
    if (dateFields.includes(fieldName)) {
      // Check if it's a range query with start and end
      if (key.endsWith('Start') || key.endsWith('Min')) {
        const baseField = fieldName.replace(/Start$|Min$/, '');
        query[baseField] = query[baseField] || {};
        query[baseField].$gte = new Date(value);
      } else if (key.endsWith('End') || key.endsWith('Max')) {
        const baseField = fieldName.replace(/End$|Max$/, '');
        query[baseField] = query[baseField] || {};
        query[baseField].$lte = new Date(value);
      } else {
        // Exact date match
        query[fieldName] = new Date(value);
      }
      return;
    }

    // Handle number range fields
    if (numberFields.includes(fieldName)) {
      // Check if it's a range query
      if (key.endsWith('Min')) {
        const baseField = fieldName.replace(/Min$/, '');
        query[baseField] = query[baseField] || {};
        query[baseField].$gte = Number(value);
      } else if (key.endsWith('Max')) {
        const baseField = fieldName.replace(/Max$/, '');
        query[baseField] = query[baseField] || {};
        query[baseField].$lte = Number(value);
      } else {
        // Exact number match
        query[fieldName] = Number(value);
      }
      return;
    }

    // Handle boolean values
    if (value === 'true' || value === 'false') {
      query[fieldName] = value === 'true';
      return;
    }

    // Default: use regex for string fields for partial matches
    if (typeof value === 'string') {
      query[fieldName] = { $regex: value, $options: 'i' };
    } else {
      query[fieldName] = value;
    }
  });

  return query;
};

/**
 * Build pagination options based on request parameters
 * @param {Object} params - Request query parameters
 * @param {Object} options - Configuration options
 * @param {number} options.defaultLimit - Default number of results per page
 * @param {number} options.maxLimit - Maximum allowed limit
 * @param {string} options.defaultSortBy - Default field to sort by
 * @param {string} options.defaultSortOrder - Default sort order ('asc' or 'desc')
 * @returns {Object} - Pagination options including page, limit, skip, sort
 */
const buildPaginationOptions = (params, options = {}) => {
  const {
    defaultLimit = 10,
    maxLimit = 100,
    defaultSortBy = 'createdAt',
    defaultSortOrder = 'desc'
  } = options;

  // Parse pagination parameters
  const page = Math.max(1, parseInt(params.page) || 1);
  let limit = parseInt(params.limit) || defaultLimit;
  limit = Math.min(limit, maxLimit); // Cap at maxLimit
  const skip = (page - 1) * limit;

  // Parse sorting parameters
  const sortBy = params.sortBy || defaultSortBy;
  const sortOrder = params.sortOrder || defaultSortOrder;
  const sortDirection = sortOrder.toLowerCase() === 'asc' ? 1 : -1;

  // Build sort object
  const sort = { [sortBy]: sortDirection };

  return {
    page,
    limit,
    skip,
    sort
  };
};

module.exports = {
  mapSourceType,
  generateRuleId,
  normalizeText,
  calculateStringSimilarity,
  formatError,
  buildFilterQuery,
  buildPaginationOptions
};