import * as SecureStore from "expo-secure-store";

const API_URL = process.env.EXPO_PUBLIC_API_URL || "http://localhost:3001";
const TOKEN_KEY = "better_auth_token";

// In-memory cache so we don't hit SecureStore on every request
let cachedToken: string | null = null;

async function getToken(): Promise<string | null> {
  if (cachedToken !== null) return cachedToken;
  cachedToken = await SecureStore.getItemAsync(TOKEN_KEY);
  return cachedToken;
}

async function saveToken(token: string): Promise<void> {
  cachedToken = token;
  await SecureStore.setItemAsync(TOKEN_KEY, token);
}

async function clearToken(): Promise<void> {
  cachedToken = null;
  await SecureStore.deleteItemAsync(TOKEN_KEY);
}

// ─── Core fetch wrapper ──────────────────────────────────────────────────────

async function apiFetch(path: string, options: RequestInit = {}) {
  const token = await getToken();

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      // Better Auth bearer plugin accepts the token as Authorization: Bearer
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new ApiError(res.status, body.error || body.message || "Request failed", body);
  }

  return res.json();
}

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public body?: unknown
  ) {
    super(message);
    this.name = "ApiError";
  }
}

// ─── Auth ────────────────────────────────────────────────────────────────────

export async function signIn(email: string, password: string) {
  const res = await fetch(`${API_URL}/api/auth/sign-in/email`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new ApiError(res.status, body.message || "Login failed", body);
  }

  const data = await res.json();

  // Better Auth returns `token` in the response body — use that directly
  // (React Native's fetch blocks set-cookie headers on iOS/Android)
  if (data.token) {
    await saveToken(data.token);
  }

  return data;
}

export async function signOut() {
  try {
    await apiFetch("/api/auth/sign-out", { method: "POST" });
  } finally {
    await clearToken();
  }
}

export async function getSession() {
  return apiFetch("/api/auth/get-session");
}

// ─── Profile ─────────────────────────────────────────────────────────────────

export async function getMe() {
  return apiFetch("/api/v1/me");
}

export async function updateMe(data: {
  phone?: string;
  locale?: string;
  pushToken?: string;
}) {
  return apiFetch("/api/v1/me", {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

// ─── Consumption ─────────────────────────────────────────────────────────────

export async function getConsumption(period: string = "1m") {
  return apiFetch(`/api/v1/consumption?period=${period}`);
}

export async function getConsumptionSummary(period: string = "1m") {
  return apiFetch(`/api/v1/consumption/summary?period=${period}`);
}

export async function getRealtimeConsumption() {
  return apiFetch("/api/v1/consumption/realtime");
}

// ─── Maintenance ─────────────────────────────────────────────────────────────

export async function getMaintenanceRequests(status?: string) {
  const params = status ? `?status=${status}` : "";
  return apiFetch(`/api/v1/maintenance${params}`);
}

export async function getMaintenanceRequest(id: string) {
  return apiFetch(`/api/v1/maintenance/${id}`);
}

export async function createMaintenanceRequest(data: {
  category: string;
  title: string;
  description: string;
  priority?: string;
  images?: string[];
}) {
  return apiFetch("/api/v1/maintenance", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function cancelMaintenanceRequest(id: string) {
  return apiFetch(`/api/v1/maintenance/${id}`, { method: "PATCH" });
}

// ─── Announcements ───────────────────────────────────────────────────────────

export async function getAnnouncements(page: number = 1) {
  return apiFetch(`/api/v1/announcements?page=${page}`);
}

export async function getAnnouncement(id: string) {
  return apiFetch(`/api/v1/announcements/${id}`);
}

export async function getUnreadCount() {
  return apiFetch("/api/v1/announcements/unread-count");
}

// ─── Contact ─────────────────────────────────────────────────────────────────

export async function getContacts() {
  return apiFetch("/api/v1/contact");
}
