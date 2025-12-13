// src/controllers/S_sessionController.js

const prisma = require("../config/prismaClient"); // only used to get user birth details
const ChatSession = require("../models/S_ChatSession");
const OperationLog = require("../models/S_OperationLog");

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
      const { userId, category, title } = req.body;

      if (!userId || !category) {
        return res.status(400).json({ error: "userId and category required" });
      }

      /* STEP 1 — Fetch Birth Details from SQL */
      const userBirthData = await getUserBirthDetails(userId);

      /* STEP 2 — Required chart types */
      const requiredCharts = chartsForCategory(category);

      /* STEP 3 — Try Redis cache */
      let charts = await getCachedCharts(userId, category);

      if (!charts) {
        await OperationLog.create({
          level: "info",
          event: "cache_miss",
          message: `Cache miss for ${userId}-${category}`,
          meta: { userId, category }
        });

        /* STEP 4 — Fetch from PyJhora */
        const apiResult = await fetchChartsFromPyJhora(userBirthData, category);

        charts = {};
        for (let key of requiredCharts) {
          if (apiResult[key]) charts[key] = apiResult[key];
        }

        await setCachedCharts(userId, category, charts);

        await OperationLog.create({
          level: "info",
          event: "cache_set",
          message: `PyHora data cached for ${userId}-${category}`,
          meta: { userId, category }
        });
      } else {
        await OperationLog.create({
          level: "info",
          event: "cache_hit",
          message: `Cache hit for ${userId}-${category}`,
          meta: { userId, category }
        });
      }

      /* STEP 5 — Build Snapshot */
      const snapshot = buildSnapshot(charts);

      /* STEP 6 — Create Mongo Session */
      const session = await ChatSession.create({
        userId: String(userId),   // IMPORTANT FIX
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

      await OperationLog.create({
        sessionId: session._id,
        level: "info",
        event: "create_session",
        message: `Session created for user ${userId}`,
      });

      return res.json({
        success: true,
        sessionId: session._id,
        snapshot,
        charts
      });

    } catch (err) {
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

      await OperationLog.create({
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
