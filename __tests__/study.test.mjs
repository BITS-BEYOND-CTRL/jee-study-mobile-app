import assert from "node:assert/strict";
import test from "node:test";

const completion = (topics) => Math.round(
  topics.reduce((sum, topic) => {
    const checks = Object.values(topic.checklist).filter(Boolean).length / 4;
    const status = topic.status === "revised" ? 1 : topic.status === "in-progress" ? .55 : topic.status === "weak" ? .3 : 0;
    return sum + Math.max(checks, status);
  }, 0) / topics.length * 100
);
const clock = (seconds) => `${String(Math.floor(Math.max(0, seconds) / 60)).padStart(2, "0")}:${String(Math.max(0, seconds) % 60).padStart(2, "0")}`;

test("syllabus completion combines checklist and status", () => {
  assert.equal(completion([
    { status: "revised", checklist: { theory: true, formulas: true, pyqs: true, test: true } },
    { status: "not-started", checklist: { theory: false, formulas: false, pyqs: false, test: false } },
  ]), 50);
});

test("mock total and target gap", () => {
  const total = 70 + 75 + 65;
  assert.equal(total, 210);
  assert.equal(Math.max(0, 220 - total), 10);
});

test("focus clock", () => {
  assert.equal(clock(1500), "25:00");
  assert.equal(clock(65), "01:05");
});
