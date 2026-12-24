import { useEffect, useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { TopicCard } from "../components/TopicCard";
import { Card, Eyebrow, PrimaryButton, ProgressBar } from "../components/ui";
import type { StudyTopic } from "../data/topics";
import { completionPercent, focusTopics, formatClock } from "../lib/study";
import type { Theme } from "../theme/theme";

interface ScreenProps {
  theme: Theme;
  topics: StudyTopic[];
  onAdvance: (topic: StudyTopic) => void;
}

function Page({
  theme,
  eyebrow,
  title,
  subtitle,
  children,
}: ScreenProps & {
  eyebrow: string;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <ScrollView
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={styles.page}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.heading}>
        <Eyebrow theme={theme}>{eyebrow}</Eyebrow>
        <Text style={[styles.title, { color: theme.text }]}>{title}</Text>
        <Text style={[styles.subtitle, { color: theme.muted }]}>{subtitle}</Text>
      </View>
      {children}
    </ScrollView>
  );
}

export function TodayScreen(props: ScreenProps) {
  const percent = completionPercent(props.topics);
  const focus = focusTopics(props.topics);
  return (
    <Page
      {...props}
      eyebrow="Today"
      title="One calm, focused study day."
      subtitle="Your weakest and highest-priority topics are surfaced first."
    >
      <Card theme={props.theme}>
        <View style={styles.row}>
          <Text style={[styles.cardTitle, { color: props.theme.text }]}>Starter progress</Text>
          <Text style={[styles.percent, { color: props.theme.brand }]}>{percent}%</Text>
        </View>
        <ProgressBar theme={props.theme} percent={percent} />
        <Text style={{ color: props.theme.muted }}>
          {props.topics.filter((topic) => topic.status === "revised").length} of{" "}
          {props.topics.length} starter topics revised.
        </Text>
      </Card>
      <Text style={[styles.sectionTitle, { color: props.theme.text }]}>Focus next</Text>
      {focus.map((topic) => (
        <TopicCard key={topic.id} theme={props.theme} topic={topic} onAdvance={props.onAdvance} />
      ))}
    </Page>
  );
}

export function TopicsScreen(props: ScreenProps) {
  const subjects = ["All", "Physics", "Chemistry", "Maths"] as const;
  const [subject, setSubject] = useState<(typeof subjects)[number]>("All");
  const visible = useMemo(
    () => props.topics.filter((topic) => subject === "All" || topic.subject === subject),
    [props.topics, subject],
  );
  return (
    <Page
      {...props}
      eyebrow="Syllabus"
      title="Topics, without the clutter."
      subtitle="Tap Update status as you move from learning to revision."
    >
      <View style={styles.chips}>
        {subjects.map((item) => {
          const selected = item === subject;
          return (
            <Pressable
              key={item}
              accessibilityRole="button"
              onPress={() => setSubject(item)}
              style={[
                styles.chip,
                {
                  backgroundColor: selected ? props.theme.brand : props.theme.surface,
                  borderColor: selected ? props.theme.brand : props.theme.line,
                },
              ]}
            >
              <Text style={{ color: selected ? "#fff" : props.theme.text, fontWeight: "900" }}>
                {item}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {visible.map((topic) => (
        <TopicCard key={topic.id} theme={props.theme} topic={topic} onAdvance={props.onAdvance} />
      ))}
    </Page>
  );
}

export function FocusScreen(props: ScreenProps) {
  const [seconds, setSeconds] = useState(25 * 60);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      setSeconds((value) => {
        if (value <= 1) {
          setRunning(false);
          return 0;
        }
        return value - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [running]);

  return (
    <Page
      {...props}
      eyebrow="Focus"
      title="25 minutes. One topic."
      subtitle="A simple timer for deep work, with no distractions."
    >
      <Card theme={props.theme}>
        <Text style={[styles.clock, { color: props.theme.text }]}>{formatClock(seconds)}</Text>
        <PrimaryButton
          theme={props.theme}
          label={running ? "Pause focus" : seconds === 0 ? "Restart 25 minutes" : "Start focus"}
          onPress={() => {
            if (seconds === 0) setSeconds(25 * 60);
            setRunning((value) => !value);
          }}
        />
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            setRunning(false);
            setSeconds(25 * 60);
          }}
          style={styles.reset}
        >
          <Text style={{ color: props.theme.muted, fontWeight: "900" }}>Reset timer</Text>
        </Pressable>
      </Card>
      <Card theme={props.theme}>
        <Eyebrow theme={props.theme}>Focus rule</Eyebrow>
        <Text style={[styles.cardTitle, { color: props.theme.text }]}>
          Finish the session before checking your phone.
        </Text>
        <Text style={{ color: props.theme.muted }}>
          Mark the topic revised only after solving questions, not just reading theory.
        </Text>
      </Card>
    </Page>
  );
}

export function ProfileScreen({
  theme,
  dark,
  onToggleTheme,
  onReset,
}: {
  theme: Theme;
  dark: boolean;
  onToggleTheme: () => void;
  onReset: () => void;
}) {
  return (
    <ScrollView
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={styles.page}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.heading}>
        <Eyebrow theme={theme}>Profile</Eyebrow>
        <Text style={[styles.title, { color: theme.text }]}>Ak · BITS-BEYOND-CTRL</Text>
        <Text style={[styles.subtitle, { color: theme.muted }]}>
          JEE aspirant and aspiring developer, building in public.
        </Text>
      </View>
      <Card theme={theme}>
        <Text style={[styles.cardTitle, { color: theme.text }]}>Appearance</Text>
        <Text style={{ color: theme.muted }}>Current theme: {dark ? "Dark" : "Light"}</Text>
        <PrimaryButton theme={theme} label={dark ? "Use light theme" : "Use dark theme"} onPress={onToggleTheme} />
      </Card>
      <Card theme={theme}>
        <Text style={[styles.cardTitle, { color: theme.text }]}>Privacy</Text>
        <Text style={{ color: theme.muted }}>
          Starter progress is stored only on this device. No account, analytics or tracking.
        </Text>
        <Pressable accessibilityRole="button" onPress={onReset} style={styles.reset}>
          <Text style={{ color: theme.danger, fontWeight: "900" }}>Reset starter progress</Text>
        </Pressable>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { padding: 20, paddingBottom: 36, gap: 16 },
  heading: { gap: 8, marginBottom: 8 },
  title: { fontSize: 36, lineHeight: 41, fontWeight: "950", letterSpacing: -1.1 },
  subtitle: { fontSize: 17, lineHeight: 25 },
  sectionTitle: { fontSize: 22, fontWeight: "950", letterSpacing: -0.5, marginTop: 8 },
  cardTitle: { fontSize: 21, lineHeight: 27, fontWeight: "950", letterSpacing: -0.5 },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 16 },
  percent: { fontSize: 28, fontWeight: "950" },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 9 },
  chip: {
    minHeight: 46,
    justifyContent: "center",
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 17,
  },
  clock: { fontSize: 72, lineHeight: 82, fontWeight: "950", letterSpacing: -3, textAlign: "center" },
  reset: { minHeight: 46, alignItems: "center", justifyContent: "center" },
});
