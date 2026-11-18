import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { appendFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { randomBytes, randomUUID, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(scryptCallback);
type User = { id: string; display_name: string; username: string; salt: string; password_hash: string; created_at: string };
type Invite = { id: string; from_user_id: string; to_user_id: string; status: "pending" | "accepted"; created_at: string };
type Alert = { event_id: string; from_user_id: string; from_name: string; from_username: string; type: "sos" | "missed_checkin"; created_at: string; latitude: number | null; longitude: number | null; gps_accuracy_m: number | null; gps_valid: boolean; message: string };
type Session = { user_id: string; expires_at: number };
const PORT = Number(process.env.SURAKSHA_PORT ?? 8787);
const GATEWAY_TOKEN = process.env.SURAKSHA_GATEWAY_TOKEN ?? "";
const DATA_DIR = resolve(process.env.SURAKSHA_DATA_DIR ?? "./data");
const USERS_FILE = resolve(DATA_DIR, "users.json");
const INVITES_FILE = resolve(DATA_DIR, "invites.json");
const ALERTS_FILE = resolve(DATA_DIR, "alerts.json");
const SESSION_COOKIE = "suraksha_session";
const SESSION_TTL = 7 * 24 * 60 * 60 * 1000;
const sessions = new Map<string, Session>();
const streams = new Map<string, Set<ServerResponse>>();
const rateLimits = new Map<string, { count: number; reset: number }>();
let users: User[] = [];
let invites: Invite[] = [];
let alerts: Alert[] = [];
const liveLocations = new Map<string, { username: string; latitude: number; longitude: number; accuracy_m: number | null; updated_at: string }>();

function json(res: ServerResponse, status: number, value: unknown) {
  res.writeHead(status, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" });
  res.end(JSON.stringify(value));
}
function cookie(req: IncomingMessage, name: string): string | null {
  const raw = req.headers.cookie ?? "";
  const item = raw.split(";").map(x => x.trim()).find(x => x.startsWith(name + "="));
  return item ? decodeURIComponent(item.slice(name.length + 1)) : null;
}
function setSessionCookie(res: ServerResponse, token: string) {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  res.setHeader("Set-Cookie", `${SESSION_COOKIE}=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${Math.floor(SESSION_TTL / 1000)}${secure}`);
}
function clearSessionCookie(res: ServerResponse) {
  res.setHeader("Set-Cookie", `${SESSION_COOKIE}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0`);
}
function getUser(req: IncomingMessage): User | null {
  const token = cookie(req, SESSION_COOKIE);
  if (!token) return null;
  const session = sessions.get(token);
  if (!session || session.expires_at < Date.now()) { sessions.delete(token); return null; }
  return users.find(u => u.id === session.user_id) ?? null;
}
function publicUser(user: User) {
  return { id: user.id, display_name: user.display_name, username: user.username, created_at: user.created_at };
}
function isRecord(v: unknown): v is Record<string, unknown> { return typeof v === "object" && v !== null && !Array.isArray(v); }
async function readBody(req: IncomingMessage): Promise<Record<string, unknown>> {
  let raw = "";
  for await (const chunk of req) {
    raw += chunk.toString();
    if (raw.length > 12000) throw new Error("Request body too large");
  }
  const parsed: unknown = JSON.parse(raw || "{}");
  if (!isRecord(parsed)) throw new Error("Invalid request body");
  return parsed;
}
function rateLimit(req: IncomingMessage, key: string, max: number, windowMs: number): boolean {
  const ip = req.socket.remoteAddress ?? "unknown";
  const id = key + ":" + ip;
  const now = Date.now();
  const current = rateLimits.get(id);
  if (!current || current.reset < now) { rateLimits.set(id, { count: 1, reset: now + windowMs }); return true; }
  current.count++;
  return current.count <= max;
}
async function hashPassword(password: string, salt: string): Promise<Buffer> {
  return await scrypt(password, salt, 64) as Buffer;
}
async function saveJson(path: string, value: unknown) {
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(path, JSON.stringify(value, null, 2), "utf8");
}
function connected(userId: string, message: unknown) {
  const clients = streams.get(userId);
  if (!clients) return;
  const packet = `data: ${JSON.stringify(message)}\n\n`;
  for (const client of clients) {
    try { client.write(packet); } catch { clients.delete(client); }
  }
}
function trustedIds(userId: string): string[] {
  return invites.filter(i => i.status === "accepted" && (i.from_user_id === userId || i.to_user_id === userId))
    .map(i => i.from_user_id === userId ? i.to_user_id : i.from_user_id);
}
function safeAlert(alert: Alert) {
  return { event_id: alert.event_id, from_name: alert.from_name, from_username: alert.from_username, type: alert.type, created_at: alert.created_at, latitude: alert.latitude, longitude: alert.longitude, gps_accuracy_m: alert.gps_accuracy_m, gps_valid: alert.gps_valid, message: alert.message };
}
function publishAlert(alert: Alert) {
  const recipientIds = new Set([alert.from_user_id, ...trustedIds(alert.from_user_id)]);
  for (const recipientId of recipientIds) connected(recipientId, { type: "alert", alert: safeAlert(alert) });
}
async function load() {
  await mkdir(DATA_DIR, { recursive: true });
  const read = async <T,>(path: string, fallback: T): Promise<T> => {
    try { return JSON.parse(await readFile(path, "utf8")) as T; } catch { return fallback; }
  };
  users = await read<User[]>(USERS_FILE, []);
  invites = await read<Invite[]>(INVITES_FILE, []);
  alerts = await read<Alert[]>(ALERTS_FILE, []);
}
function authRequired(req: IncomingMessage, res: ServerResponse): User | null {
  const user = getUser(req);
  if (!user) json(res, 401, { error: "Please sign in to continue." });
  return user;
}
function validCoordinate(v: unknown, min: number, max: number): v is number {
  return typeof v === "number" && Number.isFinite(v) && v >= min && v <= max;
}
function authorizedGateway(req: IncomingMessage): boolean {
  const supplied = req.headers.authorization?.replace(/^Bearer\s+/i, "") ?? "";
  if (!GATEWAY_TOKEN || !supplied) return false;
  const a = Buffer.from(supplied), b = Buffer.from(GATEWAY_TOKEN);
  return a.length === b.length && timingSafeEqual(a, b);
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", `http://${req.headers.host ?? "localhost"}`);
  try {
    if (req.method === "GET" && url.pathname === "/health") return json(res, 200, { ok: true, service: "suraksha-local-server", internet_required: false });

    if (req.method === "POST" && url.pathname === "/api/v1/auth/register") {
      if (!rateLimit(req, "register", 8, 60_000)) return json(res, 429, { error: "Too many registration attempts. Try again shortly." });
      const input = await readBody(req);
      const displayName = typeof input.display_name === "string" ? input.display_name.trim() : "";
      const username = typeof input.username === "string" ? input.username.trim().toLowerCase() : "";
      const password = typeof input.password === "string" ? input.password : "";
      if (displayName.length < 2 || displayName.length > 60) return json(res, 400, { error: "Enter a name between 2 and 60 characters." });
      if (!/^[a-z0-9_]{3,24}$/.test(username)) return json(res, 400, { error: "Username must be 3–24 characters using letters, numbers or underscores." });
      if (password.length < 8 || password.length > 128) return json(res, 400, { error: "Password must be at least 8 characters." });
      if (users.some(u => u.username === username)) return json(res, 409, { error: "That username is already registered." });
      const salt = randomBytes(16).toString("hex");
      const passwordHash = await hashPassword(password, salt);
      const user: User = { id: randomUUID(), display_name: displayName, username, salt, password_hash: passwordHash.toString("hex"), created_at: new Date().toISOString() };
      users.push(user);
      await saveJson(USERS_FILE, users);
      const token = randomBytes(32).toString("hex");
      sessions.set(token, { user_id: user.id, expires_at: Date.now() + SESSION_TTL });
      setSessionCookie(res, token);
      return json(res, 201, { user: publicUser(user) });
    }

    if (req.method === "POST" && url.pathname === "/api/v1/auth/login") {
      if (!rateLimit(req, "login", 15, 60_000)) return json(res, 429, { error: "Too many sign-in attempts. Try again shortly." });
      const input = await readBody(req);
      const username = typeof input.username === "string" ? input.username.trim().toLowerCase() : "";
      const password = typeof input.password === "string" ? input.password : "";
      const user = users.find(u => u.username === username);
      if (!user || !password || password.length > 128) return json(res, 401, { error: "Incorrect username or password." });
      const attempted = await hashPassword(password, user.salt);
      const stored = Buffer.from(user.password_hash, "hex");
      if (stored.length !== attempted.length || !timingSafeEqual(stored, attempted)) return json(res, 401, { error: "Incorrect username or password." });
      const token = randomBytes(32).toString("hex");
      sessions.set(token, { user_id: user.id, expires_at: Date.now() + SESSION_TTL });
      setSessionCookie(res, token);
      return json(res, 200, { user: publicUser(user) });
    }

    if (req.method === "POST" && url.pathname === "/api/v1/auth/logout") {
      const token = cookie(req, SESSION_COOKIE);
      if (token) sessions.delete(token);
      clearSessionCookie(res);
      return json(res, 200, { ok: true });
    }

    if (req.method === "GET" && url.pathname === "/api/v1/auth/me") {
      const user = getUser(req);
      return user ? json(res, 200, { user: publicUser(user) }) : json(res, 200, { user: null });
    }

    if (req.method === "GET" && url.pathname === "/api/v1/trusted") {
      const user = authRequired(req, res); if (!user) return;
      const related = invites.filter(i => i.from_user_id === user.id || i.to_user_id === user.id);
      const items = related.map(i => {
        const otherId = i.from_user_id === user.id ? i.to_user_id : i.from_user_id;
        const other = users.find(u => u.id === otherId);
        return { invite_id: i.id, status: i.status, direction: i.from_user_id === user.id ? "sent" : "received", user: other ? publicUser(other) : null };
      });
      return json(res, 200, items);
    }

    if (req.method === "POST" && url.pathname === "/api/v1/trusted/invite") {
      const user = authRequired(req, res); if (!user) return;
      const input = await readBody(req);
      const username = typeof input.username === "string" ? input.username.trim().toLowerCase() : "";
      const target = users.find(u => u.username === username);
      if (!target) return json(res, 404, { error: "No SURAKSHA account found with that username. Ask them to register first." });
      if (target.id === user.id) return json(res, 400, { error: "You cannot add your own account." });
      const existing = invites.find(i => (i.from_user_id === user.id && i.to_user_id === target.id) || (i.from_user_id === target.id && i.to_user_id === user.id));
      if (existing) return json(res, 409, { error: "An invitation or trusted connection already exists." });
      const invite: Invite = { id: randomUUID(), from_user_id: user.id, to_user_id: target.id, status: "pending", created_at: new Date().toISOString() };
      invites.push(invite); await saveJson(INVITES_FILE, invites);
      connected(target.id, { type: "invite", invite: { invite_id: invite.id, from: publicUser(user) } });
      return json(res, 201, { ok: true, invite_id: invite.id });
    }

    const acceptMatch = url.pathname.match(/^\/api\/v1\/trusted\/([^/]+)\/accept$/);
    if (req.method === "POST" && acceptMatch) {
      const user = authRequired(req, res); if (!user) return;
      const invite = invites.find(i => i.id === acceptMatch[1] && i.to_user_id === user.id && i.status === "pending");
      if (!invite) return json(res, 404, { error: "Pending invitation not found." });
      invite.status = "accepted"; await saveJson(INVITES_FILE, invites);
      connected(invite.from_user_id, { type: "trusted_connected", username: user.username });
      connected(user.id, { type: "trusted_connected", username: users.find(u => u.id === invite.from_user_id)?.username });
      return json(res, 200, { ok: true });
    }

    if (req.method === "POST" && url.pathname === "/api/v1/location") {
      const user = authRequired(req, res); if (!user) return;
      const input = await readBody(req);
      if (!validCoordinate(input.latitude, -90, 90) || !validCoordinate(input.longitude, -180, 180)) return json(res, 400, { error: "Valid GPS coordinates are required." });
      const location = { username: user.username, latitude: input.latitude, longitude: input.longitude, accuracy_m: typeof input.accuracy_m === "number" ? input.accuracy_m : null, updated_at: new Date().toISOString() };
      liveLocations.set(user.id, location);
      for (const recipientId of trustedIds(user.id)) connected(recipientId, { type: "location", location: { ...location, display_name: user.display_name } });
      return json(res, 200, { accepted: true, updated_at: location.updated_at });
    }

    if (req.method === "GET" && url.pathname === "/api/v1/location") {
      const user = authRequired(req, res); if (!user) return;
      const visible = trustedIds(user.id).map(id => {
        const location = liveLocations.get(id);
        const owner = users.find(u => u.id === id);
        return location && owner ? { ...location, display_name: owner.display_name } : null;
      }).filter(Boolean);
      return json(res, 200, visible);
    }

    if (req.method === "GET" && url.pathname === "/api/v1/alerts") {
      const user = authRequired(req, res); if (!user) return;
      const visible = alerts.filter(a => a.from_user_id === user.id || trustedIds(user.id).includes(a.from_user_id));
      return json(res, 200, visible.slice(-100).reverse().map(safeAlert));
    }

    if (req.method === "POST" && url.pathname === "/api/v1/alerts") {
      const user = authRequired(req, res); if (!user) return;
      const input = await readBody(req);
      const type = input.type === "missed_checkin" ? "missed_checkin" : input.type === "sos" ? "sos" : null;
      if (!type) return json(res, 400, { error: "Unsupported alert type." });
      const gpsValid = input.gps_valid === true && validCoordinate(input.latitude, -90, 90) && validCoordinate(input.longitude, -180, 180);
      const alert: Alert = {
        event_id: randomUUID(), from_user_id: user.id, from_name: user.display_name, from_username: user.username,
        type, created_at: new Date().toISOString(),
        latitude: gpsValid ? input.latitude as number : null, longitude: gpsValid ? input.longitude as number : null,
        gps_accuracy_m: gpsValid && typeof input.gps_accuracy_m === "number" ? input.gps_accuracy_m : null,
        gps_valid: gpsValid,
        message: type === "sos" ? "Emergency SOS activated. Please contact me and check my location." : "Safety timer expired without a check-in. Please try to contact me."
      };
      alerts.push(alert); if (alerts.length > 1000) alerts = alerts.slice(-1000);
      await saveJson(ALERTS_FILE, alerts);
      publishAlert(alert);
      return json(res, 201, { accepted: true, alert: safeAlert(alert), notified_connected_users: trustedIds(user.id).length });
    }

    if (req.method === "GET" && url.pathname === "/events") {
      const user = getUser(req);
      if (!user) return json(res, 401, { error: "Sign in before opening live updates." });
      res.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-cache, no-transform", connection: "keep-alive" });
      res.write(`data: ${JSON.stringify({ type: "connected" })}\n\n`);
      if (!streams.has(user.id)) streams.set(user.id, new Set());
      streams.get(user.id)!.add(res);
      req.on("close", () => { streams.get(user.id)?.delete(res); if (streams.get(user.id)?.size === 0) streams.delete(user.id); });
      return;
    }

    if (req.method === "POST" && url.pathname === "/api/v1/gateway/events") {
      if (!authorizedGateway(req)) return json(res, 401, { error: "Gateway authentication failed" });
      const input = await readBody(req);
      if (typeof input.device_id !== "string" || input.event !== "sos") return json(res, 400, { error: "Invalid gateway event." });
      const paired = typeof input.username === "string" ? users.find(u => u.username === input.username) : undefined;
      if (!paired) return json(res, 404, { error: "No paired SURAKSHA account for this device." });
      const gpsValid = input.gps_valid === true && validCoordinate(input.latitude, -90, 90) && validCoordinate(input.longitude, -180, 180);
      const alert: Alert = { event_id: typeof input.event_id === "string" ? input.event_id : randomUUID(), from_user_id: paired.id, from_name: paired.display_name, from_username: paired.username, type: "sos", created_at: new Date().toISOString(), latitude: gpsValid ? input.latitude as number : null, longitude: gpsValid ? input.longitude as number : null, gps_accuracy_m: null, gps_valid: gpsValid, message: "LoRa gateway received an SOS from your paired device." };
      alerts.push(alert); await saveJson(ALERTS_FILE, alerts); publishAlert(alert);
      return json(res, 201, { accepted: true, alert: safeAlert(alert) });
    }

    if (req.method === "GET" && url.pathname === "/api/v1/status") return json(res, 200, { gateway_connected: false, server_time: new Date().toISOString(), connected_clients: [...streams.values()].reduce((n, s) => n + s.size, 0), stored_alerts: alerts.length, note: "Gateway heartbeat integration is not implemented yet." });
    return json(res, 404, { error: "Not found" });
  } catch (error) {
    return json(res, 400, { error: error instanceof Error ? error.message : "Invalid request." });
  }
});

await load();
server.listen(PORT, "0.0.0.0", () => {
  console.log(`SURAKSHA local server listening on http://0.0.0.0:${PORT}`);
  console.log("Accounts and trusted-circle data are stored locally in ./data.");
});
