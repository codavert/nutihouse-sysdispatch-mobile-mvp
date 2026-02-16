import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { useCreateMaintenance } from "@/hooks/useMaintenance";
import { colors, spacing, fontSize, borderRadius } from "@/lib/theme";

const CATEGORIES = [
  "PLUMBING",
  "ELECTRICAL",
  "HEATING",
  "APPLIANCE",
  "STRUCTURAL",
  "PEST_CONTROL",
  "OTHER",
];

const PRIORITIES = ["LOW", "MEDIUM", "HIGH", "URGENT"];

export default function NewMaintenanceRequest() {
  const { t } = useTranslation();
  const router = useRouter();
  const createMutation = useCreateMaintenance();

  const [category, setCategory] = useState("PLUMBING");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("MEDIUM");

  const handleSubmit = async () => {
    if (!title.trim() || !description.trim()) {
      Alert.alert(t("common.error"), "Please fill in all required fields.");
      return;
    }

    if (description.trim().length < 10) {
      Alert.alert(t("common.error"), "Description must be at least 10 characters.");
      return;
    }

    try {
      await createMutation.mutateAsync({
        category,
        title: title.trim(),
        description: description.trim(),
        priority,
      });
      router.back();
    } catch {
      Alert.alert(t("common.error"), "Failed to submit request.");
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scroll}>
      {/* Category */}
      <Text style={styles.label}>{t("maintenance.category")}</Text>
      <View style={styles.chipGroup}>
        {CATEGORIES.map((cat) => (
          <TouchableOpacity
            key={cat}
            style={[styles.chip, category === cat && styles.chipActive]}
            onPress={() => setCategory(cat)}
          >
            <Text
              style={[
                styles.chipText,
                category === cat && styles.chipTextActive,
              ]}
            >
              {t(`maintenance.categories.${cat}`)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Title */}
      <Text style={styles.label}>{t("maintenance.requestTitle")}</Text>
      <TextInput
        style={styles.input}
        value={title}
        onChangeText={setTitle}
        placeholder="Brief description of the issue"
        placeholderTextColor={colors.textMuted}
        maxLength={200}
      />

      {/* Description */}
      <Text style={styles.label}>{t("maintenance.description")}</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        value={description}
        onChangeText={setDescription}
        placeholder="Provide detailed information about the issue..."
        placeholderTextColor={colors.textMuted}
        multiline
        numberOfLines={5}
        textAlignVertical="top"
        maxLength={2000}
      />

      {/* Priority */}
      <Text style={styles.label}>{t("maintenance.priority")}</Text>
      <View style={styles.chipGroup}>
        {PRIORITIES.map((p) => (
          <TouchableOpacity
            key={p}
            style={[styles.chip, priority === p && styles.chipActive]}
            onPress={() => setPriority(p)}
          >
            <Text
              style={[
                styles.chipText,
                priority === p && styles.chipTextActive,
              ]}
            >
              {t(`maintenance.priorities.${p}`)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Submit */}
      <TouchableOpacity
        style={[styles.submitButton, createMutation.isPending && styles.submitDisabled]}
        onPress={handleSubmit}
        disabled={createMutation.isPending}
      >
        {createMutation.isPending ? (
          <ActivityIndicator color={colors.white} />
        ) : (
          <Text style={styles.submitText}>{t("maintenance.submitRequest")}</Text>
        )}
      </TouchableOpacity>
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
  label: {
    fontSize: fontSize.sm,
    fontWeight: "600",
    color: colors.text,
    marginBottom: spacing.sm,
    marginTop: spacing.md,
  },
  input: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 4,
    fontSize: fontSize.md,
    color: colors.text,
  },
  textArea: {
    minHeight: 120,
    paddingTop: spacing.sm + 4,
  },
  chipGroup: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    backgroundColor: colors.surfaceLight,
    borderWidth: 1,
    borderColor: "transparent",
  },
  chipActive: {
    backgroundColor: colors.primary + "15",
    borderColor: colors.primary,
  },
  chipText: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    fontWeight: "500",
  },
  chipTextActive: {
    color: colors.primary,
    fontWeight: "600",
  },
  submitButton: {
    backgroundColor: colors.primary,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.md,
    alignItems: "center",
    marginTop: spacing.xl,
  },
  submitDisabled: {
    opacity: 0.7,
  },
  submitText: {
    color: colors.white,
    fontSize: fontSize.lg,
    fontWeight: "600",
  },
});
