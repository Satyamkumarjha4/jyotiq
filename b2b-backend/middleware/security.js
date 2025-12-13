// src/middlewares/security.js
/**
 * Security middleware
 * Applies security headers and compression
 */
module.exports = function securityMiddleware(app) {
  try {
    // Helmet for security headers
    const helmet = require("helmet");
    app.use(helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          scriptSrc: ["'self'"],
          imgSrc: ["'self'", "data:", "https:"],
        },
      },
      crossOriginEmbedderPolicy: false, // Allow embedding for API usage
    }));
  } catch (error) {
    console.warn("[SECURITY] Helmet not available, skipping security headers:", error.message);
  }

  try {
    // Compression for response size reduction
    const compression = require("compression");
    app.use(compression({
      filter: (req, res) => {
        // Don't compress responses if client doesn't support it
        if (req.headers['x-no-compression']) {
          return false;
        }
        // Use compression filter function
        return compression.filter(req, res);
      },
      level: 6, // Compression level (0-9)
    }));
  } catch (error) {
    console.warn("[SECURITY] Compression not available, skipping compression:", error.message);
  }
};
