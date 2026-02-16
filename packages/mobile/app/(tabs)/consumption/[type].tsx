import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  RefreshControl,
} from "react-native";
import { useLocalSearchParams, Stack } from "expo-router";
import { useTranslation } from "react-i18next";
import { useConsumption, useConsumptionSummary } from "@/hooks/useConsumption";
import { colors, spacing, fontSize, borderRadius } from "@/lib/theme";
import { utilityColors } from "@/lib/theme";
import { Card } from "@/components/Card";
import { TimePeriodPicker } from "@/components/TimePeriodPicker";

const UTILITY_LABELS: Record<string, string> = {
  ELECTRICITY: "consumption.electricity",
  HEATING: "consumption.heating",
  WATER_HOT: "consumption.hotWater",
  WATER_COLD: "consumption.coldWater",
};

export default function ConsumptionDetail() {
  const { type } = useLocalSearchParams<{ type: string }>();
  const { t } = useTranslation();
  const [period, setPeriod] = useState("1m");

  const { data: consumptionData, refetch } = useConsumption(period);
  const { data: summaryData, refetch: refetchSummary } = useConsumptionSummary(period);

  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([refetch(), refetchSummary()]);
    setRefreshing(false);
  };

  const utility = consumptionData?.utilities?.find(
    (u: any) => u.utilityType === type
  );
  const summary = summaryData?.summaries?.find(
    (s: any) => s.utilityType === type
  );

  const color = utilityColors[type || ""] || colors.primary;
  const label = t(UTILITY_LABELS[type || ""] || type || "");

  // Simple bar chart from readings
  const readings = utility?.readings || [];
  const maxReading = Math.max(...readings.map((r: any) => r.value), 1);
  const chartData = readings.slice(-20); // last 20 points

  return (
    <>
      <Stack.Screen options={{ title: label }} />
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scroll}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
          />
        }
      >
        <TimePeriodPicker selected={period} onSelect={setPeriod} />

        {/* Big Value */}
        {summary && (
          <Card style={styles.bigValueCard}>
            <Text style={styles.bigValueLabel}>{t("consumption.currentPeriod")}</Text>
            <View style={styles.bigValueRow}>
              <Text style={[styles.bigValue, { color }]}>
                {summary.currentValue}
              </Text>
              <Text style={styles.bigUnit}>{summary.unit}</Text>
            </View>
            <Text
              style={[
                styles.trend,
                {
                  color:
                    summary.trend > 0
                      ? colors.error
                      : summary.trend < 0
                        ? colors.success
                        : colors.textMuted,
                },
              ]}
            >
              {summary.trend > 0 ? "+" : ""}
              {summary.trend.toFixed(1)}% {t("consumption.vsLastPeriod")}
            </Text>
          </Card>
        )}

        {/* Chart */}
        {chartData.length > 0 && (
          <Card style={styles.chartCard}>
            <View style={styles.chartContainer}>
              {chartData.map((r: any, i: number) => {
                const barHeight = Math.max(
                  4,
                  (r.value / maxReading) * 120
                );
                return (
                  <View
                    key={i}
                    style={[
                      styles.chartBar,
                      {
                        height: barHeight,
                        backgroundColor: color,
                        flex: 1,
                      },
                    ]}
                  />
                );
              })}
            </View>
          </Card>
        )}

        {/* Stats */}
        {summary && (
          <View style={styles.statsGrid}>
            <Card style={styles.statCard}>
              <Text style={styles.statLabel}>{t("consumption.previousPeriod")}</Text>
              <Text style={styles.statValue}>
                {summary.previousValue} {summary.unit}
              </Text>
            </Card>
            <Card style={styles.statCard}>
              <Text style={styles.statLabel}>{t("consumption.dailyAverage")}</Text>
              <Text style={styles.statValue}>
                {summary.dailyAverage} {summary.unit}
              </Text>
            </Card>
            <Card style={styles.statCard}>
              <Text style={styles.statLabel}>{t("consumption.peakDay")}</Text>
              <Text style={styles.statValue}>
                {summary.peakDay
                  ? `${summary.peakDay.value.toFixed(1)} ${summary.unit}`
                  : "—"}
              </Text>
            </Card>
          </View>
        )}

        {/* Readings table */}
        {readings.length > 0 && (
          <Card style={styles.readingsCard}>
            <Text style={styles.readingsTitle}>Recent Readings</Text>
            {readings.slice(-10).reverse().map((r: any, i: number) => (
              <View key={i} style={styles.readingRow}>
                <Text style={styles.readingDate}>
                  {new Date(r.timestamp).toLocaleDateString()}
                </Text>
                <Text style={[styles.readingValue, { color }]}>
                  {r.value.toFixed(2)} {utility?.unit}
                </Text>
              </View>
            ))}
          </Card>
        )}
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    padding: spacing.md,
    paddingBottom: spacing.xxl,
  },
  bigValueCard: {
    alignItems: "center",
    paddingVertical: spacing.lg,
    marginBottom: spacing.md,
  },
  bigValueLabel: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  bigValueRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: spacing.xs,
  },
  bigValue: {
    fontSize: 48,
    fontWeight: "700",
  },
  bigUnit: {
    fontSize: fontSize.xl,
    color: colors.textMuted,
  },
  trend: {
    fontSize: fontSize.sm,
    fontWeight: "600",
    marginTop: spacing.xs,
  },
  chartCard: {
    marginBottom: spacing.md,
    paddingVertical: spacing.lg,
  },
  chartContainer: {
    flexDirection: "row",
    alignItems: "flex-end",
    height: 140,
    gap: 2,
    paddingHorizontal: spacing.xs,
  },
  chartBar: {
    borderRadius: 2,
    minWidth: 4,
  },
  statsGrid: {
    flexDirection: "row",
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  statCard: {
    flex: 1,
    alignItems: "center",
  },
  statLabel: {
    fontSize: fontSize.xs,
    color: colors.textMuted,
    marginBottom: spacing.xs,
    textAlign: "center",
  },
  statValue: {
    fontSize: fontSize.sm,
    fontWeight: "600",
    color: colors.text,
    textAlign: "center",
  },
  readingsCard: {
    marginBottom: spacing.md,
  },
  readingsTitle: {
    fontSize: fontSize.md,
    fontWeight: "600",
    color: colors.text,
    marginBottom: spacing.sm,
  },
  readingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: spacing.xs + 2,
    borderBottomWidth: 1,
    borderBottomColor: colors.surfaceLight,
  },
  readingDate: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  readingValue: {
    fontSize: fontSize.sm,
    fontWeight: "600",
  },
});
