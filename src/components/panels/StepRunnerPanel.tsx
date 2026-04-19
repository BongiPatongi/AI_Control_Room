import { SharedState, Step } from "../../App";

interface Props { sharedState: SharedState; activeTab: number; }

const TYPE_STYLES: Record<string, { bg: string; fg: string; label: string }> = {
  model_call: { bg: "var(--purple-dim)", fg: "var(--purple)", label: "model" },
  human_gate: { bg: "var(--amber-dim)",  fg: "var(--amber)",  label: "gate" },
  noop:       { bg: "var(--bg-surface2)", fg: "var(--text-dim)", label: "noop" },
  script:     { bg: "var(--cyan-dim)",   fg: "var(--cyan)",   label: "script" },
};

export default function StepRunnerPanel({ sharedState, activeTab }: Props) {
  const { selectedMission } = sharedState;

  if (!selectedMission) {
    return <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", color: "var(--text-dim)", fontSize: "11px" }}>Select a mission to view its steps</div>;
  }

  if (activeTab === 1) {
    return <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", color: "var(--text-dim)", fontSize: "11px" }}>Step dependency graph — coming soon</div>;
  }

  if (activeTab === 2) {
    return (
      <div style={{ padding: "8px 10px", fontSize: "11px" }}>
        <div style={{ color: "var(--text-dim)", marginBottom: "8px", textTransform: "uppercase", fontSize: "9px", letterSpacing: "1px" }}>Mission config</div>
        <ConfigRow label="ID" value={selectedMission.id} />
        <ConfigRow label="Version" value={`v${selectedMission.version}`} />
        <ConfigRow label="Steps" value={String(selectedMission.steps.length)} />
        <ConfigRow label="Budget" value={selectedMission.policies.max_cost_per_run != null ? `$${selectedMission.policies.max_cost_per_run.toFixed(2)}` : "unlimited"} />
        <ConfigRow label="Retry limit" value={String(selectedMission.policies.retry_limit ?? "none")} />
        <ConfigRow label="Timeout" value={selectedMission.policies.timeout_default != null ? `${selectedMission.policies.timeout_default}s` : "none"} />
        {selectedMission.description && <div style={{ marginTop: "8px", color: "var(--text-dim)", fontSize: "10px", lineHeight: "1.6" }}>{selectedMission.description}</div>}
      </div>
    );
  }

  return (
    <div style={{ fontSize: "11px" }}>
      <div style={{ padding: "6px 10px", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", gap: "8px" }}>
        <span style={{ color: "var(--cyan)", fontWeight: "bold" }}>{selectedMission.name}</span>
        <span style={{ color: "var(--text-dim)", fontSize: "10px" }}>v{selectedMission.version}</span>
        <span style={{ color: "var(--text-dim)", fontSize: "10px" }}>{selectedMission.steps.length} steps</span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "30px 1fr 60px 90px 100px", padding: "4px 10px", fontSize: "9px", color: "var(--text-dim)", textTransform: "uppercase", letterSpacing: "0.5px", borderBottom: "1px solid var(--border-hi)" }}>
        <span>#</span><span>Step</span><span>Type</span><span>Model</span><span>Instruction</span>
      </div>
      {selectedMission.steps.map((step, i) => <StepRow key={step.id} step={step} index={i} />)}
    </div>
  );
}

function StepRow({ step, index }: { step: Step; index: number }) {
  const typeStyle = TYPE_STYLES[step.type] || TYPE_STYLES.noop;
  return (
    <div style={{ display: "grid", gridTemplateColumns: "30px 1fr 60px 90px 100px", padding: "4px 10px", borderBottom: "1px solid var(--border)", alignItems: "center", fontSize: "11px", borderLeft: step.type === "human_gate" ? "2px solid var(--amber)" : "2px solid transparent", background: step.type === "human_gate" ? "var(--amber-dim)" : "transparent" }}>
      <span style={{ color: "var(--text-dim)", textAlign: "center" }}>{index + 1}</span>
      <span style={{ color: "var(--text-bright)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{step.name}</span>
      <span style={{ background: typeStyle.bg, color: typeStyle.fg, padding: "1px 5px", borderRadius: "2px", fontSize: "9px", fontWeight: "bold", textAlign: "center" }}>{typeStyle.label}</span>
      <span style={{ color: step.model ? "var(--purple)" : "var(--text-dim)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontSize: "10px" }}>{step.model || "--"}</span>
      <span style={{ color: "var(--text-dim)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontSize: "10px" }}>{step.instruction || "--"}</span>
    </div>
  );
}

function ConfigRow({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", padding: "3px 0", borderBottom: "1px solid var(--border)", fontSize: "11px" }}>
      <span style={{ color: "var(--text-dim)" }}>{label}</span>
      <span style={{ color: "var(--text-bright)" }}>{value}</span>
    </div>
  );
}
