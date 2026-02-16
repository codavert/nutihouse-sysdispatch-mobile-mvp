import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/providers/AuthProvider";
import * as api from "@/lib/api";
import { colors, spacing, fontSize, borderRadius } from "@/lib/theme";
import { Card } from "@/components/Card";

export default function ProfileScreen() {
  const { t, i18n } = useTranslation();
  const { user, profile, apartment, signOut, refreshProfile } = useAuth();
  const router = useRouter();

  const handleLanguageSwitch = async (locale: string) => {
    try {
      await api.updateMe({ locale });
      i18n.changeLanguage(locale);
      await refreshProfile();
    } catch {
      Alert.alert(t("common.error"), "Failed to update language.");
    }
  };

  const handleSignOut = () => {
    Alert.alert(t("auth.signOut"), t("auth.signOutConfirm"), [
      { text: t("common.cancel"), style: "cancel" },
      {
        text: t("auth.signOut"),
        style: "destructive",
        onPress: async () => {
          await signOut();
          router.replace("/(auth)/login");
        },
      },
    ]);
  };

  const currentLocale = profile?.locale || i18n.language;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>{t("profile.title")}</Text>

        {/* Personal Info */}
        <Card style={styles.card}>
          <Text style={styles.sectionTitle}>{t("profile.personalInfo")}</Text>

          <View style={styles.field}>
            <Text style={styles.fieldLabel}>{t("profile.firstName")}</Text>
            <Text style={styles.fieldValue}>{profile?.firstName}</Text>
          </View>

          <View style={styles.field}>
            <Text style={styles.fieldLabel}>{t("profile.lastName")}</Text>
            <Text style={styles.fieldValue}>{profile?.lastName}</Text>
          </View>

          <View style={styles.field}>
            <Text style={styles.fieldLabel}>{t("profile.email")}</Text>
            <Text style={styles.fieldValue}>{user?.email}</Text>
          </View>

          <View style={styles.field}>
            <Text style={styles.fieldLabel}>{t("profile.phone")}</Text>
            <Text style={styles.fieldValue}>{profile?.phone || "—"}</Text>
          </View>
        </Card>

        {/* Apartment */}
        {apartment && (
          <Card style={styles.card}>
            <Text style={styles.sectionTitle}>{t("profile.apartment")}</Text>

            <View style={styles.field}>
              <Text style={styles.fieldLabel}>Unit</Text>
              <Text style={styles.fieldValue}>{apartment.unitNumber}</Text>
            </View>

            <View style={styles.field}>
              <Text style={styles.fieldLabel}>Floor</Text>
              <Text style={styles.fieldValue}>{apartment.floor}</Text>
            </View>

            <View style={styles.field}>
              <Text style={styles.fieldLabel}>Type</Text>
              <Text style={styles.fieldValue}>{apartment.type}</Text>
            </View>

            {apartment.area && (
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Area</Text>
                <Text style={styles.fieldValue}>{apartment.area} m²</Text>
              </View>
            )}
          </Card>
        )}

        {/* Language */}
        <Card style={styles.card}>
          <Text style={styles.sectionTitle}>{t("profile.language")}</Text>
          <View style={styles.languageRow}>
            <TouchableOpacity
              style={[
                styles.langButton,
                currentLocale === "en" && styles.langButtonActive,
              ]}
              onPress={() => handleLanguageSwitch("en")}
            >
              <Text
                style={[
                  styles.langText,
                  currentLocale === "en" && styles.langTextActive,
                ]}
              >
                English
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.langButton,
                currentLocale === "et" && styles.langButtonActive,
              ]}
              onPress={() => handleLanguageSwitch("et")}
            >
              <Text
                style={[
                  styles.langText,
                  currentLocale === "et" && styles.langTextActive,
                ]}
              >
                Eesti
              </Text>
            </TouchableOpacity>
          </View>
        </Card>

        {/* Sign Out */}
        <TouchableOpacity style={styles.signOutButton} onPress={handleSignOut}>
          <Text style={styles.signOutText}>{t("auth.signOut")}</Text>
        </TouchableOpacity>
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
  title: {
    fontSize: fontSize.xxl,
    fontWeight: "700",
    color: colors.text,
    marginBottom: spacing.lg,
    marginTop: spacing.sm,
  },
  card: {
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: fontSize.md,
    fontWeight: "600",
    color: colors.text,
    marginBottom: spacing.md,
  },
  field: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.surfaceLight,
  },
  fieldLabel: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  fieldValue: {
    fontSize: fontSize.sm,
    fontWeight: "500",
    color: colors.text,
  },
  languageRow: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  langButton: {
    flex: 1,
    paddingVertical: spacing.sm + 4,
    borderRadius: borderRadius.md,
    backgroundColor: colors.surfaceLight,
    alignItems: "center",
    borderWidth: 2,
    borderColor: "transparent",
  },
  langButtonActive: {
    backgroundColor: colors.primary + "15",
    borderColor: colors.primary,
  },
  langText: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
    fontWeight: "500",
  },
  langTextActive: {
    color: colors.primary,
    fontWeight: "600",
  },
  signOutButton: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: colors.error,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.sm + 4,
    alignItems: "center",
    marginTop: spacing.md,
  },
  signOutText: {
    color: colors.error,
    fontSize: fontSize.md,
    fontWeight: "600",
  },
});
