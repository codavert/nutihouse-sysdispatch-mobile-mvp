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
import { useMaintenanceRequests } from "@/hooks/useMaintenance";
import { colors, spacing, fontSize, borderRadius } from "@/lib/theme";
import { Card } from "@/components/Card";
import { StatusBadge } from "@/components/StatusBadge";
import { LoadingScreen } from "@/components/LoadingScreen";
import { ErrorView } from "@/components/ErrorView";

export default function MaintenanceList() {
  const { t } = useTranslation();
  const router = useRouter();
  const { data, isLoading, error, refetch } = useMaintenanceRequests();
  const [refreshing, setRefreshing] = React.useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  if (isLoading) return <LoadingScreen />;
  if (error) return <ErrorView onRetry={refetch} />;

  const requests = data?.requests || [];

  return (
    <View style={styles.container}>
      <FlatList
        data={requests}
        keyExtractor={(item: any) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
          />
        }
        ListHeaderComponent={
          <TouchableOpacity
            style={styles.newButton}
            onPress={() => router.push("/(tabs)/services/maintenance/new" as any)}
          >
            <Text style={styles.newButtonText}>+ {t("maintenance.newRequest")}</Text>
          </TouchableOpacity>
        }
        ListEmptyComponent={
          <Text style={styles.emptyText}>{t("maintenance.noRequests")}</Text>
        }
        renderItem={({ item }: any) => (
          <TouchableOpacity
            onPress={() =>
              router.push(`/(tabs)/services/maintenance/${item.id}` as any)
            }
          >
            <Card style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.category}>
                  {t(`maintenance.categories.${item.category}`)}
                </Text>
                <StatusBadge
                  status={item.status}
                  label={t(`maintenance.statuses.${item.status}`)}
                />
              </View>
              <Text style={styles.title} numberOfLines={1}>
                {item.title}
              </Text>
              <Text style={styles.description} numberOfLines={2}>
                {item.description}
              </Text>
              <View style={styles.cardFooter}>
                <Text style={styles.priority}>
                  {t(`maintenance.priorities.${item.priority}`)}
                </Text>
                <Text style={styles.date}>
                  {new Date(item.createdAt).toLocaleDateString()}
                </Text>
              </View>
            </Card>
          </TouchableOpacity>
        )}
      />
    </View>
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
  newButton: {
    backgroundColor: colors.primary,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.sm + 4,
    alignItems: "center",
    marginBottom: spacing.md,
  },
  newButtonText: {
    color: colors.white,
    fontSize: fontSize.md,
    fontWeight: "600",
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
  category: {
    fontSize: fontSize.xs,
    color: colors.primary,
    fontWeight: "600",
    textTransform: "uppercase",
  },
  title: {
    fontSize: fontSize.md,
    fontWeight: "600",
    color: colors.text,
    marginBottom: spacing.xs,
  },
  description: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    lineHeight: 20,
    marginBottom: spacing.sm,
  },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  priority: {
    fontSize: fontSize.xs,
    color: colors.textMuted,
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
