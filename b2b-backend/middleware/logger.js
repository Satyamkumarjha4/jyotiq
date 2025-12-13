// src/middlewares/logger.js
/**
 * Request logging middleware
 * Logs all incoming requests with timestamp, method, URL, IP, and response time
 */
module.exports = function logger(req, res, next) {
  const startTime = Date.now();
  const timestamp = new Date().toISOString();

  // Log request
  console.log(`[${timestamp}] ${req.method} ${req.originalUrl} - IP: ${req.ip || req.connection.remoteAddress}`);

  // Log response when finished
  res.on('finish', () => {
    const duration = Date.now() - startTime;
    const statusColor = res.statusCode >= 500 ? '🔴' : res.statusCode >= 400 ? '🟡' : '🟢';
    
    console.log(
      `${statusColor} [${new Date().toISOString()}] ${req.method} ${req.originalUrl} - ` +
      `Status: ${res.statusCode} - Duration: ${duration}ms`
    );
  });

  next();
};
