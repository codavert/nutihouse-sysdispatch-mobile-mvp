export const colors = {
  primary: "#AB7148",
  primaryLight: "#C49A7A",
  background: "#FAF7F2",
  surface: "#E3DED6",
  surfaceLight: "#EDE9E3",
  accent: "#E3EBD9",
  text: "#2B2B2B",
  textSecondary: "#6B6B6B",
  textMuted: "#999999",
  white: "#FFFFFF",
  border: "#D4CFC7",
  error: "#C34848",
  success: "#4A9B5A",
  warning: "#D4A843",

  electricity: "#DCAF64",
  heating: "#C89169",
  waterHot: "#C37864",
  waterCold: "#6496B4",
} as const;

export const utilityColors: Record<string, string> = {
  ELECTRICITY: colors.electricity,
  HEATING: colors.heating,
  WATER_HOT: colors.waterHot,
  WATER_COLD: colors.waterCold,
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const borderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
} as const;

export const fontSize = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 22,
  xxl: 28,
  xxxl: 34,
} as const;

export const fontWeight = {
  regular: "400" as const,
  medium: "500" as const,
  semibold: "600" as const,
  bold: "700" as const,
};
