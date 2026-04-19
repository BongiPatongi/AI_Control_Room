import { SharedState } from "../../App";

interface Props {
  sharedState: SharedState;
  activeTab: number;
}

export default function MissionListPanel({ sharedState, activeTab }: Props) {
  const { missions, selectedMission, onSelectMission } = sharedState;

  if (missions.length === 0) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", color: "var(--text-dim)", fontSize: "11px" }}>
        No missions found in missions/
      </div>
    );
  }

  return (
    <div style={{ padding: "4px 0" }}>
      {missions.map((mission) => {
        const isSelected = selectedMission?.id === mission.id;
        const primaryModel = mission.steps.find((s) => s.model)?.model || "--";
        const gateCount = mission.steps.filter((s) => s.type === "human_gate").length;
        const budget = mission.policies.max_cost_per_run;

        return (
          <div key={mission.id} onClick={() => onSelectMission(mission)}
            style={{ padding: "4px 10px", cursor: "pointer", borderLeft: isSelected ? "2px solid var(--cyan)" : "2px solid transparent", background: isSelected ? "var(--bg-surface2)" : "transparent" }}
            onMouseEnter={(e) => { if (!isSelected) e.currentTarget.style.background = "var(--bg-selected)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = isSelected ? "var(--bg-surface2)" : "transparent"; }}
          >
            <div style={{ color: isSelected ? "var(--cyan)" : "var(--text-bright)", fontWeight: isSelected ? "bold" : "normal", fontSize: "11px" }}>
              {isSelected ? "> " : "  "}{mission.name}
              <span style={{ color: "var(--text-dim)", fontWeight: "normal", marginLeft: "8px" }}>v{mission.version}</span>
            </div>
            <div style={{ display: "flex", gap: "8px", paddingLeft: "18px", fontSize: "10px", color: "var(--text-dim)", marginTop: "1px" }}>
              <span style={{ background: "var(--purple-dim)", color: "var(--purple)", padding: "0 5px", borderRadius: "2px" }}>{primaryModel}</span>
              <span>{mission.steps.length} steps</span>
              <span>{gateCount} gates</span>
              {budget != null && <span>${budget.toFixed(2)}</span>}
            </div>
          </div>
        );
      })}
    </div>
  );
}
