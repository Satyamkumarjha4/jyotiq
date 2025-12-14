const ChatSession = require("../models/S_ChatSession");
const Message = require("../models/S_Message");
const OperationLog = require("../models/S_OperationLog");

const { deductOneToken } = require("../services/S_deductToken");
const { streamLLMResponse } = require("./S_LLMController");
const mongoose = require("mongoose");
// (crypto previously used for hashing; kept out now in favor of client idempotency keys)

// --------------------------------------------------------------
// 🔥 Build Full Astrology Context for LLM
// --------------------------------------------------------------
function buildAstrologyContext(fullCharts) {
  if (!fullCharts) return "No chart data available.";

  const birth = fullCharts.birth_chart || {};
  const dashas = fullCharts.dasha || {};
  const doshas = fullCharts.doshas || {};
  const special = fullCharts.special_lagnas || {};
  const transit = fullCharts.transit || {};
  const div = fullCharts.divisional_charts || {};

  // Planet summary
  const planetSummary = (birth.planets || [])
    .map(p => `${p.name}: ${p.sign} (house ${p.house})`)
    .join(", ");

  // Dasha summary
  const dashaSummary = dashas.dasha_list
    ? dashas.dasha_list.slice(0, 5).map(d => `${d.maha_dasha_planet} → ${d.start_date} to ${d.end_date}`).join("; ")
    : "No Dasha Data";

  // Divisional charts summary (light)
  const divisionalSummary = Object.entries(div)
    .map(([chartKey, chart]) => {
      const asc = chart.ascendant || "NA";
      const planets = chart.planets
        ?.map(p => `${p.name}-${p.sign}`)
        .join(", ");
      return `${chartKey.toUpperCase()}: Asc ${asc}, Planets: ${planets}`;
    })
    .join("\n");

  return `
BIRTH CHART
•⁠  ⁠Ascendant: ${birth.ascendant || "Unknown"}
•⁠  ⁠Planets: ${planetSummary}

DASHA SUMMARY
${dashaSummary}

DOSHAS
${JSON.stringify(doshas)}

SPECIAL LAGNAS
${Object.keys(special).join(", ")}

TRANSIT
${JSON.stringify(transit.transit_summary || transit)}

DIVISIONAL CHARTS
${divisionalSummary}
`;
}

// --------------------------------------------------------------
// 📌 Controller
// --------------------------------------------------------------
module.exports = {
  async getMessages(req, res, next) {
    try {
      const { sessionId } = req.params;
      if (!mongoose.Types.ObjectId.isValid(sessionId)) {
        return res.status(400).json({ success: false, error: "INVALID_SESSION_ID" });
      }
      const messages = await Message.find({ sessionId }).sort({ createdAt: 1 });

      return res.json({ success: true, messages });
    } catch (err) {
      next(err);
    }
  },

  async sendMessage(req, res, next) {
    try {
      const { sessionId } = req.params;
      if (!mongoose.Types.ObjectId.isValid(sessionId)) {
        return res.status(400).json({ success: false, error: "INVALID_SESSION_ID" });
      }

      // Always trust authenticated user (never the request body)
      const userId =
        req.userId?.toString() ||
        req.user?.id?.toString() ||
        req.user?._id?.toString();

      const { message, clientMessageId } = req.body || {};

      if (!message) return res.status(400).json({ error: "Message is required" });
      if (typeof message !== "string" || !message.trim()) {
        return res.status(400).json({ error: "Message is required" });
      }
      if (message.length > 2000) {
        return res.status(400).json({ error: "Message too long (max 2000 chars)" });
      }
      if (!userId) {
        return res.status(401).json({ error: "Authentication required" });
      }

      const session = await ChatSession.findById(sessionId);
      if (!session) return res.status(404).json({ error: "Session not found" });
      if (session.userId?.toString() !== userId.toString()) {
        return res.status(403).json({ error: "UNAUTHORIZED_SESSION_ACCESS" });
      }
      if (session.status && session.status !== "active") {
        return res.status(409).json({ error: "SESSION_NOT_ACTIVE", status: session.status });
      }

      const normalizedMessage = message.trim();
      const headerKey = req.headers["x-idempotency-key"];
      const effectiveClientMessageId =
        (typeof clientMessageId === "string" && clientMessageId.trim()) ? clientMessageId.trim() :
        (typeof headerKey === "string" && headerKey.trim()) ? headerKey.trim() :
        null;

      // --------------------------------------------------------------
      // TOKEN DEDUCTION (with duplicate detection)
      // --------------------------------------------------------------
      let tokenDeductionResult = null;
      try {
        tokenDeductionResult = await deductOneToken(userId, sessionId, {
          reason: "message_usage",
          clientMessageId: effectiveClientMessageId,
          idempotencyKey: effectiveClientMessageId,
          metadata: {
            messageLength: normalizedMessage.length,
            timestamp: new Date().toISOString(),
          }
        });
      } catch (tokenErr) {
        if (tokenErr.message === "INSUFFICIENT_TOKENS" || tokenErr.code === "INSUFFICIENT_TOKENS") {
          return res.status(403).json({ 
            error: "Insufficient tokens",
            balance: tokenErr.balance || 0,
            message: "You don't have enough tokens to send this message. Please purchase more tokens."
          });
        }
        if (tokenErr.message === "DUPLICATE_DEDUCTION" || tokenErr.code === "DUPLICATE_DEDUCTION") {
          console.warn(`[CHAT] Duplicate token deduction prevented for session ${sessionId}`);
          // If duplicate, do not re-process; return ok so client retry is safe.
          return res.status(200).json({
            success: true,
            duplicate: true,
            message: "Duplicate request ignored (already processed)"
          });
        }
        // For other errors, throw to be handled by error handler
        throw tokenErr;
      }

      // --------------------------------------------------------------
      // SAVE USER MESSAGE
      // --------------------------------------------------------------
      await Message.create({
        sessionId,
        sender: "user",
        message: normalizedMessage,
        meta: {
          ...(effectiveClientMessageId ? { clientMessageId: effectiveClientMessageId } : {}),
          tokenDeduction: tokenDeductionResult || null
        }
      });

      await OperationLog.create({
        sessionId,
        userId,
        level: "info",
        event: "user_message",
        message: normalizedMessage,
        metadata: {
          ...(effectiveClientMessageId ? { clientMessageId: effectiveClientMessageId } : {}),
          tokenDeduction: tokenDeductionResult || null
        }
      });

      // --------------------------------------------------------------
      // FETCH CHAT HISTORY
      // --------------------------------------------------------------
      const history = await Message.find({ sessionId })
        .sort({ createdAt: 1 })
        .limit(15);

      // --------------------------------------------------------------
      // BUILD ASTROLOGY CONTEXT USING FULL CHARTS
      // --------------------------------------------------------------
      const contextText = buildAstrologyContext(session.kundliSnapshot?.fullCharts);

      // --------------------------------------------------------------
      // STREAM LLM RESPONSE
      // --------------------------------------------------------------
      const fullReply = await streamLLMResponse({
        snapshot: session.kundliSnapshot,
        astrologyContext: contextText,
        history,
        userMessage: normalizedMessage,
        sessionId,
        res,
      });

      // --------------------------------------------------------------
      // SAVE LLM MESSAGE
      // --------------------------------------------------------------
      if (fullReply) {
        await Message.create({
          sessionId,
          sender: "assistant",
          message: fullReply
        });

        await OperationLog.create({
          sessionId,
          userId,
          level: "info",
          event: "assistant_message_saved",
          message: fullReply.slice(0, 200) + "..."
        });
      }

    } catch (err) {
      // If streaming already started/ended, avoid attempting JSON response.
      if (res.headersSent) {
        console.error("[CHAT] Error after headers sent:", err);
        return;
      }
      next(err);
    }
  }
};
