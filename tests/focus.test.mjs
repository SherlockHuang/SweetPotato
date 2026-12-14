import test from "node:test";
import assert from "node:assert/strict";
import {
  initial,
  start,
  finish,
  stats,
  range,
  toggleTask,
  clock,
} from "../web/focus.mjs";

const midnight = +new Date(2026, 5, 1); // Monday, first day of June
const minute = 60000;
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
