use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "snake_case")]
pub enum StepType {
    ModelCall,
    HumanGate,
    Noop,
    Script,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct GateConfig {
    #[serde(rename = "type")]
    pub gate_type: String,
    pub prompt: String,
    #[serde(default)]
    pub timeout: Option<u64>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Step {
    pub id: String,
    pub name: String,
    #[serde(rename = "type")]
    pub step_type: StepType,
    #[serde(default)]
    pub model: Option<String>,
    #[serde(default)]
    pub instruction: Option<String>,
    #[serde(default)]
    pub gate: Option<GateConfig>,
    #[serde(default)]
    pub timeout: Option<u64>,
}

#[derive(Debug, Clone, Serialize, Deserialize, Default)]
pub struct Policy {
    #[serde(default)]
    pub max_cost_per_run: Option<f64>,
    #[serde(default)]
    pub retry_limit: Option<u32>,
    #[serde(default)]
    pub timeout_default: Option<u64>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Mission {
    pub id: String,
    pub name: String,
    #[serde(default = "default_version")]
    pub version: u32,
    #[serde(default)]
    pub description: Option<String>,
    #[serde(default)]
    pub policies: Policy,
    pub steps: Vec<Step>,
}

fn default_version() -> u32 { 1 }

impl Mission {
    pub fn step_count(&self) -> usize { self.steps.len() }
    pub fn gate_count(&self) -> usize {
        self.steps.iter().filter(|s| s.step_type == StepType::HumanGate).count()
    }
    pub fn primary_model(&self) -> Option<&str> {
        self.steps.iter().find_map(|s| s.model.as_deref())
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ModelDef {
    pub id: String,
    pub name: String,
    pub provider: String,
    pub api_model_id: String,
    pub context_window: u64,
    pub max_output: u64,
    pub cost_input_per_1k: f64,
    pub cost_output_per_1k: f64,
    pub privacy_tier: String,
    #[serde(default)]
    pub capabilities: Vec<String>,
    #[serde(default = "default_status")]
    pub status: String,
}

fn default_status() -> String {
    "online".to_string()
}
