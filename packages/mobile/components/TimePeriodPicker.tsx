import React from "react";
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from "react-native";
import { colors, spacing, fontSize, borderRadius } from "@/lib/theme";

const PERIODS = ["1D", "1W", "1M", "3M", "6M", "1Y", "2Y", "5Y"] as const;

interface Props {
  selected: string;
  onSelect: (period: string) => void;
}

export function TimePeriodPicker({ selected, onSelect }: Props) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {PERIODS.map((period) => {
        const value = period.toLowerCase();
        const isActive = selected === value;
        return (
          <TouchableOpacity
            key={period}
            style={[styles.pill, isActive && styles.pillActive]}
            onPress={() => onSelect(value)}
          >
            <Text style={[styles.pillText, isActive && styles.pillTextActive]}>
              {period}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  pill: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: borderRadius.full,
    backgroundColor: colors.surfaceLight,
  },
  pillActive: {
    backgroundColor: colors.primary,
  },
  pillText: {
    fontSize: fontSize.sm,
    fontWeight: "600",
    color: colors.textSecondary,
  },
  pillTextActive: {
    color: colors.white,
  },
});
