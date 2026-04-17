import { loadAuthSession } from "../auth/authStorage";

type JsonRequestInit = RequestInit & {
  skipAuth?: boolean;
};

const API_BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8080";

function buildUrl(input: string) {
  if (input.startsWith("http://") || input.startsWith("https://")) {
    return input;
  }

  return `${API_BASE_URL}${input}`;
}

export async function fetchJson<T>(input: string, init?: JsonRequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  const session = init?.skipAuth ? null : loadAuthSession();

  if (!(init?.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (session?.accessToken && !headers.has("Authorization")) {
    headers.set("Authorization", session.accessToken);
  }

  const response = await fetch(buildUrl(input), {
    ...init,
    headers,
  });

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const contentType = response.headers.get("Content-Type") ?? "";
  if (!contentType.includes("application/json")) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}
