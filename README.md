# SweetPotato

SweetPotato is a desktop focus timer for Windows, macOS and Linux. Choose a task or press **Start** for a 25-minute session. **Duration** accepts 1 to 180 minutes. **End** saves the time you spent.

![SweetPotato timer and dashboard](docs/timer.png)

The mini timer stays above other windows while you focus. Drag it by its clock. Close it or select **Mini timer** to turn it off. The preference carries over to your next session.

Use the dashboard to add tasks, mark them complete and review past sessions. **Statistics** counts sessions on their start date and splits time across local calendar boundaries. Weeks begin on Monday. The medal button shows achievements for finishing a session and reaching daily, weekly and monthly goals.

The app stores tasks, sessions and preferences in the local webview profile. Clearing that profile removes the history. The countdown follows the system clock, including time asleep or closed. Reopening after the deadline credits the planned duration once. Close a session with **End** if you want to stop early.

## Build and run

Install stable Rust with Cargo and the [Tauri desktop prerequisites](https://v2.tauri.app/start/prerequisites/) for your OS. On Windows use the MSVC toolchain and WebView2. On macOS install Xcode command line tools. On Linux install WebKitGTK 4.1 development headers and the other Tauri libraries.

```sh
cargo run --locked
cargo build --release --locked
```

The binary is `target/release/sweet-potato` (add `.exe` on Windows). Cargo embeds the files in `web/`. Node is only needed for tests.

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
