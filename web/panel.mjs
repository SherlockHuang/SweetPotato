import { read, clock } from "./focus.mjs";
let state = read();
function render() {
  const a = state.active;
  document.querySelector("b").textContent = clock(
    a ? a.deadline - Date.now() : 0,
  );
  document.querySelector("span").textContent =
    state.tasks.find((t) => t.id === a?.task)?.name || "Focus";
}
window.addEventListener("storage", () => {
  state = read();
  render();
});
document.querySelector("button").onclick = () =>
  window.__TAURI__.event.emitTo("main", "hide-panel");
render();
setInterval(render, 500);
