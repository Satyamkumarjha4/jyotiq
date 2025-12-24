/**
 * Non-blocking OperationLog helper
 * Logs operations without blocking the main request flow
 */

const OperationLog = require("../models/S_OperationLog");

/**
 * Create an operation log entry without blocking
 * @param {Object} logData - Log data to save
 * @returns {Promise} - Resolves immediately, logs in background
 */
function logOperation(logData) {
  // Fire and forget - don't block the request
  OperationLog.create(logData).catch(error => {
    // Only log errors, don't throw
    console.warn("[OPERATION_LOG] Failed to save log:", error.message);
  });
  
  // Return immediately resolved promise
  return Promise.resolve();
}

/**
 * Create an operation log entry (blocking version)
 * Use this when you need to ensure the log is saved before continuing
 * @param {Object} logData - Log data to save
 * @returns {Promise} - Resolves when log is saved
 */
async function logOperationSync(logData) {
  try {
    return await OperationLog.create(logData);
  } catch (error) {
    console.warn("[OPERATION_LOG] Failed to save log:", error.message);
    // Don't throw - logging failures shouldn't break the app
    return null;
  }
}

module.exports = {
  logOperation,
  logOperationSync
};


