// src/controllers/S_sessionController.js

const ChatSession = require("../models/S_ChatSession");
const OperationLog = require("../models/S_OperationLog");
const prisma = require("../config/prismaClient");
const { getRedisClient } = require("../config/redis");
const { fetchChartsFromPyHora, chartsForCategory } = require("../services/S_pyjhora");
const { buildSnapshot } = require("../services/S_snapshotBuilder");
const { logOperation } = require("../utils/operationLog"); // Non-blocking log helper

const redis = getRedisClient();

/* --------------------------------------------------
   Redis Helpers
-------------------------------------------------- */
async function getCachedSnapshot(userId, category) {
  if (!redis) return null;

  const key = `snapshot:user:${userId}:cat:${category}`;
  const raw = await redis.get(key);
  return raw ? JSON.parse(raw) : null;
}

async function cacheSnapshot(userId, category, snapshot) {
  if (!redis) return;

  const key = `snapshot:user:${userId}:cat:${category}`;
  await redis.set(key, JSON.stringify(snapshot), "EX", 3600); // 1 hour TTL
}

/* --------------------------------------------------
   Fetch User Birth Details from sso_login table
-------------------------------------------------- */
async function getUserBirthDetails(userId) {
  const user = await prisma.sso_login.findUnique({
    where: { id: Number(userId) },
    select: {
      parentAccountId: true,
      name: true,
      birth_date: true,
      birth_time: true,
      birth_place: true,
      latitude: true,
      longitude: true,
      tz_num: true
    }
  });

  if (!user) {
    throw new Error(`Birth details not found for userId ${userId}`);
  }

  return {
    name: user.name,
    birth_date: user.birth_date,
    birth_time: user.birth_time,
    birth_place: user.birth_place,
    latitude: Number(user.latitude),
    longitude: Number(user.longitude),
    tz_offset: Number(user.tz_num)
  };
}

/* --------------------------------------------------
   Controller: Create New Session
-------------------------------------------------- */
module.exports = {
  async createSession(req, res, next) {
    try {
      // Get userId from body, params, or authenticated user
      const userId = req.body?.userId || req.params?.userId || req.user?.id || req.user?._id?.toString() || req.userId;
      const { title, category = "general" } = req.body;

      if (!userId) {
        return res.status(400).json({ error: "userId is required" });
      }

      // 1️⃣ Fetch birth details from SQL (sso_login)
      let birthDetails;
      try {
        birthDetails = await getUserBirthDetails(userId);
      } catch (error) {
        console.error(`[SESSION] Failed to fetch birth details for user ${userId}:`, error);
        return res.status(404).json({ 
          error: `Birth details not found for userId ${userId}` 
        });
      }

      // 2️⃣ Check Redis for cached snapshot
      let snapshot = await getCachedSnapshot(userId, category);
      if (snapshot) {
        logOperation({
          sessionId: null,
          userId: String(userId),
          level: "info",
          event: "snapshot_cache_hit",
          message: `Using cached snapshot for ${userId} (${category})`
        });
      } else {
        // 3️⃣ No cache → Fetch charts from PyHora
        logOperation({
          sessionId: null,
          userId: String(userId),
          level: "info",
          event: "pyhora_fetch_start",
          message: "Calling PyHora for charts..."
        });

        let charts;
        try {
          charts = await fetchChartsFromPyHora(birthDetails, category);
        } catch (error) {
          console.error(`[SESSION] PyHora API error for user ${userId}:`, error);
          return res.status(500).json({
            error: "CHART_FETCH_FAILED",
            message: "Failed to fetch astrological charts. Please try again later."
          });
        }

        // 4️⃣ Build snapshot (full charts + summary)
        snapshot = buildSnapshot(charts);

        // 5️⃣ Store in Redis
        await cacheSnapshot(userId, category, snapshot);

        logOperation({
          sessionId: null,
          userId: String(userId),
          level: "info",
          event: "snapshot_cached",
          message: `Snapshot created & cached for ${userId}`
        });
      }

      // Ensure snapshot has fullCharts structure
      if (!snapshot.fullCharts && charts) {
        snapshot.fullCharts = buildSnapshot(charts).fullCharts;
      }

      // 6️⃣ Create Mongo Session (with timeout handling)
      let session;
      let sessionId;
      
      try {
        // Try to create session in MongoDB with timeout
        const createPromise = ChatSession.create({
          userId: String(userId),
          category,
          title: title || `Astrology Session - ${category}`,
          kundliSnapshot: {
            short: snapshot.short,
            essentials: snapshot.essentials,
            fullCharts: snapshot.fullCharts,
            generatedAt: new Date()
          },
          modelConfig: {
            modelName: process.env.OPENAI_MODEL || "gpt-4o-mini",
            temperature: 0.25,
            maxTokens: 900
          }
        });

        // Add timeout to prevent hanging (5 seconds)
        const timeoutPromise = new Promise((_, reject) => {
          setTimeout(() => reject(new Error('MongoDB operation timed out')), 5000);
        });

        session = await Promise.race([createPromise, timeoutPromise]);
        sessionId = session._id.toString();
      } catch (mongoError) {
        // If MongoDB is not available or times out, create a temporary session
        const isTimeout = mongoError.message && (
          mongoError.message.includes('buffering timed out') || 
          mongoError.message.includes('timed out') ||
          mongoError.message.includes('MongoDB operation timed out')
        );
        
        if (isTimeout || mongoError.name === 'MongooseError') {
          console.warn(`[SESSION] MongoDB not available or timed out for user ${userId}:`, mongoError.message);
          console.warn(`[SESSION] Creating temporary session (not persisted to database)`);
          
          // Generate a temporary session ID
          const crypto = require('crypto');
          sessionId = `temp_${crypto.randomBytes(12).toString('hex')}`;
          
          session = {
            _id: sessionId,
            userId: String(userId),
            category,
            title: title || `Astrology Session - ${category}`,
            kundliSnapshot: {
              short: snapshot.short,
              essentials: snapshot.essentials,
              fullCharts: snapshot.fullCharts,
              generatedAt: new Date()
            },
            modelConfig: {
              modelName: process.env.OPENAI_MODEL || "gpt-4o-mini",
              temperature: 0.25,
              maxTokens: 900
            },
            isTemporary: true // Flag to indicate this is not persisted
          };
        } else {
          // For other unexpected errors, throw
          throw mongoError;
        }
      }

      // 7️⃣ Log creation
      logOperation({
        sessionId: sessionId,
        userId: String(userId),
        level: "info",
        event: "session_created",
        message: `Session created successfully`
      });

      return res.json({
        success: true,
        sessionId: sessionId,
        snapshot: session.kundliSnapshot,
        modelConfig: session.modelConfig,
        isTemporary: session.isTemporary || false
      });

    } catch (err) {
      next(err);
    }
  },

  /* --------------------------------------------------
     Controller: Delete Session (Soft Archive)
  -------------------------------------------------- */
  async deleteSession(req, res, next) {
    try {
      const { sessionId } = req.params;
      const userId = req.userId; // Get from authenticated user

      if (!sessionId) {
        return res.status(400).json({ error: "sessionId required" });
      }

      // Ensure user owns the session before archiving
      const session = await ChatSession.findOneAndUpdate(
        { _id: sessionId, userId: String(userId) },
        { status: "archived" },
        { new: true }
      );

      if (!session) {
        return res.status(404).json({ error: "Session not found or unauthorized" });
      }

      logOperation({
        sessionId,
        userId: String(userId),
        level: "info",
        event: "session_archived",
        message: `Session ${sessionId} archived`
      });

      return res.json({ success: true, session });
    } catch (err) {
      next(err);
    }
  },

  /* --------------------------------------------------
     Controller: List Sessions for User
  -------------------------------------------------- */
  async listSessions(req, res, next) {
    try {
      const userId = req.params?.userId || req.userId; // Support both param and authenticated user

      if (!userId) {
        return res.status(400).json({ error: "userId required" });
      }

      const sessions = await ChatSession.find({ userId: String(userId) }).sort({
        updatedAt: -1
      });

      logOperation({
        sessionId: null,
        userId: String(userId),
        level: "info",
        event: "list_sessions",
        message: `Fetched ${sessions.length} sessions for user ${userId}`
      });

      return res.json({ success: true, sessions });
    } catch (err) {
      next(err);
    }
  }
};
