import { useState } from "react";

export default function CitationBadge({ citation, index }) {
  const [open, setOpen] = useState(false);
  return (
    <span style={{ position: "relative", display: "inline-block" }}>
      <button type="button" onClick={() => setOpen(!open)} style={{ borderRadius: 12, border: "1px solid #94a3b8", marginLeft: 4 }}>[{index}]</button>
      {open && (
        <span style={{ position: "absolute", zIndex: 10, bottom: "140%", left: 0, width: 320, padding: 10, background: "#0f172a", color: "white", borderRadius: 8, whiteSpace: "normal" }}>
          <strong>{citation.documentName || "Source"}</strong>
          <br />{citation.snippet}
        </span>
      )}
    </span>
  );
}
