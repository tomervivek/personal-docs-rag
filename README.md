# Personal Docs RAG

A full-stack personal document Q&A app built with Next.js, Express, local MongoDB, and Ollama.

## Structure

- `client/` — Next.js React UI
- `server/` — Express API, document parsing, chunking, embeddings, retrieval and SSE chat

## Prerequisites

- Node.js 18+
- MongoDB installed locally and accessible by MongoDB Compass
- Ollama for Windows

## Setup

1. Install dependencies:

   ```powershell
   cd personal-docs-rag\server
   npm install
   cd ..\client
   npm install
   ```

2. Configure `server/.env`:

   - Set `MONGODB_URI` to your local MongoDB connection string, for example `mongodb://127.0.0.1:27017/personal_docs_rag`.
   - The defaults use Ollama at `http://127.0.0.1:11434`.
   - `OLLAMA_CHAT_MODEL` defaults to `llama3.2:3b`.
   - `OLLAMA_EMBEDDING_MODEL` defaults to `nomic-embed-text`.
   - Keep the remaining defaults or adjust the ports/origins.

3. Start Ollama and pull the configured models:

   ```powershell
   ollama pull llama3.2:3b
   ollama pull nomic-embed-text
   ```

4. Start MongoDB locally and verify `mongodb://127.0.0.1:27017` in MongoDB Compass. The `personal_docs_rag` database and its `documents`, `chunks`, and `conversations` collections are created as the app writes data; no vector-search index is required for local MongoDB.

5. Start the server and client:

   ```powershell
   cd personal-docs-rag\server
   npm run dev
   ```

   ```powershell
   cd personal-docs-rag\client
   npm run dev
   ```

   Open `http://localhost:3000`.

## Supported uploads

PDF, Markdown, text, JSON, JavaScript/TypeScript, Python, Java, C#, Go, Rust and YAML files up to 10 MB.

## Notes

- Document processing happens asynchronously; status updates can be seen in the document list after refresh.
- The app uses local Ollama models and does not require a cloud API key.
- Verify the embedding model's dimensions; all documents and queries must use the same embedding model.
- Retrieval uses in-process cosine similarity across chunks stored locally in MongoDB in `server/src/services/retriever.js`. This avoids requiring MongoDB Atlas `$vectorSearch`; it may become slow for very large document sets.
