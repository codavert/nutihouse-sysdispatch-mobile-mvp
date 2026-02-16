import type {
  OvervisAuthResponse,
  OvervisRealtimeResponse,
  OvervisReadingsResponse,
  OvervisDispersedRequest,
  OvervisDispersedResponse,
  OvervisLastReading,
  OvervisRawReadingsResponse,
} from "./types";

export class OvervisAuthError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "OvervisAuthError";
  }
}

export class OvervisRateLimitError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "OvervisRateLimitError";
  }
}

export class OvervisTimeoutError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "OvervisTimeoutError";
  }
}

class OvervisClient {
  private baseUrl: string;
  private apiKey: string;
  private apiPassword: string;
  private token: string | null = null;
  private tokenExpiresAt: number = 0;
  private authPromise: Promise<string> | null = null;

  constructor() {
    this.baseUrl = process.env.OVERVIS_API_URL || "https://overvis.com/api/v1";
    this.apiKey = process.env.OVERVIS_API_KEY || "";
    this.apiPassword = process.env.OVERVIS_API_PASSWORD || "";
  }

  private async authenticate(): Promise<string> {
    if (this.authPromise) return this.authPromise;

    this.authPromise = (async () => {
      try {
        const response = await fetch(`${this.baseUrl}/authenticate/`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            apiKey: this.apiKey,
            password: this.apiPassword,
          }),
        });

        if (!response.ok) {
          throw new OvervisAuthError(
            `Authentication failed: ${response.status} ${response.statusText}`
          );
        }

        const data: OvervisAuthResponse = await response.json();
        this.token = data.token;
        this.tokenExpiresAt = Date.now() + 55 * 60 * 1000;
        return this.token;
      } finally {
        this.authPromise = null;
      }
    })();

    return this.authPromise;
  }

  private async getToken(): Promise<string> {
    if (this.token && Date.now() < this.tokenExpiresAt) {
      return this.token;
    }
    return this.authenticate();
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {},
    retry = true
  ): Promise<T> {
    const token = await this.getToken();
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30000);

    try {
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        ...options,
        signal: controller.signal,
        headers: {
          ...options.headers,
          Authorization: `token ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (response.status === 401 && retry) {
        this.token = null;
        this.tokenExpiresAt = 0;
        return this.request<T>(endpoint, options, false);
      }

      if (response.status === 429) {
        throw new OvervisRateLimitError("Rate limit exceeded");
      }

      if (!response.ok) {
        throw new Error(`Overvis API error: ${response.status} ${response.statusText}`);
      }

      return response.json();
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        throw new OvervisTimeoutError("Request timed out");
      }
      throw error;
    } finally {
      clearTimeout(timeout);
    }
  }

  async getRealtimeValues(paramIds: number[]): Promise<OvervisRealtimeResponse> {
    return this.request<OvervisRealtimeResponse>(
      `/params/read-realtime/?paramIds=${paramIds.join(",")}`
    );
  }

  async getLastReadings(paramIds: number[]): Promise<OvervisLastReading[]> {
    return this.request<OvervisLastReading[]>(
      `/params/last-readings/?paramIds=${paramIds.join(",")}`
    );
  }

  async getReadings(
    paramId: number,
    from: string,
    to: string,
    pointsLimit: number = 1000
  ): Promise<OvervisReadingsResponse> {
    const rawResponse = await this.request<OvervisRawReadingsResponse>(
      `/readings/get/?paramId=${paramId}&dateFrom=${from}&dateTo=${to}&pointsLimit=${pointsLimit}`
    );

    const readings = rawResponse.map(([timestamp, value]) => ({
      timestamp,
      value,
    }));

    return { paramId, readings };
  }

  async getDispersedReadings(
    body: OvervisDispersedRequest
  ): Promise<OvervisDispersedResponse> {
    return this.request<OvervisDispersedResponse>("/readings/dispersed/", {
      method: "POST",
      body: JSON.stringify(body),
    });
  }
}

let clientInstance: OvervisClient | null = null;

export function getOvervisClient(): OvervisClient {
  if (!clientInstance) {
    clientInstance = new OvervisClient();
  }
  return clientInstance;
}
