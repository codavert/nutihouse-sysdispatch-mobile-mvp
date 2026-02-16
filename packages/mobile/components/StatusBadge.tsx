import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { colors, spacing, fontSize, borderRadius } from "@/lib/theme";

const STATUS_STYLES: Record<string, { bg: string; text: string }> = {
  PENDING: { bg: "#FFF3CD", text: "#856404" },
  IN_PROGRESS: { bg: "#CCE5FF", text: "#004085" },
  COMPLETED: { bg: "#D4EDDA", text: "#155724" },
  CANCELLED: { bg: "#F8D7DA", text: "#721C24" },
};

interface Props {
  status: string;
  label: string;
}

export function StatusBadge({ status, label }: Props) {
  const style = STATUS_STYLES[status] || STATUS_STYLES.PENDING;

  return (
    <View style={[styles.badge, { backgroundColor: style.bg }]}>
      <Text style={[styles.text, { color: style.text }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
    alignSelf: "flex-start",
  },
  text: {
    fontSize: fontSize.xs,
    fontWeight: "600",
  },
});
