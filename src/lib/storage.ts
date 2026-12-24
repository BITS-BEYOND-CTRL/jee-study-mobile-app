import AsyncStorage from "@react-native-async-storage/async-storage";
import { starterTopics, type StudyTopic } from "../data/topics";

const TOPICS_KEY = "jee-study-mobile-topics-v1";
const THEME_KEY = "jee-study-mobile-theme-v1";

function isTopic(value: unknown): value is StudyTopic {
  if (!value || typeof value !== "object") return false;
  const topic = value as Partial<StudyTopic>;
  return (
    typeof topic.id === "string" &&
    typeof topic.title === "string" &&
    typeof topic.unit === "number" &&
    typeof topic.confidence === "number" &&
    ["Physics", "Chemistry", "Maths"].includes(String(topic.subject)) &&
    ["High", "Medium", "Lower"].includes(String(topic.priority)) &&
    ["not-started", "in-progress", "revised", "weak"].includes(String(topic.status))
  );
}

export async function loadTopics(): Promise<StudyTopic[]> {
  try {
    const raw = await AsyncStorage.getItem(TOPICS_KEY);
    if (!raw) return starterTopics;
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.every(isTopic) ? parsed : starterTopics;
  } catch {
    return starterTopics;
  }
}

export async function saveTopics(topics: StudyTopic[]): Promise<void> {
  await AsyncStorage.setItem(TOPICS_KEY, JSON.stringify(topics));
}

export async function loadDarkMode(): Promise<boolean | null> {
  const value = await AsyncStorage.getItem(THEME_KEY);
  return value === "dark" ? true : value === "light" ? false : null;
}

export async function saveDarkMode(dark: boolean): Promise<void> {
  await AsyncStorage.setItem(THEME_KEY, dark ? "dark" : "light");
}
