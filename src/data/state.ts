import { starterFormulas, type FormulaCard } from "./formulas";
import { starterTopics, type StudyTopic } from "./topics";

export interface MockTest {
  id: string;
  date: string;
  physics: number;
  chemistry: number;
  maths: number;
  note: string;
}

export interface Mistake {
  id: string;
  subject: StudyTopic["subject"];
  type: "Concept" | "Formula" | "Calculation" | "Reading" | "Time" | "Guess";
  text: string;
  fixed: boolean;
  date: string;
}

export interface StudySession {
  id: string;
  date: string;
  minutes: number;
  topicId: string | null;
}

export interface AppState {
  version: 2;
  topics: StudyTopic[];
  formulas: FormulaCard[];
  mocks: MockTest[];
  mistakes: Mistake[];
  sessions: StudySession[];
  targetScore: number;
  dailyGoalMinutes: number;
}

export const initialState: AppState = {
  version: 2,
  topics: starterTopics,
  formulas: starterFormulas,
  mocks: [],
  mistakes: [],
  sessions: [],
  targetScore: 220,
  dailyGoalMinutes: 180,
};
