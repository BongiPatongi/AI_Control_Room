import { useState, useEffect, useCallback, useMemo } from "react";
import GridLayout, { Layout } from "react-grid-layout";
import "react-grid-layout/css/styles.css";
import "react-resizable/css/styles.css";
import ModuleFrame from "./ModuleFrame";
import { ModuleInstance, SharedState, SavedGridItem, ModuleColor } from "../App";

interface Props {
  modules: ModuleInstance[];
  sharedState: SharedState;
  onRemoveModule: (id: string) => void;
  onDuplicateModule: (id: string) => void;
  onChangeModuleColor: (id: string, color: ModuleColor) => void;
  onLayoutChange: (layout: Record<string, SavedGridItem>) => void;
  initialLayout: Record<string, SavedGridItem>;
}

export default function WorkspaceGrid({
  modules, sharedState, onRemoveModule, onDuplicateModule,
  onChangeModuleColor, onLayoutChange, initialLayout,
}: Props) {
  const [width, setWidth] = useState(window.innerWidth);

  useEffect(() => {
    const handleResize = () => setWidth(window.innerWidth);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const [layoutMap, setLayoutMap] = useState<Record<string, Layout>>({});

  useEffect(() => {
    const next: Record<string, Layout> = {};
    let fallbackIdx = 0;
    for (const mod of modules) {
      const saved = initialLayout[mod.id];
      if (saved) {
        next[mod.id] = { i: mod.id, x: saved.x, y: saved.y, w: saved.w, h: saved.h, minW: 3, minH: 3 };
      } else {
        next[mod.id] = { i: mod.id, x: (fallbackIdx % 2) * 6, y: Math.floor(fallbackIdx / 2) * 4, w: 6, h: 4, minW: 3, minH: 3 };
        fallbackIdx++;
      }
    }
    setLayoutMap(next);
  }, [modules, initialLayout]);

  const layout = useMemo(() => {
    return modules.map((mod) => layoutMap[mod.id]).filter(Boolean) as Layout[];
  }, [modules, layoutMap]);

  const handleLayoutChange = useCallback((newLayout: Layout[]) => {
    const nextMap: Record<string, Layout> = {};
    const positions: Record<string, SavedGridItem> = {};
    for (const item of newLayout) {
      nextMap[item.i] = item;
      positions[item.i] = { x: item.x, y: item.y, w: item.w, h: item.h };
    }
    setLayoutMap((prev) => ({ ...prev, ...nextMap }));
    onLayoutChange(positions);
  }, [onLayoutChange]);

  return (
    <GridLayout
      layout={layout} cols={12} rowHeight={60} width={width}
      draggableHandle=".module-drag-handle" compactType="vertical"
      onLayoutChange={handleLayoutChange} style={{ minHeight: "100%" }}
    >
      {modules.map((mod) => (
        <div key={mod.id}>
          <ModuleFrame
            module={mod} sharedState={sharedState}
            onRemove={() => onRemoveModule(mod.id)}
            onDuplicate={() => onDuplicateModule(mod.id)}
            onChangeColor={(color) => onChangeModuleColor(mod.id, color)}
          />
        </div>
      ))}
    </GridLayout>
  );
}
