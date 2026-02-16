import { getOvervisClient, OvervisRateLimitError, OvervisTimeoutError } from "./client";
import { getCache } from "./cache";
import { transformRealtimeParam, transformReadings } from "./transformers";
import { CACHE_TTL } from "../utils/constants";
import type { MeterCurrentValue, ConsumptionSeries, OvervisDispersedRequest } from "./types";

const cache = getCache();

export class OvervisReadingsService {
  private client = getOvervisClient();

  async getRealtimeValues(paramIds: number[]): Promise<MeterCurrentValue[]> {
    const cacheKey = `rt:${paramIds.sort().join(",")}`;
    const cached = cache.get<MeterCurrentValue[]>(cacheKey);
    if (cached) return cached;

    try {
      const response = await this.client.getRealtimeValues(paramIds);
      const values = response.params.map(transformRealtimeParam);
      cache.set(cacheKey, values, CACHE_TTL.REALTIME, ["realtime"]);
      return values;
    } catch (error) {
      if (error instanceof OvervisRateLimitError || error instanceof OvervisTimeoutError) {
        const stale = cache.get<MeterCurrentValue[]>(cacheKey);
        if (stale) return stale;
      }
      throw error;
    }
  }

  async getReadings(
    paramId: number,
    from: string,
    to: string
  ): Promise<ConsumptionSeries> {
    const cacheKey = `hist:${paramId}:${from}:${to}`;
    const cached = cache.get<ConsumptionSeries>(cacheKey);
    if (cached) return cached;

    try {
      const response = await this.client.getReadings(paramId, from, to);
      const series: ConsumptionSeries = {
        paramId: response.paramId,
        utilityType: "",
        unit: "",
        readings: transformReadings(response.readings),
      };
      cache.set(cacheKey, series, CACHE_TTL.HISTORICAL, ["historical"]);
      return series;
    } catch (error) {
      if (error instanceof OvervisRateLimitError || error instanceof OvervisTimeoutError) {
        const stale = cache.get<ConsumptionSeries>(cacheKey);
        if (stale) return stale;
      }
      throw error;
    }
  }

  async getDispersedReadings(
    request: OvervisDispersedRequest
  ): Promise<Map<number, ConsumptionSeries>> {
    const bodyHash = JSON.stringify(request);
    const cacheKey = `disp:${bodyHash}`;
    const cached = cache.get<Map<number, ConsumptionSeries>>(cacheKey);
    if (cached) return cached;

    try {
      const response = await this.client.getDispersedReadings(request);
      const result = new Map<number, ConsumptionSeries>();

      for (const param of response.params) {
        result.set(param.paramId, {
          paramId: param.paramId,
          utilityType: "",
          unit: "",
          readings: transformReadings(param.readings),
        });
      }

      cache.set(cacheKey, result, CACHE_TTL.DISPERSED, ["dispersed"]);
      return result;
    } catch (error) {
      if (error instanceof OvervisRateLimitError || error instanceof OvervisTimeoutError) {
        const stale = cache.get<Map<number, ConsumptionSeries>>(cacheKey);
        if (stale) return stale;
      }
      throw error;
    }
  }
}

let instance: OvervisReadingsService | null = null;

export function getReadingsService(): OvervisReadingsService {
  if (!instance) {
    instance = new OvervisReadingsService();
  }
  return instance;
}
