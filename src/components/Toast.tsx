import { useState, useEffect, useCallback } from "react";

export interface ToastMessage {
  id: number;
  text: string;
  type: "info" | "success" | "error" | "warning";
}

interface Props { toasts: ToastMessage[]; onDismiss: (id: number) => void; }

const TYPE_STYLES: Record<string, { border: string; color: string }> = {
  info:    { border: "var(--cyan)",  color: "var(--cyan)" },
  success: { border: "var(--green)", color: "var(--green)" },
  error:   { border: "var(--red)",   color: "var(--red)" },
  warning: { border: "var(--amber)", color: "var(--amber)" },
};

export function ToastContainer({ toasts, onDismiss }: Props) {
  return (
    <div style={{ position: "fixed", bottom: "36px", right: "12px", display: "flex", flexDirection: "column", gap: "4px", zIndex: 200, pointerEvents: "none" }}>
      {toasts.map((t) => <ToastItem key={t.id} toast={t} onDismiss={onDismiss} />)}
    </div>
  );
}

function ToastItem({ toast, onDismiss }: { toast: ToastMessage; onDismiss: (id: number) => void }) {
  const style = TYPE_STYLES[toast.type] || TYPE_STYLES.info;
  useEffect(() => { const timer = setTimeout(() => onDismiss(toast.id), 3000); return () => clearTimeout(timer); }, [toast.id, onDismiss]);

  return (
    <div onClick={() => onDismiss(toast.id)} style={{
      background: "var(--bg-surface)", border: `1px solid ${style.border}`, borderLeft: `3px solid ${style.border}`,
      padding: "6px 12px", fontSize: "10px", color: style.color, fontFamily: "var(--font-mono)",
      cursor: "pointer", pointerEvents: "auto", maxWidth: "300px", animation: "toast-in 0.2s ease-out",
    }}>{toast.text}</div>
  );
}

export function useToast() {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const nextId = useCallback(() => Date.now() + Math.random(), []);
  const toast = useCallback((text: string, type: ToastMessage["type"] = "info") => {
    setToasts((prev) => [...prev, { id: nextId(), text, type }]);
  }, [nextId]);
  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);
  return { toasts, toast, dismissToast };
}
