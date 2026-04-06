const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

async function apiFetch(path: string) {
  const res = await fetch(`${API_BASE}${path}`, { cache: "no-store" });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

export const api = {
  clients: () => apiFetch("/clients"),
  client: (id: string) => apiFetch(`/clients/${id}`),
  summary: (id: string, from?: string, to?: string) => {
    const params = new URLSearchParams();
    if (from) params.set("date_from", from);
    if (to) params.set("date_to", to);
    return apiFetch(`/summary/${id}?${params}`);
  },
  trend: (id: string, metric = "spend", from?: string, to?: string) => {
    const params = new URLSearchParams({ metric });
    if (from) params.set("date_from", from);
    if (to) params.set("date_to", to);
    return apiFetch(`/trend/${id}?${params}`);
  },
  performance: (id: string, from?: string, to?: string, platform?: string) => {
    const params = new URLSearchParams();
    if (from) params.set("date_from", from);
    if (to) params.set("date_to", to);
    if (platform) params.set("platform", platform);
    return apiFetch(`/performance/${id}?${params}`);
  },
  anomalies: (id: string) => apiFetch(`/anomalies/${id}`),
  insights: (id: string) => apiFetch(`/insights/${id}`),
  sync: (days = 3) =>
    fetch(`${API_BASE}/sync?days_back=${days}`, { method: "POST" }).then((r) => r.json()),
};
