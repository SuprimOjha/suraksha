export type DeviceTelemetry = {
  device_id: string;
  event: "telemetry" | "sos" | "heartbeat" | "ack";
  sequence: number;
  received_at: string;
  latitude: number | null;
  longitude: number | null;
  gps_valid: boolean;
  gps_accuracy_m: number | null;
  battery_percentage: number | null;
  battery_voltage_mv: number | null;
  rssi_dbm: number | null;
  snr_db: number | null;
  gateway_id: string;
  delivery_state: "radio_received" | "gateway_accepted" | "stored_locally" | "phone_seen" | "delivery_unknown";
};

export type LocalNetworkStatus = {
  gateway_connected: boolean;
  server_time: string;
  latest_telemetry: DeviceTelemetry | null;
  connected_clients: number;
};

export type LocalAlert = {
  event_id: string;
  device_id: string;
  received_at: string;
  latitude: number | null;
  longitude: number | null;
  gps_valid: boolean;
  battery_percentage: number | null;
  rssi_dbm: number | null;
  snr_db: number | null;
  delivery_state: DeviceTelemetry["delivery_state"];
};

export class OfflineNetworkClient {
  private stream: EventSource | null = null;

  constructor(private readonly baseUrl = window.location.origin) {}

  private async request<T>(path: string): Promise<T> {
    const response = await fetch(new URL(path, this.baseUrl), {
      headers: { Accept: "application/json" },
      cache: "no-store",
    });
    if (!response.ok) throw new Error(`Local SURAKSHA server returned HTTP ${response.status}`);
    return response.json() as Promise<T>;
  }

  getStatus(): Promise<LocalNetworkStatus> {
    return this.request<LocalNetworkStatus>("/api/v1/status");
  }

  getRecentAlerts(): Promise<LocalAlert[]> {
    return this.request<LocalAlert[]>("/api/v1/alerts");
  }

  connect(onMessage: (message: { type: string; alert?: LocalAlert; status?: LocalNetworkStatus }) => void, onState?: (connected: boolean) => void): () => void {
    const url = new URL("/ws", this.baseUrl);
    url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
    this.socket = new WebSocket(url);
    this.socket.addEventListener("open", () => onState?.(true));
    this.socket.addEventListener("close", () => onState?.(false));
    this.socket.addEventListener("error", () => onState?.(false));
    this.socket.addEventListener("message", (event) => {
      try {
        onMessage(JSON.parse(String(event.data)) as { type: string; alert?: LocalAlert; status?: LocalNetworkStatus });
      } catch {
        // Ignore malformed server messages; never interpret arbitrary data as an SOS.
      }
    });
    return () => {
      this.socket?.close();
      this.socket = null;
    };
  }

  async requestLocalNotifications(): Promise<NotificationPermission | "unsupported"> {
    if (!("Notification" in window)) return "unsupported";
    return Notification.requestPermission();
  }

  notifyLocalAlert(alert: LocalAlert): void {
    if (!("Notification" in window) || Notification.permission !== "granted") return;
    const title = "SURAKSHA emergency alert";
    const body = alert.gps_valid && alert.latitude !== null && alert.longitude !== null
      ? `SOS received from ${alert.device_id}. Location available.`
      : `SOS received from ${alert.device_id}. GPS location unavailable.`;
    // This works while the PWA page is active. It is not a substitute for
    // internet-backed Web Push when the browser has fully suspended the app.
    new Notification(title, { body, tag: alert.event_id });
  }

  disconnect(): void {
    this.socket?.close();
    this.socket = null;
  }
}
