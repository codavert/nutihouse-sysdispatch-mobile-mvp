import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { colors, fontSize } from "@/lib/theme";

interface Props {
  count: number;
  size?: "sm" | "md";
}

export function Badge({ count, size = "sm" }: Props) {
  if (count <= 0) return null;

  const isSmall = size === "sm";

  return (
    <View
      style={[
        styles.badge,
        {
          minWidth: isSmall ? 18 : 22,
          height: isSmall ? 18 : 22,
          borderRadius: isSmall ? 9 : 11,
        },
      ]}
    >
      <Text
        style={[
          styles.text,
          { fontSize: isSmall ? 10 : fontSize.xs },
        ]}
      >
        {count > 99 ? "99+" : count}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    backgroundColor: colors.error,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 4,
  },
  text: {
    color: colors.white,
    fontWeight: "700",
  },
});
