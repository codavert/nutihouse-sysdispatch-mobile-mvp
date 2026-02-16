import { getReadingsService } from "../overvis/readings";
import { calculateConsumption, calculateDailyAverage, findPeakDay } from "../overvis/transformers";
import type { TimePeriod } from "../utils/constants";
import { UTILITY_UNITS } from "../utils/constants";
import type { MeterReading } from "../overvis/types";
import {
  subDays,
  subWeeks,
  subMonths,
  subYears,
  format,
  addDays,
  differenceInDays,
} from "date-fns";

const readingsService = getReadingsService();

// Electricity is fetched live from Overvis
const ELECTRICITY_PARAM_ID = 2728528;

// Mock config for utilities not yet connected to Overvis
const MOCK_CONFIG = {
  HEATING: { unit: "Gcal", dailyRate: 0.033, baseValue: 12.5 },
  WATER_HOT: { unit: "m³", dailyRate: 0.08, baseValue: 145.0 },
  WATER_COLD: { unit: "m³", dailyRate: 0.17, baseValue: 320.0 },
} as const;

function getDateRange(period: TimePeriod): { from: string; to: string; prevFrom: string } {
  const now = new Date();
  const to = format(now, "yyyy-MM-dd'T'HH:mm:ss");

  let fromDate: Date;
  let prevFromDate: Date;

  switch (period) {
    case "1d":
      fromDate = subDays(now, 1);
      prevFromDate = subDays(now, 2);
      break;
    case "1w":
      fromDate = subWeeks(now, 1);
      prevFromDate = subWeeks(now, 2);
      break;
    case "1m":
      fromDate = subMonths(now, 1);
      prevFromDate = subMonths(now, 2);
      break;
    case "3m":
      fromDate = subMonths(now, 3);
      prevFromDate = subMonths(now, 6);
      break;
    case "6m":
      fromDate = subMonths(now, 6);
      prevFromDate = subYears(now, 1);
      break;
    case "1y":
      fromDate = subYears(now, 1);
      prevFromDate = subYears(now, 2);
      break;
    case "2y":
      fromDate = subYears(now, 2);
      prevFromDate = subYears(now, 4);
      break;
    case "5y":
      fromDate = subYears(now, 5);
      prevFromDate = subYears(now, 10);
      break;
  }

  return {
    from: format(fromDate!, "yyyy-MM-dd'T'HH:mm:ss"),
    to,
    prevFrom: format(prevFromDate!, "yyyy-MM-dd'T'HH:mm:ss"),
  };
}

/**
 * Generate deterministic synthetic daily meter readings for a time range.
 * The seed is derived from the utility type so values are stable across requests.
 */
function generateMockReadings(
  utilityType: keyof typeof MOCK_CONFIG,
  from: string,
  to: string
): MeterReading[] {
  const config = MOCK_CONFIG[utilityType];
  const fromDate = new Date(from);
  const toDate = new Date(to);
  const days = Math.max(1, differenceInDays(toDate, fromDate));

  // Start value so that the final reading lands near baseValue
  let value = config.baseValue - days * config.dailyRate;

  // Deterministic "noise" seeded by utility type
  const seed = utilityType.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0);
  const noise = (i: number) => {
    const x = Math.sin(seed + i) * 10000;
    return x - Math.floor(x); // 0..1
  };

  const readings: MeterReading[] = [];
  for (let i = 0; i <= days; i++) {
    const date = addDays(fromDate, i);
    if (date > toDate) break;
    if (i > 0) {
      // Daily increment ± 25 % of the base daily rate
      value += config.dailyRate * (0.75 + noise(i) * 0.5);
    }
    readings.push({ timestamp: date, value: Math.round(value * 1000) / 1000 });
  }

  return readings;
}

export async function getConsumptionData(_apartmentId: string, period: TimePeriod) {
  const { from, to } = getDateRange(period);

  // Electricity — live Overvis data
  const electricityResult = await (async () => {
    try {
      const series = await readingsService.getReadings(ELECTRICITY_PARAM_ID, from, to);
      return {
        utilityType: "ELECTRICITY",
        unit: UTILITY_UNITS.ELECTRICITY,
        paramId: ELECTRICITY_PARAM_ID,
        meterSerial: null,
        consumption: calculateConsumption(series.readings),
        readings: series.readings.map((r) => ({
          timestamp: r.timestamp.toISOString(),
          value: r.value,
        })),
      };
    } catch {
      return {
        utilityType: "ELECTRICITY",
        unit: UTILITY_UNITS.ELECTRICITY,
        paramId: ELECTRICITY_PARAM_ID,
        meterSerial: null,
        consumption: 0,
        readings: [],
        error: "Failed to fetch readings",
      };
    }
  })();

  // Heat / water — mock data
  const mockResults = (["HEATING", "WATER_HOT", "WATER_COLD"] as const).map((type) => {
    const config = MOCK_CONFIG[type];
    const readings = generateMockReadings(type, from, to);
    return {
      utilityType: type,
      unit: config.unit,
      paramId: null,
      meterSerial: null,
      consumption: calculateConsumption(readings),
      readings: readings.map((r) => ({
        timestamp: r.timestamp.toISOString(),
        value: r.value,
      })),
    };
  });

  return [electricityResult, ...mockResults];
}

export async function getConsumptionSummary(_apartmentId: string, period: TimePeriod) {
  const { from, to, prevFrom } = getDateRange(period);
  const prevTo = from;

  // Electricity — live Overvis data
  const electricitySummary = await (async () => {
    try {
      const [current, previous] = await Promise.all([
        readingsService.getReadings(ELECTRICITY_PARAM_ID, from, to),
        readingsService.getReadings(ELECTRICITY_PARAM_ID, prevFrom, prevTo),
      ]);
      const currentConsumption = calculateConsumption(current.readings);
      const previousConsumption = calculateConsumption(previous.readings);
      const trend =
        previousConsumption > 0
          ? ((currentConsumption - previousConsumption) / previousConsumption) * 100
          : 0;
      return {
        utilityType: "ELECTRICITY",
        unit: UTILITY_UNITS.ELECTRICITY,
        currentValue: Math.round(currentConsumption * 100) / 100,
        previousValue: Math.round(previousConsumption * 100) / 100,
        dailyAverage: Math.round(calculateDailyAverage(current.readings) * 100) / 100,
        peakDay: findPeakDay(current.readings),
        trend: Math.round(trend * 10) / 10,
      };
    } catch {
      return {
        utilityType: "ELECTRICITY",
        unit: UTILITY_UNITS.ELECTRICITY,
        currentValue: 0,
        previousValue: 0,
        dailyAverage: 0,
        peakDay: null,
        trend: 0,
        error: "Failed to fetch readings",
      };
    }
  })();

  // Heat / water — mock summaries
  const mockSummaries = (["HEATING", "WATER_HOT", "WATER_COLD"] as const).map((type) => {
    const config = MOCK_CONFIG[type];
    const currentReadings = generateMockReadings(type, from, to);
    const previousReadings = generateMockReadings(type, prevFrom, prevTo);
    const currentConsumption = calculateConsumption(currentReadings);
    const previousConsumption = calculateConsumption(previousReadings);
    const trend =
      previousConsumption > 0
        ? ((currentConsumption - previousConsumption) / previousConsumption) * 100
        : 0;
    return {
      utilityType: type,
      unit: config.unit,
      currentValue: Math.round(currentConsumption * 100) / 100,
      previousValue: Math.round(previousConsumption * 100) / 100,
      dailyAverage: Math.round(calculateDailyAverage(currentReadings) * 100) / 100,
      peakDay: findPeakDay(currentReadings),
      trend: Math.round(trend * 10) / 10,
    };
  });

  return [electricitySummary, ...mockSummaries];
}

export async function getRealtimeValues(_apartmentId: string) {
  // Electricity — live Overvis realtime
  const electricityRealtime = await (async () => {
    try {
      const values = await readingsService.getRealtimeValues([ELECTRICITY_PARAM_ID]);
      const val = values[0];
      return {
        utilityType: "ELECTRICITY",
        unit: UTILITY_UNITS.ELECTRICITY,
        paramId: ELECTRICITY_PARAM_ID,
        value: val?.value ?? null,
        timestamp: val?.timestamp?.toISOString() ?? null,
        quality: val?.quality ?? "unknown",
      };
    } catch {
      return {
        utilityType: "ELECTRICITY",
        unit: UTILITY_UNITS.ELECTRICITY,
        paramId: ELECTRICITY_PARAM_ID,
        value: null,
        timestamp: null,
        quality: "error",
      };
    }
  })();

  // Heat / water — mock realtime (current meter reading)
  const now = new Date();
  const mockRealtime = (["HEATING", "WATER_HOT", "WATER_COLD"] as const).map((type) => {
    const config = MOCK_CONFIG[type];
    return {
      utilityType: type,
      unit: config.unit,
      paramId: null,
      value: config.baseValue,
      timestamp: now.toISOString(),
      quality: "mock",
    };
  });

  return [electricityRealtime, ...mockRealtime];
}
