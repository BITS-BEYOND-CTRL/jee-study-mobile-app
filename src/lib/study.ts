import type { AppState, MockTest } from "../data/state";
import type { StudyTopic } from "../data/topics";

export function todayKey(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

export function addDays(days: number, from = new Date()): string {
  const date = new Date(from);
  date.setDate(date.getDate() + days);
  return todayKey(date);
}

export function completionPercent(topics: StudyTopic[]): number {
  if (topics.length === 0) return 0;
  const score = topics.reduce((sum, topic) => {
    const checks = Object.values(topic.checklist).filter(Boolean).length / 4;
    const status = topic.status === "revised" ? 1 : topic.status === "in-progress" ? 0.55 : topic.status === "weak" ? 0.3 : 0;
    return sum + Math.max(checks, status);
  }, 0);
  return Math.round((score / topics.length) * 100);
}

export function readinessScore(state: AppState): number {
  const syllabus = completionPercent(state.topics);
  const latest = state.mocks[0];
  const mock = latest ? Math.max(0, Math.min(100, (mockTotal(latest) / 300) * 100)) : syllabus;
  const formulas = state.formulas.length
    ? (state.formulas.filter((card) => card.known && !card.weak).length / state.formulas.length) * 100
    : 0;
  return Math.round(syllabus * 0.5 + mock * 0.35 + formulas * 0.15);
}

export function focusTopics(topics: StudyTopic[], limit = 6): StudyTopic[] {
  const today = todayKey();
  const score = (topic: StudyTopic) =>
    (topic.dueDate && topic.dueDate <= today ? 120 : 0) +
    (topic.status === "weak" ? 100 : 0) +
    (topic.status === "in-progress" ? 55 : 0) +
    (topic.priority === "High" ? 25 : topic.priority === "Medium" ? 12 : 0) +
    (6 - topic.confidence) * 3 -
    topic.revisions;
  return [...topics]
    .filter((topic) => topic.status !== "revised" || (topic.dueDate !== null && topic.dueDate <= today))
    .sort((a, b) => score(b) - score(a))
    .slice(0, limit);
}

export function nextStatus(topic: StudyTopic): StudyTopic["status"] {
  if (topic.status === "not-started") return "in-progress";
  if (topic.status === "in-progress") return "revised";
  if (topic.status === "weak") return "in-progress";
  return "weak";
}

export function spacedDueDate(confidence: number): string {
  const intervals = [1, 1, 2, 4, 7, 14];
  return addDays(intervals[Math.min(5, Math.max(0, confidence))] ?? 1);
}

export function mockTotal(mock: MockTest): number {
  return mock.physics + mock.chemistry + mock.maths;
}

export function subjectProgress(topics: StudyTopic[]) {
  return (["Physics", "Chemistry", "Maths"] as const).map((subject) => {
    const items = topics.filter((topic) => topic.subject === subject);
    return {
      subject,
      total: items.length,
      revised: items.filter((topic) => topic.status === "revised").length,
      weak: items.filter((topic) => topic.status === "weak").length,
      percent: completionPercent(items),
      pyqs: items.reduce((sum, topic) => sum + topic.pyqCount, 0),
    };
  });
}

export function studyStreak(state: AppState): number {
  const days = new Set(state.sessions.map((session) => session.date));
  let streak = 0;
  const cursor = new Date();
  if (!days.has(todayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  while (days.has(todayKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function minutesToday(state: AppState): number {
  const today = todayKey();
  return state.sessions
    .filter((session) => session.date === today)
    .reduce((sum, session) => sum + session.minutes, 0);
}

export function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}
