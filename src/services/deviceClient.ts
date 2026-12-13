const API_BASE = (import.meta.env.VITE_DEVICE_BRIDGE_URL || "http://127.0.0.1:8000").replace(/\\/+$/, "");

export type SerialPort = { device: string; description: string };
export type DeviceEvent = { received_at?: string; type?: string; trigger?: string; device_id?: string; uptime_ms?: number };
export type DeviceStatus = {
  connected: boolean;
  telemetry_stale: boolean;
  port: string | null;
  baud_rate: number;
  device: Record<string, unknown> | null;
  last_seen: string | null;
  last_error: string | null;
  token_configured?: boolean;
  available_ports: SerialPort[];
  recent_events: DeviceEvent[];
};

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...init,
      headers: { "Content-Type": "application/json", ...init?.headers },
    });
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        `The local SURAKSHA USB bridge is unreachable at ${API_BASE}. Start it on this computer. If you are using the hosted website, allow the browser's local-network access prompt. Cloud dashboard features do not require the USB bridge.`
      );
    }
    throw error;
  }

  if (!response.ok) {
    const body = await response.json().catch(() => null);
    const detail = body?.detail;
    const message = typeof detail === "string" ? detail : detail?.message;
    throw new Error(message || `Device bridge returned HTTP ${response.status}`);
  }
  return response.json() as Promise<T>;
}

export const deviceClient = {
  status: () => request<DeviceStatus>("/api/device/status"),
  configurePairToken: (token: string) => request<{ configured: boolean }>("/api/device/pair-token", {
    method: "POST", body: JSON.stringify({ token }),
  }),
  connect: (port: string) => request<DeviceStatus>("/api/device/connect", {
    method: "POST", body: JSON.stringify({ port }),
  }),
  disconnect: () => request<DeviceStatus>("/api/device/disconnect", { method: "POST" }),
  ping: () => request<{ accepted: boolean; command: string }>("/api/device/command", {
    method: "POST", body: JSON.stringify({ command: "ping" }),
  }),
};
