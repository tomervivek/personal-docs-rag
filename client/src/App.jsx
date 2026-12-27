import { useEffect, useState } from "react";
import FileUploader from "./components/FileUploader";
import DocumentList from "./components/DocumentList";
import ChatWindow from "./components/ChatWindow";
import { documentsApi } from "./services/api";

export default function App() {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = async ({ silent = false } = {}) => {
    if (!silent) setLoading(true);
    try {
      setDocuments(await documentsApi.list());
      setError("");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not load documents");
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  useEffect(() => {
    const interval = window.setInterval(() => {
      if (documents.some((document) => document.status === "processing")) {
        refresh({ silent: true });
      }
    }, 3000);
    return () => window.clearInterval(interval);
  }, [documents]);

  return (
    <main className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">Private knowledge workspace</p>
          <h1>Personal Docs RAG</h1>
        </div>
        <span className="local-badge"><i /> Local Ollama</span>
      </header>

      {error && (
        <div className="alert error" role="alert">
          <span>{error}</span>
          <button type="button" onClick={() => refresh()}>Retry</button>
        </div>
      )}

      <section className="workspace">
        <aside className="sidebar">
          <FileUploader onUploaded={() => refresh()} />
          <DocumentList
            documents={documents}
            loading={loading}
            onChanged={() => refresh()}
          />
        </aside>
        <ChatWindow />
      </section>

    </main>
  );
}
