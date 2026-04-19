import { useState, useEffect, useRef } from "react";
import { ModuleType, ModuleColor } from "../App";

interface Props { onSelect: (type: ModuleType, color: ModuleColor) => void; onClose: () => void; }

const MODULE_TYPES: { type: ModuleType; label: string; desc: string }[] = [
  { type: "missions",    label: "Missions",          desc: "Mission list from YAML files" },
  { type: "step-runner", label: "Step runner",        desc: "Step execution grid for selected mission" },
  { type: "output",      label: "Output / artifacts", desc: "Model response output and artifacts" },
  { type: "models",      label: "Model registry",     desc: "Registered AI models with provider info" },
  { type: "events",      label: "Event log",          desc: "Real-time event stream" },
  { type: "artifacts",   label: "Artifacts",          desc: "Browse saved artifacts from runs" },
  { type: "inspector",   label: "Inspector",          desc: "Inspect run and step details" },
  { type: "replay",      label: "Replay",             desc: "Replay past mission runs" },
  { type: "compare",     label: "Compare",            desc: "Compare outputs across models" },
  { type: "dev-console", label: "Dev console",        desc: "Backend logs and diagnostics" },
  { type: "files",       label: "File manager",       desc: "Browse and edit YAML/Markdown files" },
];

const COLORS: { value: ModuleColor; label: string; css: string }[] = [
  { value: "default", label: "Default", css: "var(--text-dim)" },
  { value: "cyan",    label: "Cyan",    css: "var(--cyan)" },
  { value: "purple",  label: "Purple",  css: "var(--purple)" },
  { value: "amber",   label: "Amber",   css: "var(--amber)" },
  { value: "green",   label: "Green",   css: "var(--green)" },
  { value: "blue",    label: "Blue",    css: "var(--blue)" },
  { value: "red",     label: "Red",     css: "var(--red)" },
];

export default function ModulePicker({ onSelect, onClose }: Props) {
  const [selectedColor, setSelectedColor] = useState<ModuleColor>("default");
  const [search, setSearch] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => { const t = setTimeout(() => searchRef.current?.focus(), 50); return () => clearTimeout(t); }, []);

  const filtered = MODULE_TYPES.filter((mod) => {
    const q = search.toLowerCase();
    return mod.label.toLowerCase().includes(q) || mod.type.toLowerCase().includes(q) || mod.desc.toLowerCase().includes(q);
  });

  const handleSearchKey = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && filtered.length > 0) onSelect(filtered[0].type, selectedColor);
  };

  return (
    <div onClick={onClose} role="dialog" aria-label="Add module" style={{ position: "absolute", inset: 0, background: "rgba(11,14,20,0.85)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100 }}>
      <div onClick={(e) => e.stopPropagation()} style={{ background: "var(--bg-surface)", border: "2px solid var(--amber)", borderRadius: "4px", padding: "12px 0", minWidth: "380px", maxHeight: "80vh", display: "flex", flexDirection: "column" }}>
        <div style={{ padding: "0 16px 8px", borderBottom: "1px solid var(--border)", color: "var(--amber)", fontWeight: "bold", letterSpacing: "1px", fontSize: "12px", flexShrink: 0 }}>ADD MODULE</div>

        <div style={{ padding: "8px 16px", borderBottom: "1px solid var(--border)", flexShrink: 0 }}>
          <input ref={searchRef} value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={handleSearchKey}
            placeholder="Search modules..." aria-label="Search modules"
            style={{ width: "100%", background: "var(--bg-base)", border: "1px solid var(--border-hi)", color: "var(--text-bright)", fontFamily: "var(--font-mono)", fontSize: "11px", padding: "4px 8px", outline: "none", borderRadius: "2px" }}
          />
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "6px", padding: "6px 16px", borderBottom: "1px solid var(--border)", fontSize: "10px", flexShrink: 0 }}>
          <span style={{ color: "var(--text-dim)" }}>Color:</span>
          {COLORS.map((c) => (
            <button key={c.value} onClick={() => setSelectedColor(c.value)} title={c.label} aria-label={`Color: ${c.label}`}
              style={{ width: "16px", height: "16px", borderRadius: "2px", background: c.value === "default" ? "var(--bg-surface2)" : c.css, border: selectedColor === c.value ? "2px solid var(--text-bright)" : "2px solid transparent", cursor: "pointer", padding: 0, opacity: c.value === "default" ? 0.5 : 0.7 }}
            />
          ))}
        </div>

        <div style={{ flex: 1, overflow: "auto" }}>
          {filtered.length === 0 ? (
            <div style={{ padding: "16px", textAlign: "center", color: "var(--text-dim)", fontSize: "11px" }}>No modules match "{search}"</div>
          ) : filtered.map((mod) => (
            <div key={mod.type} onClick={() => onSelect(mod.type, selectedColor)} role="option" aria-label={`Add ${mod.label}`}
              style={{ display: "flex", flexDirection: "column", gap: "2px", padding: "6px 16px", cursor: "pointer", fontSize: "12px" }}
              onMouseEnter={(e) => { e.currentTarget.style.background = "var(--bg-surface2)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <span style={{ color: "var(--text-bright)" }}>{mod.label}</span>
                <span style={{ color: "var(--text-dim)", fontSize: "9px", marginLeft: "auto" }}>{mod.type}</span>
              </div>
              <div style={{ color: "var(--text-dim)", fontSize: "9px" }}>{mod.desc}</div>
            </div>
          ))}
        </div>

        <div style={{ padding: "8px 16px 0", borderTop: "1px solid var(--border)", marginTop: "4px", color: "var(--text-dim)", fontSize: "10px", flexShrink: 0 }}>Click to add | Enter for first match | Esc to close</div>
      </div>
    </div>
  );
}
