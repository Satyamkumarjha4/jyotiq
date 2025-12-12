// src/controllers/sessions.controller.js

const prisma = require("../config/prismaClient");
const ChatSession = require("../models/S_ChatSession");
const OperationLog = require("../models/S_OperationLog");
const { getRedisClient } = require("../config/redis");
const { buildPlainEnglishSnapshotFromKundli } = require("../services/S_snapshotBuilder");
const { kundliSnapshotTTL } = require("../config/index");

const redis = getRedisClient();

function serialize(obj) {
  return JSON.parse(
    JSON.stringify(obj, (_key, value) =>
      typeof value === "bigint" ? value.toString() : value
    )
  );
}

/* ============================================
   Redis Helpers
============================================ */
async function getCachedSnapshotByKundliId(kundliId) {
  if (!redis) return null;
  const raw = await redis.get(`kundli_snapshot:${kundliId}`);
  if (!raw) return null;

  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

async function setCachedSnapshotByKundliId(kundliId, snapshot) {
  if (!redis) return;
  await redis.set(
    `kundli_snapshot:${kundliId}`,
    JSON.stringify(snapshot),
    "EX",
    kundliSnapshotTTL
  );
}

/* ============================================
   Fetch Kundli Snapshot from SQL (Prisma)
============================================ */
async function fetchKundaliSnapshotFromDB(kundliId) {
  const [birthChart, dasha, divisional, navatara] = await Promise.all([
    prisma.birth_chart_data.findFirst({
      where: { user_id: kundliId },
    }),

    prisma.dasha_data.findFirst({
      where: { user_id: kundliId },
    }),

    prisma.divisional_chart_data.findMany({
      where: { user_id: kundliId },
    }),

    prisma.navatara_data.findFirst({
      where: { user_id: kundliId },
    }),
  ]);

  return { birthChart, dasha, divisional, navatara };
}

/* ============================================
   Controller: CREATE SESSION
============================================ */
module.exports = {
  async createSession(req, res, next) {
    try {
      const { userId, kundliId, title } = req.body;

      if (!userId || !kundliId) {
        return res.status(400).json({ error: "userId and kundliId required" });
      }

      /* ----------------------------
         1. Try Redis Cache First
      ----------------------------- */
      let snapshot = await getCachedSnapshotByKundliId(kundliId);

      if (snapshot) {
        await OperationLog.create({
          sessionId: null,
          level: "info",
          event: "snapshot_cache_hit",
          message: `Snapshot cache hit for kundliId ${kundliId}`,
          meta: { kundliId },
        });
      } else {
        /* -------------------------------------------
           2. Fetch Snapshot Pieces from MySQL (Prisma)
        -------------------------------------------- */
        const kundliData = await fetchKundaliSnapshotFromDB(kundliId);

        await OperationLog.create({
          sessionId: null,
          level: "info",
          event: "fetch_kundli",
          message: `Fetched kundli snapshot from DB for ${kundliId}`,
          meta: { kundliId, userId },
        });

        /* -------------------------------------------
           3. Convert Into English Snapshot
        -------------------------------------------- */
        snapshot = buildPlainEnglishSnapshotFromKundli(kundliData);

        /* -------------------------------------------
           4. Store to Redis Cache
        -------------------------------------------- */
        await setCachedSnapshotByKundliId(kundliId, snapshot);

        await OperationLog.create({
          sessionId: null,
          level: "info",
          event: "snapshot_cache_set",
          message: `Snapshot cached for ${kundliId}`,
        });
      }

      /* -------------------------------------------
         5. Create MongoDB Chat Session
      -------------------------------------------- */
      const session = await ChatSession.create({
        userId,
        kundliId,
        title: title || `Kundli Chat - ${userId}`,

        kundliSnapshot: {
          summary: snapshot.short,
          essentials: snapshot.essentials,
          generatedAt: new Date(),
        },

        modelConfig: {
          modelName: process.env.OPENAI_MODEL || "gpt-4o-mini",
          temperature: 0.2,
          maxTokens: 800,
        },
      });

      await OperationLog.create({
        sessionId: session._id,
        level: "info",
        event: "create_session",
        message: `Created session ${session._id}`,
        meta: { sessionId: session._id },
      });

      return res.json({
        sessionId: session._id,
        kundliSnapshot: session.kundliSnapshot,
        modelConfig: session.modelConfig,
      });

    } catch (err) {
      next(err);
    }
  },

  /* ============================================
     Controller: DELETE SESSION (Archive)
  ============================================ */
  async deleteSession(req, res, next) {
    try {
      const { sessionId } = req.params;

      if (!sessionId) {
        return res.status(400).json({ error: "sessionId required" });
      }

      const session = await ChatSession.findByIdAndUpdate(
        sessionId,
        { status: "archived" },
        { new: true }
      );

      await OperationLog.create({
        sessionId,
        level: "info",
        event: "delete_session",
        message: `Archived session ${sessionId}`,
      });

      return res.json({ success: true, session });

    } catch (err) {
      next(err);
    }
  },

  /* ============================================
     Controller: LIST SESSIONS FOR A USER
  ============================================ */
  async listSessions(req, res, next) {
    try {
      const { userId } = req.params;

      if (!userId) {
        return res.status(400).json({ error: "userId required" });
      }

      const sessions = await ChatSession.find({ userId }).sort({ updatedAt: -1 });

      await OperationLog.create({
        sessionId: null,
        level: "info",
        event: "list_sessions",
        message: `Listed ${sessions.length} sessions for user ${userId}`,
        meta: { userId, count: sessions.length },
      });

      return res.json({ sessions });

    } catch (err) {
      next(err);
    }
  },
};
