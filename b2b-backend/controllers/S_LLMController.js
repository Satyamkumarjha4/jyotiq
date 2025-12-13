const OpenAI = require("openai");
const OperationLog = require("../models/S_OperationLog");

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

async function streamLLMResponse({ snapshot, history, userMessage, sessionId, res }) {
  try {
    // Build prompt
    const systemPrompt = `
You are a professional Vedic astrologer. 
Explain everything in simple, easy English.
Avoid heavy Sanskrit jargon unless necessary.

Here is the user's Kundli summary:
${snapshot.summary}

Here are essential details:
${JSON.stringify(snapshot.essentials, null, 2)}

Answer the user's question politely and accurately.
If the question is unclear, ask for clarification.
Format your response in clean markdown.
`;

    const messages = [
      { role: "system", content: systemPrompt }
    ];

    // Add past conversation
    for (let m of history) {
      messages.push({ role: m.sender === "user" ? "user" : "assistant", content: m.message });
    }

    // Add latest user message
    messages.push({ role: "user", content: userMessage });

    await OperationLog.create({
      sessionId,
      level: "info",
      event: "llm_call_start",
      message: "LLM streaming started"
    });

    // Streaming request
    const stream = await client.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      messages,
      stream: true,
      max_tokens: 650
    });

    let fullResponse = "";

    // send streaming headers
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.setHeader("Transfer-Encoding", "chunked");

    for await (const chunk of stream) {
      const delta = chunk.choices?.[0]?.delta?.content;
      if (delta) {
        fullResponse += delta;
        res.write(delta);
      }
    }

    res.end();

    await OperationLog.create({
      sessionId,
      level: "info",
      event: "llm_call_end",
      message: "LLM streaming finished"
    });

    return fullResponse;

  } catch (err) {
    console.error("LLM Stream Error:", err);

    res.write("The AI encountered an error while responding.");
    res.end();

    await OperationLog.create({
      sessionId,
      level: "error",
      event: "llm_stream_error",
      message: err.message
    });

    return null;
  }
}

module.exports = { streamLLMResponse };
