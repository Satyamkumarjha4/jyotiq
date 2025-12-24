const OpenAI = require("openai");
const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

/* --------------------------------------------------
   SYSTEM PROMPT (CONCISE & SAFE)
-------------------------------------------------- */
function buildSystemPrompt(snapshot, category) {
  return `
You are a professional Vedic astrologer.

SESSION CATEGORY: ${category.toUpperCase()}

You are given a frozen kundali snapshot.
Use ONLY this snapshot. Do NOT invent data.

RULES:
- Be concise (7–10 lines)
- Avoid repetition
- Clear, practical tone
- If data is limited, say so honestly

SNAPSHOT:
${JSON.stringify(snapshot, null, 2)}

You MAY return JSON if possible, but clarity is more important than format.
`;
}

/* --------------------------------------------------
   SAFE JSON EXTRACTION
-------------------------------------------------- */
function extractJSON(text) {
  if (!text) return null;

  // Try direct parse first
  try {
    return JSON.parse(text);
  } catch (_) {}

  // Try extracting JSON block
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) return null;

  try {
    return JSON.parse(match[0]);
  } catch (_) {
    return null;
  }
}

/* --------------------------------------------------
   LLM CALL
-------------------------------------------------- */
async function streamLLMResponse({
  snapshot,
  history,
  userMessage,
  sessionCategory,
  sessionId,
  res
}) {
  console.log("[LLM] Session:", sessionId);
  console.log("[LLM] User message:", userMessage);

  const messages = [
    { role: "system", content: buildSystemPrompt(snapshot, sessionCategory) },
    ...history.map(m => ({
      role: m.sender === "user" ? "user" : "assistant",
      content: m.message
    })),
    { role: "user", content: userMessage }
  ];

  console.log("[LLM] Generated Prompt with", messages.length, "messages");
  console.log("[LLM] Prompt Preview:\n", buildSystemPrompt(snapshot, sessionCategory));


  const start = Date.now();

  const completion = await client.chat.completions.create({
    model: process.env.OPENAI_MODEL || "gpt-4o-mini",
    messages,
    temperature: 0.3
  });

  const latencyMs = Date.now() - start;
  const rawText = completion.choices[0].message.content;

  console.log("[LLM] Raw response:\n", rawText);

  // 🔥 SAFE PARSING
  const parsed = extractJSON(rawText);

  let answerMarkdown;
  let confidence = "medium";

  if (parsed && parsed.answerMarkdown) {
    answerMarkdown = parsed.answerMarkdown;
    confidence = parsed.confidence || "medium";
  } else {
    // Fallback: treat full text as answer
    answerMarkdown = rawText.trim();
  }

  const responsePayload = {
    success: true,
    data: {
      answerMarkdown,
      confidence,
      category: sessionCategory
    },
    meta: {
      model: completion.model,
      tokensUsed: completion.usage?.total_tokens,
      latencyMs
    }
  };

  // Send to frontend
  res.json(responsePayload);

  return responsePayload;
}

module.exports = {
  streamLLMResponse
};
