import { getAuthToken } from "@/hooks/use-auth";

export const API_BASE = "/api";

export async function fetchApi(endpoint: string, options: RequestInit = {}) {
  const token = getAuthToken();
  
  const headers = new Headers(options.headers);
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  
  if (options.body && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let message = "An error occurred";
    try {
      const data = await response.json();
      message = data.message || message;
    } catch (e) {
      // Ignored
    }
    throw new Error(message);
  }

  // Handle empty responses
  if (response.status === 204) {
    return null;
  }

  return response.json();
}
