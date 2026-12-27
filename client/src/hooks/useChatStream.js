import { useState } from "react";
import { API_URL } from "../services/api";

export default function useChatStream() {
  const [answer, setAnswer] = useState("");
  const [citations, setCitations] = useState([]);
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState("");

  const send = async (message) => {
    let streamedAnswer = "";
    let streamedCitations = [];
    setAnswer("");
    setCitations([]);
    setError("");
    setStreaming(true);
    try {
      const response = await fetch(`${API_URL}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });
      if (!response.ok) {
        const messageText = await response.text();
        throw new Error(messageText || `Chat request failed (${response.status})`);
      }
      if (!response.body) throw new Error("Streaming is not supported by the response");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split("\n\n");
        buffer = events.pop() || "";
        for (const event of events) {
          const dataLine = event.split("\n").find((line) => line.startsWith("data: "));
          if (!dataLine) continue;
          const payload = JSON.parse(dataLine.slice(6));
          if (payload.type === "text") {
            streamedAnswer += payload.content;
            setAnswer((current) => current + payload.content);
          }
          if (payload.type === "citations") {
            streamedCitations = payload.citations;
            setCitations(payload.citations);
          }
          if (payload.type === "done") setStreaming(false);
          if (payload.type === "error") throw new Error(payload.message);
        }
      }
      return { answer: streamedAnswer, citations: streamedCitations };
    } catch (caught) {
      const messageText = caught instanceof Error ? caught.message : "Chat request failed";
      setError(messageText);
      return { answer: "", citations: [], error: messageText };
    } finally {
      setStreaming(false);
    }
  };

  return { answer, citations, streaming, error, send };
}
