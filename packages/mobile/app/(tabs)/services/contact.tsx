import React from "react";
import { View, Text, TouchableOpacity, Linking, StyleSheet, ScrollView } from "react-native";
import { useTranslation } from "react-i18next";
import { useContacts } from "@/hooks/useContacts";
import { colors, spacing, fontSize, borderRadius } from "@/lib/theme";
import { Card } from "@/components/Card";
import { LoadingScreen } from "@/components/LoadingScreen";
import { ErrorView } from "@/components/ErrorView";

export default function ContactScreen() {
  const { t } = useTranslation();
  const { data, isLoading, error, refetch } = useContacts();

  if (isLoading) return <LoadingScreen />;
  if (error) return <ErrorView onRetry={refetch} />;

  const contacts = data?.contacts || [];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scroll}>
      {contacts.map((contact: any) => (
        <Card key={contact.id} style={styles.card}>
          <View style={styles.header}>
            <View>
              <Text style={styles.name}>{contact.name}</Text>
              <Text style={styles.role}>{contact.role}</Text>
            </View>
            {contact.isPrimary && (
              <View style={styles.primaryBadge}>
                <Text style={styles.primaryText}>{t("contact.primary")}</Text>
              </View>
            )}
          </View>

          <View style={styles.actions}>
            {contact.phone && (
              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => Linking.openURL(`tel:${contact.phone}`)}
              >
                <Text style={styles.actionIcon}>📞</Text>
                <Text style={styles.actionLabel}>{t("contact.call")}</Text>
                <Text style={styles.actionValue}>{contact.phone}</Text>
              </TouchableOpacity>
            )}

            {contact.email && (
              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => Linking.openURL(`mailto:${contact.email}`)}
              >
                <Text style={styles.actionIcon}>✉️</Text>
                <Text style={styles.actionLabel}>{t("contact.email")}</Text>
                <Text style={styles.actionValue}>{contact.email}</Text>
              </TouchableOpacity>
            )}
          </View>
        </Card>
      ))}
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
    alignItems: "flex-start",
    marginBottom: spacing.md,
  },
  name: {
    fontSize: fontSize.lg,
    fontWeight: "600",
    color: colors.text,
  },
  role: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginTop: 2,
  },
  primaryBadge: {
    backgroundColor: colors.accent,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  primaryText: {
    fontSize: fontSize.xs,
    fontWeight: "600",
    color: colors.text,
  },
  actions: {
    gap: spacing.sm,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surfaceLight,
    padding: spacing.sm + 2,
    borderRadius: borderRadius.md,
    gap: spacing.sm,
  },
  actionIcon: {
    fontSize: 18,
  },
  actionLabel: {
    fontSize: fontSize.sm,
    fontWeight: "600",
    color: colors.text,
  },
  actionValue: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    flex: 1,
    textAlign: "right",
  },
});
