const OpenAI = require("openai");
const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

/* --------------------------------------------------
   SYSTEM PROMPT (CONCISE & NON-REPETITIVE)
-------------------------------------------------- */
function buildSystemPrompt(snapshot, category) {
  return `
You are a professional Vedic astrologer.

SESSION CATEGORY: ${category.toUpperCase()}

You are given a frozen kundali snapshot.
Use ONLY this snapshot. Do NOT assume or invent data.

STRICT RULES:
- Be concise (max 6–8 lines)
- Do NOT repeat the same idea
- No unnecessary headings
- Clear, practical language
- If data is limited, say so honestly

SNAPSHOT (for reasoning only):
${JSON.stringify(snapshot, null, 2)}

RESPONSE FORMAT (MANDATORY JSON ONLY):
{
  "answerMarkdown": "concise markdown answer",
  "confidence": "high | medium | low"
}
`;
}

/* --------------------------------------------------
   STREAM + PARSE LLM RESPONSE
-------------------------------------------------- */
async function streamLLMResponse({
  snapshot,
  history,
  userMessage,
  sessionCategory,
  sessionId,
  res
}) {
  console.log("[LLM] User message:", userMessage);
  console.log("[LLM] Session:", sessionId);

  const messages = [
    {
      role: "system",
      content: buildSystemPrompt(snapshot, sessionCategory)
    },
    ...history.map(m => ({
      role: m.sender === "user" ? "user" : "assistant",
      content: m.message
    })),
    {
      role: "user",
      content: userMessage
    }
  ];

  console.log("[LLM] Prompt built");

  const start = Date.now();

  const completion = await client.chat.completions.create({
    model: process.env.OPENAI_MODEL || "gpt-4o-mini",
    messages,
    temperature: 0.3
  });

  const latencyMs = Date.now() - start;
  const rawText = completion.choices[0].message.content;

  console.log("[LLM] Raw response:", rawText);

  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch (err) {
    console.error("[LLM] JSON parse failed");
    throw new Error("LLM_RESPONSE_INVALID");
  }

  const responsePayload = {
    success: true,
    data: {
      answerMarkdown: parsed.answerMarkdown,
      confidence: parsed.confidence,
      category: sessionCategory
    },
    meta: {
      model: completion.model,
      tokensUsed: completion.usage?.total_tokens,
      latencyMs
    }
  };

  // 👉 Send FULL response to frontend
  res.json(responsePayload);

  return responsePayload;
}

module.exports = {
  streamLLMResponse
};
