// src/middlewares/security.js
const compression = require("compression");
const helmet = require("helmet");

module.exports = function securityMiddleware(app) {
  app.use(helmet());
  app.use(compression());
};
