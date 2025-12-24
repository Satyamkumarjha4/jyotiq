const ChatSession = require("../models/S_ChatSession");
const prisma = require("../config/prismaClient");
const { fetchChartsFromPyHora } = require("../services/S_pyjhora");
const { buildSnapshot } = require("../services/S_snapshotBuilder");

async function fetchSSOUser(userId) {
  console.log("[SSO] Fetch user:", userId);

  const user = await prisma.sso_login.findUnique({
    where: { id: Number(userId) },
    select: {
      name: true,
      birth_date: true,
      birth_time: true,
      birth_place: true,
      latitude: true,
      longitude: true,
      tz_num: true
    }
  });

  if (!user) throw new Error("SSO_USER_NOT_FOUND");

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

module.exports = {

  // CREATE SESSION
  async createSession(req, res, next) {
    try {
      const userId = req.userId; // INTEGER ONLY
      const { category = "general", title } = req.body;

      console.log("[SESSION][CREATE] body:", req.body);
      console.log("[SESSION][AUTH CHECK] req.userId =", userId);

      // 🔒 AUTH GUARD
      if (!userId || Number.isNaN(Number(userId))) {
        return res.status(401).json({
          success: false,
          error: "AUTH_REQUIRED",
          message: "Authenticated userId missing or invalid"
        });
      }

      // 🔎 FETCH SSO USER SAFELY
      let user;
      try {
        user = await fetchSSOUser(userId);
      } catch (err) {
        if (err.message === "SSO_USER_NOT_FOUND") {
          return res.status(404).json({
            success: false,
            error: "USER_NOT_FOUND",
            message: `No SSO user found for userId ${userId}`
          });
        }
        throw err;
      }

      console.log("[SESSION] Calling PyHora…");
      const rawCharts = await fetchChartsFromPyHora(user, category);

      console.log("[SESSION] Raw charts received");
      const snapshot = buildSnapshot(rawCharts, category);

      console.log("[SESSION] Snapshot built");

      const session = await ChatSession.create({
        userId,
        category,
        title: title || `Astrology Session - ${category}`,
        kundliSnapshot: {
          ...snapshot,
          generatedAt: new Date()
        },
        modelConfig: {
          modelName: process.env.OPENAI_MODEL || "gpt-4o-mini",
          temperature: 0.2,
          maxTokens: 900
        }
      });

      console.log("[SESSION] Created:", session._id);

      return res.json({ success: true, session });

    } catch (err) {
      console.error("[SESSION][ERROR]", err);
      next(err);
    }
  },

  // LIST SESSIONS
  async listSessions(req, res, next) {
    try {
      const userId = req.userId;
      const requestedUserId = Number(req.params.userId);

      if (requestedUserId !== userId) {
        return res.status(403).json({ error: "UNAUTHORIZED" });
      }

      const sessions = await ChatSession.find({ userId })
        .sort({ updatedAt: -1 });

      console.log(`[SESSION][LIST] user=${userId} count=${sessions.length}`);

      res.json({ success: true, sessions });

    } catch (err) {
      next(err);
    }
  },

  // DELETE (ARCHIVE) SESSION
  async deleteSession(req, res, next) {
    try {
      const userId = req.userId;
      const { sessionId } = req.params;

      const session = await ChatSession.findOneAndUpdate(
        { _id: sessionId, userId },
        { status: "archived" },
        { new: true }
      );

      if (!session) {
        return res.status(404).json({ error: "SESSION_NOT_FOUND" });
      }

      console.log(`[SESSION][ARCHIVE] session=${sessionId}`);

      res.json({ success: true, session });

    } catch (err) {
      next(err);
    }
  }
};
