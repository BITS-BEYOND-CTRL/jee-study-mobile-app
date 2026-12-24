import { useEffect, useMemo, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { TopicCard } from "../components/TopicCard";
import { Card, Eyebrow, PrimaryButton, ProgressBar, StatCard } from "../components/ui";
import type { FormulaCard } from "../data/formulas";
import type { AppState } from "../data/state";
import type { StudyTopic } from "../data/topics";
import {
  completionPercent,
  focusTopics,
  formatClock,
  minutesToday,
  mockTotal,
  readinessScore,
  studyStreak,
  subjectProgress,
  todayKey,
} from "../lib/study";
import type { Theme } from "../theme/theme";

export interface ScreenActions {
  advanceTopic: (topic: StudyTopic) => void;
  toggleChecklist: (topic: StudyTopic, key: keyof StudyTopic["checklist"]) => void;
  cycleConfidence: (topic: StudyTopic) => void;
  addPyqs: (topic: StudyTopic) => void;
  markFormula: (card: FormulaCard, known: boolean) => void;
  addMock: (physics: number, chemistry: number, maths: number) => void;
  addMistake: () => void;
  toggleMistake: (id: string) => void;
  completeFocus: (minutes: number) => void;
  cycleTarget: () => void;
  cycleDailyGoal: () => void;
}

interface Props {
  theme: Theme;
  state: AppState;
  actions: ScreenActions;
}

function Page({
  theme,
  eyebrow,
  title,
  subtitle,
  children,
}: {
  theme: Theme;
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
      keyboardShouldPersistTaps="handled"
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

function TopicList({ theme, state, actions, topics }: Props & { topics: StudyTopic[] }) {
  return (
    <>
      {topics.map((topic) => (
        <TopicCard
          key={topic.id}
          theme={theme}
          topic={topic}
          onAdvance={actions.advanceTopic}
          onToggleChecklist={actions.toggleChecklist}
          onConfidence={actions.cycleConfidence}
          onAddPyqs={actions.addPyqs}
        />
      ))}
      {topics.length === 0 && (
        <Card theme={theme}>
          <Text style={[styles.cardTitle, { color: theme.text }]}>Nothing here yet.</Text>
          <Text style={{ color: theme.muted }}>Try another search or filter.</Text>
        </Card>
      )}
    </>
  );
}

export function TodayScreen(props: Props) {
  const { theme, state, actions } = props;
  const readiness = readinessScore(state);
  const syllabus = completionPercent(state.topics);
  const todayMinutes = minutesToday(state);
  const streak = studyStreak(state);
  const due = state.topics.filter(
    (topic) => topic.dueDate !== null && topic.dueDate <= todayKey(),
  ).length;
  const weak = state.topics.filter((topic) => topic.status === "weak").length;
  const [preset, setPreset] = useState(25);
  const [seconds, setSeconds] = useState(25 * 60);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      setSeconds((value) => {
        if (value <= 1) {
          setRunning(false);
          actions.completeFocus(preset);
          return 0;
        }
        return value - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [running, preset, actions]);

  return (
    <Page
      theme={theme}
      eyebrow="Today"
      title="Your JEE command centre."
      subtitle="Readiness, weak areas, revision due dates and focus time in one place."
    >
      <View style={styles.stats}>
        <StatCard theme={theme} label="Readiness" value={`${readiness}%`} detail="Syllabus + mocks + formulas" />
        <StatCard theme={theme} label="Syllabus" value={`${syllabus}%`} detail={`${state.topics.length} official units`} />
        <StatCard theme={theme} label="Study today" value={`${todayMinutes}m`} detail={`Goal ${state.dailyGoalMinutes}m`} />
        <StatCard theme={theme} label="Streak" value={`${streak}d`} detail={`${due} due · ${weak} weak`} />
      </View>

      <Card theme={theme}>
        <View style={styles.row}>
          <View style={styles.flex}>
            <Eyebrow theme={theme}>Daily goal</Eyebrow>
            <Text style={[styles.cardTitle, { color: theme.text }]}>
              {todayMinutes} of {state.dailyGoalMinutes} minutes
            </Text>
          </View>
          <Text style={[styles.percent, { color: theme.brand }]}>
            {Math.min(100, Math.round((todayMinutes / state.dailyGoalMinutes) * 100))}%
          </Text>
        </View>
        <ProgressBar
          theme={theme}
          percent={(todayMinutes / state.dailyGoalMinutes) * 100}
        />
      </Card>

      <Card theme={theme}>
        <Eyebrow theme={theme}>Focus timer</Eyebrow>
        <Text style={[styles.clock, { color: theme.text }]}>{formatClock(seconds)}</Text>
        <View style={styles.chips}>
          {[25, 50, 90].map((minutes) => (
            <Pressable
              key={minutes}
              accessibilityRole="button"
              onPress={() => {
                setPreset(minutes);
                setSeconds(minutes * 60);
                setRunning(false);
              }}
              style={[
                styles.chip,
                {
                  backgroundColor: preset === minutes ? theme.brand : theme.surfaceMuted,
                  borderColor: preset === minutes ? theme.brand : theme.line,
                },
              ]}
            >
              <Text style={{ color: preset === minutes ? "#fff" : theme.text, fontWeight: "900" }}>
                {minutes} min
              </Text>
            </Pressable>
          ))}
        </View>
        <PrimaryButton
          theme={theme}
          label={running ? "Pause focus" : seconds === 0 ? "Restart focus" : "Start focus"}
          onPress={() => {
            if (seconds === 0) setSeconds(preset * 60);
            setRunning((value) => !value);
          }}
        />
      </Card>

      <Text style={[styles.sectionTitle, { color: theme.text }]}>Focus next</Text>
      <TopicList {...props} topics={focusTopics(state.topics, 6)} />
    </Page>
  );
}

export function TopicsScreen(props: Props) {
  const { theme, state } = props;
  const subjects = ["All", "Physics", "Chemistry", "Maths"] as const;
  const statuses = ["All", "Weak", "Due", "Revised"] as const;
  const [subject, setSubject] = useState<(typeof subjects)[number]>("All");
  const [status, setStatus] = useState<(typeof statuses)[number]>("All");
  const [query, setQuery] = useState("");
  const visible = useMemo(
    () =>
      state.topics.filter((topic) => {
        const subjectOk = subject === "All" || topic.subject === subject;
        const statusOk =
          status === "All" ||
          (status === "Weak" && topic.status === "weak") ||
          (status === "Revised" && topic.status === "revised") ||
          (status === "Due" && topic.dueDate !== null && topic.dueDate <= todayKey());
        const text = `${topic.subject} ${topic.title} ${topic.group} unit ${topic.unit}`.toLowerCase();
        return subjectOk && statusOk && text.includes(query.trim().toLowerCase());
      }),
    [state.topics, subject, status, query],
  );

  return (
    <Page
      theme={theme}
      eyebrow="Complete syllabus"
      title="All 54 JEE units."
      subtitle="Physics 20 · Chemistry 20 · Maths 14. Search, filter and track every checklist."
    >
      <TextInput
        accessibilityLabel="Search topics"
        value={query}
        onChangeText={setQuery}
        placeholder="Search unit, subject or group…"
        placeholderTextColor={theme.muted}
        style={[
          styles.input,
          { backgroundColor: theme.surface, borderColor: theme.line, color: theme.text },
        ]}
      />
      <View style={styles.chips}>
        {subjects.map((item) => (
          <FilterChip
            key={item}
            theme={theme}
            label={item}
            selected={subject === item}
            onPress={() => setSubject(item)}
          />
        ))}
      </View>
      <View style={styles.chips}>
        {statuses.map((item) => (
          <FilterChip
            key={item}
            theme={theme}
            label={item}
            selected={status === item}
            onPress={() => setStatus(item)}
          />
        ))}
      </View>
      <Text style={{ color: theme.muted, fontWeight: "800" }}>
        Showing {visible.length} of {state.topics.length} units
      </Text>
      <TopicList {...props} topics={visible} />
    </Page>
  );
}

function FilterChip({
  theme,
  label,
  selected,
  onPress,
}: {
  theme: Theme;
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[
        styles.chip,
        {
          backgroundColor: selected ? theme.brand : theme.surface,
          borderColor: selected ? theme.brand : theme.line,
        },
      ]}
    >
      <Text style={{ color: selected ? "#fff" : theme.text, fontWeight: "900" }}>{label}</Text>
    </Pressable>
  );
}

export function CardsScreen({ theme, state, actions }: Props) {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [weakOnly, setWeakOnly] = useState(false);
  const deck = useMemo(
    () => (weakOnly ? state.formulas.filter((card) => card.weak) : state.formulas),
    [state.formulas, weakOnly],
  );
  const card = deck[index % Math.max(1, deck.length)];
  const known = state.formulas.filter((item) => item.known && !item.weak).length;
  const weak = state.formulas.filter((item) => item.weak).length;

  const move = (step: number) => {
    setFlipped(false);
    setIndex((value) => (value + step + Math.max(1, deck.length)) % Math.max(1, deck.length));
  };

  return (
    <Page
      theme={theme}
      eyebrow="Formula cards"
      title="Recall it before you see it."
      subtitle={`${known} known · ${weak} weak · ${state.formulas.length} cards in the starter deck.`}
    >
      <View style={styles.chips}>
        <FilterChip theme={theme} label="All cards" selected={!weakOnly} onPress={() => { setWeakOnly(false); setIndex(0); }} />
        <FilterChip theme={theme} label="Weak only" selected={weakOnly} onPress={() => { setWeakOnly(true); setIndex(0); }} />
        <FilterChip
          theme={theme}
          label="Shuffle"
          selected={false}
          onPress={() => {
            setFlipped(false);
            setIndex(Math.floor(Math.random() * Math.max(1, deck.length)));
          }}
        />
      </View>

      {card ? (
        <Pressable accessibilityRole="button" onPress={() => setFlipped((value) => !value)}>
          <View style={[styles.flashcard, { backgroundColor: theme.surface, borderColor: theme.line }]}>
            <Eyebrow theme={theme}>
              {card.subject} · {card.chapter} · {(index % deck.length) + 1}/{deck.length}
            </Eyebrow>
            <Text style={[styles.flashTitle, { color: theme.text }]}>{card.title}</Text>
            {flipped ? (
              <>
                <Text style={[styles.formula, { color: theme.brand }]}>{card.formula}</Text>
                <Text style={[styles.subtitle, { color: theme.muted }]}>{card.note}</Text>
              </>
            ) : (
              <Text style={[styles.subtitle, { color: theme.muted }]}>
                Say the formula aloud, then tap to reveal.
              </Text>
            )}
            <Text style={{ color: theme.muted, fontWeight: "800" }}>
              Confidence {card.confidence}/5 · {card.reviews} reviews
              {card.dueDate ? ` · Due ${card.dueDate}` : ""}
            </Text>
          </View>
        </Pressable>
      ) : (
        <Card theme={theme}>
          <Text style={[styles.cardTitle, { color: theme.text }]}>No weak cards.</Text>
          <Text style={{ color: theme.muted }}>Mark a card “Still weak” and it will appear here.</Text>
        </Card>
      )}

      {card && (
        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            onPress={() => { actions.markFormula(card, true); move(1); }}
            style={[styles.actionButton, { backgroundColor: theme.success }]}
          >
            <Text style={styles.actionText}>I know this</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => { actions.markFormula(card, false); move(1); }}
            style={[styles.actionButton, { backgroundColor: theme.danger }]}
          >
            <Text style={styles.actionText}>Still weak</Text>
          </Pressable>
        </View>
      )}
      <View style={styles.actions}>
        <Pressable accessibilityRole="button" onPress={() => move(-1)} style={[styles.secondaryAction, { backgroundColor: theme.surfaceMuted }]}>
          <Text style={{ color: theme.text, fontWeight: "900" }}>← Previous</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={() => move(1)} style={[styles.secondaryAction, { backgroundColor: theme.surfaceMuted }]}>
          <Text style={{ color: theme.text, fontWeight: "900" }}>Next →</Text>
        </Pressable>
      </View>
    </Page>
  );
}

export function MocksScreen({ theme, state, actions }: Props) {
  const [physics, setPhysics] = useState("70");
  const [chemistry, setChemistry] = useState("75");
  const [maths, setMaths] = useState("65");
  const latest = state.mocks[0];
  const best = state.mocks.length ? Math.max(...state.mocks.map(mockTotal)) : 0;
  const average = state.mocks.length
    ? Math.round(state.mocks.reduce((sum, mock) => sum + mockTotal(mock), 0) / state.mocks.length)
    : 0;
  const progress = subjectProgress(state.topics);
  const openMistakes = state.mistakes.filter((mistake) => !mistake.fixed);

  const scoreInput = (
    label: string,
    value: string,
    setter: (value: string) => void,
  ) => (
    <View style={styles.scoreField}>
      <Text style={{ color: theme.muted, fontWeight: "900" }}>{label}</Text>
      <TextInput
        accessibilityLabel={`${label} mock score`}
        value={value}
        onChangeText={(text) => setter(text.replace(/[^0-9-]/g, "").slice(0, 4))}
        keyboardType="numbers-and-punctuation"
        style={[
          styles.scoreInput,
          { backgroundColor: theme.surfaceMuted, borderColor: theme.line, color: theme.text },
        ]}
      />
    </View>
  );

  return (
    <Page
      theme={theme}
      eyebrow="Mocks & analytics"
      title="Measure. Learn. Improve."
      subtitle={`Target ${state.targetScore}/300 · Best ${best || "—"} · Average ${average || "—"}`}
    >
      <View style={styles.stats}>
        <StatCard theme={theme} label="Latest" value={latest ? `${mockTotal(latest)}` : "—"} detail={latest ? latest.date : "Add your first mock"} />
        <StatCard theme={theme} label="Target gap" value={latest ? `${Math.max(0, state.targetScore - mockTotal(latest))}` : "—"} detail="Marks to target" />
        <StatCard theme={theme} label="PYQs" value={`${state.topics.reduce((sum, topic) => sum + topic.pyqCount, 0)}`} detail="Logged across syllabus" />
        <StatCard theme={theme} label="Mistakes" value={`${openMistakes.length}`} detail="Open to fix" />
      </View>

      <Card theme={theme}>
        <Text style={[styles.cardTitle, { color: theme.text }]}>Add mock test</Text>
        <View style={styles.scoreRow}>
          {scoreInput("Physics", physics, setPhysics)}
          {scoreInput("Chemistry", chemistry, setChemistry)}
          {scoreInput("Maths", maths, setMaths)}
        </View>
        <PrimaryButton
          theme={theme}
          label="Save mock score"
          onPress={() =>
            actions.addMock(
              Math.min(100, Math.max(-25, Number(physics) || 0)),
              Math.min(100, Math.max(-25, Number(chemistry) || 0)),
              Math.min(100, Math.max(-25, Number(maths) || 0)),
            )
          }
        />
      </Card>

      <Card theme={theme}>
        <Text style={[styles.cardTitle, { color: theme.text }]}>Subject progress</Text>
        {progress.map((item) => (
          <View key={item.subject} style={styles.progressRow}>
            <View style={styles.row}>
              <Text style={{ color: theme.text, fontWeight: "900" }}>{item.subject}</Text>
              <Text style={{ color: theme.brand, fontWeight: "950" }}>{item.percent}%</Text>
            </View>
            <ProgressBar theme={theme} percent={item.percent} />
            <Text style={{ color: theme.muted }}>
              {item.revised}/{item.total} revised · {item.weak} weak · {item.pyqs} PYQs
            </Text>
          </View>
        ))}
      </Card>

      {state.mocks.slice(0, 6).map((mock) => (
        <Card key={mock.id} theme={theme}>
          <View style={styles.row}>
            <Text style={[styles.cardTitle, { color: theme.text }]}>{mockTotal(mock)}/300</Text>
            <Text style={{ color: theme.muted, fontWeight: "800" }}>{mock.date}</Text>
          </View>
          <Text style={{ color: theme.muted }}>
            Physics {mock.physics} · Chemistry {mock.chemistry} · Maths {mock.maths}
          </Text>
          <ProgressBar theme={theme} percent={(mockTotal(mock) / 300) * 100} />
        </Card>
      ))}

      <Card theme={theme}>
        <View style={styles.row}>
          <Text style={[styles.cardTitle, { color: theme.text }]}>Mistake log</Text>
          <Pressable accessibilityRole="button" onPress={actions.addMistake} style={[styles.smallButton, { backgroundColor: theme.brandSoft }]}>
            <Text style={{ color: theme.brand, fontWeight: "900" }}>+ Add</Text>
          </Pressable>
        </View>
        {state.mistakes.slice(0, 8).map((mistake) => (
          <Pressable
            key={mistake.id}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: mistake.fixed }}
            onPress={() => actions.toggleMistake(mistake.id)}
            style={styles.mistake}
          >
            <Text style={{ color: mistake.fixed ? theme.success : theme.danger, fontWeight: "950" }}>
              {mistake.fixed ? "✓" : "!"}
            </Text>
            <Text style={[styles.flex, { color: theme.text }]}>
              {mistake.subject} · {mistake.type}: {mistake.text}
            </Text>
          </Pressable>
        ))}
        {state.mistakes.length === 0 && (
          <Text style={{ color: theme.muted }}>Add mistakes after every mock so they do not repeat.</Text>
        )}
      </Card>
    </Page>
  );
}

export function ProfileScreen({
  theme,
  state,
  actions,
  dark,
  onToggleTheme,
  onReset,
}: Props & {
  dark: boolean;
  onToggleTheme: () => void;
  onReset: () => void;
}) {
  const achievements = [
    ["First revision", state.topics.some((topic) => topic.revisions > 0)],
    ["10 topics revised", state.topics.filter((topic) => topic.status === "revised").length >= 10],
    ["100 PYQs", state.topics.reduce((sum, topic) => sum + topic.pyqCount, 0) >= 100],
    ["First mock", state.mocks.length > 0],
    ["7-day streak", studyStreak(state) >= 7],
    ["20 formulas known", state.formulas.filter((card) => card.known && !card.weak).length >= 20],
  ] as const;

  return (
    <Page
      theme={theme}
      eyebrow="Profile"
      title="Ak · BITS-BEYOND-CTRL"
      subtitle="JEE aspirant and aspiring developer, building in public."
    >
      <View style={styles.stats}>
        <StatCard theme={theme} label="Readiness" value={`${readinessScore(state)}%`} detail="Current estimate" />
        <StatCard theme={theme} label="Sessions" value={`${state.sessions.length}`} detail="Focus sessions logged" />
        <StatCard theme={theme} label="Mocks" value={`${state.mocks.length}`} detail="Tests recorded" />
        <StatCard theme={theme} label="Cards" value={`${state.formulas.filter((card) => card.known && !card.weak).length}`} detail="Formulas known" />
      </View>

      <Card theme={theme}>
        <Text style={[styles.cardTitle, { color: theme.text }]}>Goals</Text>
        <Pressable accessibilityRole="button" onPress={actions.cycleTarget} style={styles.setting}>
          <Text style={{ color: theme.text, fontWeight: "900" }}>Target mock score</Text>
          <Text style={{ color: theme.brand, fontWeight: "950" }}>{state.targetScore}/300</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={actions.cycleDailyGoal} style={styles.setting}>
          <Text style={{ color: theme.text, fontWeight: "900" }}>Daily study goal</Text>
          <Text style={{ color: theme.brand, fontWeight: "950" }}>{state.dailyGoalMinutes} min</Text>
        </Pressable>
      </Card>

      <Card theme={theme}>
        <Text style={[styles.cardTitle, { color: theme.text }]}>Achievements</Text>
        <View style={styles.chips}>
          {achievements.map(([label, unlocked]) => (
            <View
              key={label}
              style={[
                styles.achievement,
                {
                  backgroundColor: unlocked ? theme.brandSoft : theme.surfaceMuted,
                  borderColor: unlocked ? theme.brand : theme.line,
                },
              ]}
            >
              <Text style={{ color: unlocked ? theme.brand : theme.muted, fontWeight: "900" }}>
                {unlocked ? "★ " : "☆ "}{label}
              </Text>
            </View>
          ))}
        </View>
      </Card>

      <Card theme={theme}>
        <Text style={[styles.cardTitle, { color: theme.text }]}>Appearance & privacy</Text>
        <Text style={{ color: theme.muted }}>
          Current theme: {dark ? "Dark" : "Light"}. Progress stays only on this device.
          No account, analytics, advertising or tracking.
        </Text>
        <PrimaryButton
          theme={theme}
          label={dark ? "Use light theme" : "Use dark theme"}
          onPress={onToggleTheme}
        />
        <Pressable accessibilityRole="button" onPress={onReset} style={styles.reset}>
          <Text style={{ color: theme.danger, fontWeight: "900" }}>Reset all app progress</Text>
        </Pressable>
      </Card>
    </Page>
  );
}

const styles = StyleSheet.create({
  page: { padding: 20, paddingBottom: 40, gap: 16 },
  heading: { gap: 8, marginBottom: 8 },
  title: { fontSize: 36, lineHeight: 41, fontWeight: "950", letterSpacing: -1.1 },
  subtitle: { fontSize: 17, lineHeight: 25 },
  sectionTitle: { fontSize: 23, fontWeight: "950", letterSpacing: -0.5, marginTop: 8 },
  cardTitle: { fontSize: 21, lineHeight: 27, fontWeight: "950", letterSpacing: -0.5 },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 16 },
  flex: { flex: 1 },
  percent: { fontSize: 28, fontWeight: "950" },
  stats: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 9 },
  chip: {
    minHeight: 46,
    justifyContent: "center",
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 16,
  },
  input: {
    minHeight: 54,
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 16,
    fontSize: 16,
  },
  clock: { fontSize: 72, lineHeight: 82, fontWeight: "950", letterSpacing: -3, textAlign: "center" },
  flashcard: {
    minHeight: 360,
    borderWidth: 1,
    borderRadius: 28,
    padding: 26,
    gap: 18,
    justifyContent: "center",
  },
  flashTitle: { fontSize: 32, lineHeight: 38, fontWeight: "950", letterSpacing: -0.8 },
  formula: { fontSize: 27, lineHeight: 36, fontWeight: "950" },
  actions: { flexDirection: "row", gap: 10 },
  actionButton: {
    flex: 1,
    minHeight: 54,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 14,
  },
  actionText: { color: "#fff", fontWeight: "950", fontSize: 16 },
  secondaryAction: {
    flex: 1,
    minHeight: 50,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
  },
  scoreRow: { flexDirection: "row", gap: 10 },
  scoreField: { flex: 1, gap: 7 },
  scoreInput: {
    minHeight: 54,
    borderWidth: 1,
    borderRadius: 15,
    paddingHorizontal: 12,
    fontSize: 19,
    fontWeight: "900",
    textAlign: "center",
  },
  progressRow: { gap: 8, paddingVertical: 8 },
  smallButton: {
    minHeight: 44,
    justifyContent: "center",
    borderRadius: 999,
    paddingHorizontal: 15,
  },
  mistake: { flexDirection: "row", gap: 12, alignItems: "flex-start", paddingVertical: 10 },
  setting: {
    minHeight: 54,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 16,
  },
  achievement: {
    minHeight: 44,
    justifyContent: "center",
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 14,
  },
  reset: { minHeight: 48, alignItems: "center", justifyContent: "center" },
});
