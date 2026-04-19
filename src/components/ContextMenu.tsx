import { useEffect, useRef } from "react";

export interface ContextMenuAction {
  label: string;
  shortcut?: string;
  color?: string;
  danger?: boolean;
  separator?: boolean;
  submenu?: { label: string; value: string; color?: string }[];
  onClick?: () => void;
}

interface Props { x: number; y: number; actions: ContextMenuAction[]; onClose: () => void; }

export default function ContextMenu({ x, y, actions, onClose }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) onClose(); };
    const handleKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    setTimeout(() => { document.addEventListener("mousedown", handleClick); document.addEventListener("keydown", handleKey); }, 10);
    return () => { document.removeEventListener("mousedown", handleClick); document.removeEventListener("keydown", handleKey); };
  }, [onClose]);

  const adjustedX = Math.min(x, window.innerWidth - 200);
  const adjustedY = Math.min(y, window.innerHeight - actions.length * 32 - 20);

  return (
    <div ref={ref} style={{ position: "fixed", left: adjustedX, top: adjustedY, background: "var(--bg-surface)", border: "1px solid var(--border-hi)", borderRadius: "2px", padding: "4px 0", minWidth: "180px", zIndex: 250, fontSize: "11px", fontFamily: "var(--font-mono)" }}>
      {actions.map((action, i) => {
        if (action.separator) return <div key={i} style={{ borderTop: "1px solid var(--border)", margin: "4px 0" }} />;

        if (action.submenu) {
          return (
            <div key={i}>
              <div style={{ padding: "4px 12px", color: "var(--text-dim)", fontSize: "9px", textTransform: "uppercase", letterSpacing: "1px" }}>{action.label}</div>
              <div style={{ display: "flex", gap: "4px", padding: "2px 12px 6px" }}>
                {action.submenu.map((item) => (
                  <button key={item.value}
                    onMouseDown={(e) => { e.stopPropagation(); (action as any)._selectedValue = item.value; action.onClick?.(); onClose(); }}
                    title={item.label}
                    style={{ width: "18px", height: "18px", borderRadius: "2px", background: item.color || "var(--bg-surface2)", border: "1px solid var(--border)", cursor: "pointer", padding: 0 }}
                    onMouseEnter={(e) => (e.currentTarget.style.borderColor = "var(--text-bright)")}
                    onMouseLeave={(e) => (e.currentTarget.style.borderColor = "var(--border)")}
                  />
                ))}
              </div>
            </div>
          );
        }

        return (
          <div key={i} onClick={() => { action.onClick?.(); onClose(); }}
            style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "5px 12px", cursor: "pointer", color: action.danger ? "var(--red)" : action.color || "var(--text)" }}
            onMouseEnter={(e) => (e.currentTarget.style.background = "var(--bg-surface2)")}
            onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
          >
            <span>{action.label}</span>
            {action.shortcut && <span style={{ color: "var(--text-dim)", fontSize: "9px" }}>{action.shortcut}</span>}
          </div>
        );
      })}
    </div>
  );
}
