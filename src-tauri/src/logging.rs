use std::fs;
use tracing_subscriber::{fmt, layer::SubscriberExt, util::SubscriberInitExt, EnvFilter};

pub fn init() {
    let log_dir = resolve_log_dir();
    fs::create_dir_all(&log_dir).ok();

    let log_file_name = format!(
        "{}/acr-{}.log",
        log_dir,
        chrono::Local::now().format("%Y%m%d-%H%M%S")
    );

    let log_file = fs::OpenOptions::new()
        .create(true)
        .append(true)
        .open(&log_file_name);

    let filter = EnvFilter::try_from_env("ACR_LOG")
        .unwrap_or_else(|_| EnvFilter::new("info"));

    let terminal_layer = fmt::layer()
        .with_target(true)
        .with_thread_ids(false)
        .with_level(true)
        .compact();

    match log_file {
        Ok(file) => {
            let file_layer = fmt::layer()
                .with_writer(file)
                .json()
                .with_target(true)
                .with_level(true)
                .with_thread_ids(false);

            tracing_subscriber::registry()
                .with(filter)
                .with(terminal_layer)
                .with(file_layer)
                .init();

            tracing::info!(log_file = %log_file_name, "Logging initialized (terminal + file)");
        }
        Err(e) => {
            tracing_subscriber::registry()
                .with(filter)
                .with(terminal_layer)
                .init();

            tracing::warn!(error = %e, "Could not open log file, logging to terminal only");
        }
    }
}

fn resolve_log_dir() -> String {
    if std::path::Path::new("../data").exists() || std::path::Path::new("../.gitignore").exists() {
        let dir = "../data/logs".to_string();
        fs::create_dir_all(&dir).ok();
        return dir;
    }
    "data/logs".to_string()
}
