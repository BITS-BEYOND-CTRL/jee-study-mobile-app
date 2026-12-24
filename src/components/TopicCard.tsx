import { Pressable, StyleSheet, Text, View } from "react-native";
import type { StudyTopic } from "../data/topics";
import type { Theme } from "../theme/theme";
import { Card, ProgressBar } from "./ui";

const statusLabel: Record<StudyTopic["status"], string> = {
  "not-started": "Not started",
  "in-progress": "In progress",
  revised: "Revised",
  weak: "Weak area",
};

const checklistItems = [
  ["theory", "Theory"],
  ["formulas", "Formulas"],
  ["pyqs", "PYQs"],
  ["test", "Test"],
] as const;

export function TopicCard({
  theme,
  topic,
  onAdvance,
  onToggleChecklist,
  onConfidence,
  onAddPyqs,
}: {
  theme: Theme;
  topic: StudyTopic;
  onAdvance: (topic: StudyTopic) => void;
  onToggleChecklist: (topic: StudyTopic, key: keyof StudyTopic["checklist"]) => void;
  onConfidence: (topic: StudyTopic) => void;
  onAddPyqs: (topic: StudyTopic) => void;
}) {
  const statusColor =
    topic.status === "revised"
      ? theme.success
      : topic.status === "weak"
        ? theme.danger
        : topic.status === "in-progress"
          ? theme.warning
          : theme.muted;
  const checklistPercent =
    (Object.values(topic.checklist).filter(Boolean).length / 4) * 100;

  return (
    <Card theme={theme}>
      <View style={styles.row}>
        <Text style={[styles.meta, { color: theme.brand }]}>
          {topic.subject} · Unit {topic.unit} · {topic.group}
        </Text>
        <Text style={[styles.status, { color: statusColor }]}>{statusLabel[topic.status]}</Text>
      </View>
      <Text style={[styles.title, { color: theme.text }]}>{topic.title}</Text>
      <Text style={{ color: theme.muted }}>
        {topic.priority} priority · {topic.revisions} revisions · {topic.pyqCount} PYQs
        {topic.dueDate ? ` · Due ${topic.dueDate}` : ""}
      </Text>
      <ProgressBar theme={theme} percent={checklistPercent} />
      <View style={styles.chips}>
        {checklistItems.map(([key, label]) => {
          const selected = topic.checklist[key];
          return (
            <Pressable
              key={key}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: selected }}
              onPress={() => onToggleChecklist(topic, key)}
              style={[
                styles.chip,
                {
                  backgroundColor: selected ? theme.brand : theme.surfaceMuted,
                  borderColor: selected ? theme.brand : theme.line,
                },
              ]}
            >
              <Text style={{ color: selected ? "#fff" : theme.text, fontWeight: "900" }}>
                {selected ? "✓ " : ""}{label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          onPress={() => onAdvance(topic)}
          style={[styles.action, { backgroundColor: theme.brand }]}
        >
          <Text style={styles.actionPrimary}>Update status</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => onConfidence(topic)}
          style={[styles.action, { backgroundColor: theme.brandSoft }]}
        >
          <Text style={{ color: theme.brand, fontWeight: "900" }}>
            Confidence {topic.confidence}/5
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => onAddPyqs(topic)}
          style={[styles.action, { backgroundColor: theme.surfaceMuted }]}
        >
          <Text style={{ color: theme.text, fontWeight: "900" }}>+10 PYQs</Text>
        </Pressable>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", justifyContent: "space-between", gap: 12, flexWrap: "wrap" },
  meta: { fontWeight: "900", fontSize: 13, flexShrink: 1 },
  status: { fontWeight: "900", fontSize: 13 },
  title: { fontSize: 20, lineHeight: 26, fontWeight: "900", letterSpacing: -0.4 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    minHeight: 42,
    justifyContent: "center",
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 13,
  },
  actions: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  action: {
    minHeight: 46,
    justifyContent: "center",
    borderRadius: 999,
    paddingHorizontal: 15,
  },
  actionPrimary: { color: "#fff", fontWeight: "900" },
});
