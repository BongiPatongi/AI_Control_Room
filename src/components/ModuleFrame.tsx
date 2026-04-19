import { useState } from "react";
import { SharedState, ModuleInstance, ModuleColor } from "../App";
import ContextMenu, { ContextMenuAction } from "./ContextMenu";
import MissionListPanel from "./panels/MissionListPanel";
import StepRunnerPanel from "./panels/StepRunnerPanel";
import ModelRegistryPanel from "./panels/ModelRegistryPanel";
import DevConsolePanel from "./panels/DevConsolePanel";
import EventLogPanel from "./panels/EventLogPanel";
import FileManagerPanel from "./panels/FileManagerPanel";
import PlaceholderPanel from "./panels/PlaceholderPanel";

interface Props {
  module: ModuleInstance;
  sharedState: SharedState;
  onRemove: () => void;
  onDuplicate?: () => void;
  onChangeColor?: (color: ModuleColor) => void;
}

const SUB_TABS: Record<string, string[]> = {
  "missions":     ["All", "By model", "By status"],
  "step-runner":  ["Steps", "Graph", "Config"],
  "output":       ["Raw", "Preview", "Diff", "Artifacts"],
  "models":       ["Models", "Policies"],
  "events":       ["Stream", "Filter"],
  "inspector":    ["Detail", "Input", "Output", "Diff"],
  "replay":       ["Timeline", "Decisions", "Costs", "Export"],
};

const LABELS: Record<string, string> = {
  "missions": "Missions", "step-runner": "Step runner",
  "output": "Output / artifacts", "models": "Model registry",
  "events": "Event log", "artifacts": "Artifacts",
  "inspector": "Inspector", "replay": "Replay",
  "compare": "Compare", "dev-console": "Dev console",
  "files": "File manager",
};

const COLOR_MAP: Record<ModuleColor, string> = {
  default: "var(--border)", cyan: "var(--cyan)", purple: "var(--purple)",
  amber: "var(--amber)", green: "var(--green)", red: "var(--red)", blue: "var(--blue)",
};

const COLOR_OPTIONS: { value: ModuleColor; label: string; css: string }[] = [
  { value: "default", label: "Default", css: "#2A3A50" },
  { value: "cyan",    label: "Cyan",    css: "#56D4DD" },
  { value: "purple",  label: "Purple",  css: "#A78BFA" },
  { value: "amber",   label: "Amber",   css: "#F5A623" },
  { value: "green",   label: "Green",   css: "#3DDC84" },
  { value: "blue",    label: "Blue",    css: "#4A9EF5" },
  { value: "red",     label: "Red",     css: "#E5534B" },
];

export default function ModuleFrame({ module, sharedState, onRemove, onDuplicate, onChangeColor }: Props) {
  const tabs = SUB_TABS[module.type] || [];
  const label = LABELS[module.type] || module.type;
  const [activeTab, setActiveTab] = useState(0);
  const [maximized, setMaximized] = useState(false);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null);
  const accentColor = COLOR_MAP[module.color] || COLOR_MAP.default;

  const contextActions: ContextMenuAction[] = [
    { label: maximized ? "Restore" : "Maximize", shortcut: "dbl-click", onClick: () => setMaximized((m) => !m) },
    { label: "Duplicate", onClick: () => onDuplicate?.() },
    { separator: true },
    {
      label: "Color",
      submenu: COLOR_OPTIONS.map((c) => ({ label: c.label, value: c.value, color: c.css })),
      onClick: function(this: any) {
        const val = (this as any)?._selectedValue;
        if (val && onChangeColor) onChangeColor(val as ModuleColor);
      },
    },
    { separator: true },
    { label: "Close", shortcut: "click x", danger: true, onClick: () => onRemove() },
  ];

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setContextMenu({ x: e.clientX, y: e.clientY });
  };

  const wrapperStyle: React.CSSProperties = maximized
    ? { position: "fixed", inset: "56px 0 26px 0", zIndex: 150, display: "flex", flexDirection: "column", background: "var(--bg-surface)", border: `2px solid ${accentColor}` }
    : { display: "flex", flexDirection: "column", height: "100%", background: "var(--bg-surface)", border: "1px solid var(--border)", borderTop: module.color !== "default" ? `2px solid ${accentColor}` : "1px solid var(--border)", overflow: "hidden" };

  return (
    <div style={wrapperStyle} onContextMenu={handleContextMenu} role="region" aria-label={`${label} module`}>
      {/* Title bar */}
      <div className={maximized ? "" : "module-drag-handle"}
        title={maximized ? "Double-click to restore" : "Drag to move, double-click to maximize, right-click for menu"}
        onDoubleClick={() => setMaximized((m) => !m)}
        style={{ display: "flex", alignItems: "center", padding: "0 4px 0 8px", height: "26px", background: "var(--bg-surface2)", borderBottom: "1px solid var(--border)", cursor: maximized ? "pointer" : "grab", flexShrink: 0 }}
      >
        <span style={{ color: module.color !== "default" ? accentColor : "var(--text-dim)", fontWeight: "bold", fontSize: "10px", letterSpacing: "1px", textTransform: "uppercase", flex: 1 }}>
          {label}
          {maximized && <span style={{ color: "var(--text-dim)", fontWeight: "normal", marginLeft: "8px", fontSize: "9px" }}>(maximized)</span>}
        </span>

        <button onMouseDown={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); setMaximized((m) => !m); }}
          title={maximized ? "Restore" : "Maximize"} aria-label={maximized ? "Restore" : "Maximize"}
          style={{ background: "transparent", border: "none", color: "var(--text-dim)", cursor: "pointer", fontFamily: "var(--font-mono)", fontSize: "11px", width: "26px", height: "26px", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "2px" }}
          onMouseEnter={(e) => { e.currentTarget.style.color = "var(--cyan)"; }}
          onMouseLeave={(e) => { e.currentTarget.style.color = "var(--text-dim)"; }}
        >{maximized ? "r" : "m"}</button>

        <button onMouseDown={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); onRemove(); }}
          title="Close module" aria-label="Close module"
          style={{ background: "transparent", border: "none", color: "var(--text-dim)", cursor: "pointer", fontFamily: "var(--font-mono)", fontSize: "14px", width: "26px", height: "26px", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "2px" }}
          onMouseEnter={(e) => { e.currentTarget.style.color = "var(--red)"; e.currentTarget.style.background = "var(--red-dim)"; }}
          onMouseLeave={(e) => { e.currentTarget.style.color = "var(--text-dim)"; e.currentTarget.style.background = "transparent"; }}
        >x</button>
      </div>

      {/* Sub-tabs */}
      {tabs.length > 0 && (
        <div role="tablist" aria-label={`${label} views`} style={{ display: "flex", height: "28px", background: "var(--bg-surface2)", borderBottom: "1px solid var(--border)", alignItems: "stretch", paddingLeft: "2px", fontSize: "11px", flexShrink: 0 }}>
          {tabs.map((tab, i) => {
            const isActive = i === activeTab;
            return (
              <button key={tab} onClick={() => setActiveTab(i)} role="tab" aria-selected={isActive} title={`Switch to ${tab}`}
                style={{ background: "transparent", border: "none", borderBottom: isActive ? "2px solid var(--cyan)" : "2px solid transparent", color: isActive ? "var(--cyan)" : "var(--text-dim)", fontWeight: isActive ? "bold" : "normal", fontFamily: "var(--font-mono)", fontSize: "10px", padding: "0 10px", cursor: "pointer", transition: "color 0.15s" }}
                onMouseEnter={(e) => { if (!isActive) e.currentTarget.style.color = "var(--text)"; }}
                onMouseLeave={(e) => { if (!isActive) e.currentTarget.style.color = "var(--text-dim)"; }}
              >{tab}</button>
            );
          })}
        </div>
      )}

      {/* Content */}
      <div role="tabpanel" style={{ flex: 1, overflow: "auto", minHeight: 0 }}>
        <ModuleContent type={module.type} sharedState={sharedState} activeTab={activeTab} />
      </div>

      {/* Context menu */}
      {contextMenu && (
        <ContextMenu x={contextMenu.x} y={contextMenu.y} actions={contextActions} onClose={() => setContextMenu(null)} />
      )}
    </div>
  );
}

function ModuleContent({ type, sharedState, activeTab }: { type: string; sharedState: SharedState; activeTab: number }) {
  switch (type) {
    case "missions": return <MissionListPanel sharedState={sharedState} activeTab={activeTab} />;
    case "step-runner": return <StepRunnerPanel sharedState={sharedState} activeTab={activeTab} />;
    case "models": return <ModelRegistryPanel sharedState={sharedState} activeTab={activeTab} />;
    case "events": return <EventLogPanel sharedState={sharedState} activeTab={activeTab} />;
    case "dev-console": return <DevConsolePanel />;
    case "files": return <FileManagerPanel />;
    default: return <PlaceholderPanel type={type} label={LABELS[type] || type} />;
  }
}
