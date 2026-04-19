import { useState, useEffect } from "react";

interface Props {
  moduleCount: number;
  missionCount: number;
  modelCount: number;
}

export default function StatusBar({ moduleCount, missionCount, modelCount }: Props) {
  const [time, setTime] = useState(fmt());
  useEffect(() => { const i = setInterval(() => setTime(fmt()), 1000); return () => clearInterval(i); }, []);

  return (
    <div role="banner" aria-label="Status bar" style={{ display: "flex", alignItems: "center", padding: "0 12px", height: "28px", background: "var(--bg-surface)", borderBottom: "1px solid var(--border)", fontSize: "11px", gap: "6px", flexShrink: 0 }}>
      <span style={{ color: "var(--cyan)", fontWeight: "bold", letterSpacing: "1.5px" }}>AI CONTROL ROOM</span>
      <Sep /><Label text="operator" value="admin" />
      <Sep /><Label text="modules" value={String(moduleCount)} />
      <Sep /><Label text="missions" value={String(missionCount)} />
      <Sep /><Label text="models" value={String(modelCount)} />
      <Sep /><span style={{ color: "var(--text-dim)" }}>{time}</span>
    </div>
  );
}

function Sep() { return <span style={{ color: "var(--border)" }}>|</span>; }
function Label({ text, value }: { text: string; value: string }) {
  return (<><span style={{ color: "var(--text-dim)" }}>{text}:</span><span style={{ color: "var(--text)" }}>{value}</span></>);
}
function fmt(): string { return new Date().toLocaleTimeString("en-GB", { hour12: false }); }
