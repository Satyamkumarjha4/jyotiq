// src/middlewares/errorHandler.js
module.exports = function errorHandler(err, req, res, next) {
  console.error("🔥 Server Error:", err.stack || err);
  res.status(500).json({ error: "Internal Server Error", message: err.message });
};
