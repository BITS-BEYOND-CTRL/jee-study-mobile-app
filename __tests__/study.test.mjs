import assert from "node:assert/strict";
import test from "node:test";

function completionPercent(topics) {
  if (!topics.length) return 0;
  return Math.round((topics.filter((topic) => topic.status === "revised").length / topics.length) * 100);
}
function formatClock(totalSeconds) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  return `${String(Math.floor(safe / 60)).padStart(2, "0")}:${String(safe % 60).padStart(2, "0")}`;
}

test("completion percentage", () => {
  assert.equal(completionPercent([{ status: "revised" }, { status: "weak" }]), 50);
  assert.equal(completionPercent([]), 0);
});

test("focus clock formatting", () => {
  assert.equal(formatClock(1500), "25:00");
  assert.equal(formatClock(65), "01:05");
  assert.equal(formatClock(-10), "00:00");
});
