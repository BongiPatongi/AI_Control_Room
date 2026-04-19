import { useState, useEffect, useRef } from "react";
import { invoke } from "@tauri-apps/api/core";

interface LogEntry { timestamp: string; level: string; target: string; message: string; fields: Record<string, string>; raw: string; }

const LEVEL_COLORS: Record<string, string> = { "INFO": "var(--cyan)", "WARN": "var(--amber)", "ERROR": "var(--red)", "DEBUG": "var(--text-dim)", "TRACE": "var(--text-dim)" };

export default function DevConsolePanel() {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  const fetchLogs = async () => {
    try {
      const lines = await invoke<string[]>("get_logs", { lines: 200 });
      setLogs(lines.map(parseLine));
    } catch (err) { console.error("Failed to fetch logs:", err); }
  };

  useEffect(() => { fetchLogs(); }, []);
  useEffect(() => { if (!autoRefresh) return; const i = setInterval(fetchLogs, 2000); return () => clearInterval(i); }, [autoRefresh]);
  useEffect(() => { if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight; }, [logs]);

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "8px", padding: "4px 8px", borderBottom: "1px solid var(--border)", fontSize: "10px", flexShrink: 0 }}>
        <button onClick={fetchLogs} title="Refresh logs" style={{ background: "var(--bg-surface2)", border: "1px solid var(--border-hi)", color: "var(--text)", fontFamily: "var(--font-mono)", fontSize: "10px", padding: "2px 8px", cursor: "pointer", borderRadius: "2px" }}>Refresh</button>
        <label style={{ display: "flex", alignItems: "center", gap: "4px", cursor: "pointer", color: "var(--text-dim)" }}>
          <input type="checkbox" checked={autoRefresh} onChange={(e) => setAutoRefresh(e.target.checked)} style={{ accentColor: "var(--cyan)" }} />Auto (2s)
        </label>
        <span style={{ color: "var(--text-dim)", marginLeft: "auto" }}>{logs.length} lines</span>
      </div>
      <div ref={scrollRef} style={{ flex: 1, overflow: "auto", padding: "4px 0", fontFamily: "var(--font-mono)", fontSize: "10px", lineHeight: "1.6" }}>
        {logs.length === 0 ? (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", color: "var(--text-dim)" }}>No logs yet</div>
        ) : logs.map((entry, i) => {
          const levelColor = LEVEL_COLORS[entry.level] || "var(--text-dim)";
          if (entry.timestamp) {
            const time = entry.timestamp.substring(11, 19) || entry.timestamp;
            const extras = Object.entries(entry.fields).map(([k, v]) => `${k}=${v}`).join(" ");
            return (
              <div key={i} style={{ padding: "0 10px", display: "flex", gap: "6px", borderBottom: "1px solid var(--border)" }}>
                <span style={{ color: "var(--text-dim)", flexShrink: 0, width: "55px" }}>{time}</span>
                <span style={{ color: levelColor, fontWeight: "bold", flexShrink: 0, width: "42px", fontSize: "9px" }}>{entry.level}</span>
                <span style={{ color: "var(--text-dim)", flexShrink: 0, maxWidth: "120px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{entry.target}</span>
                <span style={{ color: "var(--text)" }}>{entry.message}</span>
                {extras && <span style={{ color: "var(--text-dim)", fontSize: "9px" }}>{extras}</span>}
              </div>
            );
          }
          return <div key={i} style={{ padding: "0 10px", color: "var(--text-dim)" }}>{entry.raw}</div>;
        })}
      </div>
    </div>
  );
}

function parseLine(line: string): LogEntry {
  try {
    const obj = JSON.parse(line);
    const fields = obj.fields || {};
    const message = fields.message || obj.message || "";
    const extra = { ...fields }; delete extra.message;
    return { timestamp: obj.timestamp || "", level: obj.level || "INFO", target: obj.target || "", message, fields: extra, raw: line };
  } catch {
    const upper = line.toUpperCase();
    const level = upper.includes("ERROR") ? "ERROR" : upper.includes("WARN") ? "WARN" : upper.includes("DEBUG") ? "DEBUG" : "INFO";
    return { timestamp: "", level, target: "", message: line, fields: {}, raw: line };
  }
}
