const express = require('express');
const cors = require('cors');
require('dotenv').config();

// Import database connection
const connectDB = require('./config/database');
const vectorService = require('./services/vectorService');

// Import routes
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
// Import LLM service for initialization
const { initGeminiApi } = require('./services/llmService');
const {test} = require("./test/connection")

// In server.js
const chatRoutes = require('./routes/chatRoutes');
const reportRoutes = require('./routes/reportRoutes');
const simpleChatRoutes = require('./routes/simpleChatRoutes');
const { createServer } = require('http');
const { Server } = require('socket.io');
const app = express();

// Create HTTP server
const server = createServer(app);

// Attach socket.io
const io = new Server(server, {
  cors: { origin: "*" }
});

// Make io accessible in routes
app.set('io', io);

// Initialize Gemini API
initGeminiApi()
  .then(() => console.log('Gemini API initialized'))
  .catch(err => console.error('Failed to initialize Gemini API:', err));

// Initialize vector service After Gemini API initialization:
vectorService.initialize()
  .then(() => console.log('Vector service initialized'))
  .catch(err => console.error('Failed to initialize vector service:', err));

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Connect to MongoDB
connectDB();

// API Routes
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

app.get('/connect', async (req, res) => {
  try {
    const result = await test();
    res.status(200).json({ message: 'Database connection successful', result });
  } catch (error) {
    console.error('Database connection error:', error);
    res.status(500).json({ error: 'Database connection failed' });
  }
});

// Add migration API route
app.post('/api/migrate-frameworks', async (req, res) => { 
  try {
    // Dynamically import the migration function to avoid running on server start
    const migrateFrameworksToPinecone = require('./scripts/migrateExistingFrameworks').migrateFrameworksToPinecone;
    await migrateFrameworksToPinecone();
    res.status(200).json({ message: 'Migration completed successfully!' });
  } catch (error) {
    console.error('Migration API error:', error);
    res.status(500).json({ error: error.message || 'Migration failed' });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'Server is running' });
});

// Start the server
const PORT = process.env.PORT || 3000;
server.listen(PORT,'0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = app; // For testing purposes