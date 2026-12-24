import type { PropsWithChildren } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { Theme } from "../theme/theme";

export function Screen({ theme, children }: PropsWithChildren<{ theme: Theme }>) {
  return <View style={[styles.screen, { backgroundColor: theme.background }]}>{children}</View>;
}

export function Card({ theme, children }: PropsWithChildren<{ theme: Theme }>) {
  return (
    <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.line }]}>
      {children}
    </View>
  );
}

export function Eyebrow({ theme, children }: PropsWithChildren<{ theme: Theme }>) {
  return <Text style={[styles.eyebrow, { color: theme.brand }]}>{children}</Text>;
}

export function PrimaryButton({
  theme,
  label,
  onPress,
}: {
  theme: Theme;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: theme.brand, opacity: pressed ? 0.82 : 1 },
      ]}
    >
      <Text style={styles.buttonText}>{label}</Text>
    </Pressable>
  );
}

export function ProgressBar({ theme, percent }: { theme: Theme; percent: number }) {
  const safe = Math.min(100, Math.max(0, percent));
  return (
    <View style={[styles.track, { backgroundColor: theme.surfaceMuted }]}>
      <View style={[styles.fill, { width: `${safe}%`, backgroundColor: theme.brand }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  card: { borderWidth: 1, borderRadius: 22, padding: 20, gap: 12 },
  eyebrow: {
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 1.4,
    textTransform: "uppercase",
  },
  button: {
    minHeight: 50,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  buttonText: { color: "#ffffff", fontWeight: "900", fontSize: 16 },
  track: { height: 10, borderRadius: 999, overflow: "hidden" },
  fill: { height: "100%", borderRadius: 999 },
  statCard: {
    flexGrow: 1,
    flexBasis: 150,
    borderWidth: 1,
    borderRadius: 20,
    padding: 17,
    gap: 5,
  },
  statLabel: { fontSize: 12, fontWeight: "900", letterSpacing: 1, textTransform: "uppercase" },
  statValue: { fontSize: 30, lineHeight: 34, fontWeight: "950", letterSpacing: -0.8 },
});

export function StatCard({
  theme,
  label,
  value,
  detail,
}: {
  theme: Theme;
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <View
      style={[
        styles.statCard,
        { backgroundColor: theme.surface, borderColor: theme.line },
      ]}
    >
      <Text style={[styles.statLabel, { color: theme.muted }]}>{label}</Text>
      <Text style={[styles.statValue, { color: theme.text }]}>{value}</Text>
      <Text style={{ color: theme.muted }}>{detail}</Text>
    </View>
  );
}
