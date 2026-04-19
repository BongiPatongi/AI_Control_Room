import { useState } from "react";

interface Props {
  onPreset: (preset: string) => void;
  onSave: (name: string) => void;
  onLoad: (name: string) => void;
  onDelete: (name: string) => void;
  onAddModule: () => void;
  getSavedNames: () => string[];
  moduleCount: number;
}

export default function LayoutToolbar({ onPreset, onSave, onLoad, onDelete, onAddModule, getSavedNames, moduleCount }: Props) {
  const [showSave, setShowSave] = useState(false);
  const [showLoad, setShowLoad] = useState(false);
  const [saveName, setSaveName] = useState("");

  const handleSave = () => { if (saveName.trim()) { onSave(saveName.trim()); setSaveName(""); setShowSave(false); } };
  const savedNames = showLoad ? getSavedNames() : [];

  return (
    <div style={{ display: "flex", alignItems: "center", height: "30px", background: "var(--bg-surface)", borderBottom: "1px solid var(--border)", padding: "0 8px", gap: "3px", fontSize: "10px", flexShrink: 0 }}>
      <span style={{ color: "var(--text-dim)", marginRight: "2px" }}>Preset:</span>
      <PresetBtn label="Cockpit" title="5-panel cockpit layout" onClick={() => onPreset("cockpit")} />
      <PresetBtn label="Overview" title="3-panel overview" onClick={() => onPreset("overview")} />
      <PresetBtn label="Dev" title="4-panel development layout" onClick={() => onPreset("development")} />
      <PresetBtn label="Clear" title="Remove all modules" onClick={() => onPreset("minimal")} />
      <Sep />
      <button onClick={onAddModule} title="Add a new module (keyboard: a)"
        style={{ background: "var(--cyan-dim)", border: "1px solid var(--cyan)", color: "var(--cyan)", fontFamily: "var(--font-mono)", fontSize: "10px", padding: "2px 10px", cursor: "pointer", borderRadius: "2px", fontWeight: "bold" }}
        onMouseEnter={(e) => { e.currentTarget.style.background = "var(--cyan)"; e.currentTarget.style.color = "var(--bg-base)"; }}
        onMouseLeave={(e) => { e.currentTarget.style.background = "var(--cyan-dim)"; e.currentTarget.style.color = "var(--cyan)"; }}
      >+ Add module</button>
      <Sep />

      {showSave ? (
        <div style={{ display: "flex", gap: "4px", alignItems: "center" }}>
          <input value={saveName} onChange={(e) => setSaveName(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") handleSave(); if (e.key === "Escape") setShowSave(false); }}
            placeholder="layout name" autoFocus
            style={{ background: "var(--bg-base)", border: "1px solid var(--border-hi)", color: "var(--text-bright)", fontFamily: "var(--font-mono)", fontSize: "10px", padding: "2px 6px", width: "120px", outline: "none" }}
          />
          <SmallBtn label="OK" title="Save layout" onClick={handleSave} color="var(--green)" />
          <SmallBtn label="X" title="Cancel" onClick={() => setShowSave(false)} />
        </div>
      ) : (
        <SmallBtn label="Save" title="Save current layout" onClick={() => { setShowSave(true); setShowLoad(false); }} disabled={moduleCount === 0} />
      )}

      {showLoad ? (
        <div style={{ position: "relative" }}>
          <SmallBtn label="Close" title="Close load menu" onClick={() => setShowLoad(false)} />
          <div style={{ position: "absolute", top: "24px", left: "0", background: "var(--bg-surface)", border: "1px solid var(--border-hi)", zIndex: 50, minWidth: "160px", borderRadius: "2px" }}>
            {savedNames.length === 0 ? (
              <div style={{ padding: "6px 10px", color: "var(--text-dim)" }}>No saved layouts</div>
            ) : savedNames.map((name) => (
              <div key={name} style={{ display: "flex", alignItems: "center", padding: "4px 10px", cursor: "pointer", color: "var(--text)" }}
                onMouseEnter={(e) => (e.currentTarget.style.background = "var(--bg-surface2)")}
                onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
              >
                <span onClick={() => { onLoad(name); setShowLoad(false); }} style={{ flex: 1 }}>{name}</span>
                <span onClick={(e) => { e.stopPropagation(); onDelete(name); }} title={`Delete "${name}"`}
                  style={{ color: "var(--text-dim)", cursor: "pointer", padding: "0 4px", fontSize: "10px" }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = "var(--red)")}
                  onMouseLeave={(e) => (e.currentTarget.style.color = "var(--text-dim)")}
                >x</span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <SmallBtn label="Load" title="Load a saved layout" onClick={() => { setShowLoad(true); setShowSave(false); }} />
      )}

      <span style={{ marginLeft: "auto", color: "var(--text-dim)" }}>{moduleCount} modules</span>
    </div>
  );
}

function Sep() { return <span style={{ color: "var(--border)", margin: "0 3px" }}>|</span>; }

function PresetBtn({ label, title, onClick }: { label: string; title: string; onClick: () => void }) {
  return (
    <button onClick={onClick} title={title} style={{ background: "transparent", border: "1px solid var(--border)", color: "var(--text-dim)", fontFamily: "var(--font-mono)", fontSize: "10px", padding: "2px 6px", cursor: "pointer", borderRadius: "2px" }}
      onMouseEnter={(e) => { e.currentTarget.style.borderColor = "var(--border-hi)"; e.currentTarget.style.color = "var(--text)"; }}
      onMouseLeave={(e) => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.color = "var(--text-dim)"; }}
    >{label}</button>
  );
}

function SmallBtn({ label, title, onClick, color, disabled }: { label: string; title: string; onClick: () => void; color?: string; disabled?: boolean }) {
  return (
    <button onClick={onClick} title={title} disabled={disabled} style={{ background: "var(--bg-surface2)", border: "1px solid var(--border)", color: disabled ? "var(--text-dim)" : color || "var(--text)", fontFamily: "var(--font-mono)", fontSize: "10px", padding: "2px 6px", cursor: disabled ? "not-allowed" : "pointer", borderRadius: "2px", opacity: disabled ? 0.5 : 1 }}>{label}</button>
  );
}
