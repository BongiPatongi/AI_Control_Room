import { SharedState } from "../../App";

interface Props { sharedState: SharedState; activeTab: number; }

const TYPE_COLORS: Record<string, string> = {
  "app.start": "var(--cyan)", "mission.selected": "var(--blue)",
  "module.added": "var(--green)", "module.removed": "var(--text-dim)",
  "module.color": "var(--purple)", "data.loaded": "var(--green)",
  "layout.preset": "var(--amber)", "layout.saved": "var(--green)",
  "layout.loaded": "var(--blue)", "layout.deleted": "var(--text-dim)",
  "error": "var(--red)",
};

export default function EventLogPanel({ sharedState, activeTab }: Props) {
  if (activeTab === 1) {
    return <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", color: "var(--text-dim)", fontSize: "11px" }}>Event filters — coming soon</div>;
  }

  const events = sharedState.events || [];
  if (events.length === 0) {
    return <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", color: "var(--text-dim)", fontSize: "11px" }}>No events yet</div>;
  }

  return (
    <div style={{ fontSize: "10px" }}>
      {[...events].reverse().map((event, i) => (
        <div key={i} style={{ display: "flex", gap: "6px", padding: "3px 10px", borderBottom: "1px solid var(--border)", alignItems: "center" }}>
          <span style={{ color: "var(--text-dim)", flexShrink: 0, width: "55px" }}>{event.timestamp}</span>
          <span style={{ color: TYPE_COLORS[event.type] || "var(--text-dim)", fontWeight: "bold", flexShrink: 0, width: "110px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontSize: "9px" }}>{event.type}</span>
          <span style={{ color: "var(--text)", flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{event.message}</span>
        </div>
      ))}
    </div>
  );
}
