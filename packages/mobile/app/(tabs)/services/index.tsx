import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { useMaintenanceRequests } from "@/hooks/useMaintenance";
import { useUnreadCount } from "@/hooks/useAnnouncements";
import { colors, spacing, fontSize, borderRadius } from "@/lib/theme";
import { Card } from "@/components/Card";
import { Badge } from "@/components/Badge";

export default function ServicesHub() {
  const { t } = useTranslation();
  const router = useRouter();

  const { data: maintenanceData } = useMaintenanceRequests();
  const { data: unreadData } = useUnreadCount();

  const activeCount = (maintenanceData?.requests || []).filter(
    (r: any) => r.status === "PENDING" || r.status === "IN_PROGRESS"
  ).length;
  const unreadCount = unreadData?.count || 0;

  const services = [
    {
      key: "contact",
      icon: "📞",
      title: t("services.contact"),
      subtitle: t("contact.title"),
      route: "/(tabs)/services/contact",
      badge: 0,
    },
    {
      key: "maintenance",
      icon: "🔧",
      title: t("services.maintenance"),
      subtitle: activeCount > 0 ? t("services.activeRequests", { count: activeCount }) : "",
      route: "/(tabs)/services/maintenance",
      badge: activeCount,
    },
    {
      key: "announcements",
      icon: "📢",
      title: t("services.announcements"),
      subtitle: unreadCount > 0 ? t("services.unreadAnnouncements", { count: unreadCount }) : "",
      route: "/(tabs)/services/announcements",
      badge: unreadCount,
    },
  ];

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <Text style={styles.title}>{t("services.title")}</Text>

      <View style={styles.grid}>
        {services.map((service) => (
          <TouchableOpacity
            key={service.key}
            style={styles.cardWrapper}
            onPress={() => router.push(service.route as any)}
            activeOpacity={0.7}
          >
            <Card style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardIcon}>{service.icon}</Text>
                {service.badge > 0 && (
                  <Badge count={service.badge} size="md" />
                )}
              </View>
              <Text style={styles.cardTitle}>{service.title}</Text>
              {service.subtitle ? (
                <Text style={styles.cardSubtitle}>{service.subtitle}</Text>
              ) : null}
            </Card>
          </TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: spacing.md,
  },
  title: {
    fontSize: fontSize.xxl,
    fontWeight: "700",
    color: colors.text,
    marginBottom: spacing.lg,
    marginTop: spacing.sm,
  },
  grid: {
    gap: spacing.md,
  },
  cardWrapper: {
    width: "100%",
  },
  card: {
    paddingVertical: spacing.lg,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.sm,
  },
  cardIcon: {
    fontSize: 32,
  },
  cardTitle: {
    fontSize: fontSize.lg,
    fontWeight: "600",
    color: colors.text,
    marginBottom: spacing.xs,
  },
  cardSubtitle: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
});
