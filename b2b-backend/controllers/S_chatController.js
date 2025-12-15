const ChatSession = require("../models/S_ChatSession");
const Message = require("../models/S_Message");
const OperationLog = require("../models/S_OperationLog");
const tokenService = require("../services/S_TokenService");
const { streamLLMResponse } = require("./S_LLMController");
const mongoose = require("mongoose");

// --------------------------------------------------------------
// 🔥 Build Astrology Context
// --------------------------------------------------------------
function buildAstrologyContext(fullCharts) {
  if (!fullCharts) return "No chart data available.";

  const birth = fullCharts.birth_chart || {};
  const dashas = fullCharts.dasha || {};
  const doshas = fullCharts.doshas || {};
  const special = fullCharts.special_lagnas || {};
  const transit = fullCharts.transit || {};
  const div = fullCharts.divisional_charts || {};

  const planetSummary = (birth.planets || [])
    .map(p => `${p.name}: ${p.sign} (house ${p.house})`)
    .join(", ");

  const dashaSummary = dashas.dasha_list
    ? dashas.dasha_list.slice(0, 5)
        .map(d => `${d.maha_dasha_planet} → ${d.start_date} to ${d.end_date}`)
        .join("; ")
    : "No Dasha Data";

  const divisionalSummary = Object.entries(div)
    .map(([k, v]) => {
      const asc = v.ascendant || "NA";
      const planets = v.planets?.map(p => `${p.name}-${p.sign}`).join(", ");
      return `${k.toUpperCase()}: Asc ${asc}, Planets: ${planets}`;
    })
    .join("\n");

  return `
BIRTH CHART
Ascendant: ${birth.ascendant || "Unknown"}
Planets: ${planetSummary}

DASHA
${dashaSummary}

DOSHAS
${JSON.stringify(doshas)}

SPECIAL LAGNAS
${Object.keys(special).join(", ")}

TRANSIT
${JSON.stringify(transit)}

DIVISIONAL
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
        return res.status(400).json({ error: "INVALID_SESSION_ID" });
      }

      const messages = await Message.find({ sessionId }).sort({ createdAt: 1 });
      return res.json({ success: true, messages });
    } catch (err) {
      next(err);
    }
  },

  async sendMessage(req, res, next) {
    const sessionId = req.params.sessionId;

    try {
      if (!mongoose.Types.ObjectId.isValid(sessionId)) {
        return res.status(400).json({ error: "INVALID_SESSION_ID" });
      }

      const userId =
        req.userId?.toString() ||
        req.user?.id?.toString() ||
        req.user?._id?.toString();

      if (!userId) {
        return res.status(401).json({ error: "AUTH_REQUIRED" });
      }

      const { message } = req.body || {};
      if (!message || typeof message !== "string" || !message.trim()) {
        return res.status(400).json({ error: "MESSAGE_REQUIRED" });
      }

      const session = await ChatSession.findById(sessionId);
      if (!session) return res.status(404).json({ error: "SESSION_NOT_FOUND" });
      if (session.userId !== userId) {
        return res.status(403).json({ error: "UNAUTHORIZED" });
      }

      // 🔥 TOKEN DEDUCTION
      try {
        await tokenService.deductForLLM({
          userId,
          sessionId
        });
      } catch (err) {
        if (err.code === "INSUFFICIENT_TOKENS") {
          return res.status(403).json({
            error: "INSUFFICIENT_TOKENS",
            message: "Please purchase more tokens to continue."
          });
        }
        throw err;
      }

      // Save user message
      await Message.create({
        sessionId,
        sender: "user",
        message: message.trim()
      });

      const history = await Message.find({ sessionId })
        .sort({ createdAt: 1 })
        .limit(15);

      const astrologyContext = buildAstrologyContext(
        session.kundliSnapshot?.fullCharts
      );

      // 🔮 LLM STREAM
      const reply = await streamLLMResponse({
        snapshot: session.kundliSnapshot,
        astrologyContext,
        history,
        userMessage: message.trim(),
        sessionId,
        res
      });

      if (reply) {
        await Message.create({
          sessionId,
          sender: "assistant",
          message: reply
        });
      }

    } catch (err) {
      // 🔁 REFUND TOKEN ON FAILURE
      try {
        await tokenService.refundLLM({
          userId: req.userId?.toString(),
          sessionId
        });
      } catch (refundErr) {
        console.error("[TOKEN_REFUND_FAILED]", refundErr);
      }

      if (res.headersSent) return;
      next(err);
    }
  }
};
