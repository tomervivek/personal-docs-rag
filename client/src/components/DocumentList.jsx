import { useState } from "react";
import { documentsApi } from "../services/api";

const labels = { processing: "Processing", ready: "Ready", failed: "Failed" };

export default function DocumentList({ documents, loading, onChanged }) {
  const [deleting, setDeleting] = useState("");
  const [error, setError] = useState("");

  const remove = async (document) => {
    setDeleting(document._id);
    setError("");
    try {
      await documentsApi.remove(document._id);
      await onChanged();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Delete failed");
    } finally {
      setDeleting("");
    }
  };

  return (
    <section className="documents-card">
      <div className="section-heading">
        <h2>Documents</h2>
        <span>{documents.length}</span>
      </div>
      {error && <p className="delete-error" role="alert">{error}</p>}
      {loading && !documents.length ? (
        <div className="skeleton-list" aria-label="Loading documents">
          {[1, 2, 3].map((item) => <div className="skeleton" key={item} />)}
        </div>
      ) : documents.length ? (
        <div className="document-list">
          {documents.map((document) => (
            <div className="document-row" key={document._id}>
              <div className="file-icon">{document.originalName?.split(".").pop()?.slice(0, 3).toUpperCase()}</div>
              <div className="document-main">
                <strong title={document.originalName}>{document.originalName}</strong>
                <span className={`status ${document.status}`}>
                  {document.status === "processing" && <i className="status-spinner" />}
                  {labels[document.status] || document.status}
                </span>
              </div>
              <button
                className="delete"
                type="button"
                disabled={deleting === document._id}
                onClick={() => remove(document)}
                aria-label={`Delete ${document.originalName}`}
                title="Delete"
              >
                {deleting === document._id ? "…" : "×"}
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty">
          <span>○</span>
          <p>No documents yet</p>
          <small>Upload your first file above.</small>
        </div>
      )}
      <style jsx>{`
        .documents-card { background: white; border: 1px solid #e2e8f0; border-radius: 14px; padding: 14px; min-height: 220px; }
        .section-heading { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }
        .section-heading h2 { font-size: 15px; margin: 0; }
        .section-heading span { min-width: 24px; height: 24px; display: grid; place-items: center; border-radius: 999px; background: #f1f5f9; color: #64748b; font-size: 12px; }
        .document-list { display: flex; flex-direction: column; gap: 7px; }
        .document-row { display: grid; grid-template-columns: 38px minmax(0,1fr) 28px; align-items: center; gap: 9px; border-radius: 9px; padding: 7px; }
        .document-row:hover { background: #f8fafc; }
        .file-icon { width: 38px; height: 38px; display: grid; place-items: center; border-radius: 8px; background: #eeecff; color: #5b4cf0; font-size: 9px; font-weight: 800; }
        .document-main { min-width: 0; display: flex; flex-direction: column; gap: 3px; }
        .document-main strong { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 13px; }
        .status { display: inline-flex; align-items: center; gap: 5px; color: #64748b; font-size: 11px; }
        .status.ready { color: #15803d; } .status.failed { color: #dc2626; } .status.processing { color: #b45309; }
        .status-spinner { width: 8px; height: 8px; border: 1.5px solid #fed7aa; border-top-color: #ea580c; border-radius: 50%; animation: spin .8s linear infinite; }
        .delete { width: 28px; height: 28px; border: 0; border-radius: 7px; background: transparent; color: #94a3b8; font-size: 20px; }
        .delete:hover { background: #fee2e2; color: #dc2626; }
        .delete:disabled { cursor: wait; }
        .empty { min-height: 150px; display: grid; place-content: center; text-align: center; color: #94a3b8; }
        .empty span { font-size: 28px; } .empty p { margin: 5px 0 2px; color: #64748b; font-size: 13px; } .empty small { font-size: 11px; }
        .delete-error { color: #b91c1c; background: #fee2e2; padding: 8px; border-radius: 8px; font-size: 12px; }
        .skeleton-list { display: flex; flex-direction: column; gap: 10px; }
        .skeleton { height: 52px; border-radius: 9px; background: linear-gradient(90deg,#f1f5f9 25%,#e2e8f0 50%,#f1f5f9 75%); background-size: 200% 100%; animation: shimmer 1.2s infinite; }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes shimmer { to { background-position: -200% 0; } }
      `}</style>
    </section>
  );
}
