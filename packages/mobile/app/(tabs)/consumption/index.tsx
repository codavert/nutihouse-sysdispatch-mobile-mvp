import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  RefreshControl,
  Dimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { useConsumption, useConsumptionSummary } from "@/hooks/useConsumption";
import { colors, spacing, fontSize, borderRadius } from "@/lib/theme";
import { utilityColors } from "@/lib/theme";
import { UtilityCard } from "@/components/UtilityCard";
import { TimePeriodPicker } from "@/components/TimePeriodPicker";
import { Card } from "@/components/Card";
import { LoadingScreen } from "@/components/LoadingScreen";

const UTILITY_LABELS: Record<string, string> = {
  ELECTRICITY: "consumption.electricity",
  HEATING: "consumption.heating",
  WATER_HOT: "consumption.hotWater",
  WATER_COLD: "consumption.coldWater",
};

export default function ConsumptionOverview() {
  const { t } = useTranslation();
  const router = useRouter();
  const [period, setPeriod] = useState("1m");

  const { data: consumptionData, isLoading, refetch } = useConsumption(period);
  const { data: summaryData, refetch: refetchSummary } = useConsumptionSummary(period);

  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([refetch(), refetchSummary()]);
    setRefreshing(false);
  };

  const utilities = consumptionData?.utilities || [];
  const summaries = summaryData?.summaries || [];

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <Text style={styles.title}>{t("consumption.title")}</Text>

      <TimePeriodPicker selected={period} onSelect={setPeriod} />

      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
          />
        }
      >
        {/* Utility Cards Grid */}
        <View style={styles.grid}>
          {summaries.map((s: any) => (
            <View key={s.utilityType} style={styles.gridItem}>
              <UtilityCard
                utilityType={s.utilityType}
                label={t(UTILITY_LABELS[s.utilityType] || s.utilityType)}
                value={s.currentValue}
                unit={s.unit}
                trend={s.trend}
                onPress={() =>
                  router.push({
                    pathname: "/(tabs)/consumption/[type]",
                    params: { type: s.utilityType },
                  })
                }
              />
            </View>
          ))}
        </View>

        {/* Chart placeholder */}
        {utilities.length > 0 && (
          <Card style={styles.chartCard}>
            <Text style={styles.chartTitle}>{t("consumption.overview")}</Text>
            <View style={styles.chartPlaceholder}>
              {utilities.map((u: any) => {
                const color = utilityColors[u.utilityType] || colors.primary;
                const maxConsumption = Math.max(
                  ...utilities.map((x: any) => x.consumption || 1)
                );
                const barHeight = Math.max(
                  20,
                  (u.consumption / maxConsumption) * 120
                );

                return (
                  <View key={u.utilityType} style={styles.barContainer}>
                    <Text style={[styles.barValue, { color }]}>
                      {u.consumption.toFixed(1)}
                    </Text>
                    <View
                      style={[
                        styles.bar,
                        {
                          height: barHeight,
                          backgroundColor: color,
                        },
                      ]}
                    />
                    <Text style={styles.barLabel}>
                      {t(UTILITY_LABELS[u.utilityType] || u.utilityType).slice(
                        0,
                        4
                      )}
                    </Text>
                  </View>
                );
              })}
            </View>
          </Card>
        )}

        {/* Stats */}
        {summaries.map((s: any) => (
          <Card key={`stats-${s.utilityType}`} style={styles.statsCard}>
            <View style={styles.statsHeader}>
              <Text style={styles.statsTitle}>
                {t(UTILITY_LABELS[s.utilityType] || s.utilityType)}
              </Text>
              <Text
                style={[
                  styles.statsTrend,
                  {
                    color:
                      s.trend > 0
                        ? colors.error
                        : s.trend < 0
                          ? colors.success
                          : colors.textMuted,
                  },
                ]}
              >
                {s.trend > 0 ? "+" : ""}
                {s.trend.toFixed(1)}% {t("consumption.vsLastPeriod")}
              </Text>
            </View>
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>
                  {s.currentValue} {s.unit}
                </Text>
                <Text style={styles.statLabel}>{t("consumption.currentPeriod")}</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>
                  {s.previousValue} {s.unit}
                </Text>
                <Text style={styles.statLabel}>{t("consumption.previousPeriod")}</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>
                  {s.dailyAverage} {s.unit}
                </Text>
                <Text style={styles.statLabel}>{t("consumption.dailyAverage")}</Text>
              </View>
            </View>
          </Card>
        ))}

        {utilities.length === 0 && !isLoading && (
          <Text style={styles.emptyText}>{t("consumption.noReadings")}</Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  title: {
    fontSize: fontSize.xxl,
    fontWeight: "700",
    color: colors.text,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
  },
  scroll: {
    padding: spacing.md,
    paddingBottom: spacing.xxl,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  gridItem: {
    width: "48%",
    flexGrow: 1,
  },
  chartCard: {
    marginBottom: spacing.md,
  },
  chartTitle: {
    fontSize: fontSize.md,
    fontWeight: "600",
    color: colors.text,
    marginBottom: spacing.md,
  },
  chartPlaceholder: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "flex-end",
    height: 160,
    paddingTop: spacing.md,
  },
  barContainer: {
    alignItems: "center",
    gap: spacing.xs,
  },
  barValue: {
    fontSize: fontSize.xs,
    fontWeight: "600",
  },
  bar: {
    width: 40,
    borderRadius: borderRadius.sm,
  },
  barLabel: {
    fontSize: fontSize.xs,
    color: colors.textMuted,
  },
  statsCard: {
    marginBottom: spacing.sm,
  },
  statsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.sm,
  },
  statsTitle: {
    fontSize: fontSize.md,
    fontWeight: "600",
    color: colors.text,
  },
  statsTrend: {
    fontSize: fontSize.xs,
    fontWeight: "600",
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  statItem: {
    alignItems: "center",
  },
  statValue: {
    fontSize: fontSize.sm,
    fontWeight: "600",
    color: colors.text,
    marginBottom: 2,
  },
  statLabel: {
    fontSize: fontSize.xs,
    color: colors.textMuted,
  },
  emptyText: {
    fontSize: fontSize.sm,
    color: colors.textMuted,
    textAlign: "center",
    marginTop: spacing.xxl,
  },
});
