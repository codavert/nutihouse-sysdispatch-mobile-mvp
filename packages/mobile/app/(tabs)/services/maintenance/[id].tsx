import React from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { useMaintenanceRequest, useCancelMaintenance } from "@/hooks/useMaintenance";
import { colors, spacing, fontSize, borderRadius } from "@/lib/theme";
import { Card } from "@/components/Card";
import { StatusBadge } from "@/components/StatusBadge";
import { LoadingScreen } from "@/components/LoadingScreen";
import { ErrorView } from "@/components/ErrorView";

const STATUS_TIMELINE = ["PENDING", "IN_PROGRESS", "COMPLETED"];

export default function MaintenanceDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useTranslation();
  const router = useRouter();
  const { data, isLoading, error, refetch } = useMaintenanceRequest(id);
  const cancelMutation = useCancelMaintenance();

  if (isLoading) return <LoadingScreen />;
  if (error) return <ErrorView onRetry={refetch} />;

  const request = data?.request;
  if (!request) return <ErrorView message="Request not found" />;

  const handleCancel = () => {
    Alert.alert(
      t("maintenance.cancelRequest"),
      t("auth.signOutConfirm"),
      [
        { text: t("common.cancel"), style: "cancel" },
        {
          text: t("maintenance.cancelRequest"),
          style: "destructive",
          onPress: async () => {
            try {
              await cancelMutation.mutateAsync(id);
              router.back();
            } catch {
              Alert.alert(t("common.error"), "Failed to cancel request.");
            }
          },
        },
      ]
    );
  };

  const currentStatusIndex = STATUS_TIMELINE.indexOf(request.status);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scroll}>
      <Card style={styles.card}>
        <View style={styles.header}>
          <Text style={styles.category}>
            {t(`maintenance.categories.${request.category}`)}
          </Text>
          <StatusBadge
            status={request.status}
            label={t(`maintenance.statuses.${request.status}`)}
          />
        </View>

        <Text style={styles.title}>{request.title}</Text>
        <Text style={styles.description}>{request.description}</Text>

        <View style={styles.meta}>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>{t("maintenance.priority")}</Text>
            <Text style={styles.metaValue}>
              {t(`maintenance.priorities.${request.priority}`)}
            </Text>
          </View>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>Created</Text>
            <Text style={styles.metaValue}>
              {new Date(request.createdAt).toLocaleDateString()}
            </Text>
          </View>
        </View>
      </Card>

      {/* Status Timeline */}
      <Card style={styles.card}>
        <Text style={styles.sectionTitle}>{t("maintenance.status")}</Text>
        <View style={styles.timeline}>
          {STATUS_TIMELINE.map((status, idx) => {
            const isActive = idx <= currentStatusIndex && request.status !== "CANCELLED";
            const isCurrent = status === request.status;

            return (
              <View key={status} style={styles.timelineItem}>
                <View style={styles.timelineLeft}>
                  <View
                    style={[
                      styles.timelineDot,
                      isActive && styles.timelineDotActive,
                      isCurrent && styles.timelineDotCurrent,
                    ]}
                  />
                  {idx < STATUS_TIMELINE.length - 1 && (
                    <View
                      style={[
                        styles.timelineLine,
                        isActive && styles.timelineLineActive,
                      ]}
                    />
                  )}
                </View>
                <Text
                  style={[
                    styles.timelineLabel,
                    isActive && styles.timelineLabelActive,
                    isCurrent && styles.timelineLabelCurrent,
                  ]}
                >
                  {t(`maintenance.statuses.${status}`)}
                </Text>
              </View>
            );
          })}
        </View>
      </Card>

      {/* Admin Notes */}
      {request.adminNotes && (
        <Card style={styles.card}>
          <Text style={styles.sectionTitle}>{t("maintenance.adminNotes")}</Text>
          <Text style={styles.adminNotes}>{request.adminNotes}</Text>
        </Card>
      )}

      {/* Cancel Button */}
      {request.status === "PENDING" && (
        <TouchableOpacity style={styles.cancelButton} onPress={handleCancel}>
          <Text style={styles.cancelButtonText}>
            {t("maintenance.cancelRequest")}
          </Text>
        </TouchableOpacity>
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
  card: {
    marginBottom: spacing.md,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  category: {
    fontSize: fontSize.xs,
    color: colors.primary,
    fontWeight: "600",
    textTransform: "uppercase",
  },
  title: {
    fontSize: fontSize.xl,
    fontWeight: "700",
    color: colors.text,
    marginBottom: spacing.sm,
  },
  description: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
    lineHeight: 24,
    marginBottom: spacing.md,
  },
  meta: {
    flexDirection: "row",
    gap: spacing.lg,
  },
  metaItem: {},
  metaLabel: {
    fontSize: fontSize.xs,
    color: colors.textMuted,
    marginBottom: 2,
  },
  metaValue: {
    fontSize: fontSize.sm,
    fontWeight: "600",
    color: colors.text,
  },
  sectionTitle: {
    fontSize: fontSize.md,
    fontWeight: "600",
    color: colors.text,
    marginBottom: spacing.md,
  },
  timeline: {
    gap: 0,
  },
  timelineItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    minHeight: 44,
  },
  timelineLeft: {
    alignItems: "center",
    width: 24,
    marginRight: spacing.sm,
  },
  timelineDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.border,
  },
  timelineDotActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  timelineDotCurrent: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 3,
  },
  timelineLine: {
    width: 2,
    flex: 1,
    backgroundColor: colors.border,
    minHeight: 20,
  },
  timelineLineActive: {
    backgroundColor: colors.primary,
  },
  timelineLabel: {
    fontSize: fontSize.sm,
    color: colors.textMuted,
    paddingTop: 0,
  },
  timelineLabelActive: {
    color: colors.text,
  },
  timelineLabelCurrent: {
    fontWeight: "600",
    color: colors.primary,
  },
  adminNotes: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
    lineHeight: 22,
    fontStyle: "italic",
  },
  cancelButton: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: colors.error,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.sm + 4,
    alignItems: "center",
    marginTop: spacing.md,
  },
  cancelButtonText: {
    color: colors.error,
    fontSize: fontSize.md,
    fontWeight: "600",
  },
});
