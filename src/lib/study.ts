import type { StudyTopic } from "../data/topics";

export function completionPercent(topics: StudyTopic[]): number {
  if (topics.length === 0) return 0;
  const revised = topics.filter((topic) => topic.status === "revised").length;
  return Math.round((revised / topics.length) * 100);
}

export function focusTopics(topics: StudyTopic[], limit = 4): StudyTopic[] {
  const score = (topic: StudyTopic) =>
    (topic.status === "weak" ? 100 : 0) +
    (topic.status === "in-progress" ? 50 : 0) +
    (topic.priority === "High" ? 20 : topic.priority === "Medium" ? 10 : 0) +
    (6 - topic.confidence);
  return [...topics]
    .filter((topic) => topic.status !== "revised")
    .sort((a, b) => score(b) - score(a))
    .slice(0, limit);
}

export function nextStatus(topic: StudyTopic): StudyTopic["status"] {
  if (topic.status === "not-started") return "in-progress";
  if (topic.status === "in-progress") return "revised";
  if (topic.status === "weak") return "in-progress";
  return "weak";
}

export function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}
