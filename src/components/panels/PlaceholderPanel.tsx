interface Props { type: string; label: string; }

const DESCRIPTIONS: Record<string, { desc: string; status: string }> = {
  "output":    { desc: "Displays AI model responses, token counts, cost, and latency for the active step", status: "Available after AI engine is integrated" },
  "artifacts": { desc: "Browse and inspect saved artifacts (generated files, reports, drafts) from completed runs", status: "Available after storage layer is built" },
  "inspector": { desc: "Detailed view of a single run or step: input, output, model config, timing, cost breakdown", status: "Available after execution engine is built" },
  "replay":    { desc: "Replay past mission runs step by step with timeline, decisions, and cost tracking", status: "Available after SQLite storage is built" },
  "compare":   { desc: "Run the same step with different models and compare outputs side by side", status: "Available after AI engine adapters are built" },
};

export default function PlaceholderPanel({ type, label }: Props) {
  const info = DESCRIPTIONS[type] || { desc: "This module is not yet implemented", status: "Coming in a future update" };
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", gap: "8px", color: "var(--text-dim)", padding: "16px" }}>
      <div style={{ fontSize: "13px", fontWeight: "bold" }}>{label}</div>
      <div style={{ fontSize: "10px", textAlign: "center", lineHeight: "1.6", maxWidth: "280px", marginTop: "4px" }}>{info.desc}</div>
      <div style={{ fontSize: "9px", textAlign: "center", color: "var(--amber)", marginTop: "8px" }}>{info.status}</div>
    </div>
  );
}
