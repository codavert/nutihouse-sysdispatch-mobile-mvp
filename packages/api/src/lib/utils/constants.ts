export const UTILITY_TYPES = ["ELECTRICITY", "HEATING", "WATER_HOT", "WATER_COLD"] as const;
export type UtilityType = (typeof UTILITY_TYPES)[number];

export const UTILITY_COLORS: Record<UtilityType, string> = {
  ELECTRICITY: "#DCAF64",
  HEATING: "#C89169",
  WATER_HOT: "#C37864",
  WATER_COLD: "#6496B4",
};

export const UTILITY_UNITS: Record<UtilityType, string> = {
  ELECTRICITY: "kWh",
  HEATING: "Gcal",
  WATER_HOT: "m³",
  WATER_COLD: "m³",
};

export const UTILITY_LABELS: Record<UtilityType, { en: string; et: string }> = {
  ELECTRICITY: { en: "Electricity", et: "Elekter" },
  HEATING: { en: "Heating", et: "Küte" },
  WATER_HOT: { en: "Hot Water", et: "Soe vesi" },
  WATER_COLD: { en: "Cold Water", et: "Külm vesi" },
};

export const ROLES = ["TENANT", "ADMIN"] as const;
export type Role = (typeof ROLES)[number];

export const CACHE_TTL = {
  REALTIME: 60,
  LAST_READINGS: 120,
  HISTORICAL: 1800,
  DISPERSED: 900,
} as const;

export const TIME_PERIODS = ["1d", "1w", "1m", "3m", "6m", "1y", "2y", "5y"] as const;
export type TimePeriod = (typeof TIME_PERIODS)[number];
