const ollamaUrl = () => (process.env.OLLAMA_URL || "http://127.0.0.1:11434").replace(/\/$/, "");

export async function streamChat(prompt, onToken) {
  const response = await fetch(`${ollamaUrl()}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: process.env.OLLAMA_CHAT_MODEL || "llama3.2:3b",
      messages: [{ role: "user", content: prompt }],
      stream: true,
    }),
  });

  if (!response.ok) {
    throw new Error(`Ollama chat failed (${response.status}): ${await response.text()}`);
  }
  if (!response.body) throw new Error("Ollama returned no streaming response");

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let answer = "";

  while (true) {
    const { done, value } = await reader.read();
    buffer += decoder.decode(value || new Uint8Array(), { stream: !done });
    const lines = buffer.split("\n");
    buffer = lines.pop() || "";
    for (const line of lines) {
      if (!line.trim()) continue;
      const payload = JSON.parse(line);
      const token = payload.message?.content || "";
      if (token) {
        answer += token;
        onToken(token);
      }
      if (payload.error) throw new Error(payload.error);
    }
    if (done) break;
  }

  if (buffer.trim()) {
    const payload = JSON.parse(buffer);
    const token = payload.message?.content || "";
    if (token) {
      answer += token;
      onToken(token);
    }
  }
  return answer;
}
