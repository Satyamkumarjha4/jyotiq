// src/controllers/S_LLMController.js

const OpenAI = require("openai");
const OperationLog = require("../models/S_OperationLog");

// ------------------------------------------
//  GROQ CLIENT (OpenAI-compatible)
// ------------------------------------------
const client = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: "https://api.groq.com/openai/v1"
});


// ------------------------------------------
//  STREAM RESPONSE FUNCTION
// ------------------------------------------
async function streamLLMResponse({ snapshot, history, userMessage, sessionId, res }) {
  try {
    // Build system prompt
    const systemPrompt = `
You are a professional Vedic astrologer. 
Explain everything in simple, easy English.
Avoid heavy Sanskrit words unless required.

Kundli Summary:
${snapshot.summary}

Essential Details:
${JSON.stringify(snapshot.essentials, null, 2)}

Answer politely, clearly, and accurately.
Ask for clarification when needed.
Format using clean markdown.
`;

    // Build messages
    const messages = [
      { role: "system", content: systemPrompt }
    ];

    // Add conversation history
    for (let m of history) {
      messages.push({
        role: m.sender === "user" ? "user" : "assistant",
        content: m.message
      });
    }

    // Add user message
    messages.push({ role: "user", content: userMessage });

    // Log start
    await OperationLog.create({
      sessionId,
      level: "info",
      event: "llm_call_start",
      message: "Groq LLM streaming started"
    });

    // ------------------------------------------
    //   STREAM REQUEST TO GROQ
    // ------------------------------------------
    const stream = await client.chat.completions.create({
      model: process.env.GROQ_MODEL || "llama-3.1-8b-instant",
      messages,
      stream: true,
      max_tokens: 650
    });

    let fullResponse = "";

    // Streaming headers
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.setHeader("Transfer-Encoding", "chunked");

    // Read chunks
    for await (const chunk of stream) {
      const delta = chunk.choices?.[0]?.delta?.content;
      if (delta) {
        fullResponse += delta;
        res.write(delta);
      }
    }

    res.end();

    // Log completion
    await OperationLog.create({
      sessionId,
      level: "info",
      event: "llm_call_end",
      message: "Groq LLM streaming finished"
    });

    return fullResponse;

  } catch (err) {
    console.error("GROQ LLM Stream Error:", err);

    // Friendly error to client
    res.write("The AI service encountered an error while responding.");
    res.end();

    // Log internally
    await OperationLog.create({
      sessionId,
      level: "error",
      event: "groq_llm_stream_error",
      message: err.message,
      meta: err
    });

    return null;
  }
}

module.exports = { streamLLMResponse };
