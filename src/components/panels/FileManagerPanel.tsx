import { useState, useEffect, useCallback, useRef } from "react";
import { invoke } from "@tauri-apps/api/core";

interface FileEntry { name: string; path: string; is_dir: boolean; size: number; extension: string; }
interface OpenFile { path: string; name: string; content: string; originalContent: string; extension: string; }

const ROOT_DIRS = [
  { path: "missions", label: "Missions", icon: "[-]" },
  { path: "models", label: "Models", icon: "[M]" },
  { path: "instructions", label: "Instructions", icon: "[i]" },
];

export default function FileManagerPanel() {
  const [expandedDirs, setExpandedDirs] = useState<Set<string>>(new Set(["missions", "models", "instructions"]));
  const [dirContents, setDirContents] = useState<Record<string, FileEntry[]>>({});
  const [openFile, setOpenFile] = useState<OpenFile | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: "info" | "success" | "error" } | null>(null);
  const [showNewFile, setShowNewFile] = useState(false);
  const [newFileName, setNewFileName] = useState("");
  const [newFileDir, setNewFileDir] = useState("missions");

  const loadDir = useCallback(async (dir: string) => {
    try { const files = await invoke<FileEntry[]>("list_files", { directory: dir }); setDirContents((prev) => ({ ...prev, [dir]: files })); }
    catch (err) { console.error(`Failed to list ${dir}:`, err); }
  }, []);

  useEffect(() => { ROOT_DIRS.forEach((d) => loadDir(d.path)); }, [loadDir]);

  const toggleDir = useCallback(async (dir: string) => {
    setExpandedDirs((prev) => {
      const next = new Set(prev);
      if (next.has(dir)) { next.delete(dir); } else { next.add(dir); if (!dirContents[dir]) loadDir(dir); }
      return next;
    });
  }, [dirContents, loadDir]);

  const openFileHandler = useCallback(async (entry: FileEntry) => {
    if (entry.is_dir) { toggleDir(entry.path); return; }
    if (openFile && openFile.content !== openFile.originalContent) { if (!confirm(`Unsaved changes in ${openFile.name}. Discard?`)) return; }
    try {
      const content = await invoke<string>("read_file", { path: entry.path });
      setOpenFile({ path: entry.path, name: entry.name, content, originalContent: content, extension: entry.extension });
      setMessage(null);
    } catch (err) { setMessage({ text: `Cannot open: ${err}`, type: "error" }); }
  }, [openFile, toggleDir]);

  const saveFile = useCallback(async () => {
    if (!openFile) return; setSaving(true);
    try {
      await invoke("write_file", { path: openFile.path, content: openFile.content });
      setOpenFile((prev) => prev ? { ...prev, originalContent: prev.content } : null);
      setMessage({ text: `Saved: ${openFile.name}`, type: "success" });
      const parentDir = openFile.path.substring(0, openFile.path.lastIndexOf("/")); if (parentDir) loadDir(parentDir);
    } catch (err) { setMessage({ text: `Save failed: ${err}`, type: "error" }); }
    setSaving(false);
  }, [openFile, loadDir]);

  const deleteFileHandler = useCallback(async (entry: FileEntry) => {
    if (!confirm(`Delete ${entry.name}?`)) return;
    try {
      await invoke("delete_file", { path: entry.path });
      setMessage({ text: `Deleted: ${entry.name}`, type: "info" });
      if (openFile?.path === entry.path) setOpenFile(null);
      const parentDir = entry.path.substring(0, entry.path.lastIndexOf("/")); if (parentDir) loadDir(parentDir);
    } catch (err) { setMessage({ text: `Delete failed: ${err}`, type: "error" }); }
  }, [openFile, loadDir]);

  const createFile = useCallback(async () => {
    if (!newFileName.trim()) return;
    const path = `${newFileDir}/${newFileName.trim()}`;
    try {
      await invoke("write_file", { path, content: "" });
      setMessage({ text: `Created: ${newFileName}`, type: "success" }); setShowNewFile(false); setNewFileName(""); loadDir(newFileDir);
      setOpenFile({ path, name: newFileName.trim(), content: "", originalContent: "", extension: newFileName.split(".").pop() || "" });
    } catch (err) { setMessage({ text: `Create failed: ${err}`, type: "error" }); }
  }, [newFileName, newFileDir, loadDir]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key === "s") { e.preventDefault(); saveFile(); } };
    window.addEventListener("keydown", handleKey); return () => window.removeEventListener("keydown", handleKey);
  }, [saveFile]);

  const hasChanges = openFile ? openFile.content !== openFile.originalContent : false;

  return (
    <div style={{ display: "flex", height: "100%", fontSize: "11px" }}>
      <div style={{ width: "200px", borderRight: "1px solid var(--border)", display: "flex", flexDirection: "column", flexShrink: 0, overflow: "hidden" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "4px", padding: "4px 6px", borderBottom: "1px solid var(--border)", flexShrink: 0 }}>
          <button onClick={() => setShowNewFile(true)} onMouseDown={(e) => e.stopPropagation()} title="Create new file" style={btnStyle} onMouseEnter={(e) => (e.currentTarget.style.color = "var(--green)")} onMouseLeave={(e) => (e.currentTarget.style.color = "var(--text)")}>+ New</button>
          <button onClick={() => ROOT_DIRS.forEach((d) => loadDir(d.path))} onMouseDown={(e) => e.stopPropagation()} title="Refresh file list" style={btnStyle}>Refresh</button>
        </div>
        <div style={{ flex: 1, overflow: "auto", padding: "4px 0" }}>
          {ROOT_DIRS.map((root) => (
            <DirNode key={root.path} path={root.path} label={root.label} icon={root.icon} depth={0}
              expanded={expandedDirs.has(root.path)} contents={dirContents} expandedDirs={expandedDirs}
              selectedPath={openFile?.path || null} onToggle={toggleDir} onOpen={openFileHandler}
              onDelete={deleteFileHandler} onLoadDir={loadDir} />
          ))}
        </div>
      </div>

      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
        {showNewFile && (
          <div style={{ display: "flex", alignItems: "center", gap: "4px", padding: "4px 8px", borderBottom: "1px solid var(--border)", background: "var(--bg-surface2)" }}>
            <select value={newFileDir} onChange={(e) => setNewFileDir(e.target.value)} style={selectStyle}>
              {ROOT_DIRS.map((d) => <option key={d.path} value={d.path}>{d.label}</option>)}
            </select>
            <span style={{ color: "var(--text-dim)" }}>/</span>
            <input value={newFileName} onChange={(e) => setNewFileName(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") createFile(); if (e.key === "Escape") setShowNewFile(false); }}
              placeholder="filename.yaml" autoFocus style={inputStyle} />
            <button onClick={createFile} onMouseDown={(e) => e.stopPropagation()} style={{ ...btnStyle, color: "var(--green)" }}>Create</button>
            <button onClick={() => setShowNewFile(false)} onMouseDown={(e) => e.stopPropagation()} style={btnStyle}>Cancel</button>
          </div>
        )}
        {openFile && (
          <div style={{ display: "flex", alignItems: "center", gap: "6px", padding: "4px 8px", borderBottom: "1px solid var(--border)", background: "var(--bg-surface2)", flexShrink: 0 }}>
            <span style={{ color: "var(--text-dim)" }}>{openFile.path}</span>
            {hasChanges && <span style={{ color: "var(--amber)", fontSize: "9px", fontWeight: "bold" }}>MODIFIED</span>}
            <span style={{ marginLeft: "auto" }} />
            <button onClick={saveFile} onMouseDown={(e) => e.stopPropagation()} disabled={!hasChanges || saving}
              style={{ ...btnStyle, color: hasChanges ? "var(--green)" : "var(--text-dim)", opacity: hasChanges ? 1 : 0.5 }}>
              {saving ? "Saving..." : "Save (Ctrl+S)"}
            </button>
          </div>
        )}
        {message && (
          <div style={{ padding: "3px 8px", fontSize: "10px", color: message.type === "error" ? "var(--red)" : message.type === "success" ? "var(--green)" : "var(--cyan)", borderBottom: "1px solid var(--border)", background: "var(--bg-surface)", cursor: "pointer" }} onClick={() => setMessage(null)}>
            {message.text} (click to dismiss)
          </div>
        )}
        {openFile ? (
          <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>
            <div style={{ padding: "8px 0", textAlign: "right", color: "var(--text-dim)", fontSize: "10px", fontFamily: "var(--font-mono)", lineHeight: "1.5", paddingRight: "8px", paddingLeft: "8px", borderRight: "1px solid var(--border)", overflow: "hidden", flexShrink: 0, userSelect: "none", background: "var(--bg-base)", minWidth: "36px" }}>
              {openFile.content.split("\n").map((_, i) => <div key={i}>{i + 1}</div>)}
            </div>
            <textarea value={openFile.content} onChange={(e) => setOpenFile((prev) => prev ? { ...prev, content: e.target.value } : null)} spellCheck={false}
              style={{ flex: 1, background: "var(--bg-base)", color: "var(--text-bright)", border: "none", outline: "none", resize: "none", fontFamily: "var(--font-mono)", fontSize: "11px", lineHeight: "1.5", padding: "8px", tabSize: 2, whiteSpace: "pre", overflowWrap: "normal", overflowX: "auto" }}
            />
          </div>
        ) : (
          <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", color: "var(--text-dim)", fontSize: "11px" }}>Select a file to edit</div>
        )}
      </div>
    </div>
  );
}

interface DirNodeProps {
  path: string; label: string; icon: string; depth: number; expanded: boolean;
  contents: Record<string, FileEntry[]>; expandedDirs: Set<string>; selectedPath: string | null;
  onToggle: (dir: string) => void; onOpen: (entry: FileEntry) => void; onDelete: (entry: FileEntry) => void; onLoadDir: (dir: string) => void;
}

function DirNode({ path, label, icon, depth, expanded, contents, expandedDirs, selectedPath, onToggle, onOpen, onDelete, onLoadDir }: DirNodeProps) {
  const files = contents[path] || [];
  return (
    <div>
      <div onClick={() => onToggle(path)} style={{ display: "flex", alignItems: "center", gap: "4px", padding: "2px 8px", paddingLeft: `${8 + depth * 12}px`, cursor: "pointer", color: "var(--text-dim)", fontWeight: "bold", fontSize: "10px" }}
        onMouseEnter={(e) => (e.currentTarget.style.background = "var(--bg-surface2)")} onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}>
        <span style={{ flexShrink: 0, width: "10px", textAlign: "center" }}>{expanded ? "v" : ">"}</span>
        <span style={{ color: "var(--amber)" }}>{icon}</span><span>{label}</span>
      </div>
      {expanded && files.map((entry) => {
        if (entry.is_dir) {
          return <DirNode key={entry.path} path={entry.path} label={entry.name} icon="[/]" depth={depth + 1}
            expanded={expandedDirs.has(entry.path)} contents={contents} expandedDirs={expandedDirs}
            selectedPath={selectedPath} onToggle={onToggle} onOpen={onOpen} onDelete={onDelete} onLoadDir={onLoadDir} />;
        }
        const isSelected = selectedPath === entry.path;
        return (
          <div key={entry.path} style={{ display: "flex", alignItems: "center", gap: "4px", padding: "2px 8px", paddingLeft: `${20 + depth * 12}px`, cursor: "pointer", background: isSelected ? "var(--bg-surface2)" : "transparent", borderLeft: isSelected ? "2px solid var(--cyan)" : "2px solid transparent" }}
            onMouseEnter={(e) => { if (!isSelected) e.currentTarget.style.background = "var(--bg-selected)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = isSelected ? "var(--bg-surface2)" : "transparent"; }}>
            <span onClick={() => onOpen(entry)} style={{ flex: 1, color: isSelected ? "var(--cyan)" : "var(--text)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontSize: "10px" }}>{entry.name}</span>
            <span style={{ color: "var(--text-dim)", fontSize: "9px", flexShrink: 0 }}>{fmtSize(entry.size)}</span>
            <span onClick={(e) => { e.stopPropagation(); onDelete(entry); }} onMouseDown={(e) => e.stopPropagation()} title={`Delete ${entry.name}`}
              style={{ color: "var(--text-dim)", cursor: "pointer", fontSize: "10px", padding: "0 2px", flexShrink: 0 }}
              onMouseEnter={(e) => (e.currentTarget.style.color = "var(--red)")} onMouseLeave={(e) => (e.currentTarget.style.color = "var(--text-dim)")}>x</span>
          </div>
        );
      })}
      {expanded && files.length === 0 && <div style={{ padding: "2px 8px", paddingLeft: `${20 + depth * 12}px`, color: "var(--text-dim)", fontSize: "9px", fontStyle: "italic" }}>(empty)</div>}
    </div>
  );
}

function fmtSize(bytes: number): string {
  if (bytes === 0) return "0B"; if (bytes < 1024) return `${bytes}B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}K`; return `${(bytes / (1024 * 1024)).toFixed(1)}M`;
}

const btnStyle: React.CSSProperties = { background: "var(--bg-surface2)", border: "1px solid var(--border)", color: "var(--text)", fontFamily: "var(--font-mono)", fontSize: "10px", padding: "2px 8px", cursor: "pointer", borderRadius: "2px" };
const inputStyle: React.CSSProperties = { background: "var(--bg-base)", border: "1px solid var(--border-hi)", color: "var(--text-bright)", fontFamily: "var(--font-mono)", fontSize: "10px", padding: "2px 6px", flex: 1, outline: "none" };
const selectStyle: React.CSSProperties = { background: "var(--bg-base)", border: "1px solid var(--border-hi)", color: "var(--text-bright)", fontFamily: "var(--font-mono)", fontSize: "10px", padding: "2px 4px", outline: "none" };
