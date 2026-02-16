// ─── Overvis API Types ──────────────────────────────────────────────────────

export interface OvervisAuthResponse {
  token: string;
  expires?: string;
}

export interface OvervisRealtimeParam {
  paramId: number;
  value: number | null;
  quality: string;
  timestamp: string;
}

export interface OvervisRealtimeResponse {
  params: OvervisRealtimeParam[];
}

export interface OvervisLastReading {
  paramId: number;
  value: number | null;
  timestamp: string;
}

export interface OvervisReading {
  timestamp: string;
  value: number;
}

export type OvervisRawReadingsResponse = Array<[string, number]>;

export interface OvervisReadingsResponse {
  paramId: number;
  readings: OvervisReading[];
}

export interface OvervisDispersedRequest {
  paramIds: number[];
  dateFrom: string;
  dateTo: string;
  pointsLimit?: number;
}

export interface OvervisDispersedResponse {
  params: {
    paramId: number;
    readings: OvervisReading[];
  }[];
}

// ─── App-level Types ────────────────────────────────────────────────────────

export interface MeterReading {
  timestamp: Date;
  value: number;
}

export interface MeterCurrentValue {
  paramId: number;
  value: number | null;
  timestamp: Date;
  quality: string;
}

export interface ConsumptionSeries {
  paramId: number;
  utilityType: string;
  unit: string;
  readings: MeterReading[];
}
