use std::{
    sync::mpsc::{self, Receiver, Sender},
    time::{Duration, SystemTime, UNIX_EPOCH},
};
use tauri::{AppHandle, Emitter, Manager, UserAttentionType};

// A WebView may suspend its JavaScript timers when minimized. Keep the
// deadline alive outside the view, replacing it immediately on End or restart.
pub struct Timer(Sender<Option<u64>>);

pub fn spawn(app: AppHandle) -> Timer {
    let (tx, rx) = mpsc::channel();
    std::thread::spawn(move || run(app, rx));
    Timer(tx)
}

#[tauri::command]
pub fn schedule(timer: tauri::State<Timer>, deadline: Option<u64>) -> Result<(), String> {
    timer.0.send(deadline).map_err(|e| e.to_string())
}

fn remaining(deadline: u64, now: SystemTime) -> Duration {
    Duration::from_millis(deadline)
        .saturating_sub(now.duration_since(UNIX_EPOCH).unwrap_or_default())
}

fn run(app: AppHandle, rx: Receiver<Option<u64>>) {
    let mut next = None;
    loop {
        let Some(deadline) = next else {
            let Ok(update) = rx.recv() else { return };
            next = update;
            continue;
        };
        let delay = remaining(deadline, SystemTime::now());
        if delay.is_zero() {
            next = None;
            if let Some(main) = app.get_webview_window("main") {
                // Wake a suspended webview so it can finalize the session.
                if main.is_minimized().unwrap_or(false) {
                    let _ = main.unminimize();
                }
                if !main.is_focused().unwrap_or(false) {
                    let _ = main.request_user_attention(Some(UserAttentionType::Informational));
                }
            }
            let _ = app.emit_to("main", "deadline", deadline);
            continue;
        }
        // Recheck wall time after sleep or a system clock adjustment.
        match rx.recv_timeout(delay.min(Duration::from_secs(1))) {
            Ok(update) => next = update,
            Err(mpsc::RecvTimeoutError::Timeout) => (),
            Err(mpsc::RecvTimeoutError::Disconnected) => return,
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn waking_late_never_wraps_the_countdown() {
        let now = UNIX_EPOCH + Duration::from_secs(10);
        assert_eq!(remaining(9000, now), Duration::ZERO);
        assert_eq!(remaining(10000, now), Duration::ZERO);
        assert_eq!(remaining(11001, now), Duration::from_millis(1001));
    }
}
