/**
 * --------------------------------------------
 *            IMPORT DEPENDENCIES
 * --------------------------------------------
 */
const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { createServer } = require('http');
const { Server } = require('socket.io');
const jwt = require("jsonwebtoken");

// Database & Services
const connectDB = require('./config/database');
// const { prisma } = require('./config/prismaClient');
const vectorService = require('./services/vectorService');
const { initGeminiApi } = require('./services/llmService');
const { getRedisClient } = require('./config/redis');

// middleware
const securityMiddleware = require("./middleware/security");
const logger = require("./middleware/logger");
const errorHandler = require("./middleware/errorHandle");

/**
 * --------------------------------------------
 *               IMPORT ROUTES
 * --------------------------------------------
 */
const rawInputRoutes = require('./routes/rawInputRoutes');
const ruleRoutes = require('./routes/ruleRoutes');
const frameworkRoutes = require('./routes/frameworkRoutes');
const searchRoutes = require('./routes/searchRoutes');
const agentRoutes = require('./routes/agentRoutes');
const subscriptionRoutes = require('./routes/subscriptionRoutes');
const kundaliRoutes = require('./routes/kundaliRoutes');
const authRoutes = require('./routes/authRoutes');
const pptxRoutes = require('./routes/pptxRoutes');
const thinkingProcessRoutes = require('./routes/thinkingProcessRoutes');
const evaluationRoutes = require('./routes/evaluationRoutes');
const adminRoutes = require('./routes/adminRoutes');
const adminReviewRoutes = require('./routes/adminReviewRoutes');

// Chat System Routes
const chatRoutes = require('./routes/S_chatRoutes');
const tokenRoutes = require("./routes/S_tokenRoutes");
const reportRoutes = require('./routes/reportRoutes');
const simpleChatRoutes = require('./routes/simpleChatRoutes');

//new chat routes
const SsessionRoutes = require("./routes/S_sessionRoutes");
const SchatRoutes = require("./routes/S_chatRoutes");
const SlogRoutes = require("./routes/S_logRoutes");
const StokenRoutes = require("./routes/S_tokenRoutes");

//testing routes
const testDataRoutes = require("./routes/S_test");



/**
 * --------------------------------------------
 *            INITIALIZE EXPRESS + SOCKET.IO
 * --------------------------------------------
 */
const app = express();
const server = createServer(app);

const io = new Server(server, {
  cors: { origin: "*" }
});

// Make Socket.IO available in routes
app.set('io', io);
// Make Socket.IO available to models/services
try {
  const { setIO } = require("./config/realtime");
  setIO(io);
} catch (e) {
  console.warn("[SERVER] Failed to set realtime io instance:", e.message);
}

// Socket auth (production-friendly): require JWT, attach userId to socket
io.use((socket, next) => {
  try {
    const token =
      socket.handshake.auth?.token ||
      socket.handshake.headers?.authorization?.toString()?.replace(/^Bearer\s+/i, "") ||
      socket.handshake.query?.token;

    if (!token) {
      return next(new Error("unauthorized"));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY || process.env.JWT_SECRET);
    const userId = decoded.id || decoded.user_id || decoded.userId;
    if (!userId) {
      return next(new Error("unauthorized"));
    }

    socket.userId = userId.toString();
    return next();
  } catch (err) {
    return next(new Error("unauthorized"));
  }
});


/**
 * --------------------------------------------
 *      INITIALIZE GEMINI + VECTOR SERVICE
 * --------------------------------------------
 */
initGeminiApi()
  .then(() => console.log('Gemini API initialized'))
  .catch(err => console.error('Failed to initialize Gemini API:', err));

vectorService.initialize()
  .then(() => console.log('Vector service initialized'))
  .catch(err => console.error('Failed to initialize vector service:', err));


/**
 * --------------------------------------------
 *                GLOBAL MIDDLEWARE
 * --------------------------------------------
 */
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Add security middleware
securityMiddleware(app);
app.use(logger);


/**
 * --------------------------------------------
 *              CONNECT DATABASES
 * --------------------------------------------
 */
try {
  connectDB(); // MongoDB connection
  // prisma.$connect()
  
  // Initialize Redis (gracefully handles if not available)
  try {
    getRedisClient();
  } catch (redisError) {
    console.warn('[SERVER] Redis initialization skipped:', redisError.message);
  }
} catch (error) {
  console.error('Database connection error:', error);
}

/**
 * --------------------------------------------
 *                REGISTER ROUTES
 * --------------------------------------------
 */
app.use('/api/raw-input', rawInputRoutes);
app.use('/api/rules', ruleRoutes);
app.use('/api/frameworks', frameworkRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/agents', agentRoutes);
app.use('/api/subscriptions', subscriptionRoutes);
app.use('/api/kundali', kundaliRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/pptx', pptxRoutes);

app.use('/api/chat', chatRoutes);
app.use('/api/simple-chat', simpleChatRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/thinking-process', thinkingProcessRoutes);
app.use('/api/evaluation', evaluationRoutes);

app.use('/api/admin', adminRoutes);
app.use('/api/admin/reviews', adminReviewRoutes);
app.use("/api/token", tokenRoutes);

app.use("/api/new/session", SsessionRoutes);
app.use("/api/new/chat", SchatRoutes);
app.use("/api/new/logs", SlogRoutes);
// app.use("/api/new/token", StokenRoutes);
app.use('/api/tokens', require('./routes/token.routes'));
app.use('/api/billing', require('./routes/billing.routes'));


app.use("/api/kundli", testDataRoutes);

/**
 * --------------------------------------------
 *          TEST CONNECTION ENDPOINT
 * --------------------------------------------
 */
app.get("/", (req, res) => res.send("Astro Chat Server Running 🚀"));

app.use(errorHandler);

app.get('/connect', async (req, res) => {
  try {
    const result = await test(); // Assuming test() is defined elsewhere
    res.status(200).json({
      message: 'Database connection successful',
      result
    });
  } catch (error) {
    console.error('Database connection error:', error);
    res.status(500).json({ error: 'Database connection failed' });
  }
});


/**
 * --------------------------------------------
 *         MIGRATION ENDPOINT (MANUAL TRIGGER)
 * --------------------------------------------
 */
app.post('/api/migrate-frameworks', async (req, res) => {
  try {
    const { migrateFrameworksToPinecone } = require('./scripts/migrateExistingFrameworks');
    await migrateFrameworksToPinecone();
    res.status(200).json({ message: 'Migration completed successfully!' });
  } catch (error) {
    console.error('Migration API error:', error);
    res.status(500).json({ error: error.message || 'Migration failed' });
  }
});


/**
 * --------------------------------------------
 *                HEALTH CHECK
 * --------------------------------------------
 */
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'Server is running' });
});


/**
 * --------------------------------------------
 *                 START SERVER
 * --------------------------------------------
 */
const PORT = process.env.PORT || 3000;

server.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Server running on port ${PORT}`);
});

module.exports = app;
