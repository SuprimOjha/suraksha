import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { appendFile, mkdir, readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { randomUUID, timingSafeEqual } from "node:crypto";

type Alert = {
  event_id: string;
  device_id: string;
  received_at: string;
  latitude: number | null;
  longitude: number | null;
  gps_valid: boolean;
  battery_percentage: number | null;
  rssi_dbm: number | null;
  snr_db: number | null;
  delivery_state: "stored_locally";
};

const PORT = Number(process.env.SURAKSHA_PORT ?? 8787);
const GATEWAY_TOKEN = process.env.SURAKSHA_GATEWAY_TOKEN ?? "";
const DATA_FILE = resolve(process.env.SURAKSHA_DATA_FILE ?? "./data/alerts.jsonl");
const clients = new Set<ServerResponse>();
let latestAlert: Alert | null = null;
let storedCount = 0;

function sendJson(res: ServerResponse, status: number, value: unknown) {
  res.writeHead(status, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" });
  res.end(JSON.stringify(value));
}
function authorized(req: IncomingMessage): boolean {
  const supplied = req.headers.authorization?.replace(/^Bearer\s+/i, "") ?? "";
  if (!GATEWAY_TOKEN || !supplied) return false;
  const a = Buffer.from(supplied), b = Buffer.from(GATEWAY_TOKEN);
  return a.length === b.length && timingSafeEqual(a, b);
}
async function body(req: IncomingMessage): Promise<unknown> {
  let raw = "";
  for await (const chunk of req) {
    raw += chunk.toString();
    if (raw.length > 8192) throw new Error("Payload too large");
  }
  return JSON.parse(raw);
}
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function validCoordinate(v: unknown, min: number, max: number): v is number {
  return typeof v === "number" && Number.isFinite(v) && v >= min && v <= max;
}
function broadcast(message: unknown) {
  const packet = `data: ${JSON.stringify(message)}\n\n`;
  for (const client of clients) client.write(packet);
}

async function loadLatest() {
  try {
    const contents = await readFile(DATA_FILE, "utf8");
    const lines = contents.trim().split("\n").filter(Boolean);
    storedCount = lines.length;
    if (lines.length) latestAlert = JSON.parse(lines[lines.length - 1]) as Alert;
  } catch {
    latestAlert = null;
    storedCount = 0;
  }
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", `http://${req.headers.host ?? "localhost"}`);

  if (req.method === "GET" && url.pathname === "/health") {
    return sendJson(res, 200, { ok: true, service: "suraksha-local-server", internet_required: false });
  }

  if (req.method === "GET" && url.pathname === "/api/v1/status") {
    return sendJson(res, 200, {
      gateway_connected: false,
      server_time: new Date().toISOString(),
      latest_telemetry: latestAlert,
      connected_clients: clients.size,
      stored_alerts: storedCount,
      note: "Gateway heartbeat integration is not implemented yet."
    });
  }

  if (req.method === "GET" && url.pathname === "/api/v1/alerts") {
    try {
      const contents = await readFile(DATA_FILE, "utf8");
      const alerts = contents.trim().split("\n").filter(Boolean).slice(-100).map(line => JSON.parse(line) as Alert).reverse();
      return sendJson(res, 200, alerts);
    } catch {
      return sendJson(res, 200, []);
    }
  }

  if (req.method === "GET" && url.pathname === "/events") {
    res.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-cache, no-transform", connection: "keep-alive" });
    res.write(`data: ${JSON.stringify({ type: "connected" })}\n\n`);
    clients.add(res);
    req.on("close", () => clients.delete(res));
    return;
  }

  if (req.method === "POST" && url.pathname === "/api/v1/gateway/events") {
    if (!authorized(req)) return sendJson(res, 401, { error: "Gateway authentication failed" });
    try {
      const input = await body(req);
      if (!isRecord(input) || typeof input.device_id !== "string" || input.device_id.length > 64) {
        return sendJson(res, 400, { error: "Invalid device_id" });
      }
      if (input.event !== "sos") return sendJson(res, 400, { error: "Only SOS event ingestion is enabled in this prototype" });
      const gpsValid = input.gps_valid === true && validCoordinate(input.latitude, -90, 90) && validCoordinate(input.longitude, -180, 180);
      const alert: Alert = {
        event_id: typeof input.event_id === "string" && input.event_id.length <= 96 ? input.event_id : randomUUID(),
        device_id: input.device_id,
        received_at: new Date().toISOString(),
        latitude: gpsValid ? input.latitude as number : null,
        longitude: gpsValid ? input.longitude as number : null,
        gps_valid: gpsValid,
        battery_percentage: typeof input.battery_percentage === "number" && input.battery_percentage >= 0 && input.battery_percentage <= 100 ? input.battery_percentage : null,
        rssi_dbm: typeof input.rssi_dbm === "number" ? input.rssi_dbm : null,
        snr_db: typeof input.snr_db === "number" ? input.snr_db : null,
        delivery_state: "stored_locally"
      };
      await mkdir(dirname(DATA_FILE), { recursive: true });
      await appendFile(DATA_FILE, JSON.stringify(alert) + "\n", "utf8");
      latestAlert = alert;
      storedCount++;
      broadcast({ type: "sos", alert });
      return sendJson(res, 201, { accepted: true, alert });
    } catch (error) {
      return sendJson(res, 400, { error: error instanceof Error ? error.message : "Invalid request" });
    }
  }

  return sendJson(res, 404, { error: "Not found" });
});

await loadLatest();
server.listen(PORT, "0.0.0.0", () => {
  console.log(`SURAKSHA local API listening on http://0.0.0.0:${PORT}`);
  if (!GATEWAY_TOKEN) console.warn("Set SURAKSHA_GATEWAY_TOKEN before connecting a gateway.");
});
