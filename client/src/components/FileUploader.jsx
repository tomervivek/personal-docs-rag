import { useRef, useState } from "react";
import { documentsApi } from "../services/api";

export default function FileUploader({ onUploaded }) {
  const inputRef = useRef();
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");

  const upload = async (files) => {
    if (!files?.length) return;
    setBusy(true);
    setError("");
    try {
      for (const file of Array.from(files)) await documentsApi.upload(file);
      await onUploaded();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Upload failed");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <section className="uploader-card">
      <div
        className={`dropzone ${dragging ? "dragging" : ""} ${busy ? "busy" : ""}`}
        onDragEnter={(event) => { event.preventDefault(); setDragging(true); }}
        onDragOver={(event) => event.preventDefault()}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          upload(event.dataTransfer.files);
        }}
        onClick={() => !busy && inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(event) => {
          if ((event.key === "Enter" || event.key === " ") && !busy) inputRef.current?.click();
        }}
      >
        <input ref={inputRef} type="file" multiple accept=".pdf,.md,.markdown,.txt,.js,.jsx,.ts,.tsx,.json,.py,.java,.cs,.go,.rs,.yml,.yaml" hidden onChange={(event) => upload(event.target.files)} />
        {busy ? <span className="spinner" /> : <span className="upload-icon">↑</span>}
        <strong>{busy ? "Uploading documents…" : "Add documents"}</strong>
        <span>{busy ? "Please keep this page open" : "Drop files here or click to browse"}</span>
        <small>PDF, Markdown, text or code · 10 MB max</small>
      </div>
      {error && <p className="upload-error" role="alert">{error}</p>}
      <style jsx>{`
        .uploader-card { min-width: 0; }
        .dropzone { min-height: 178px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 5px; border: 1.5px dashed #b8bfd1; border-radius: 14px; background: white; text-align: center; padding: 18px; transition: .18s ease; cursor: pointer; }
        .dropzone:hover, .dropzone.dragging { border-color: #5b4cf0; background: #f8f7ff; transform: translateY(-1px); }
        .dropzone.busy { cursor: wait; opacity: .85; }
        .dropzone strong { font-size: 15px; margin-top: 5px; }
        .dropzone span:not(.upload-icon):not(.spinner) { color: #64748b; font-size: 13px; }
        .dropzone small { color: #94a3b8; margin-top: 5px; }
        .upload-icon { width: 38px; height: 38px; display: grid; place-items: center; border-radius: 10px; background: #eeecff; color: #5b4cf0; font-size: 24px; font-weight: 500; }
        .spinner { width: 28px; height: 28px; border: 3px solid #dedbfd; border-top-color: #5b4cf0; border-radius: 50%; animation: spin .8s linear infinite; }
        .upload-error { color: #b91c1c; background: #fee2e2; border-radius: 8px; padding: 8px 10px; font-size: 12px; margin: 8px 0 0; }
        @keyframes spin { to { transform: rotate(360deg); } }
        @media (prefers-reduced-motion: reduce) { .spinner { animation-duration: 1.6s; } }
      `}</style>
    </section>
  );
}
