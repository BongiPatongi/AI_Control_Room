use acr_domain::Mission;
use acr_domain::ModelDef;
use std::path::Path;

#[derive(Debug, thiserror::Error)]
pub enum RegistryError {
    #[error("Cannot read directory '{path}': {source}")]
    DirRead { path: String, source: std::io::Error },
    #[error("Cannot read file '{path}': {source}")]
    FileRead { path: String, source: std::io::Error },
    #[error("Invalid YAML in '{path}': {source}")]
    YamlParse { path: String, source: serde_yaml::Error },
    #[error("Mission '{id}' in '{path}' has no steps")]
    EmptyMission { id: String, path: String },
}

pub fn load_missions_from_dir(dir: impl AsRef<Path>) -> (Vec<Mission>, Vec<RegistryError>) {
    let dir = dir.as_ref();
    let mut missions = Vec::new();
    let mut errors = Vec::new();

    let entries = match std::fs::read_dir(dir) {
        Ok(e) => e,
        Err(e) => {
            errors.push(RegistryError::DirRead { path: dir.display().to_string(), source: e });
            return (missions, errors);
        }
    };

    for entry in entries {
        let entry = match entry { Ok(e) => e, Err(_) => continue };
        let path = entry.path();
        let ext = path.extension().and_then(|e| e.to_str()).unwrap_or("");
        if ext != "yaml" && ext != "yml" { continue; }

        let content = match std::fs::read_to_string(&path) {
            Ok(c) => c,
            Err(e) => { errors.push(RegistryError::FileRead { path: path.display().to_string(), source: e }); continue; }
        };

        let mission: Mission = match serde_yaml::from_str(&content) {
            Ok(m) => m,
            Err(e) => { errors.push(RegistryError::YamlParse { path: path.display().to_string(), source: e }); continue; }
        };

        if mission.steps.is_empty() {
            errors.push(RegistryError::EmptyMission { id: mission.id.clone(), path: path.display().to_string() });
            continue;
        }

        missions.push(mission);
    }

    missions.sort_by(|a, b| a.name.cmp(&b.name));
    (missions, errors)
}

pub fn load_models_from_dir(dir: impl AsRef<Path>) -> (Vec<ModelDef>, Vec<RegistryError>) {
    let dir = dir.as_ref();
    let mut models = Vec::new();
    let mut errors = Vec::new();

    let entries = match std::fs::read_dir(dir) {
        Ok(e) => e,
        Err(e) => {
            errors.push(RegistryError::DirRead { path: dir.display().to_string(), source: e });
            return (models, errors);
        }
    };

    for entry in entries {
        let entry = match entry { Ok(e) => e, Err(_) => continue };
        let path = entry.path();
        let ext = path.extension().and_then(|e| e.to_str()).unwrap_or("");
        if ext != "yaml" && ext != "yml" { continue; }

        let content = match std::fs::read_to_string(&path) {
            Ok(c) => c,
            Err(e) => { errors.push(RegistryError::FileRead { path: path.display().to_string(), source: e }); continue; }
        };

        let model: ModelDef = match serde_yaml::from_str(&content) {
            Ok(m) => m,
            Err(e) => { errors.push(RegistryError::YamlParse { path: path.display().to_string(), source: e }); continue; }
        };

        models.push(model);
    }

    models.sort_by(|a, b| a.name.cmp(&b.name));
    (models, errors)
}
