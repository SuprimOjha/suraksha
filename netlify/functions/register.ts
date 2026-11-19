import { createClient } from "@supabase/supabase-js";

const cors = {
  "Access-Control-Allow-Origin": process.env.URL || "*",
  "Access-Control-Allow-Headers": "content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
};

export default async (request: Request) => {
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  if (request.method !== "POST") return new Response(JSON.stringify({ error: "Method not allowed." }), { status: 405, headers: cors });
  try {
    const body = await request.json() as Record<string, unknown>;
    const username = typeof body.username === "string" ? body.username.trim().toLowerCase() : "";
    const displayName = typeof body.display_name === "string" ? body.display_name.trim() : "";
    const password = typeof body.password === "string" ? body.password : "";
    if (!/^[a-z0-9_]{3,24}$/.test(username)) return new Response(JSON.stringify({ error: "Username must be 3–24 characters using letters, numbers or underscores." }), { status: 400, headers: cors });
    if (displayName.length < 2 || displayName.length > 80) return new Response(JSON.stringify({ error: "Enter a name between 2 and 80 characters." }), { status: 400, headers: cors });
    if (password.length < 10 || password.length > 128) return new Response(JSON.stringify({ error: "Password must be at least 10 characters." }), { status: 400, headers: cors });
    const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !serviceKey) return new Response(JSON.stringify({ error: "Server authentication is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in Netlify." }), { status: 503, headers: cors });
    const admin = createClient(url, serviceKey, { auth: { autoRefreshToken: false, persistSession: false } });
    const { data: existing, error: lookupError } = await admin.from("profiles").select("id").eq("username", username).maybeSingle();
    if (lookupError) throw lookupError;
    if (existing) return new Response(JSON.stringify({ error: "That username is already taken." }), { status: 409, headers: cors });
    const internalEmail = `${username}@users.suraksha.invalid`;
    const { data, error } = await admin.auth.admin.createUser({
      email: internalEmail, password, email_confirm: true,
      user_metadata: { username, display_name: displayName, auth_mode: "username_only" },
    });
    if (error) {
      const status = /already|registered|exists/i.test(error.message) ? 409 : 400;
      return new Response(JSON.stringify({ error: status === 409 ? "That username is already taken." : error.message }), { status, headers: cors });
    }
    return new Response(JSON.stringify({ ok: true, user_id: data.user.id }), { status: 201, headers: cors });
  } catch (error) {
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : "Registration failed." }), { status: 400, headers: cors });
  }
};
