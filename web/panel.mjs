import { taskPicker } from "./picker.mjs";
import { read, clock, remaining } from "./focus.mjs";
import { icon } from "./icons.mjs";

const toggle = document.querySelector("#pause");
const end = document.querySelector("#end");
const title = document.querySelector("span");
const time = document.querySelector("b");
const picker = document.querySelector("#pick");
picker.insertAdjacentHTML("beforeend", icon("down"));
picker.querySelector("svg").classList.add("chevron");
end.innerHTML = icon("stop");
let state;

function tick() {
  const a = state.active;
  time.textContent = clock(a ? remaining(a, Date.now()) : 0);
}
function refresh() {
  state = read();
  const a = state.active;
  const current = state.tasks.find((t) => t.id === a?.task);
  const next = state.tasks.find((t) => !t.done);
  title.title = title.textContent = current?.name || (next ? "Next: " + next.name : "Free focus");
  picker.title = title.title;
  closePicker();
  picker.disabled = !a;
  const paused = a?.pausedAt != null;
  toggle.disabled = end.disabled = !a;
  toggle.title = paused ? "Resume" : "Pause";
  toggle.setAttribute("aria-label", toggle.title);
  toggle.innerHTML = icon(paused ? "play" : "pause");
  tick();
}
window.addEventListener("storage", refresh);
const closePicker = taskPicker(picker, () => state, task => {
  const a = state.active;
  if (a) window.__TAURI__.event.emitTo("main", "select-task", {start: a.start, task});
}, null, height => window.__TAURI__?.core.invoke("panel_menu", {height}));
toggle.onclick = () => {
  const a = state.active;
  if (a) window.__TAURI__.event.emitTo("main", "set-paused", {
    start: a.start, paused: a.pausedAt == null,
  });
};
end.onclick = () => {
  if (state.active)
    window.__TAURI__.event.emitTo("main", "end-session", state.active.start);
};
refresh();
setInterval(tick, 250);
