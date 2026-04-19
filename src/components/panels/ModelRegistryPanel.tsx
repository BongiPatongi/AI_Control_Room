import { SharedState } from "../../App";

interface Props { sharedState: SharedState; activeTab: number; }

const PROVIDER_STYLES: Record<string, { bg: string; fg: string; label: string }> = {
  openai:    { bg: "var(--green-dim)",  fg: "var(--green)",  label: "OAPI" },
  anthropic: { bg: "var(--purple-dim)", fg: "var(--purple)", label: "ANTH" },
  ollama:    { bg: "var(--amber-dim)",  fg: "var(--amber)",  label: "LOCAL" },
  custom:    { bg: "var(--bg-surface2)", fg: "var(--text-dim)", label: "CUST" },
};

export default function ModelRegistryPanel({ sharedState, activeTab }: Props) {
  const { models } = sharedState;

  if (activeTab === 1) {
    return <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", color: "var(--text-dim)", fontSize: "11px" }}>Model policies — coming soon</div>;
  }

  if (models.length === 0) {
    return <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", color: "var(--text-dim)", fontSize: "11px" }}>No models found in models/</div>;
  }

  return (
    <div style={{ fontSize: "11px" }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 55px 60px 70px 65px 30px", padding: "4px 10px", fontSize: "9px", color: "var(--text-dim)", textTransform: "uppercase", letterSpacing: "0.5px", borderBottom: "1px solid var(--border-hi)" }}>
        <span>Name</span><span style={{ textAlign: "center" }}>Provider</span><span style={{ textAlign: "right" }}>Context</span><span style={{ textAlign: "right" }}>In $/1K</span><span style={{ textAlign: "center" }}>Privacy</span><span style={{ textAlign: "center" }}>St</span>
      </div>
      {models.map((model) => {
        const prov = PROVIDER_STYLES[model.provider] || PROVIDER_STYLES.custom;
        const isOnline = model.status === "online";
        return (
          <div key={model.id} style={{ display: "grid", gridTemplateColumns: "1fr 55px 60px 70px 65px 30px", padding: "5px 10px", borderBottom: "1px solid var(--border)", alignItems: "center" }}>
            <span style={{ color: "var(--text-bright)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{model.name}</span>
            <span style={{ background: prov.bg, color: prov.fg, padding: "1px 4px", borderRadius: "2px", fontSize: "9px", fontWeight: "bold", textAlign: "center" }}>{prov.label}</span>
            <span style={{ color: "var(--text-dim)", textAlign: "right", fontSize: "10px" }}>{formatCtx(model.context_window)}</span>
            <span style={{ color: "var(--text-dim)", textAlign: "right", fontSize: "10px" }}>{model.cost_input_per_1k > 0 ? `$${model.cost_input_per_1k.toFixed(4)}` : "free"}</span>
            <span style={{ fontSize: "9px", textAlign: "center", color: model.privacy_tier === "confidential" ? "var(--green)" : "var(--text-dim)" }}>{model.privacy_tier}</span>
            <span style={{ textAlign: "center" }}><span style={{ display: "inline-block", width: "6px", height: "6px", borderRadius: "50%", background: isOnline ? "var(--green)" : "var(--red)" }} /></span>
          </div>
        );
      })}
    </div>
  );
}

function formatCtx(tokens: number): string {
  if (tokens >= 1000000) return `${(tokens / 1000000).toFixed(1)}M`;
  if (tokens >= 1000) return `${Math.round(tokens / 1000)}K`;
  return String(tokens);
}
