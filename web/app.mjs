import {
  key,
  read,
  start,
  finish,
  toggleTask,
  range,
  stats,
  badges,
  clock,
  duration,
} from "./focus.mjs";
import { icon } from "./icons.mjs";
const $ = (s) => document.querySelector(s);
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
function layout() {
  document.body.classList.toggle("minimal", narrow.matches);
}
layout();
narrow.onchange = layout;
$("#sidebar").onclick = () => document.body.classList.toggle("minimal");
document
  .querySelectorAll("[data-icon]")
  .forEach((el) => el.insertAdjacentHTML("afterbegin", icon(el.dataset.icon)));
const ticks = Array.from({ length: 120 }, (_, i) => {
  $("#ticks").insertAdjacentHTML(
    "beforeend",
    `<path transform="rotate(${3 * i} 250 250)" d="M250 6v${i % 5 ? 13 : 21}" stroke-width="${i % 5 ? 3.5 : 4.5}" stroke-linecap="round"/>`,
  );
  return $("#ticks").lastElementChild;
});
function modal(title, html) {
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
  if (native) {
    const win = native.window.getCurrentWindow();
    await win.setFullscreen(!(await win.isFullscreen()));
  } else if (document.fullscreenElement) await document.exitFullscreen();
  else await document.documentElement.requestFullscreen();
};
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !dialog.open)
    native?.window.getCurrentWindow().setFullscreen(false);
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
function select(id) {
  state.selected = id;
  save();
  dialog.close();
  renderTasks();
  layout();
}
$("#pick").onclick = () => {
  const options = [
    { id: null, name: "No task" },
    ...state.tasks.filter((t) => !t.done),
  ];
  modal(
    "Choose a task",
    options
      .map(
        (t) =>
          `<button class="option">${escape(t.name)}${t.id === state.selected ? icon("check") : ""}</button>`,
      )
      .join("") + '<button class="primary">Add a task</button>',
  );
  content
    .querySelectorAll(".option")
    .forEach((el, i) => (el.onclick = () => select(options[i].id)));
  $(".primary").onclick = () => {
    dialog.close();
    document.body.classList.remove("minimal");
    completed = false;
    renderTasks();
    $("#name").focus();
  };
};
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
  $("#done").textContent = completed ? "Open tasks" : "Completed";
  $("#add").hidden = completed;
  const tasks = state.tasks.filter((t) => !!t.done === completed);
  $("#list").innerHTML = tasks.length
    ? ""
    : `<div class="empty">${icon("inbox")}${completed ? "No completed tasks yet" : "No tasks yet"}</div>`;
  for (const t of tasks) {
    const row = document.createElement("div");
    row.className = "row";
    const active = state.active ? state.active.task : state.selected;
    const ms = state.sessions.reduce(
      (sum, s) => sum + (s.task === t.id ? s.end - s.start : 0),
      0,
    );
    row.innerHTML = `<button aria-label="${completed ? "Reopen" : "Complete"} task">${icon(completed ? "check" : "circle")}</button><button class="label ${t.id === active ? "accent" : ""}"></button><small>${ms ? duration(ms) : ""}</small>`;
    const label = row.children[1];
    label.title = label.textContent = t.name;
    label.disabled = completed || !!state.active;
    label.onclick = () => select(t.id === state.selected ? null : t.id);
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
      .map(
        (s) =>
          `<div class="row"><small>${hour(s.start)}</small><span class="label">${escape(taskName(s.task) || "Free focus")}</span><small>${duration(s.end - s.start)}</small></div>`,
      )
      .join("") || `<div class="empty">${icon("history")}No sessions yet</div>`
  );
}
function today(now) {
  const data = stats(state.sessions, range(now, "Day"));
  $("#log").innerHTML = log(data.rows);
  $("#summary .numbers").innerHTML = numbers(data);
}
function report(unit = "Day", offset = 0) {
  const bounds = range(Date.now(), unit, offset);
  const data = stats(state.sessions, bounds);
  modal(
    "Statistics",
    `<div class="tabs">${["Day", "Week", "Month"].map((u) => `<button class="${u === unit ? "selected" : ""}">${u}</button>`).join("")}</div>
 <div class="row"><button aria-label="Previous">${icon("back")}</button><span id="period">${date(bounds[0])}${unit === "Day" ? "" : " to " + date(bounds[1] - 1)}</span><button aria-label="Next" ${offset === 0 ? "disabled" : ""}>${icon("next")}</button></div>
 <div class="numbers">${numbers(data)}</div><small>Focus time · ${duration(data.ms)}</small>
 ${unit === "Day" ? log(data.rows) : dailyRows(data.rows)}`,
  );
  content
    .querySelectorAll(".tabs button")
    .forEach((b) => (b.onclick = () => report(b.textContent)));
  $("#period").previousElementSibling.onclick = () => report(unit, offset - 1);
  $("#period").nextElementSibling.onclick = () => report(unit, offset + 1);
}
function dailyRows(rows) {
  const days = new Set(
    rows.flatMap((s) => [range(s.start, "Day")[0], range(s.end - 1, "Day")[0]]),
  );
  return [...days]
    .sort((a, b) => b - a)
    .map(
      (d) =>
        `<div class="row">${date(d)}<small>${duration(stats(rows, range(d, "Day")).ms)}</small></div>`,
    )
    .join("");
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
function render() {
  native?.core.invoke("schedule", { deadline: state.active?.deadline ?? null });
  const running = !!state.active;
  $("#action").classList.toggle("running", running);
  $("#action").innerHTML = running
    ? icon("stop") + "End"
    : icon("play") + "Start";
  $("#duration").disabled = $("#pick").disabled = running;
  $("#status").textContent = running ? "FOCUSING" : "FOCUS";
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
      `<p>You focused for ${duration(elapsed)}. Take a moment to stretch.</p>${unlocked.map((name) => `<div class="row accent">${icon("award")}${name}</div>`).join("")}<button class="primary">Done</button>`,
    );
    $(".primary").onclick = () => dialog.close();
  }
}
$("#action").onclick = () => {
  if (state.active) stop(Date.now());
  else {
    start(state, Date.now());
    save();
    render();
  }
  tick();
};
let lastDay, lastProgress;
function tick() {
  const now = Date.now();
  if (state.active && now >= state.active.deadline) stop(now);
  const a = state.active;
  const left = a ? a.deadline - now : state.minutes * 60000;
  const progress = a ? Math.max(0, 1 - left / (a.deadline - a.start)) : 0;
  $("time").textContent = clock(Math.min(left, state.minutes * 60000));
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
if (state.active && Date.now() >= state.active.deadline) stop(Date.now());
else render();
tick();
setInterval(tick, 250);
