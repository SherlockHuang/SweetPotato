import { taskPicker } from "./picker.mjs";
import {
  key,
  read,
  start,
  finish,
  remaining,
  countdown,
  setPaused,
  selectTask,
  sessionsAt,
  taskTotals,
  intervals,
  focusedMs,
  toggleTask,
  range,
  stats,
  badges,
  clock,
  duration,
} from "./focus.mjs";
import { overview, chart, bindChart } from "./overview.mjs";
import { icon } from "./icons.mjs";
const $ = (s) => document.querySelector(s);
// Stagger the two banks of lights so the clock face stays clear.
for (let i = 0; i < 24; i++) {
  const light = document.createElement("i");
  const edge = 4 + ((i * 13) % 22);
  light.style.left = (i % 2 ? 100 - edge : edge) + "%";
  light.style.top = 7 + ((i * 37) % 87) + "%";
  light.style.setProperty("--drift", (i % 3 ? 1 : -1) * (8 + i % 13) + "px");
  light.style.setProperty("--period", 11 + (i % 9) + "s");
  light.style.setProperty("--phase", -i * 2.37 + "s");
  $("#fireflies").append(light);
}
const native = window.__TAURI__;
const state = read();
const dialog = $("dialog"),
  content = $("#content");
const taskName = (id) => state.tasks.find((t) => t.id === id)?.name;
const date = (t) =>
  new Date(t).toLocaleDateString("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
const hour = (t) =>
  new Date(t).toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  });
const escape = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
let completed = false;
const narrow = matchMedia("(max-width:780px)");
let previousMinimal;
function setDashboard(open) {
  document.body.classList.toggle("minimal", !open);
  document.body.classList.toggle("quiet", !!state.active && !open);
  $("aside").inert = !open;
}
setDashboard(!narrow.matches);
narrow.onchange = () => setDashboard(!narrow.matches && !state.active);
$("#sidebar").onclick = () => setDashboard(document.body.classList.contains("minimal"));
document
  .querySelectorAll("[data-icon]")
  .forEach((el) => el.insertAdjacentHTML("afterbegin", icon(el.dataset.icon)));
const mainWindow = native?.window?.getCurrentWindow();
if (mainWindow) {
  const maximize = $("#maximize");
  async function syncWindowButton() {
    const fullscreen = await mainWindow.isFullscreen();
    const restore = fullscreen || await mainWindow.isMaximized();
    const label = fullscreen ? "Exit full screen" : restore ? "Restore" : "Maximize";
    if (maximize.title !== label) {
      maximize.title = label;
      maximize.setAttribute("aria-label", label);
      maximize.innerHTML = icon(restore ? "restore" : "maximize");
    }
  }
  $("#minimize").onclick = () => mainWindow.minimize();
  maximize.onclick = async () => {
    if (await mainWindow.isFullscreen()) await mainWindow.setFullscreen(false);
    else await mainWindow.toggleMaximize();
    await syncWindowButton();
  };
  $("#quit").onclick = () => mainWindow.close();
  mainWindow.onResized(syncWindowButton);
  syncWindowButton();
}
const ticks = Array.from({ length: 120 }, (_, i) => {
  $("#ticks").insertAdjacentHTML(
    "beforeend",
    `<path transform="rotate(${3 * i} 250 250)" d="M250 6v${i % 5 ? 13 : 21}" stroke-width="${i % 5 ? 3.5 : 4.5}" stroke-linecap="round"/>`,
  );
  return $("#ticks").lastElementChild;
});
function modal(title, html) {
  $("#wallpaper").close();
  dialog.classList.remove("finished");
  $("h1").textContent = title;
  content.innerHTML = html;
  if (!dialog.open) dialog.showModal();
}
$("#close").onclick = () => dialog.close();
dialog.onclick = (e) => {
  if (e.target === dialog && !dialog.matches(":hover")) dialog.close();
};
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(state));
  } catch {
    modal(
      "Could not save",
      "<p>Local storage is unavailable. Keep SweetPotato open to preserve this session.</p>",
    );
  }
}
function panel() {
  native?.core
    .invoke("floating", { visible: !!state.active && state.floating })
    .catch(() =>
      modal(
        "Mini timer unavailable",
        "<p>The main timer is still working.</p>",
      ),
    );
}
function setFloating(value) {
  state.floating = value;
  $("#float").setAttribute("aria-pressed", value);
  save();
  panel();
}
native?.event.listen("hide-panel", () => setFloating(false));
$("#float").onclick = () => setFloating(!state.floating);
$("#screen").onclick = async () => {
  if (mainWindow) {
    await mainWindow.setFullscreen(!(await mainWindow.isFullscreen()));
  } else if (document.fullscreenElement) await document.exitFullscreen();
  else await document.documentElement.requestFullscreen();
};
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !$("dialog[open]"))
    mainWindow?.setFullscreen(false);
});
$("#duration").onclick = () => {
  modal(
    "Focus duration",
    `<div class="tabs">${[15, 25, 45, 60].map((n) => `<button class="${state.minutes === n ? "selected" : ""}">${n} min</button>`).join("")}</div>
 <form id="custom"><input type="number" aria-label="Minutes" value="${state.minutes}" min="1" max="180" required> minutes <button>Apply</button></form>`,
  );
  function apply(n) {
    state.minutes = n;
    save();
    tick();
    dialog.close();
  }
  content
    .querySelectorAll(".tabs button")
    .forEach((b) => (b.onclick = () => apply(parseInt(b.textContent))));
  $("#custom").onsubmit = (e) => {
    e.preventDefault();
    apply($("#custom input").valueAsNumber);
  };
};
function select(id, fromPanel = false) {
  selectTask(state, id, Date.now());
  save();
  closePicker();
  renderTasks();
  if (!fromPanel && (narrow.matches || state.active)) setDashboard(false);
}
native?.event.listen("select-task", ({ payload }) => {
  if (state.active && state.active.start === payload.start)
    select(payload.task, true);
});
const closePicker = taskPicker($("#pick"), () => state, id => select(id), () => {
  setDashboard(true);
  completed = false;
  renderTasks();
  $("#name").focus();
});
$("#pick i:last-child").classList.add("chevron");
$("#add").onsubmit = (e) => {
  e.preventDefault();
  const name = $("#name").value.trim();
  if (!name) return;
  const task = { name, id: crypto.randomUUID(), done: null };
  state.tasks.unshift(task);
  if (!state.active) state.selected = task.id;
  $("#name").value = "";
  save();
  renderTasks();
};
$("#done").onclick = () => {
  completed = !completed;
  renderTasks();
};
function renderTasks() {
  $("#pick span").textContent =
    taskName(state.active ? state.active.task : state.selected) ||
    (state.active ? "Free focus" : "Choose a task");
  $("#pick").title = $("#pick span").textContent;
  $("#done").textContent = completed ? "Open tasks" : "Completed";
  $("#add").hidden = completed;
  const tasks = state.tasks.filter((t) => !!t.done === completed);
  const totals = taskTotals(sessionsAt(state, Date.now()));
  $("#list").innerHTML = tasks.length
    ? ""
    : `<div class="empty">${icon("inbox")}${completed ? "No completed tasks yet" : "No tasks yet"}</div>`;
  for (const t of tasks) {
    const row = document.createElement("div");
    row.className = "row";
    const active = state.active ? state.active.task : state.selected;
    const ms = totals.get(t.id);
    row.innerHTML = `<button aria-label="${completed ? "Reopen" : "Complete"} task">${icon(completed ? "check" : "circle")}</button><button class="label ${t.id === active ? "accent" : ""}"></button><small>${ms ? duration(ms) : ""}</small>`;
    const label = row.children[1];
    label.title = label.textContent = t.name;
    label.disabled = completed;
    label.onclick = () => select(t.id === active ? null : t.id);
    row.firstChild.onclick = () => {
      toggleTask(state, t, Date.now());
      save();
      renderTasks();
    };
    $("#list").append(row);
  }
}
const numbers = ({ ms, count }) =>
  `<div><b>${Math.floor(ms / 60000)}</b> min</div><div><b>${count}</b> session${count === 1 ? "" : "s"}</div>`;
function log(rows) {
  return (
    rows
      .flatMap(s => {
        const parts = intervals(s);
        if (taskTotals([s]).size === 1) return [{ ...s, task: parts[0][2] }];
        return parts.reverse().map(([start, end, task]) => ({start, end, task}));
      })
      .map(
        (s) =>
          `<div class="row"><small>${hour(s.start)}</small><span class="label">${escape(taskName(s.task) || "Free focus")}</span><small>${duration(focusedMs(s))}</small></div>`,
      )
      .join("") || `<div class="empty">${icon("history")}No sessions yet</div>`
  );
}
function today(now) {
  const data = stats(state.sessions, range(now, "Day"));
  $("#log").innerHTML = log(data.rows);
  $("#summary .numbers").innerHTML = numbers(data);
}
function rankingHtml(ranking) {
  return ranking.map(([id, ms]) =>
    `<div class="rank"><span>${escape(taskName(id) || "Free focus")}</span>
      <small>${duration(ms)}</small><meter min="0" max="${ranking[0][1]}" value="${ms}"></meter></div>`
  ).join("");
}
function report(unit = "Day", offset = 0) {
  const now = Date.now();
  const data = overview(sessionsAt(state, now), now, unit, offset);
  const { bounds, ranking, buckets } = data;
  const periods = ["Day", "Last 7 days", "Week", "Month"];
  const period = unit === "Day" ? date(bounds[0]) + (offset === 0 ? " (Today)" : "")
    : unit === "Month" ? new Date(bounds[0]).toLocaleDateString("en", {month:"long",year:"numeric"})
    : date(bounds[0]) + " to " + date(bounds[1] - 1);
  const details = data.hourly ? log(data.rows) : buckets.filter(b => b.ms).reverse().map(b =>
    `<div class="row">${date(b.start)}<small>${duration(b.ms)}</small></div>`
  ).join("");
  modal("Statistics", `
    <div class="tabs">${periods.map(u =>
      `<button class="${u === unit ? "selected" : ""}" aria-pressed="${u === unit}">${u}</button>`
    ).join("")}</div>
    <div class="row period-nav"><button aria-label="Previous">${icon("back")}</button>
    <span id="period">${period}</span>
    <button aria-label="Next" ${offset === 0 ? "disabled" : ""}>${icon("next")}</button></div>
    ${chart(data)}
    <section id="by-task" aria-live="polite"></section>
    ${ranking.length ? `
      <details><summary>${data.hourly ? "Session history" : "Daily totals"}</summary>${details}</details>` : ""}
  `);
  dialog.scrollTop = 0;
  function showTasks(index) {
    const slice = buckets[index];
    const heading = slice
      ? data.hourly ? hour(slice.start) + " to " + hour(slice.end) : date(slice.start)
      : "Time by task";
    $("#by-task").innerHTML = `
      <div class="task-heading"><h3>${heading}</h3>
        ${slice ? '<button id="reset-chart">Show all</button>' : ""}
      </div>
      ${rankingHtml(slice ? slice.ranking : ranking) || '<p>No focus time recorded.</p>'}`;
    if (slice) $("#reset-chart").onclick = resetChart;
  }
  const resetChart = bindChart(content, showTasks);
  showTasks(null);
  content.querySelectorAll(".tabs button").forEach(b => b.onclick = () => report(b.textContent));
  $("#period").previousElementSibling.onclick = () => report(unit, offset - 1);
  $("#period").nextElementSibling.onclick = () => report(unit, offset + 1);
}
$("#report").onclick = () => report();
$("#awards").onclick = () =>
  modal(
    "Achievements",
    badges
      .map(
        ([name, goal]) =>
          `<div class="row ${state.earned[name] ? "accent" : ""}">${icon("award")}<div>${name}<small>${goal}</small></div><small>${state.earned[name] ? date(state.earned[name]) : "Locked"}</small></div>`,
      )
      .join(""),
  );
native?.event.listen("deadline", tick);
function changePause(paused) {
  if (!state.active) return;
  setPaused(state.active, paused, Date.now());
  save();
  render();
  tick();
}
native?.event.listen("set-paused", ({ payload }) => {
  if (state.active?.start === payload.start) changePause(payload.paused);
});
$("#pause").onclick = () => changePause(state.active?.pausedAt == null);
function render() {
  const paused = state.active?.pausedAt != null;
  native?.core.invoke("schedule", { deadline: paused ? null : state.active?.deadline ?? null });
  const running = !!state.active;
  document.body.classList.toggle("in-session", running);
  document.body.classList.toggle("paused", paused);
  closePicker();
  if (running && previousMinimal === undefined) {
    previousMinimal = document.body.classList.contains("minimal");
    setDashboard(false);
  } else if (!running && previousMinimal !== undefined) {
    setDashboard(!previousMinimal && !narrow.matches);
    previousMinimal = undefined;
  }
  $("#pause").hidden = !running;
  $("#pause").innerHTML = icon(paused ? "play" : "pause");
  $("#action").classList.toggle("running", running);
  $("#action").innerHTML = running ? icon("stop") : icon("play") + "Start";
  for (const [button, label] of [
    [$("#pause"), paused ? "Resume" : "Pause"],
    [$("#action"), running ? "End" : "Start"],
  ]) {
    button.title = label;
    button.setAttribute("aria-label", label);
  }
  $("#duration").disabled = running;
  $("#status").textContent = paused ? "PAUSED" : running ? "FOCUSING" : "FOCUS";
  $("#float").setAttribute("aria-pressed", state.floating);
  renderTasks();
  today(Date.now());
  panel();
}
function stop(now) {
  const { full, unlocked, elapsed } = finish(state, now);
  save();
  render();
  if (full || unlocked.length) {
    modal(
      full ? "Session complete" : "Achievement unlocked",
      `${full ? '<img class="break-icon" src="break.svg" alt="">' : ""}
       <p>${full ? "Nice work! " : ""}You focused for <strong>${duration(elapsed)}</strong>.</p>
       ${full ? "<p>Time for a break. Stretch or grab a glass of water.</p>" : ""}
       ${unlocked.map((name) => `<div class="row accent">${icon("award")}${name}</div>`).join("")}
       <button class="primary">Done</button>`,
    );
    if (full) {
      dialog.classList.add("finished");
      native?.core.invoke("celebrate").catch(console.error);
    }
    $("#content .primary").onclick = () => dialog.close();
  }
}
native?.event.listen("end-session", ({ payload }) => {
  if (!state.active || state.active.start !== payload) return;
  stop(Date.now());
  tick();
});
$("#action").onclick = () => {
  if (state.active) stop(Date.now());
  else {
    start(state, Date.now());
    save();
    native?.core.invoke("start_chime").catch(console.error);
    render();
  }
  tick();
};
let lastDay, lastProgress;
function tick() {
  const now = Date.now();
  if (state.active && !remaining(state.active, now)) stop(now);
  const { left, progress } = countdown(state, now);
  $("time").textContent = clock(left);
  if (lastProgress !== progress) {
    lastProgress = progress;
    $("#hand").setAttribute("transform", `rotate(${360 * progress} 250 250)`);
    ticks.forEach((el, i) =>
      el.setAttribute(
        "stroke",
        i < 120 * progress ? "#ff7068" : i % 5 ? "#ffffff65" : "#ffffffad",
      ),
    );
  }
  const day = new Date(now).toDateString();
  if (day !== lastDay) {
    today(now);
    lastDay = day;
  }
}
if (state.active && !remaining(state.active, Date.now())) stop(Date.now());
else render();
tick();
setInterval(tick, 250);
