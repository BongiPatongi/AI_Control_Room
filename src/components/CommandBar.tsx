import { AppEvent } from "../App";

interface Props {
  onEmit: (type: string, severity: AppEvent["severity"], message: string) => void;
}

export default function CommandBar({ onEmit }: Props) {
  return (
    <div role="toolbar" aria-label="Keyboard shortcuts" style={{ display: "flex", alignItems: "center", height: "26px", background: "var(--bg-surface)", borderTop: "1px solid var(--border)", paddingLeft: "12px", fontSize: "11px", gap: "12px", flexShrink: 0 }}>
      <Hint k="a" label="add module" />
      <Hint k="click x" label="remove" />
      <Hint k="drag title" label="move" />
      <Hint k="drag corner" label="resize" />
      <Hint k="?" label="shortcuts" />
      <Hint k="Esc" label="close" />
    </div>
  );
}

function Hint({ k, label }: { k: string; label: string }) {
  return (
    <span style={{ color: "var(--text-dim)", display: "flex", alignItems: "center", gap: "3px" }}>
      <span style={{ background: "var(--bg-surface2)", padding: "1px 5px", borderRadius: "2px", color: "var(--text)", border: "1px solid var(--border-hi)", fontSize: "10px" }}>{k}</span>
      <span style={{ fontSize: "10px" }}>{label}</span>
    </span>
  );
}
