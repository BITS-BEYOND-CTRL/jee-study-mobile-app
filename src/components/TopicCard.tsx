import { Pressable, StyleSheet, Text, View } from "react-native";
import type { StudyTopic } from "../data/topics";
import type { Theme } from "../theme/theme";
import { Card } from "./ui";

const statusLabel: Record<StudyTopic["status"], string> = {
  "not-started": "Not started",
  "in-progress": "In progress",
  revised: "Revised",
  weak: "Weak area",
};

export function TopicCard({
  theme,
  topic,
  onAdvance,
}: {
  theme: Theme;
  topic: StudyTopic;
  onAdvance: (topic: StudyTopic) => void;
}) {
  const statusColor =
    topic.status === "revised"
      ? theme.success
      : topic.status === "weak"
        ? theme.danger
        : topic.status === "in-progress"
          ? theme.warning
          : theme.muted;

  return (
    <Card theme={theme}>
      <View style={styles.row}>
        <Text style={[styles.meta, { color: theme.brand }]}>
          {topic.subject} · Unit {topic.unit}
        </Text>
        <Text style={[styles.status, { color: statusColor }]}>{statusLabel[topic.status]}</Text>
      </View>
      <Text style={[styles.title, { color: theme.text }]}>{topic.title}</Text>
      <Text style={{ color: theme.muted }}>
        {topic.priority} priority · Confidence {topic.confidence}/5
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Update ${topic.title}`}
        onPress={() => onAdvance(topic)}
        style={({ pressed }) => [
          styles.action,
          { backgroundColor: theme.brandSoft, opacity: pressed ? 0.75 : 1 },
        ]}
      >
        <Text style={[styles.actionText, { color: theme.brand }]}>Update status</Text>
      </Pressable>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", justifyContent: "space-between", gap: 12, flexWrap: "wrap" },
  meta: { fontWeight: "900", fontSize: 13 },
  status: { fontWeight: "900", fontSize: 13 },
  title: { fontSize: 20, lineHeight: 26, fontWeight: "900", letterSpacing: -0.4 },
  action: {
    alignSelf: "flex-start",
    minHeight: 44,
    justifyContent: "center",
    borderRadius: 999,
    paddingHorizontal: 16,
  },
  actionText: { fontWeight: "900" },
});
