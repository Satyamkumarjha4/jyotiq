// src/controllers/S_sessionController.js

const prisma = require("../config/prismaClient"); // only used to get user birth details
const ChatSession = require("../models/S_ChatSession");
const OperationLog = require("../models/S_OperationLog");
const { logOperation } = require("../utils/operationLog"); // Non-blocking log helper

const { getRedisClient } = require("../config/redis");

// services
const { fetchChartsFromPyJhora } = require("../services/S_pyjhora");
const { chartsForCategory } = require("../services/S_categorySelector");
const { buildSnapshot } = require("../services/S_snapshotBuilder");

const redis = getRedisClient();
const REDIS_TTL = 60 * 60 * 24; // 24 hours


/* ---------------------------------------------------------
   DATE / TIME EXTRACTORS (SAFE)
---------------------------------------------------------- */
function extractDate(input) {
  if (!input) return null;

  // Date object
  if (input instanceof Date) {
    return input.toISOString().split("T")[0];
  }

  const str = String(input).trim();

  if (str.includes(" ")) {
    return str.split(" ")[0];
  }

  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
    return str;
  }

  if (str.includes("T")) {
    return str.split("T")[0];
  }

  return null;
}

function extractTime(input) {
  if (!input) return null;

  if (input instanceof Date) {
    return input.toTimeString().split(" ")[0];
  }

  const str = String(input).trim();

  if (str.includes(" ")) {
    return str.split(" ")[1];
  }

  if (/^\d{2}:\d{2}(:\d{2})?$/.test(str)) {
    return str;
  }

  if (str.includes("T")) {
    return str.split("T")[1].split(".")[0];
  }

  return null;
}


/* ---------------------------------------------------------
   Redis Helpers
---------------------------------------------------------- */
async function getCachedCharts(userId, category) {
  if (!redis) return null;

  const key = `pyjhora:${userId}:${category}`;
  const raw = await redis.get(key);
  if (!raw) return null;

  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

async function setCachedCharts(userId, category, charts) {
  if (!redis) return;

  const key = `pyjhora:${userId}:${category}`;
  await redis.set(key, JSON.stringify(charts), "EX", REDIS_TTL);
}


/* ---------------------------------------------------------
   Fetch Birth Details From SQL
---------------------------------------------------------- */
async function getUserBirthDetails(userId) {
  const user = await prisma.sso_login.findUnique({
    where: { id: Number(userId) }
  });

  if (!user) throw new Error("User not found");

  return {
    name: user.name,
    birth_date: extractDate(user.birth_date),
    birth_time: extractTime(user.birth_time),
    birth_place: user.birth_place,
    latitude: Number(user.latitude),
    longitude: Number(user.longitude),
    tz_offset: Number(user.tz_num),
  };
}


/* ================================================================
   MAIN CONTROLLER EXPORT
================================================================ */
module.exports = {

  /* ---------------------------------------------------------
      CREATE SESSION
  ---------------------------------------------------------- */
  async createSession(req, res, next) {
    try {
      // Get userId from body, params, or authenticated user
      const userId = req.body?.userId || req.params?.userId || req.user?.id || req.user?._id?.toString();
      const { category, title } = req.body;

      // Validate inputs early (before any async operations)
      if (!userId) {
        return res.status(400).json({ 
          success: false,
          error: "USER_ID_REQUIRED",
          message: "userId is required in request body, params, or authentication"
        });
      }

      if (!category) {
        return res.status(400).json({ 
          success: false,
          error: "CATEGORY_REQUIRED",
          message: "category is required (e.g., 'marriage', 'career', 'health')"
        });
      }

      // Validate category is one of the allowed values
      const allowedCategories = ['marriage', 'career', 'health', 'love', 'travel', 'wealth', 'general'];
      if (!allowedCategories.includes(category)) {
        return res.status(400).json({
          success: false,
          error: "INVALID_CATEGORY",
          message: `category must be one of: ${allowedCategories.join(', ')}`
        });
      }

      /* STEP 1 — Fetch Birth Details from SQL */
      let userBirthData;
      try {
        userBirthData = await getUserBirthDetails(userId);
      } catch (error) {
        console.error(`[SESSION] Failed to fetch birth details for user ${userId}:`, error);
        return res.status(404).json({
          success: false,
          error: "USER_NOT_FOUND",
          message: `User ${userId} not found in database. Please ensure user exists in Astroraag system.`
        });
      }

      /* STEP 2 — Required chart types */
      const requiredCharts = chartsForCategory(category);

      /* STEP 3 — Try Redis cache */
      let charts = await getCachedCharts(userId, category);

      if (!charts) {
        logOperation({
          level: "info",
          event: "cache_miss",
          message: `Cache miss for ${userId}-${category}`,
          meta: { userId, category }
        });

        /* STEP 4 — Fetch from PyJhora */
        let apiResult;
        try {
          apiResult = await fetchChartsFromPyJhora(userBirthData, category);
        } catch (error) {
          console.error(`[SESSION] PyJhora API error for user ${userId}:`, error);
          return res.status(500).json({
            success: false,
            error: "CHART_FETCH_FAILED",
            message: "Failed to fetch astrological charts. Please try again later."
          });
        }

        charts = {};
        for (let key of requiredCharts) {
          if (apiResult && apiResult[key]) charts[key] = apiResult[key];
        }

        // Only cache if we got valid charts
        if (Object.keys(charts).length > 0) {
          await setCachedCharts(userId, category, charts);
        }

        logOperation({
          level: "info",
          event: "cache_set",
          message: `PyHora data cached for ${userId}-${category}`,
          meta: { userId, category }
        });
      } else {
        logOperation({
          level: "info",
          event: "cache_hit",
          message: `Cache hit for ${userId}-${category}`,
          meta: { userId, category }
        });
      }

      /* STEP 5 — Build Snapshot */
      const snapshot = buildSnapshot(charts);

      /* STEP 6 — Create Mongo Session */
      let session;
      let sessionId;
      
      try {
        // Try to create session in MongoDB with timeout
        const createPromise = ChatSession.create({
          userId: String(userId),
          category,
          title: title || `${category} session`,
          kundliSnapshot: snapshot,
          charts,
          modelConfig: {
            modelName: process.env.OPENAI_MODEL || "gpt-4o-mini",
            temperature: 0.2,
            maxTokens: 800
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
            title: title || `${category} session`,
            kundliSnapshot: snapshot,
            charts,
            modelConfig: {
              modelName: process.env.OPENAI_MODEL || "gpt-4o-mini",
              temperature: 0.2,
              maxTokens: 800
            },
            isTemporary: true // Flag to indicate this is not persisted
          };
        } else {
          // For other unexpected errors, throw
          throw mongoError;
        }
      }

      logOperation({
        sessionId: sessionId,
        userId: String(userId),
        level: "info",
        event: "create_session",
        message: `Session created for user ${userId}${session.isTemporary ? ' (temporary - MongoDB not available)' : ''}`,
      });

      return res.json({
        success: true,
        sessionId: sessionId,
        snapshot,
        charts: charts || {},
        message: session.isTemporary 
          ? "Session created successfully (temporary - MongoDB not available)" 
          : "Session created successfully",
        isTemporary: session.isTemporary || false
      });

    } catch (err) {
      console.error("[SESSION] Create session error:", err);
      next(err);
    }
  },


  /* ---------------------------------------------------------
      LIST SESSIONS
  ---------------------------------------------------------- */
  async listSessions(req, res, next) {
    try {
      const { userId } = req.params;

      if (!userId) return res.status(400).json({ error: "userId required" });

      const sessions = await ChatSession.find({
        userId: String(userId)   // IMPORTANT FIX
      }).sort({ updatedAt: -1 });

      return res.json({ success: true, sessions });
    } catch (err) {
      next(err);
    }
  },


  /* ---------------------------------------------------------
      DELETE (ARCHIVE) SESSION
  ---------------------------------------------------------- */
  async deleteSession(req, res, next) {
    try {
      const { sessionId } = req.params;

      if (!sessionId)
        return res.status(400).json({ error: "sessionId required" });

      const session = await ChatSession.findByIdAndUpdate(
        sessionId,
        { status: "archived" },
        { new: true }
      );

      logOperation({
        sessionId,
        level: "info",
        event: "archive_session",
        message: `Archived session ${sessionId}`,
      });

      return res.json({ success: true, session });

    } catch (err) {
      next(err);
    }
  }
};
