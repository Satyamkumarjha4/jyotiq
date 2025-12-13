// src/middlewares/errorHandler.js
/**
 * Global error handler middleware
 * Handles all errors and returns appropriate responses
 */
module.exports = function errorHandler(err, req, res, next) {
  // Log error details
  console.error("🔥 Server Error:", {
    message: err.message,
    stack: err.stack,
    url: req.originalUrl,
    method: req.method,
    ip: req.ip,
    timestamp: new Date().toISOString(),
  });

  // Handle specific error types
  if (err.name === "ValidationError") {
    return res.status(400).json({
      success: false,
      error: "Validation Error",
      message: err.message,
      details: err.errors,
    });
  }

  if (err.name === "CastError") {
    return res.status(400).json({
      success: false,
      error: "Invalid ID format",
      message: "The provided ID is not valid",
    });
  }

  if (err.name === "JsonWebTokenError") {
    return res.status(401).json({
      success: false,
      error: "Invalid Token",
      message: "Authentication token is invalid",
    });
  }

  if (err.name === "TokenExpiredError") {
    return res.status(401).json({
      success: false,
      error: "Token Expired",
      message: "Authentication token has expired. Please login again.",
    });
  }

  if (err.name === "MongoServerError" && err.code === 11000) {
    return res.status(409).json({
      success: false,
      error: "Duplicate Entry",
      message: "This record already exists",
    });
  }

  // Default error response
  const statusCode = err.statusCode || err.status || 500;
  const message = err.message || "Internal Server Error";

  res.status(statusCode).json({
    success: false,
    error: statusCode === 500 ? "Internal Server Error" : err.name || "Error",
    message: process.env.NODE_ENV === "production" && statusCode === 500
      ? "An unexpected error occurred. Please try again later."
      : message,
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
};
