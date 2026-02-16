import React from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  RefreshControl,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/providers/AuthProvider";
import { useConsumptionSummary } from "@/hooks/useConsumption";
import { useAnnouncements } from "@/hooks/useAnnouncements";
import { colors, spacing, fontSize, borderRadius } from "@/lib/theme";
import { Card } from "@/components/Card";
import { UtilityCard } from "@/components/UtilityCard";

const UTILITY_LABELS: Record<string, string> = {
  ELECTRICITY: "consumption.electricity",
  HEATING: "consumption.heating",
  WATER_HOT: "consumption.hotWater",
  WATER_COLD: "consumption.coldWater",
};

export default function HomeScreen() {
  const { t } = useTranslation();
  const { profile, apartment } = useAuth();
  const router = useRouter();

  const {
    data: summaryData,
    isLoading: summaryLoading,
    refetch: refetchSummary,
  } = useConsumptionSummary("1m");

  const {
    data: announcementsData,
    isLoading: announcementsLoading,
    refetch: refetchAnnouncements,
  } = useAnnouncements();

  const [refreshing, setRefreshing] = React.useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([refetchSummary(), refetchAnnouncements()]);
    setRefreshing(false);
  };

  const summaries = summaryData?.summaries || [];
  const announcements = (announcementsData?.announcements || []).slice(0, 3);

  return (
    <SafeAreaView style={styles.container}>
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
        {/* Greeting */}
        <Text style={styles.greeting}>
          {t("home.greeting", { name: profile?.firstName || "" })}
        </Text>

        {/* Apartment Card */}
        {apartment && (
          <Card style={styles.apartmentCard}>
            <Text style={styles.apartmentUnit}>
              {t("home.apartment", { unit: apartment.unitNumber })}
            </Text>
            <View style={styles.apartmentDetails}>
              <Text style={styles.apartmentDetail}>
                {t("home.floor", { floor: apartment.floor })}
              </Text>
              <Text style={styles.apartmentDot}>•</Text>
              <Text style={styles.apartmentDetail}>
                {t("home.type", { type: apartment.type })}
              </Text>
              {apartment.area && (
                <>
                  <Text style={styles.apartmentDot}>•</Text>
                  <Text style={styles.apartmentDetail}>
                    {t("home.area", { area: apartment.area })}
                  </Text>
                </>
              )}
            </View>
          </Card>
        )}

        {/* Quick Glance - Utility Cards */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{t("home.quickGlance")}</Text>
        </View>

        <View style={styles.utilityGrid}>
          {summaries.map((s: any) => (
            <View key={s.utilityType} style={styles.utilityGridItem}>
              <UtilityCard
                utilityType={s.utilityType}
                label={t(UTILITY_LABELS[s.utilityType] || s.utilityType)}
                value={s.currentValue}
                unit={s.unit}
                trend={s.trend}
                onPress={() =>
                  router.push({
                    pathname: "/(tabs)/consumption",
                    params: { type: s.utilityType },
                  })
                }
              />
            </View>
          ))}
        </View>

        {/* Recent Announcements */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{t("home.recentAnnouncements")}</Text>
          <TouchableOpacity
            onPress={() => router.push("/(tabs)/services/announcements" as any)}
          >
            <Text style={styles.viewAll}>{t("home.viewAll")}</Text>
          </TouchableOpacity>
        </View>

        {announcements.map((a: any) => (
          <TouchableOpacity
            key={a.id}
            onPress={() =>
              router.push(`/(tabs)/services/announcements/${a.id}` as any)
            }
          >
            <Card style={styles.announcementCard}>
              <View style={styles.announcementHeader}>
                <Text style={styles.announcementCategory}>{a.category}</Text>
                {!a.isRead && <View style={styles.unreadDot} />}
              </View>
              <Text style={styles.announcementTitle} numberOfLines={1}>
                {a.title}
              </Text>
              <Text style={styles.announcementBody} numberOfLines={2}>
                {a.body}
              </Text>
            </Card>
          </TouchableOpacity>
        ))}

        {announcements.length === 0 && !announcementsLoading && (
          <Text style={styles.emptyText}>{t("announcements.noAnnouncements")}</Text>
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
  scroll: {
    padding: spacing.md,
    paddingBottom: spacing.xxl,
  },
  greeting: {
    fontSize: fontSize.xxl,
    fontWeight: "700",
    color: colors.text,
    marginBottom: spacing.md,
    marginTop: spacing.sm,
  },
  apartmentCard: {
    marginBottom: spacing.lg,
    backgroundColor: colors.primary,
  },
  apartmentUnit: {
    fontSize: fontSize.xl,
    fontWeight: "700",
    color: colors.white,
    marginBottom: spacing.xs,
  },
  apartmentDetails: {
    flexDirection: "row",
    alignItems: "center",
  },
  apartmentDetail: {
    fontSize: fontSize.sm,
    color: "rgba(255,255,255,0.85)",
  },
  apartmentDot: {
    color: "rgba(255,255,255,0.5)",
    marginHorizontal: spacing.xs,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.sm,
    marginTop: spacing.md,
  },
  sectionTitle: {
    fontSize: fontSize.lg,
    fontWeight: "600",
    color: colors.text,
  },
  viewAll: {
    fontSize: fontSize.sm,
    color: colors.primary,
    fontWeight: "500",
  },
  utilityGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  utilityGridItem: {
    width: "48%",
    flexGrow: 1,
  },
  announcementCard: {
    marginBottom: spacing.sm,
  },
  announcementHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.xs,
  },
  announcementCategory: {
    fontSize: fontSize.xs,
    color: colors.primary,
    fontWeight: "600",
    textTransform: "uppercase",
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
  },
  announcementTitle: {
    fontSize: fontSize.md,
    fontWeight: "600",
    color: colors.text,
    marginBottom: spacing.xs,
  },
  announcementBody: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  emptyText: {
    fontSize: fontSize.sm,
    color: colors.textMuted,
    textAlign: "center",
    marginTop: spacing.lg,
  },
});
