export default function TabBar() {
  return (
    <div role="tablist" aria-label="Workspace tabs" style={{ display: "flex", alignItems: "center", height: "26px", background: "var(--bg-surface)", borderBottom: "1px solid var(--border)", paddingLeft: "8px", fontSize: "11px", flexShrink: 0 }}>
      <div role="tab" aria-selected={true} style={{ padding: "2px 12px", color: "var(--cyan)", fontWeight: "bold", borderBottom: "2px solid var(--cyan)" }}>
        1 workspace
      </div>
    </div>
  );
}
