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
export function stats(sessions, [from, to]) {
  const rows = [],
    result = { count: 0, ms: 0, rows };
  for (const s of sessions) {
    const start = Math.max(from, s.start),
      end = Math.min(to, s.end);
    if (end <= start) continue;
    if (s.start >= from) result.count++;
    result.ms += end - start;
    rows.push({ ...s, start, end });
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
export function finish(state, now) {
  const a = state.active;
  if (!a) return;
  state.active = null;
  const end = Math.min(a.deadline, now);
  const full = end === a.deadline;
  const unlocked = [];
  if (end > a.start) {
    state.sessions.unshift({ ...a, end });
    for (const [name, , goal, unit] of badges) {
      if (name in state.earned) continue;
      // A session is at most three hours and can straddle two calendar periods.
      if (
        unit
          ? [a.start, end - 1].some(
              (t) => stats(state.sessions, range(t, unit)).ms >= goal,
            )
          : full
      ) {
        state.earned[name] = end;
        unlocked.push(name);
      }
    }
  }
  return { full, unlocked, elapsed: Math.max(0, end - a.start) };
}
export function toggleTask(state, task, now) {
  task.done = task.done ? null : now;
  if (task.done && state.selected === task.id) state.selected = null;
}
