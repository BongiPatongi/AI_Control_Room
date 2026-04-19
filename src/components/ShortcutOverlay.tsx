interface Props { onClose: () => void; }

const SHORTCUTS = [
  { section: "Modules", items: [
    { key: "a", desc: "Open module picker" },
    { key: "click x", desc: "Close a module" },
    { key: "double-click title", desc: "Toggle maximize" },
    { key: "right-click", desc: "Context menu" },
  ]},
  { section: "Layout", items: [
    { key: "drag title bar", desc: "Reposition module" },
    { key: "drag corner", desc: "Resize module" },
  ]},
  { section: "Navigation", items: [
    { key: "Tab", desc: "Cycle focus" },
    { key: "Esc", desc: "Close picker / overlay" },
    { key: "?", desc: "Toggle this shortcut overlay" },
  ]},
  { section: "File manager", items: [
    { key: "Ctrl+S", desc: "Save current file" },
  ]},
];

export default function ShortcutOverlay({ onClose }: Props) {
  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(11,14,20,0.85)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 300 }}>
      <div onClick={(e) => e.stopPropagation()} style={{ background: "var(--bg-surface)", border: "1px solid var(--border-hi)", borderRadius: "4px", padding: "16px 0", minWidth: "340px", maxWidth: "400px" }}>
        <div style={{ padding: "0 20px 12px", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span style={{ color: "var(--cyan)", fontWeight: "bold", fontSize: "12px", letterSpacing: "1px" }}>KEYBOARD SHORTCUTS</span>
          <button onClick={onClose} onMouseDown={(e) => e.stopPropagation()} style={{ background: "transparent", border: "none", color: "var(--text-dim)", cursor: "pointer", fontFamily: "var(--font-mono)", fontSize: "14px" }}>x</button>
        </div>
        {SHORTCUTS.map((section) => (
          <div key={section.section}>
            <div style={{ padding: "10px 20px 4px", fontSize: "9px", color: "var(--text-dim)", textTransform: "uppercase", letterSpacing: "1px" }}>{section.section}</div>
            {section.items.map((item) => (
              <div key={item.key} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "4px 20px", fontSize: "11px" }}>
                <span style={{ color: "var(--text)" }}>{item.desc}</span>
                <kbd style={{ background: "var(--bg-surface2)", border: "1px solid var(--border-hi)", padding: "1px 8px", borderRadius: "2px", fontSize: "10px", color: "var(--text-bright)", fontFamily: "var(--font-mono)" }}>{item.key}</kbd>
              </div>
            ))}
          </div>
        ))}
        <div style={{ padding: "10px 20px 0", borderTop: "1px solid var(--border)", marginTop: "8px", color: "var(--text-dim)", fontSize: "9px" }}>Press ? or Esc to close</div>
      </div>
    </div>
  );
}
