const ChatSession = require("../models/S_ChatSession");
const Message = require("../models/S_Message");
const OperationLog = require("../models/S_OperationLog");

const { deductOneToken } = require("../services/S_deductToken");
const { streamLLMResponse } = require("./S_LLMController");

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
      const messages = await Message.find({ sessionId }).sort({ createdAt: 1 });

      return res.json({ success: true, messages });
    } catch (err) {
      next(err);
    }
  },

  async sendMessage(req, res, next) {
    try {
      const { sessionId } = req.params;
      const { userId, message } = req.body;

      if (!message) return res.status(400).json({ error: "Message is required" });

      const session = await ChatSession.findById(sessionId);
      if (!session) return res.status(404).json({ error: "Session not found" });

      // --------------------------------------------------------------
      // TOKEN DEDUCTION (with duplicate detection)
      // --------------------------------------------------------------
      let tokenDeductionResult = null;
      try {
        // Generate a unique message hash for idempotency
        // Hash is based on message content, user, and session to detect exact duplicate messages
        const crypto = require('crypto');
        const messageHash = crypto
          .createHash('md5')
          .update(`${userId}_${sessionId}_${message.trim()}`)
          .digest('hex');
        
        // Check if this exact message was already saved recently (within last 30 seconds)
        // This prevents processing the same message twice
        const recentMessage = await Message.findOne({
          sessionId,
          sender: 'user',
          message: message.trim(),
          createdAt: { $gte: new Date(Date.now() - 30000) } // Within last 30 seconds
        }).sort({ createdAt: -1 });
        
        if (recentMessage) {
          // Message was already processed recently, return success without deducting token again
          console.warn(`[CHAT] Duplicate message detected for session ${sessionId}, skipping token deduction`);
          return res.status(200).json({
            success: true,
            message: "Message already processed",
            duplicate: true
          });
        }

        tokenDeductionResult = await deductOneToken(userId, sessionId, {
          reason: "message_usage",
          messageHash,
          metadata: {
            messageLength: message.length,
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
          // If duplicate, return success but don't process again
          console.warn(`[CHAT] Duplicate token deduction prevented for session ${sessionId}`);
          return res.status(409).json({ 
            error: "Message already processed",
            message: "This message has already been processed. Token was already deducted."
          });
        }
        // For other errors, throw to be handled by error handler
        throw tokenErr;
      }

      // --------------------------------------------------------------
      // SAVE USER MESSAGE
      // --------------------------------------------------------------
      await Message.create({ sessionId, sender: "user", message });

      await OperationLog.create({
        sessionId,
        userId,
        level: "info",
        event: "user_message",
        message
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
        userMessage: message,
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
      next(err);
    }
  }
};
