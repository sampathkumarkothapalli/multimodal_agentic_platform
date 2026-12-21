export const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8897"
).replace(/\/+$/, "");

export const TOKEN_STORAGE_KEY = "multimodal-rag-access-token";
export const AUTH_UNAUTHORIZED_EVENT = "multimodal-rag:unauthorized";

export async function apiFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers);
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const response = await fetch(`${API_BASE_URL}${path}`, { ...init, headers });
  if (response.status === 401) {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    window.dispatchEvent(new Event(AUTH_UNAUTHORIZED_EVENT));
  }
  return response;
}
