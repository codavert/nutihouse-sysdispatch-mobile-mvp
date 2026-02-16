import React from "react";
import { View, Text, ScrollView, StyleSheet } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";
import { useAnnouncement } from "@/hooks/useAnnouncements";
import { useAuth } from "@/providers/AuthProvider";
import { colors, spacing, fontSize, borderRadius } from "@/lib/theme";
import { Card } from "@/components/Card";
import { LoadingScreen } from "@/components/LoadingScreen";
import { ErrorView } from "@/components/ErrorView";

export default function AnnouncementDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useTranslation();
  const { profile } = useAuth();
  const { data, isLoading, error, refetch } = useAnnouncement(id);

  const locale = profile?.locale || "en";

  if (isLoading) return <LoadingScreen />;
  if (error) return <ErrorView onRetry={refetch} />;

  const item = data?.announcement;
  if (!item) return <ErrorView message="Announcement not found" />;

  const title = locale === "et" && item.titleEt ? item.titleEt : item.title;
  const body = locale === "et" && item.bodyEt ? item.bodyEt : item.body;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scroll}>
      <View style={styles.meta}>
        <Text style={styles.category}>
          {t(`announcements.categories.${item.category}`)}
        </Text>
        {item.isPinned && (
          <Text style={styles.pinned}>{t("announcements.pinned")}</Text>
        )}
      </View>

      <Text style={styles.title}>{title}</Text>

      <Text style={styles.date}>
        {new Date(item.publishedAt).toLocaleDateString(undefined, {
          weekday: "long",
          year: "numeric",
          month: "long",
          day: "numeric",
        })}
      </Text>

      <Card style={styles.bodyCard}>
        <Text style={styles.body}>{body}</Text>
      </Card>

      {item.expiresAt && (
        <Text style={styles.expires}>
          Expires: {new Date(item.expiresAt).toLocaleDateString()}
        </Text>
      )}
    </ScrollView>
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
  meta: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  category: {
    fontSize: fontSize.xs,
    color: colors.primary,
    fontWeight: "600",
    textTransform: "uppercase",
  },
  pinned: {
    fontSize: fontSize.xs,
    color: colors.warning,
    fontWeight: "600",
  },
  title: {
    fontSize: fontSize.xxl,
    fontWeight: "700",
    color: colors.text,
    marginBottom: spacing.sm,
    lineHeight: 36,
  },
  date: {
    fontSize: fontSize.sm,
    color: colors.textMuted,
    marginBottom: spacing.lg,
  },
  bodyCard: {
    marginBottom: spacing.md,
  },
  body: {
    fontSize: fontSize.md,
    color: colors.text,
    lineHeight: 26,
  },
  expires: {
    fontSize: fontSize.xs,
    color: colors.textMuted,
    textAlign: "center",
  },
});
