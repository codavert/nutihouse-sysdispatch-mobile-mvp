import type { OvervisRealtimeParam, OvervisReading, MeterReading, MeterCurrentValue } from "./types";

export function transformRealtimeParam(param: OvervisRealtimeParam): MeterCurrentValue {
  return {
    paramId: param.paramId,
    value: param.value,
    timestamp: new Date(param.timestamp),
    quality: param.quality,
  };
}

export function transformReadings(readings: OvervisReading[]): MeterReading[] {
  return readings.map((r) => ({
    timestamp: new Date(r.timestamp),
    value: r.value,
  }));
}

export function calculateConsumption(readings: MeterReading[]): number {
  if (readings.length < 2) return 0;
  const sorted = [...readings].sort(
    (a, b) => a.timestamp.getTime() - b.timestamp.getTime()
  );
  const first = sorted[0].value;
  const last = sorted[sorted.length - 1].value;
  return Math.max(0, last - first);
}

export function calculateDailyAverage(readings: MeterReading[]): number {
  if (readings.length < 2) return 0;
  const sorted = [...readings].sort(
    (a, b) => a.timestamp.getTime() - b.timestamp.getTime()
  );
  const totalConsumption = sorted[sorted.length - 1].value - sorted[0].value;
  const daysDiff =
    (sorted[sorted.length - 1].timestamp.getTime() - sorted[0].timestamp.getTime()) /
    (1000 * 60 * 60 * 24);
  if (daysDiff === 0) return 0;
  return Math.max(0, totalConsumption / daysDiff);
}

export function findPeakDay(readings: MeterReading[]): { date: Date; value: number } | null {
  if (readings.length < 2) return null;
  const sorted = [...readings].sort(
    (a, b) => a.timestamp.getTime() - b.timestamp.getTime()
  );

  let peakDay: { date: Date; value: number } | null = null;
  for (let i = 1; i < sorted.length; i++) {
    const diff = sorted[i].value - sorted[i - 1].value;
    if (!peakDay || diff > peakDay.value) {
      peakDay = { date: sorted[i].timestamp, value: Math.max(0, diff) };
    }
  }
  return peakDay;
}
