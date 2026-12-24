import { StatusBar } from "expo-status-bar";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, useColorScheme, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import type { FormulaCard } from "./src/data/formulas";
import { initialState, type AppState, type Mistake } from "./src/data/state";
import type { StudyTopic } from "./src/data/topics";
import { loadDarkMode, loadState, saveDarkMode, saveState } from "./src/lib/storage";
import { nextStatus, spacedDueDate, todayKey } from "./src/lib/study";
import {
  CardsScreen,
  MocksScreen,
  ProfileScreen,
  TodayScreen,
  TopicsScreen,
  type ScreenActions,
} from "./src/screens/Screens";
import { darkTheme, lightTheme } from "./src/theme/theme";

type Tab = "today" | "topics" | "cards" | "mocks" | "profile";
const tabs: Array<{ id: Tab; label: string; icon: string }> = [
  { id: "today", label: "Today", icon: "◉" },
  { id: "topics", label: "Topics", icon: "▦" },
  { id: "cards", label: "Cards", icon: "▣" },
  { id: "mocks", label: "Mocks", icon: "↗" },
  { id: "profile", label: "Profile", icon: "◎" },
];

const mistakeTemplates: Array<Pick<Mistake, "subject" | "type" | "text">> = [
  { subject: "Physics", type: "Formula", text: "Revise the formula and its conditions before the next mock." },
  { subject: "Chemistry", type: "Concept", text: "Re-read the concept and solve five related PYQs." },
  { subject: "Maths", type: "Calculation", text: "Slow down, write units/steps and verify the final answer." },
  { subject: "Physics", type: "Reading", text: "Underline given data and what the question actually asks." },
  { subject: "Chemistry", type: "Time", text: "Practise this chapter with a strict per-question timer." },
  { subject: "Maths", type: "Guess", text: "Avoid guessing when elimination is not possible." },
];

export default function App() {
  const systemDark = useColorScheme() === "dark";
  const [dark, setDark] = useState(systemDark);
  const [tab, setTab] = useState<Tab>("today");
  const [state, setState] = useState<AppState>(initialState);
  const theme = useMemo(() => (dark ? darkTheme : lightTheme), [dark]);

  useEffect(() => {
    void loadState().then(setState);
    void loadDarkMode().then((saved) => {
      if (saved !== null) setDark(saved);
    });
  }, []);

  const update = useCallback((updater: (current: AppState) => AppState) => {
    setState((current) => {
      const next = updater(current);
      void saveState(next);
      return next;
    });
  }, []);

  const updateTopic = useCallback(
    (id: string, updater: (topic: StudyTopic) => StudyTopic) => {
      update((current) => ({
        ...current,
        topics: current.topics.map((topic) => (topic.id === id ? updater(topic) : topic)),
      }));
    },
    [update],
  );

  const actions: ScreenActions = useMemo(
    () => ({
      advanceTopic: (topic) =>
        updateTopic(topic.id, (current) => {
          const status = nextStatus(current);
          const confidence =
            status === "revised"
              ? Math.min(5, current.confidence + 1)
              : status === "weak"
                ? Math.max(1, current.confidence - 1)
                : current.confidence;
          return {
            ...current,
            status,
            confidence,
            revisions: status === "revised" ? current.revisions + 1 : current.revisions,
            lastRevised: status === "revised" ? todayKey() : current.lastRevised,
            dueDate: status === "revised" ? spacedDueDate(confidence) : current.dueDate,
            checklist:
              status === "revised"
                ? { theory: true, formulas: true, pyqs: true, test: true }
                : current.checklist,
          };
        }),
      toggleChecklist: (topic, key) =>
        updateTopic(topic.id, (current) => ({
          ...current,
          checklist: { ...current.checklist, [key]: !current.checklist[key] },
          status: current.status === "not-started" ? "in-progress" : current.status,
        })),
      cycleConfidence: (topic) =>
        updateTopic(topic.id, (current) => ({
          ...current,
          confidence: current.confidence >= 5 ? 1 : current.confidence + 1,
        })),
      addPyqs: (topic) =>
        updateTopic(topic.id, (current) => ({
          ...current,
          pyqCount: current.pyqCount + 10,
          checklist: { ...current.checklist, pyqs: true },
          status: current.status === "not-started" ? "in-progress" : current.status,
        })),
      markFormula: (card: FormulaCard, known: boolean) =>
        update((current) => ({
          ...current,
          formulas: current.formulas.map((item) =>
            item.id === card.id
              ? {
                  ...item,
                  known,
                  weak: !known,
                  confidence: known
                    ? Math.min(5, item.confidence + 1)
                    : Math.max(1, item.confidence - 1),
                  reviews: item.reviews + 1,
                  dueDate: spacedDueDate(known ? item.confidence + 1 : 1),
                }
              : item,
          ),
        })),
      addMock: (physics, chemistry, maths) =>
        update((current) => ({
          ...current,
          mocks: [
            {
              id: `mock-${Date.now()}`,
              date: todayKey(),
              physics,
              chemistry,
              maths,
              note: "",
            },
            ...current.mocks,
          ].slice(0, 100),
        })),
      addMistake: () =>
        update((current) => {
          const template =
            mistakeTemplates[current.mistakes.length % mistakeTemplates.length] ??
            mistakeTemplates[0]!;
          return {
            ...current,
            mistakes: [
              {
                id: `mistake-${Date.now()}`,
                ...template,
                fixed: false,
                date: todayKey(),
              },
              ...current.mistakes,
            ].slice(0, 300),
          };
        }),
      toggleMistake: (id) =>
        update((current) => ({
          ...current,
          mistakes: current.mistakes.map((mistake) =>
            mistake.id === id ? { ...mistake, fixed: !mistake.fixed } : mistake,
          ),
        })),
      completeFocus: (minutes) =>
        update((current) => ({
          ...current,
          sessions: [
            {
              id: `session-${Date.now()}`,
              date: todayKey(),
              minutes,
              topicId: null,
            },
            ...current.sessions,
          ].slice(0, 1000),
        })),
      cycleTarget: () =>
        update((current) => ({
          ...current,
          targetScore: current.targetScore >= 280 ? 180 : current.targetScore + 20,
        })),
      cycleDailyGoal: () =>
        update((current) => ({
          ...current,
          dailyGoalMinutes:
            current.dailyGoalMinutes >= 360 ? 60 : current.dailyGoalMinutes + 60,
        })),
    }),
    [update, updateTopic],
  );

  const toggleTheme = () => {
    setDark((current) => {
      void saveDarkMode(!current);
      return !current;
    });
  };

  const reset = () => {
    setState(initialState);
    void saveState(initialState);
  };

  const screenProps = { theme, state, actions };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={[styles.root, { backgroundColor: theme.background }]}>
        <StatusBar style={dark ? "light" : "dark"} />
        <View style={styles.content}>
          {tab === "today" && <TodayScreen {...screenProps} />}
          {tab === "topics" && <TopicsScreen {...screenProps} />}
          {tab === "cards" && <CardsScreen {...screenProps} />}
          {tab === "mocks" && <MocksScreen {...screenProps} />}
          {tab === "profile" && (
            <ProfileScreen
              {...screenProps}
              dark={dark}
              onToggleTheme={toggleTheme}
              onReset={reset}
            />
          )}
        </View>
        <View
          style={[
            styles.tabBar,
            { backgroundColor: theme.surface, borderTopColor: theme.line },
          ]}
        >
          {tabs.map((item) => {
            const selected = tab === item.id;
            return (
              <Pressable
                key={item.id}
                accessibilityRole="tab"
                accessibilityState={{ selected }}
                onPress={() => setTab(item.id)}
                style={styles.tab}
              >
                <Text style={[styles.tabIcon, { color: selected ? theme.brand : theme.muted }]}>
                  {item.icon}
                </Text>
                <Text style={[styles.tabLabel, { color: selected ? theme.brand : theme.muted }]}>
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { flex: 1 },
  tabBar: {
    minHeight: 72,
    borderTopWidth: 1,
    flexDirection: "row",
    paddingHorizontal: 6,
    paddingTop: 8,
  },
  tab: { flex: 1, minHeight: 56, alignItems: "center", justifyContent: "center", gap: 2 },
  tabIcon: { fontSize: 22, lineHeight: 24, fontWeight: "900" },
  tabLabel: { fontSize: 11, fontWeight: "900" },
});
