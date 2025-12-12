// src/controllers/llm.controller.js
const OpenAI = require("openai").default;
const OperationLog = require("../models/S_OperationLog");
const { openaiApiKey, openaiModel } = require("../config/index");

// Create OpenAI client (New SDK)
const openai = new OpenAI({
  apiKey: openaiApiKey,
});

function buildSystemPrompt(kundliSnapshot) {
  const summaryText = kundliSnapshot?.summary
    ? `Kundli summary: ${kundliSnapshot.summary}`
    : "";

  return `
You are an astrology assistant that must answer briefly and clearly for non-astrologers.
Output rules:
- RETURN a JSON object ONLY (no extra text) with fields:
  1) "llmResponseMarkdown": string (the assistant answer in MARKDOWN).
  2) "confidence": string. One of ["high","medium","low"].
- The "llmResponseMarkdown" must be concise (2–6 bullets or 2 short paragraphs) and avoid heavy jargon.
Context:
${summaryText}
`;
}

module.exports = {
  async processMessageAndParse({
    kundliSnapshot,
    question,
    user,
    history = [],
    sessionId = null,
    modelConfig = {},
  }) {
    try {
      await OperationLog.create({
        sessionId,
        level: "info",
        event: "llm_build_prompt",
        message: "Building prompt",
        meta: { sessionId },
      });

      const systemPrompt = buildSystemPrompt(kundliSnapshot);

      const messages = [{ role: "system", content: systemPrompt }];

      // Add conversation history
      if (Array.isArray(history) && history.length) {
        const historyText = history
          .map((h) => `${h.role === "user" ? "User" : "Assistant"}: ${h.content}`)
          .join("\n");

        messages.push({
          role: "system",
          content: `Conversation history (most recent first):\n${historyText}`,
        });
      }

      // Add user question
      messages.push({
        role: "user",
        content: JSON.stringify({ question, user }, null, 2),
      });

      await OperationLog.create({
        sessionId,
        level: "info",
        event: "llm_send_request",
        message: "Sending to OpenAI",
        meta: { model: modelConfig?.modelName || openaiModel },
      });

      // ⚠️ New SDK syntax
      const resp = await openai.chat.completions.create({
        model: modelConfig?.modelName || openaiModel,
        messages,
        temperature:
          typeof modelConfig?.temperature === "number"
            ? modelConfig.temperature
            : 0.2,
        max_tokens: modelConfig?.maxTokens || 800,
      });

      const content = resp?.choices?.[0]?.message?.content || "";
      const tokensUsed = resp?.usage?.total_tokens || null;

      await OperationLog.create({
        sessionId,
        level: "info",
        event: "llm_received_response",
        message: "Received response",
        meta: { tokensUsed },
      });

      // -----------------------
      //     JSON PARSING
      // -----------------------
      let parsed = null;
      let llmResponseMarkdown = null;
      let confidence = null;

      try {
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        const jsonStr = jsonMatch ? jsonMatch[0] : content;
        parsed = JSON.parse(jsonStr);

        llmResponseMarkdown =
          parsed.llmResponseMarkdown ||
          parsed.response ||
          parsed.answer ||
          null;

        confidence = parsed.confidence || null;
      } catch (e) {
        // fallback
        llmResponseMarkdown = content;
        confidence = "medium";
      }

      return {
        llmResponseMarkdown,
        confidence,
        raw: content,
        parsed,
        tokens: tokensUsed,
      };
    } catch (err) {
      await OperationLog.create({
        sessionId,
        level: "error",
        event: "llm_error",
        message: err.message || "LLM error",
        meta: { stack: err.stack?.slice?.(0, 200) },
      }).catch(() => {});

      throw err;
    }
  },
};
