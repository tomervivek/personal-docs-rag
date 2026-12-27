import Conversation from "../models/Conversation.js";
import { streamChat } from "../config/llm.js";
import { embed } from "../services/embedding.js";
import { retrieve } from "../services/retriever.js";

function sendSse(res, payload) {
  res.write(`data: ${JSON.stringify(payload)}\n\n`);
}

export async function chat(req, res, next) {
  try {
    const message = req.body.message?.trim();
    if (!message) return res.status(400).json({ error: "Message is required" });

    res.status(200);
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders();

    const queryEmbedding = await embed(message);
    const chunks = await retrieve(queryEmbedding, 5);
    const citations = chunks.map((chunk) => ({
      documentId: String(chunk.documentId),
      documentName: chunk.documentName,
      snippet: chunk.text.slice(0, 500),
    }));
    sendSse(res, { type: "citations", citations });

    const context = chunks.map((chunk, index) =>
      `[Source ${index + 1}: ${chunk.documentName}]\n${chunk.text}`
    ).join("\n\n");
    const prompt = `Answer using only the supplied context. Do not include citation numbers or bracketed source markers. If the context is insufficient, say so.\n\nContext:\n${context || "(no matching documents)"}\n\nQuestion:\n${message}`;

    const answer = await streamChat(prompt, (token) => {
      sendSse(res, { type: "text", content: token });
    });

    await Conversation.create({
      messages: [
        { role: "user", content: message },
        { role: "assistant", content: answer, citations },
      ],
    });
    sendSse(res, { type: "done" });
    res.end();
  } catch (error) {
    if (res.headersSent) {
      sendSse(res, { type: "error", message: error.message });
      res.end();
    } else {
      next(error);
    }
  }
}
