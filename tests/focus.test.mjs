import test from "node:test";
import assert from "node:assert/strict";
import {
  initial,
  countdown,
  start,
  remaining,
  setPaused,
  focusedMs,
  finish,
  stats,
  range,
  toggleTask,
  clock,
} from "../web/focus.mjs";

const midnight = +new Date(2026, 5, 1); // Monday, first day of June
const minute = 60000;
test("both progress indicators ignore breaks and stop at the planned duration", () => {
  const state = initial();
  start(state, midnight);
  setPaused(state.active, true, midnight + 5 * minute);
  const frozen = countdown(state, midnight + 65 * minute);
  assert.equal(frozen.left, 20 * minute);
  assert.ok(Math.abs(frozen.progress - 0.2) < 1e-9);
  setPaused(state.active, false, midnight + 65 * minute);
  assert.deepEqual(countdown(state, midnight + 65 * minute), frozen);
  assert.equal(countdown(state, midnight + 90 * minute).progress, 1);
  finish(state, midnight + 90 * minute);
  assert.equal(countdown(state, midnight + 90 * minute).progress, 0);
});
test("paused sessions survive a restart and exclude a break across midnight", () => {
  const state = initial();
  start(state, midnight - 10 * minute);
  setPaused(state.active, true, midnight - 5 * minute);
  const restored = JSON.parse(JSON.stringify(state));
  const now = midnight + 90 * minute;
  assert.equal(remaining(restored.active, now), 20 * minute);
  setPaused(restored.active, false, now);
  const result = finish(restored, now + 20 * minute);
  assert.equal(result.full, true);
  assert.deepEqual(result.unlocked, ["First step"]);
  assert.equal(focusedMs(restored.sessions[0]), 25 * minute);
  const before = stats(restored.sessions, range(now, "Day", -1));
  const after = stats(restored.sessions, range(now, "Day"));
  assert.deepEqual([before.count, before.ms], [1, 5 * minute]);
  assert.deepEqual([after.count, after.ms], [0, 20 * minute]);
});
test("ending during a second pause excludes both breaks and keeps one session", () => {
  const state = initial();
  start(state, midnight);
  setPaused(state.active, true, midnight + minute);
  setPaused(state.active, false, midnight + 10 * minute);
  setPaused(state.active, true, midnight + 12 * minute);
  const result = finish(state, midnight + 90 * minute);
  assert.deepEqual(result, { full: false, unlocked: [], elapsed: 3 * minute });
  const data = stats(state.sessions, range(midnight, "Day"));
  assert.deepEqual([data.count, data.ms, data.rows.length], [1, 3 * minute, 1]);
  assert.equal(focusedMs({ start: 100, end: 500 }), 400);
});
test("elapsed time crosses the day, week and month, usage stays on the start date", () => {
  const state = initial();
  start(state, midnight - 10 * minute);
  finish(state, midnight + 5 * minute);
  for (const unit of ["Day", "Week", "Month"]) {
    const before = stats(state.sessions, range(midnight, unit, -1));
    const after = stats(state.sessions, range(midnight, unit));
    assert.deepEqual(
      [before.count, before.ms, after.count, after.ms],
      [1, 10 * minute, 0, 5 * minute],
    );
  }
  assert.deepEqual(state.earned, {});
});
test("recover once after a missed deadline and cap at planned time", () => {
  const state = initial();
  start(state, midnight);
  start(state, midnight + minute);
  const saved = JSON.parse(JSON.stringify(state));
  assert.deepEqual(finish(saved, midnight + 100 * minute), {
    full: true,
    elapsed: 25 * minute,
    unlocked: ["First step"],
  });
  assert.equal(finish(saved, midnight + 101 * minute), undefined);
  assert.equal(saved.sessions.length, 1);
});
test("rewards survive calendar changes and only unlock once", () => {
  const state = initial();
  state.minutes = 60;
  const earned = [];
  for (let i = 0; i < 21; i++) {
    start(state, midnight + i * 60 * minute);
    earned.push(...finish(state, midnight + (i + 1) * 60 * minute).unlocked);
  }
  assert.deepEqual(earned, [
    "First step",
    "Deep roots",
    "Steady rhythm",
    "In bloom",
  ]);
  assert.equal(Object.keys(state.earned).length, 4);
});
test("completing a task mid-session keeps attribution", () => {
  const state = initial();
  const task = { id: "a", done: null };
  state.selected = task.id;
  start(state, midnight);
  toggleTask(state, task, midnight + minute);
  assert.equal(state.selected, null);
  finish(state, midnight + 2 * minute);
  assert.equal(state.sessions[0].task, task.id);
  toggleTask(state, task, midnight + 3 * minute);
  assert.equal(task.done, null);
});
test("clock rounds up and never displays negative seconds", () => {
  assert.equal(clock(1), "00:01");
  assert.equal(clock(-1), "00:00");
  assert.equal(clock(180 * minute), "180:00");
});
