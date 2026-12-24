import AsyncStorage from "@react-native-async-storage/async-storage";
import { initialState, type AppState } from "../data/state";
import { starterTopics, type StudyTopic } from "../data/topics";

const STATE_KEY = "jee-study-mobile-state-v2";
const LEGACY_TOPICS_KEY = "jee-study-mobile-topics-v1";
const THEME_KEY = "jee-study-mobile-theme-v1";

function mergeTopics(saved: unknown): StudyTopic[] {
  if (!Array.isArray(saved)) return starterTopics;
  const byId = new Map<string, Partial<StudyTopic>>();
  const byTitle = new Map<string, Partial<StudyTopic>>();
  for (const item of saved) {
    if (!item || typeof item !== "object") continue;
    const topic = item as Partial<StudyTopic>;
    if (typeof topic.id === "string") byId.set(topic.id, topic);
    if (typeof topic.title === "string" && typeof topic.subject === "string") {
      byTitle.set(`${topic.subject}:${topic.title}`, topic);
    }
  }
  return starterTopics.map((topic) => {
    const old = byId.get(topic.id) ?? byTitle.get(`${topic.subject}:${topic.title}`);
    if (!old) return topic;
    return {
      ...topic,
      status: old.status ?? topic.status,
      confidence: Math.min(5, Math.max(1, Number(old.confidence) || 1)),
      revisions: Math.max(0, Number(old.revisions) || 0),
      pyqCount: Math.max(0, Number(old.pyqCount) || 0),
      notes: typeof old.notes === "string" ? old.notes.slice(0, 500) : "",
      lastRevised: typeof old.lastRevised === "string" ? old.lastRevised : null,
      dueDate: typeof old.dueDate === "string" ? old.dueDate : null,
      checklist: { ...topic.checklist, ...(old.checklist ?? {}) },
    };
  });
}

function sanitizeState(value: unknown): AppState {
  if (!value || typeof value !== "object") return initialState;
  const saved = value as Partial<AppState>;
  return {
    version: 2,
    topics: mergeTopics(saved.topics),
    formulas: (() => { const savedCards = Array.isArray(saved.formulas) ? saved.formulas : []; const byId = new Map(savedCards.map((c: any) => [c.id, c])); return initialState.formulas.map((c: any) => byId.get(c.id) ?? c); })(),
    mocks: Array.isArray(saved.mocks) ? saved.mocks.slice(0, 100) : [],
    mistakes: Array.isArray(saved.mistakes) ? saved.mistakes.slice(0, 300) : [],
    sessions: Array.isArray(saved.sessions) ? saved.sessions.slice(0, 1000) : [],
    targetScore: Math.min(300, Math.max(0, Number(saved.targetScore) || 220)),
    dailyGoalMinutes: Math.min(720, Math.max(15, Number(saved.dailyGoalMinutes) || 180)),
  };
}

export async function loadState(): Promise<AppState> {
  try {
    const raw = await AsyncStorage.getItem(STATE_KEY);
    if (raw) return sanitizeState(JSON.parse(raw) as unknown);
    const legacy = await AsyncStorage.getItem(LEGACY_TOPICS_KEY);
    if (legacy) {
      return sanitizeState({ ...initialState, topics: JSON.parse(legacy) as unknown });
    }
    return initialState;
  } catch {
    return initialState;
  }
}

export async function saveState(state: AppState): Promise<void> {
  await AsyncStorage.setItem(STATE_KEY, JSON.stringify(state));
}

export async function loadDarkMode(): Promise<boolean | null> {
  const value = await AsyncStorage.getItem(THEME_KEY);
  return value === "dark" ? true : value === "light" ? false : null;
}

export async function saveDarkMode(dark: boolean): Promise<void> {
  await AsyncStorage.setItem(THEME_KEY, dark ? "dark" : "light");
}
