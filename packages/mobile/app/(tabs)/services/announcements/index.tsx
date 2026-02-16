import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  RefreshControl,
} from "react-native";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { useAnnouncements } from "@/hooks/useAnnouncements";
import { useAuth } from "@/providers/AuthProvider";
import { colors, spacing, fontSize, borderRadius } from "@/lib/theme";
import { Card } from "@/components/Card";
import { LoadingScreen } from "@/components/LoadingScreen";
import { ErrorView } from "@/components/ErrorView";

export default function AnnouncementsList() {
  const { t } = useTranslation();
  const { profile } = useAuth();
  const router = useRouter();
  const { data, isLoading, error, refetch } = useAnnouncements();
  const [refreshing, setRefreshing] = React.useState(false);

  const locale = profile?.locale || "en";

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  if (isLoading) return <LoadingScreen />;
  if (error) return <ErrorView onRetry={refetch} />;

  const announcements = data?.announcements || [];

  return (
    <FlatList
      style={styles.container}
      contentContainerStyle={styles.list}
      data={announcements}
      keyExtractor={(item: any) => item.id}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={colors.primary}
        />
      }
      ListEmptyComponent={
        <Text style={styles.emptyText}>{t("announcements.noAnnouncements")}</Text>
      }
      renderItem={({ item }: any) => {
        const title =
          locale === "et" && item.titleEt ? item.titleEt : item.title;
        const body = locale === "et" && item.bodyEt ? item.bodyEt : item.body;

        return (
          <TouchableOpacity
            onPress={() =>
              router.push(
                `/(tabs)/services/announcements/${item.id}` as any
              )
            }
          >
            <Card style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={styles.headerLeft}>
                  <Text style={styles.category}>
                    {t(`announcements.categories.${item.category}`)}
                  </Text>
                  {item.isPinned && (
                    <Text style={styles.pinned}>{t("announcements.pinned")}</Text>
                  )}
                </View>
                {!item.isRead && <View style={styles.unreadDot} />}
              </View>
              <Text style={styles.title} numberOfLines={2}>
                {title}
              </Text>
              <Text style={styles.body} numberOfLines={3}>
                {body}
              </Text>
              <Text style={styles.date}>
                {new Date(item.publishedAt).toLocaleDateString()}
              </Text>
            </Card>
          </TouchableOpacity>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  list: {
    padding: spacing.md,
    paddingBottom: spacing.xxl,
  },
  card: {
    marginBottom: spacing.sm,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.sm,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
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
  unreadDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.primary,
  },
  title: {
    fontSize: fontSize.md,
    fontWeight: "600",
    color: colors.text,
    marginBottom: spacing.xs,
  },
  body: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    lineHeight: 20,
    marginBottom: spacing.sm,
  },
  date: {
    fontSize: fontSize.xs,
    color: colors.textMuted,
  },
  emptyText: {
    fontSize: fontSize.md,
    color: colors.textMuted,
    textAlign: "center",
    marginTop: spacing.xxl,
  },
});
