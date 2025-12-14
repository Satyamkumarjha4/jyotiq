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
      // Always trust authenticated user (never the request body)
      const userId = req.userId?.toString() || req.user?.id?.toString() || req.user?._id?.toString();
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
      let charts = null;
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

      // 6️⃣ Create Mongo Session
      let session;
      let sessionId;
      
      try {
        session = await ChatSession.create({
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
        sessionId = session._id.toString();
      } catch (mongoError) {
        console.error(`[SESSION] MongoDB session create failed for user ${userId}:`, mongoError);
        return res.status(503).json({
          success: false,
          error: "SESSION_CREATE_FAILED",
          message: "Unable to create session at the moment. Please try again shortly."
        });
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
        isTemporary: false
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
      const userId = req.userId?.toString(); // authenticated user only
      const requestedUserId = req.params?.userId?.toString();

      if (!userId) {
        return res.status(400).json({ error: "userId required" });
      }

      if (requestedUserId && requestedUserId !== userId) {
        return res.status(403).json({ error: "UNAUTHORIZED" });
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
