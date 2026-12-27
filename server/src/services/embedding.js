export async function embed(text) {
  const baseUrl = (process.env.OLLAMA_URL || "http://127.0.0.1:11434").replace(/\/$/, "");
  const model = process.env.OLLAMA_EMBEDDING_MODEL || "nomic-embed-text";
  const response = await fetch(
    `${baseUrl}/api/embed`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model, input: text }),
    },
  );

  if (!response.ok) {
    throw new Error(`Ollama embedding failed (${response.status}): ${await response.text()}`);
  }

  const result = await response.json();
  const values = result.embeddings?.[0] || result.embedding;
  if (!Array.isArray(values) || values.length === 0) {
    throw new Error("Ollama embedding returned no vector");
  }
  return values;
}
