import { useState, useEffect, useCallback, useRef } from "react";
import { invoke } from "@tauri-apps/api/core";
import StatusBar from "./components/StatusBar";
import TabBar from "./components/TabBar";
import CommandBar from "./components/CommandBar";
import WorkspaceGrid from "./components/WorkspaceGrid";
import ModulePicker from "./components/ModulePicker";
import LayoutToolbar from "./components/LayoutToolbar";
import { ToastContainer, useToast } from "./components/Toast";
import ShortcutOverlay from "./components/ShortcutOverlay";

// ── Tipi dato ──

export interface Step {
  id: string; name: string; type: string;
  model?: string; instruction?: string;
  gate?: { type: string; prompt: string; timeout?: number };
  timeout?: number;
}

export interface Policy {
  max_cost_per_run?: number;
  retry_limit?: number;
  timeout_default?: number;
}

export interface Mission {
  id: string; name: string; version: number;
  description?: string; policies: Policy; steps: Step[];
}

export interface ModelDef {
  id: string; name: string; provider: string;
  api_model_id: string; context_window: number;
  max_output: number; cost_input_per_1k: number;
  cost_output_per_1k: number; privacy_tier: string;
  capabilities: string[]; status: string;
}

// ── Tipi modulo ──

export type ModuleType =
  | "missions" | "step-runner" | "output" | "models"
  | "events" | "artifacts" | "inspector" | "replay"
  | "compare" | "dev-console" | "files";

export type ModuleColor = "default" | "cyan" | "purple" | "amber" | "green" | "red" | "blue";

export interface ModuleInstance {
  id: string;
  type: ModuleType;
  color: ModuleColor;
}

// ── Evento ──

export interface AppEvent {
  timestamp: string;
  type: string;
  severity: "info" | "success" | "warning" | "error";
  message: string;
}

// ── Stato condiviso ──

export interface SharedState {
  missions: Mission[];
  models: ModelDef[];
  events: AppEvent[];
  selectedMission: Mission | null;
  onSelectMission: (mission: Mission) => void;
}

// ── Layout salvato ──

export interface SavedGridItem {
  x: number; y: number; w: number; h: number;
}

interface SavedLayout {
  name: string;
  modules: { id: string; type: ModuleType; color: ModuleColor }[];
  grid: Record<string, SavedGridItem>;
}

function now(): string {
  return new Date().toLocaleTimeString("en-GB", { hour12: false });
}

export default function App() {
  const [missions, setMissions] = useState<Mission[]>([]);
  const [models, setModels] = useState<ModelDef[]>([]);
  const [events, setEvents] = useState<AppEvent[]>([]);
  const [selectedMission, setSelectedMission] = useState<Mission | null>(null);
  const [modules, setModules] = useState<ModuleInstance[]>([]);
  const [showPicker, setShowPicker] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [nextModuleId, setNextModuleId] = useState(1);

  const [savedGridLayout, setSavedGridLayout] = useState<Record<string, SavedGridItem>>({});
  const [gridKey, setGridKey] = useState(0);
  const latestGridRef = useRef<Record<string, SavedGridItem>>({});

  const { toasts, toast, dismissToast } = useToast();

  const emit = useCallback((type: string, severity: AppEvent["severity"], message: string) => {
    setEvents((prev) => [...prev, { timestamp: now(), type, severity, message }]);
    if (type !== "app.start" && type !== "data.loaded") {
      toast(message, severity === "success" ? "success" : severity === "error" ? "error" : "info");
    }
  }, [toast]);

  // ── Carica dati ──

  useEffect(() => {
    emit("app.start", "info", "AI Control Room starting");

    invoke<Mission[]>("get_missions")
      .then((data) => {
        setMissions(data);
        if (data.length > 0) setSelectedMission(data[0]);
        emit("data.loaded", "success", `${data.length} missions loaded`);
      })
      .catch((err) => emit("error", "error", `Failed to load missions: ${err}`));

    invoke<ModelDef[]>("get_models")
      .then((data) => {
        setModels(data);
        emit("data.loaded", "success", `${data.length} models loaded`);
      })
      .catch((err) => emit("error", "error", `Failed to load models: ${err}`));
  }, []);

  const handleSelectMission = useCallback((mission: Mission) => {
    setSelectedMission(mission);
    emit("mission.selected", "info", `Selected: ${mission.name}`);
  }, [emit]);

  const sharedState: SharedState = {
    missions, models, events, selectedMission,
    onSelectMission: handleSelectMission,
  };

  const handleGridLayoutChange = useCallback((layout: Record<string, SavedGridItem>) => {
    latestGridRef.current = layout;
  }, []);

  // ── Moduli ──

  const addModule = useCallback((type: ModuleType, color: ModuleColor = "default") => {
    const newModule: ModuleInstance = { id: `mod-${nextModuleId}`, type, color };
    setModules((prev) => [...prev, newModule]);
    setNextModuleId((prev) => prev + 1);
    setShowPicker(false);
    emit("module.added", "success", `Added: ${type}`);
  }, [nextModuleId, emit]);

  const removeModule = useCallback((id: string) => {
    setModules((prev) => {
      const mod = prev.find((m) => m.id === id);
      if (mod) emit("module.removed", "info", `Removed: ${mod.type}`);
      return prev.filter((m) => m.id !== id);
    });
  }, [emit]);

  const duplicateModule = useCallback((id: string) => {
    const original = modules.find((m) => m.id === id);
    if (original) {
      addModule(original.type, original.color);
    }
  }, [modules, addModule]);

  const changeModuleColor = useCallback((id: string, color: ModuleColor) => {
    setModules((prev) => prev.map((m) =>
      m.id === id ? { ...m, color } : m
    ));
    emit("module.color", "info", `Color changed`);
  }, [emit]);

  // ── Preset ──

  const loadPreset = useCallback((preset: string) => {
    let presetModules: { type: ModuleType; color: ModuleColor }[] = [];
    switch (preset) {
      case "cockpit":
        presetModules = [
          { type: "missions", color: "cyan" },
          { type: "step-runner", color: "purple" },
          { type: "output", color: "default" },
          { type: "models", color: "blue" },
          { type: "events", color: "amber" },
        ];
        break;
      case "overview":
        presetModules = [
          { type: "missions", color: "cyan" },
          { type: "events", color: "amber" },
          { type: "models", color: "blue" },
        ];
        break;
      case "development":
        presetModules = [
          { type: "missions", color: "cyan" },
          { type: "step-runner", color: "purple" },
          { type: "dev-console", color: "green" },
          { type: "files", color: "amber" },
        ];
        break;
      case "minimal":
        presetModules = [];
        break;
    }
    const newModules = presetModules.map((m, i) => ({
      id: `mod-${nextModuleId + i}`, type: m.type, color: m.color,
    }));
    setModules(newModules);
    setNextModuleId((prev) => prev + presetModules.length);
    setSavedGridLayout({});
    setGridKey((k) => k + 1);
    emit("layout.preset", "info", `Preset: ${preset} (${presetModules.length} modules)`);
  }, [nextModuleId, emit]);

  const saveLayout = useCallback((name: string) => {
    const saved: SavedLayout = {
      name,
      modules: modules.map((m) => ({ id: m.id, type: m.type, color: m.color })),
      grid: { ...latestGridRef.current },
    };
    const savedLayouts: SavedLayout[] = JSON.parse(localStorage.getItem("acr-layouts") || "[]");
    const filtered = savedLayouts.filter((l) => l.name !== name);
    filtered.push(saved);
    localStorage.setItem("acr-layouts", JSON.stringify(filtered));
    emit("layout.saved", "success", `Layout saved: ${name}`);
  }, [modules, emit]);

  const loadLayout = useCallback((name: string) => {
    const savedLayouts: SavedLayout[] = JSON.parse(localStorage.getItem("acr-layouts") || "[]");
    const layout = savedLayouts.find((l) => l.name === name);
    if (layout) {
      const newModules = layout.modules.map((m, i) => ({
        id: `mod-${nextModuleId + i}`, type: m.type,
        color: m.color || "default" as ModuleColor,
      }));
      const newGrid: Record<string, SavedGridItem> = {};
      layout.modules.forEach((oldMod, i) => {
        const oldGrid = layout.grid[oldMod.id];
        if (oldGrid) newGrid[newModules[i].id] = oldGrid;
      });
      setSavedGridLayout(newGrid);
      setModules(newModules);
      setNextModuleId((prev) => prev + newModules.length);
      setGridKey((k) => k + 1);
      emit("layout.loaded", "info", `Layout loaded: ${name}`);
    }
  }, [nextModuleId, emit]);

  const deleteLayout = useCallback((name: string) => {
    const savedLayouts: SavedLayout[] = JSON.parse(localStorage.getItem("acr-layouts") || "[]");
    localStorage.setItem("acr-layouts", JSON.stringify(savedLayouts.filter((l) => l.name !== name)));
    emit("layout.deleted", "info", `Layout deleted: ${name}`);
  }, [emit]);

  const getSavedLayoutNames = useCallback((): string[] => {
    return JSON.parse(localStorage.getItem("acr-layouts") || "[]").map((l: SavedLayout) => l.name);
  }, []);

  // ── Keyboard ──

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;

      if (e.key === "a" && !e.ctrlKey && !e.metaKey) { e.preventDefault(); setShowPicker(true); }
      if (e.key === "?" && !e.ctrlKey && !e.metaKey) { e.preventDefault(); setShowShortcuts((s) => !s); }
      if (e.key === "Escape") { setShowPicker(false); setShowShortcuts(false); }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", background: "var(--bg-base)" }}>
      <StatusBar moduleCount={modules.length} missionCount={missions.length} modelCount={models.length} />
      <TabBar />
      <LayoutToolbar
        onPreset={loadPreset} onSave={saveLayout} onLoad={loadLayout}
        onDelete={deleteLayout} onAddModule={() => setShowPicker(true)}
        getSavedNames={getSavedLayoutNames} moduleCount={modules.length}
      />
      <div style={{ flex: 1, position: "relative", overflow: "auto" }}>
        {modules.length === 0 ? (
          <EmptyState onAddClick={() => setShowPicker(true)} />
        ) : (
          <WorkspaceGrid
            key={gridKey} modules={modules} sharedState={sharedState}
            onRemoveModule={removeModule} onDuplicateModule={duplicateModule}
            onChangeModuleColor={changeModuleColor}
            onLayoutChange={handleGridLayoutChange} initialLayout={savedGridLayout}
          />
        )}
        {showPicker && <ModulePicker onSelect={addModule} onClose={() => setShowPicker(false)} />}
      </div>
      <CommandBar onEmit={emit} />
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      {showShortcuts && <ShortcutOverlay onClose={() => setShowShortcuts(false)} />}
    </div>
  );
}

function EmptyState({ onAddClick }: { onAddClick: () => void }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", gap: "12px", color: "var(--text-dim)" }}>
      <div style={{ color: "var(--cyan)", fontSize: "16px", fontWeight: "bold", letterSpacing: "2px" }}>AI CONTROL ROOM</div>
      <div style={{ marginTop: "8px" }}>No modules loaded</div>
      <div style={{ marginTop: "16px", display: "flex", gap: "6px", alignItems: "center" }}>
        <span>Press</span>
        <button onClick={onAddClick} title="Add a module (keyboard: a)" style={{ background: "var(--bg-surface2)", color: "var(--text-bright)", border: "1px solid var(--border-hi)", padding: "2px 10px", fontFamily: "var(--font-mono)", fontSize: "12px", cursor: "pointer", borderRadius: "2px" }}>a</button>
        <span>or use the toolbar above for presets</span>
      </div>
    </div>
  );
}
