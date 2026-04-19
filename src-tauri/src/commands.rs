use acr_domain::{Mission, ModelDef};
use acr_registry::{load_missions_from_dir, load_models_from_dir};
use std::fs;

#[tauri::command]
pub fn get_missions() -> Vec<Mission> {
    let dir = resolve_path("missions");
    tracing::debug!(dir = %dir, "Loading missions");

    let start = std::time::Instant::now();
    let (missions, errors) = load_missions_from_dir(&dir);
    let elapsed = start.elapsed();

    for err in &errors {
        tracing::warn!(error = %err, "Mission loading warning");
    }
    tracing::info!(count = missions.len(), errors = errors.len(), elapsed_ms = elapsed.as_millis(), "Missions loaded");
    missions
}

#[tauri::command]
pub fn get_models() -> Vec<ModelDef> {
    let dir = resolve_path("models");
    tracing::debug!(dir = %dir, "Loading models");

    let start = std::time::Instant::now();
    let (models, errors) = load_models_from_dir(&dir);
    let elapsed = start.elapsed();

    for err in &errors {
        tracing::warn!(error = %err, "Model loading warning");
    }
    tracing::info!(count = models.len(), errors = errors.len(), elapsed_ms = elapsed.as_millis(), "Models loaded");
    models
}

#[tauri::command]
pub fn get_logs(lines: Option<usize>) -> Vec<String> {
    let max_lines = lines.unwrap_or(100);
    let log_dir = resolve_path("data/logs");

    let latest_log = match fs::read_dir(&log_dir) {
        Ok(entries) => {
            let mut files: Vec<_> = entries
                .filter_map(|e| e.ok())
                .filter(|e| e.path().extension().and_then(|ext| ext.to_str()) == Some("log"))
                .collect();
            files.sort_by(|a, b| b.file_name().cmp(&a.file_name()));
            files.into_iter().next().map(|e| e.path())
        }
        Err(_) => None,
    };

    match latest_log {
        Some(path) => match fs::read_to_string(&path) {
            Ok(content) => {
                let all_lines: Vec<&str> = content.lines().collect();
                let start = all_lines.len().saturating_sub(max_lines);
                all_lines[start..].iter().map(|l| l.to_string()).collect()
            }
            Err(_) => vec!["[error] Could not read log file".to_string()],
        },
        None => vec!["[info] No log files found yet".to_string()],
    }
}

#[tauri::command]
pub fn list_files(directory: String) -> Result<Vec<FileEntry>, String> {
    let dir = resolve_path(&directory);
    tracing::debug!(dir = %dir, "Listing files");

    let entries = std::fs::read_dir(&dir)
        .map_err(|e| format!("Cannot read {}: {}", dir, e))?;

    let mut files: Vec<FileEntry> = Vec::new();

    for entry in entries {
        let entry = match entry { Ok(e) => e, Err(_) => continue };
        let path = entry.path();
        let name = entry.file_name().to_string_lossy().to_string();
        if name.starts_with('.') { continue; }

        let metadata = entry.metadata().ok();
        let is_dir = metadata.as_ref().map(|m| m.is_dir()).unwrap_or(false);
        let size = metadata.as_ref().map(|m| m.len()).unwrap_or(0);
        let relative_path = format!("{}/{}", directory, name);

        files.push(FileEntry {
            name,
            path: relative_path,
            is_dir,
            size,
            extension: path.extension().and_then(|e| e.to_str()).unwrap_or("").to_string(),
        });
    }

    files.sort_by(|a, b| {
        if a.is_dir != b.is_dir { return b.is_dir.cmp(&a.is_dir); }
        a.name.cmp(&b.name)
    });

    tracing::info!(count = files.len(), dir = %dir, "Files listed");
    Ok(files)
}

#[tauri::command]
pub fn read_file(path: String) -> Result<String, String> {
    let resolved = resolve_path(&path);
    tracing::debug!(path = %resolved, "Reading file");
    std::fs::read_to_string(&resolved).map_err(|e| format!("Cannot read {}: {}", resolved, e))
}

#[tauri::command]
pub fn write_file(path: String, content: String) -> Result<(), String> {
    let resolved = resolve_path(&path);
    tracing::info!(path = %resolved, bytes = content.len(), "Writing file");
    if let Some(parent) = std::path::Path::new(&resolved).parent() {
        std::fs::create_dir_all(parent).map_err(|e| format!("Cannot create directory: {}", e))?;
    }
    std::fs::write(&resolved, &content).map_err(|e| format!("Cannot write {}: {}", resolved, e))
}

#[tauri::command]
pub fn delete_file(path: String) -> Result<(), String> {
    let resolved = resolve_path(&path);
    tracing::warn!(path = %resolved, "Deleting file");
    std::fs::remove_file(&resolved).map_err(|e| format!("Cannot delete {}: {}", resolved, e))
}

#[tauri::command]
pub fn create_directory(path: String) -> Result<(), String> {
    let resolved = resolve_path(&path);
    tracing::info!(path = %resolved, "Creating directory");
    std::fs::create_dir_all(&resolved).map_err(|e| format!("Cannot create {}: {}", resolved, e))
}

#[derive(serde::Serialize)]
pub struct FileEntry {
    pub name: String,
    pub path: String,
    pub is_dir: bool,
    pub size: u64,
    pub extension: String,
}

fn resolve_path(relative: &str) -> String {
    if std::path::Path::new(relative).exists() {
        return relative.to_string();
    }
    let parent = format!("../{}", relative);
    if std::path::Path::new(&parent).exists() {
        return parent;
    }
    relative.to_string()
}
