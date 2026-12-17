# SweetPotato

SweetPotato is a desktop focus timer for Windows, macOS and Linux. Choose a task or press **Start** for a 25-minute session. **Duration** accepts 1 to 180 minutes. **End** saves the time you spent.

![SweetPotato timer and dashboard](docs/timer.png)

Drag the empty top edge to move the window. Double-click it to maximize or restore. The window buttons stay in the top-right corner during focus.

Select the **Background** picture icon in the top right to choose a PNG, JPEG or WebP image up to 20 MB. Adjust the dimming in the preview and select **Apply**. SweetPotato saves a local copy in the webview profile. To switch back to the fern image, select **Restore default** and then **Apply**.

Starting a session centers the dial and hides the dashboard. Use the top-right dashboard button to show the other controls during focus. The task selector, pause or resume icon and red stop square stay together below the dial. Ending a session restores the previous layout.

The mini timer stays above other windows while you focus. It shows your current task or suggests the next open task during free focus. Hover over the title to read it in full. Drag the clock to move the timer. **End** saves your focus time and closes the panel. It appears again when you start your next session. To hide it while continuing to focus, select **Mini timer** in the main window.

Choose an open task from the main timer or the dropdown beneath the mini countdown. Switch tasks at any time without restarting the clock. Each task keeps the time spent on it. Choose **Free focus** for unassigned time. A suggestion marked **Next** earns no time until you select it.

Fireflies drift around the dial during focus. The coral line under the mini timer shows elapsed focus time. Both effects dim and freeze when paused. Finishing the countdown sends a brief ripple across the background. Enable reduced motion in your system settings to skip decorative animations.

A soft two-note chime marks the start of each new session. Resuming or switching tasks stays silent.

When the countdown finishes, SweetPotato restores the minimized window, plays a short chime through the default audio output and shows a reminder to rest. Select **Done** to dismiss it. Ending early saves your time silently.

Select **Pause** in either window to take a break. Both clocks stay paused even if you close the app. **Resume** continues the same session. Breaks never count toward your focus time.

Use the dashboard to add tasks, mark them complete and review past sessions. **Statistics** counts sessions on their start date and splits time across local calendar boundaries. Weeks begin on Monday. Choose **Last 7 days** to include today and the six preceding days. Hover over a bar or select it to see the focus time for that hour or date. Select a bar to see the time spent on each task in that hour or day. **Show all** restores the full period. Opening Statistics includes the active session up to that moment. The medal button shows achievements for finishing a session and reaching daily, weekly and monthly goals.

The app stores tasks, sessions and preferences in the local webview profile. Clearing that profile removes the history. The countdown follows the system clock, including time asleep or closed. Reopening after the deadline credits the planned duration once. Close a session with **End** if you want to stop early.

## Build and run

Install stable Rust with Cargo and the [Tauri desktop prerequisites](https://v2.tauri.app/start/prerequisites/) for your OS. On Windows use the MSVC toolchain and WebView2. On macOS install Xcode command line tools. On Linux install WebKitGTK 4.1 and ALSA development headers (including `libasound2-dev` on Ubuntu) and the other Tauri libraries.

- **Windows** — Close SweetPotato and double-click [build.bat](build.bat). The window stays open so you can read the result. For automation, run `.\build.bat --no-pause`.
- **macOS and Linux** — Run `sh build.sh` from the project root.

Both scripts use the project's `target/release/` directory, even when `CARGO_TARGET_DIR` is set. Run `sweet-potato.exe` on Windows or `sweet-potato` on macOS and Linux. Cargo embeds the files in `web/`. Node is only needed for tests.

For development, run `cargo run --locked`.

## Verify

```sh
cargo fmt --check
cargo clippy --locked --all-targets -- -D warnings
cargo test --locked
npm ci
npm test
npm run test:ui
openspec validate --all --strict
```

Use Node 22 or newer and the OpenSpec CLI. The UI test uses Edge by default. For Chromium run `npx playwright install chromium` and set `BROWSER_CHANNEL=chromium` before running the test.

For a native check, start a one-minute session and switch to another application. Check that the mini timer remains visible, follows the main clock and disappears on **End**. Repeat and let the timer finish. Check the completion message and the session history after reopening.
