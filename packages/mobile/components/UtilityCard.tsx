import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { colors, spacing, fontSize, borderRadius } from "@/lib/theme";
import { utilityColors } from "@/lib/theme";
import { Card } from "./Card";

interface Props {
  utilityType: string;
  label: string;
  value: number;
  unit: string;
  trend?: number;
  onPress?: () => void;
}

const UTILITY_ICONS: Record<string, string> = {
  ELECTRICITY: "⚡",
  HEATING: "🔥",
  WATER_HOT: "♨️",
  WATER_COLD: "💧",
};

export function UtilityCard({ utilityType, label, value, unit, trend, onPress }: Props) {
  const color = utilityColors[utilityType] || colors.primary;
  const icon = UTILITY_ICONS[utilityType] || "📊";

  const trendColor =
    trend === undefined || trend === 0
      ? colors.textMuted
      : trend > 0
        ? colors.error
        : colors.success;
  const trendPrefix = trend !== undefined && trend > 0 ? "+" : "";

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={onPress ? 0.7 : 1}>
      <Card style={styles.card}>
        <View style={[styles.iconRow]}>
          <View style={[styles.iconBg, { backgroundColor: color + "20" }]}>
            <Text style={styles.icon}>{icon}</Text>
          </View>
          {trend !== undefined && (
            <Text style={[styles.trend, { color: trendColor }]}>
              {trendPrefix}
              {trend.toFixed(1)}%
            </Text>
          )}
        </View>
        <Text style={styles.label}>{label}</Text>
        <View style={styles.valueRow}>
          <Text style={[styles.value, { color }]}>{value.toFixed(1)}</Text>
          <Text style={styles.unit}>{unit}</Text>
        </View>
      </Card>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    minWidth: 150,
  },
  iconRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.sm,
  },
  iconBg: {
    width: 36,
    height: 36,
    borderRadius: borderRadius.sm,
    justifyContent: "center",
    alignItems: "center",
  },
  icon: {
    fontSize: 18,
  },
  trend: {
    fontSize: fontSize.xs,
    fontWeight: "600",
  },
  label: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  valueRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 4,
  },
  value: {
    fontSize: fontSize.xl,
    fontWeight: "700",
  },
  unit: {
    fontSize: fontSize.sm,
    color: colors.textMuted,
  },
});
