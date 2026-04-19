#![cfg_attr(
    all(not(debug_assertions), target_os = "windows"),
    windows_subsystem = "windows"
)]

mod commands;
mod logging;

fn main() {
    logging::init();
    tracing::info!("AI Control Room starting...");

    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![
            commands::get_missions,
            commands::get_models,
            commands::get_logs,
            commands::list_files,
            commands::read_file,
            commands::write_file,
            commands::delete_file,
            commands::create_directory,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
