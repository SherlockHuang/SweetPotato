#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]
mod timer;
use tauri::{AppHandle, Manager};

#[tauri::command]
fn floating(app: AppHandle, visible: bool) -> Result<(), String> {
    let panel = app
        .get_webview_window("panel")
        .ok_or("Missing timer panel")?;
    if visible { panel.show() } else { panel.hide() }.map_err(|e| e.to_string())
}

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_single_instance::init(|app, _, _| {
            if let Some(window) = app.get_webview_window("main") {
                let _ = window.unminimize();
                let _ = window.set_focus();
            }
        }))
        .setup(|app| {
            app.manage(timer::spawn(app.handle().clone()));
            Ok(())
        })
        .on_window_event(|window, event| {
            if window.label() == "panel" {
                if let tauri::WindowEvent::CloseRequested { api, .. } = event {
                    api.prevent_close();
                    let _ = window.hide();
                    let _ = tauri::Emitter::emit_to(window, "main", "hide-panel", ());
                }
            }
            if window.label() == "main" && matches!(event, tauri::WindowEvent::Destroyed) {
                window.app_handle().exit(0);
            }
        })
        .invoke_handler(tauri::generate_handler![floating, timer::schedule])
        .run(tauri::generate_context!())
        .expect("Could not start SweetPotato");
}
