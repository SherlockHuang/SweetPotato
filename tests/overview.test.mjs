import { initial, start, finish, selectTask, setPaused, sessionsAt } from "../web/focus.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import { overview } from "../web/overview.mjs";

const at = (day, hour, min = 0) => +new Date(2026, 1, day, hour, min);
const minute = 60000;
const sessions = [
  {
    task: "a",
    start: at(14, 9, 50),
    end: at(14, 11, 10),
    intervals: [
      [at(14, 9, 50), at(14, 10, 5)],
      [at(14, 10, 55), at(14, 11, 10)],
    ],
  },
  { task: "b", start: at(13, 23, 39), end: at(14, 0, 15) },
  { task: "a", start: at(14, 13), end: at(14, 13, 5) },
];

test("hourly chart clips midnight, splits at hours and excludes breaks", () => {
  const data = overview(sessions, at(14, 14), "Day");
  assert.deepEqual(
    data.buckets.filter((b) => b.ms).map((b) => b.ms / minute),
    [15, 10, 10, 10, 5],
  );
  assert.deepEqual(data.ranking, [
    ["a", 35 * minute],
    ["b", 15 * minute],
  ]);
  assert.equal(data.count, 2);
});

test("rolling and calendar periods keep empty dates and preserve totals", () => {
  for (const [unit, length] of [
    ["Day", 24],
    ["Last 7 days", 7],
    ["Week", 7],
    ["Month", 28],
  ]) {
    const data = overview(sessions, at(14, 14), unit);
    assert.equal(data.buckets.length, length);
    assert.equal(
      data.buckets.reduce((sum, b) => sum + b.ms, 0),
      data.ms,
    );
    assert.equal(
      data.ranking.reduce((sum, [, ms]) => sum + ms, 0),
      data.ms,
    );
  }
  assert.equal(
    overview(sessions, at(14, 14), "Last 7 days").bounds[0],
    at(8, 0),
  );
  assert.equal(overview(sessions, at(14, 14), "Last 7 days", -1).ms, 0);
});

test("short and long local days preserve every focused minute", () => {
  const original = process.env.TZ;
  try {
    process.env.TZ = "America/New_York";
    for (const [month, day, length] of [
      [2, 8, 23],
      [10, 1, 25],
    ]) {
      const start = +new Date(2026, month, day);
      const end = start + 180 * minute;
      const data = overview([{ start, end, task: null }], start, "Day");
      assert.equal(data.buckets.length, length);
      assert.equal(
        data.buckets.reduce((sum, b) => sum + b.ms, 0),
        180 * minute,
      );
    }
  } finally {
    if (original == null) delete process.env.TZ;
    else process.env.TZ = original;
  }
});

test("switching tasks keeps one countdown and splits task totals by hour", () => {
  const state = initial();
  state.tasks = [{id:"a"}, {id:"b"}];
  const now = at(14, 9, 50);
  selectTask(state, "a", now);
  start(state, now);
  selectTask(state, "b", now + 5 * minute);
  selectTask(state, null, now + 12 * minute);
  selectTask(state, "a", now + 14 * minute);
  assert.equal(state.active.deadline, now + 25 * minute);
  const current = overview(sessionsAt(state, now + 15 * minute), now, "Day");
  assert.deepEqual(current.buckets[9].ranking, [["a", 5 * minute], ["b", 5 * minute]]);
  assert.deepEqual(current.buckets[10].ranking, [["b", 2 * minute], [null, 2 * minute], ["a", minute]]);
  assert.equal(state.sessions.length, 0);
  finish(state, now + 25 * minute);
  const week = overview(state.sessions, now, "Week");
  assert.equal(week.count, 1);
  assert.deepEqual(week.ranking, [["a", 16 * minute], ["b", 7 * minute], [null, 2 * minute]]);
  assert.deepEqual(week.buckets[5].ranking, week.ranking);
});

test("legacy intervals keep their owner when switching while paused", () => {
  const state = initial();
  state.tasks = [{id:"a"}, {id:"b"}];
  const now = at(14, 9);
  state.active = {start: now, task:"a", pausedAt: now + minute,
    deadline: now + 25 * minute, intervals:[[now,now+minute]]};
  selectTask(state, "b", now + 10 * minute);
  setPaused(state.active, false, now + 15 * minute);
  finish(state, now + 17 * minute);
  assert.deepEqual(overview(state.sessions, now, "Day").ranking, [["b", 2 * minute], ["a",minute]]);
});
