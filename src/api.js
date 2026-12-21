const BASE = (import.meta.env.VITE_API_URL || "http://localhost:8000").replace(/\/$/, "");
const TOKEN_KEY = "cafe_token";

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (t) => (t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY));

export class AuthError extends Error {}

async function req(path, { method = "GET", body } = {}) {
  const headers = { "Content-Type": "application/json" };
  const t = getToken();
  if (t) headers.Authorization = `Token ${t}`;
  const res = await fetch(BASE + path, { method, headers, body: body ? JSON.stringify(body) : undefined });
  if (res.status === 401) {
    setToken(null);
    throw new AuthError("Please log in again.");
  }
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = data.detail || Object.values(data).flat().join(" ") || `Error ${res.status}`;
    throw new Error(msg);
  }
  return data;
}

export const api = {
  async login(username, password) {
    const res = await fetch(`${BASE}/api/auth/login/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error("Wrong username or password.");
    setToken(data.token);
  },
  async register(username, password) {
    const res = await fetch(`${BASE}/api/auth/register/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.detail || "Could not create the account.");
    setToken(data.token);
  },
  list: () => req("/api/items/"),
  create: (item) => req("/api/items/", { method: "POST", body: item }),
  update: (id, body) => req(`/api/items/${id}/`, { method: "PATCH", body }),
  remove: (id) => req(`/api/items/${id}/`, { method: "DELETE" }),
  use: (id, quantity) => req(`/api/items/${id}/use/`, { method: "POST", body: { quantity } }),
  adjust: (id, delta) => req(`/api/items/${id}/adjust/`, { method: "POST", body: { delta } }),
  count: (id, actual) => req(`/api/items/${id}/count/`, { method: "POST", body: { actual } }),
  refill: (id) => req(`/api/items/${id}/refill/`, { method: "POST" }),
  report: (month) => req(`/api/report/${month ? `?month=${month}` : ""}`),
};
