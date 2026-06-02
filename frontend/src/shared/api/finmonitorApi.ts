import { fetchJson } from "./http";

export type AuthResponse = {
  userId: number;
  email: string;
  displayName: string;
  role: string;
  accessToken: string;
};

export type RegisterRequest = {
  displayName: string;
  email: string;
  password: string;
};

export type IndicatorSummary = {
  id: number;
  code: string;
  name: string;
  category: string;
  unit: string;
};

export type ReleaseEvent = {
  id: number;
  indicatorCode: string;
  indicatorName: string;
  countryCode: string;
  scheduledAt: string;
  status: string;
};

export type IndicatorHistoryPoint = {
  referenceDate: string;
  countryCode: string;
  countryName: string;
  actualValue: number;
  previousValue: number | null;
  importance: string;
};

export type IndicatorDetails = IndicatorSummary & {
  description: string;
  history: IndicatorHistoryPoint[];
  upcomingReleases: ReleaseEvent[];
};

export type WatchlistEntry = {
  id: number;
  indicatorId: number;
  indicatorCode: string;
  indicatorName: string;
};

export type AlertRule = {
  id: number;
  indicatorId: number;
  indicatorName: string;
  conditionType: string;
  thresholdValue: number;
  enabled: boolean;
};

export type CreateAlertRuleRequest = {
  indicatorId: number;
  conditionType: "GREATER_THAN" | "LESS_THAN";
  thresholdValue: number;
  enabled: boolean;
};

export type ImportResult = {
  fileName: string;
  createdRecords: number;
  updatedRecords: number;
  status: string;
};

export type HealthStatus = {
  status: string;
};

export function login(email: string, password: string) {
  return fetchJson<AuthResponse>("/api/v1/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
    skipAuth: true,
  });
}

export function register(request: RegisterRequest) {
  return fetchJson<AuthResponse>("/api/v1/auth/register", {
    method: "POST",
    body: JSON.stringify(request),
    skipAuth: true,
  });
}

export function getHealth() {
  return fetchJson<HealthStatus>("/api/v1/health", { skipAuth: true });
}

export function getIndicators() {
  return fetchJson<IndicatorSummary[]>("/api/v1/indicators");
}

export function getIndicatorDetails(indicatorId: number) {
  return fetchJson<IndicatorDetails>(`/api/v1/indicators/${indicatorId}/details`);
}

export function getUpcomingReleases(days = 14) {
  return fetchJson<ReleaseEvent[]>(`/api/v1/calendar/upcoming?days=${days}`);
}

export function getWatchlist(userId: number) {
  return fetchJson<WatchlistEntry[]>(`/api/v1/watchlists/users/${userId}`);
}

export function addWatchlistIndicator(userId: number, indicatorId: number) {
  return fetchJson<void>(`/api/v1/watchlists/users/${userId}/items/${indicatorId}`, {
    method: "POST",
  });
}

export function removeWatchlistIndicator(userId: number, indicatorId: number) {
  return fetchJson<void>(`/api/v1/watchlists/users/${userId}/items/${indicatorId}`, {
    method: "DELETE",
  });
}

export function getAlertRules(userId: number) {
  return fetchJson<AlertRule[]>(`/api/v1/alerts/users/${userId}`);
}

export function createAlertRule(userId: number, request: CreateAlertRuleRequest) {
  return fetchJson<AlertRule>(`/api/v1/alerts/users/${userId}`, {
    method: "POST",
    body: JSON.stringify(request),
  });
}

export function deleteAlertRule(userId: number, alertRuleId: number) {
  return fetchJson<void>(`/api/v1/alerts/users/${userId}/${alertRuleId}`, {
    method: "DELETE",
  });
}

export function uploadImportFile(file: File) {
  const formData = new FormData();
  formData.append("file", file);

  return fetchJson<ImportResult>("/api/v1/admin/imports", {
    method: "POST",
    body: formData,
  });
}

export function importWorldBankData(countries = "US,JP,CN,GB", fromYear = 2018) {
  const params = new URLSearchParams({
    countries,
    fromYear: String(fromYear),
  });

  return fetchJson<ImportResult>(`/api/v1/admin/imports/world-bank?${params.toString()}`, {
    method: "POST",
  });
}
