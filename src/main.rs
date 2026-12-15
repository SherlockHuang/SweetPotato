#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]
mod chime;
mod timer;
use tauri::{AppHandle, Manager};

#[tauri::command]
fn start_chime(window: tauri::WebviewWindow) {
    if window.label() == "main" {
        chime::play(chime::Cue::Start);
    }
}

#[tauri::command]
fn celebrate(window: tauri::WebviewWindow) {
    if window.label() != "main" {
        return;
    }
    chime::play(chime::Cue::Complete);
    if window.is_minimized().unwrap_or(false) {
        let _ = window.unminimize();
    }
    let _ = window.set_focus();
}

#[tauri::command]
fn panel_menu(window: tauri::WebviewWindow, height: u32) -> tauri::Result<()> {
    if window.label() != "panel" {
        return Ok(());
    }
    let size = tauri::LogicalSize::new(240, 68 + height.min(280));
    if height > 0 {
        if let Some(monitor) = window.current_monitor()? {
            let area = monitor.work_area();
            let mut pos = window.outer_position()?;
            let bottom = area.position.y + area.size.height as i32;
            let scale = window.scale_factor()?;
            let frame = window
                .outer_size()?
                .height
                .saturating_sub(window.inner_size()?.height);
            let limit = bottom
                - size.to_physical::<u32>(scale).height as i32
                - frame as i32
                - (12.0 * scale).ceil() as i32;
            if pos.y > limit {
                pos.y = limit.max(area.position.y);
                window.set_position(pos)?;
            }
        }
    }
    window.set_size(size)
}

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
        .invoke_handler(tauri::generate_handler![
            celebrate,
            start_chime,
            floating,
            timer::schedule,
            panel_menu
        ])
        .run(tauri::generate_context!())
        .expect("Could not start SweetPotato");
}
