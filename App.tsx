import { StatusBar } from "expo-status-bar";
import { useEffect, useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, useColorScheme, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { starterTopics, type StudyTopic } from "./src/data/topics";
import { loadDarkMode, loadTopics, saveDarkMode, saveTopics } from "./src/lib/storage";
import { nextStatus } from "./src/lib/study";
import { FocusScreen, ProfileScreen, TodayScreen, TopicsScreen } from "./src/screens/Screens";
import { darkTheme, lightTheme } from "./src/theme/theme";

type Tab = "today" | "topics" | "focus" | "profile";
const tabs: Array<{ id: Tab; label: string; icon: string }> = [
  { id: "today", label: "Today", icon: "◉" },
  { id: "topics", label: "Topics", icon: "▦" },
  { id: "focus", label: "Focus", icon: "◷" },
  { id: "profile", label: "Profile", icon: "◎" },
];

export default function App() {
  const systemDark = useColorScheme() === "dark";
  const [dark, setDark] = useState(systemDark);
  const [tab, setTab] = useState<Tab>("today");
  const [topics, setTopics] = useState<StudyTopic[]>(starterTopics);
  const theme = useMemo(() => (dark ? darkTheme : lightTheme), [dark]);

  useEffect(() => {
    void loadTopics().then(setTopics);
    void loadDarkMode().then((saved) => {
      if (saved !== null) setDark(saved);
    });
  }, []);

  const advanceTopic = (topic: StudyTopic) => {
    setTopics((current) => {
      const updated = current.map((item) =>
        item.id === topic.id
          ? {
              ...item,
              status: nextStatus(item),
              confidence:
                nextStatus(item) === "revised"
                  ? Math.min(5, item.confidence + 1)
                  : item.confidence,
            }
          : item,
      );
      void saveTopics(updated);
      return updated;
    });
  };

  const toggleTheme = () => {
    setDark((current) => {
      void saveDarkMode(!current);
      return !current;
    });
  };

  const reset = () => {
    setTopics(starterTopics);
    void saveTopics(starterTopics);
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={[styles.root, { backgroundColor: theme.background }]}>
        <StatusBar style={dark ? "light" : "dark"} />
        <View style={styles.content}>
          {tab === "today" && <TodayScreen theme={theme} topics={topics} onAdvance={advanceTopic} />}
          {tab === "topics" && <TopicsScreen theme={theme} topics={topics} onAdvance={advanceTopic} />}
          {tab === "focus" && <FocusScreen theme={theme} topics={topics} onAdvance={advanceTopic} />}
          {tab === "profile" && (
            <ProfileScreen theme={theme} dark={dark} onToggleTheme={toggleTheme} onReset={reset} />
          )}
        </View>
        <View style={[styles.tabBar, { backgroundColor: theme.surface, borderTopColor: theme.line }]}>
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
    paddingHorizontal: 8,
    paddingTop: 8,
  },
  tab: { flex: 1, minHeight: 56, alignItems: "center", justifyContent: "center", gap: 2 },
  tabIcon: { fontSize: 22, lineHeight: 24, fontWeight: "900" },
  tabLabel: { fontSize: 12, fontWeight: "900" },
});
