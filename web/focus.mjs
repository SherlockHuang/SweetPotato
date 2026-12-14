export const key = "sweetpotato-v1";
export const initial = () => ({
  minutes: 25,
  floating: true,
  selected: null,
  active: null,
  tasks: [],
  sessions: [],
  earned: {},
});
export function read() {
  return JSON.parse(localStorage.getItem(key)) ?? initial();
}
export const clock = (ms) => {
  const seconds = Math.ceil(Math.max(0, ms) / 1000);
  return [Math.floor(seconds / 60), seconds % 60]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
};
export function duration(ms) {
  const s = Math.floor(ms / 1000),
    m = Math.floor(s / 60);
  if (!m) return ms > 0 && !s ? "<1 sec" : s + " sec";
  return m >= 60
    ? Math.floor(m / 60) + " hr " + (m % 60) + " min"
    : m + " min" + (s % 60 ? " " + (s % 60) + " sec" : "");
}
export function range(time, unit, offset = 0) {
  const start = new Date(time);
  start.setHours(0, 0, 0, 0);
  const days = unit === "Week" ? 7 : 1;
  if (unit === "Month") start.setMonth(start.getMonth() + offset, 1);
  else
    start.setDate(
      start.getDate() +
        offset * days -
        (days === 7 ? (start.getDay() + 6) % 7 : 0),
    );
  const end = new Date(start);
  if (unit === "Month") end.setMonth(end.getMonth() + 1);
  else end.setDate(end.getDate() + days);
  return [+start, +end];
}
export function intervals(session) {
  // Previous versions stored one task per session, including during pauses.
  const parts = session.intervals ?? [[session.start, session.end]];
  return parts.map(([start, end, task = session.task]) => [start, end, task]);
}
export function taskTotals(rows) {
  const totals = new Map();
  for (const row of rows) {
    for (const [start, end, task] of intervals(row)) {
      totals.set(task, (totals.get(task) ?? 0) + (end - start));
    }
  }
  return totals;
}
export function focusedMs(session) {
  return intervals(session).reduce((sum, [start, end]) => sum + end - start, 0);
}
export function stats(sessions, [from, to]) {
  const rows = [],
    result = { count: 0, ms: 0, rows };
  for (const s of sessions) {
    const parts = intervals(s)
      .map(([start, end, task]) => [Math.max(from, start), Math.min(to, end), task])
      .filter(([start, end]) => end > start);
    if (!parts.length) continue;
    if (s.start >= from) result.count++;
    const row = { ...s, start: parts[0][0], end: parts.at(-1)[1], intervals: parts };
    result.ms += focusedMs(row);
    rows.push(row);
  }
  return result;
}
export const badges = [
  ["First step", "Finish a full session", 1],
  ["Deep roots", "Focus for 1 hour in a day", 3600000, "Day"],
  ["Steady rhythm", "Focus for 5 hours in a week", 18000000, "Week"],
  ["In bloom", "Focus for 20 hours in a month", 72000000, "Month"],
];
export function start(state, now) {
  if (state.active) return;
  state.active = {
    task: state.selected,
    start: now,
    deadline: now + state.minutes * 60000,
  };
}
export function remaining(a, now) {
  return Math.max(0, a.deadline - (a.pausedAt ?? now));
}
export function countdown(state, now) {
  const planned = state.minutes * 60000;
  const left = state.active ? Math.min(planned, remaining(state.active, now)) : planned;
  return { left, progress: 1 - left / planned };
}
function closeInterval(a, end) {
  const start = a.resumedAt ?? a.start;
  a.intervals ??= [];
  if (end > start) a.intervals.push([start, end, a.task]);
}
export function selectTask(state, id, now) {
  if (id !== null && !state.tasks.some(t => t.id === id && !t.done)) return;
  const a = state.active;
  if (a && a.task !== id) {
    if (!remaining(a, now)) return;
    // Preserve ownership of older paused intervals before changing the default.
    if (a.intervals) a.intervals = intervals(a);
    if (a.pausedAt == null) {
      closeInterval(a, now);
      a.resumedAt = now;
    }
    a.task = id;
  }
  state.selected = id;
}
export function sessionsAt(state, now) {
  const a = state.active;
  if (!a) return state.sessions;
  const snapshot = { ...a, intervals: [...(a.intervals ?? [])] };
  if (a.pausedAt == null) closeInterval(snapshot, Math.min(now, a.deadline));
  return [snapshot, ...state.sessions];
}
export function setPaused(a, paused, now) {
  if (paused === (a.pausedAt != null) || !remaining(a, now)) return;
  if (paused) {
    closeInterval(a, now);
    a.pausedAt = now;
  } else {
    a.deadline = now + remaining(a, now);
    a.resumedAt = now;
    delete a.pausedAt;
  }
}
export function finish(state, now) {
  const a = state.active;
  if (!a) return;
  state.active = null;
  const end = Math.min(a.deadline, a.pausedAt ?? now);
  if (a.pausedAt == null) closeInterval(a, end);
  const elapsed = focusedMs(a);
  const full = end === a.deadline;
  const unlocked = [];
  if (elapsed) {
    state.sessions.unshift({ start: a.start, task: a.task, intervals: a.intervals, end });
    const times = a.intervals.flatMap(([start, end]) => [start, end - 1]);
    for (const [name, , goal, unit] of badges) {
      if (name in state.earned) continue;
      if (
        unit
          ? times.some(
              (t) => stats(state.sessions, range(t, unit)).ms >= goal,
            )
          : full
      ) {
        state.earned[name] = end;
        unlocked.push(name);
      }
    }
  }
  return { full, unlocked, elapsed };
}
export function toggleTask(state, task, now) {
  task.done = task.done ? null : now;
  if (task.done && state.selected === task.id) state.selected = null;
}
