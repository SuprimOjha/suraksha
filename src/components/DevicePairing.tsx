import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Copy, KeyRound, LockKeyhole, RefreshCw, ShieldCheck, Unplug } from "lucide-react";
import { supabase } from "../lib/supabase";

type PairRecord = { device_id: string; device_name: string; active: boolean; last_seen_at: string | null; created_at: string };

export default function DevicePairing() {
  const [deviceId, setDeviceId] = useState("SURAKSHA-WATCH-01");
  const [pair, setPair] = useState<PairRecord | null>(null);
  const [token, setToken] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [copied, setCopied] = useState(false);

  const loadPair = useCallback(async () => {
    setLoading(true);
    const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData.session) { setError("Sign in again to manage your watch."); setLoading(false); return; }
    const { data, error: queryError } = await supabase.from("device_pairs")
      .select("device_id,device_name,active,last_seen_at,created_at").eq("device_id", deviceId).maybeSingle();
    if (queryError) setError(queryError.message);
    else setPair(data as PairRecord | null);
    setLoading(false);
  }, [deviceId]);

  useEffect(() => { void loadPair(); }, [loadPair]);

  async function generateToken() {
    setBusy(true); setError(""); setNotice(""); setToken(""); setCopied(false);
    try {
      const { data } = await supabase.auth.getSession();
      const access = data.session?.access_token;
      if (!access) throw new Error("Your session has expired. Sign in again.");
      const response = await fetch("/.netlify/functions/pair-device", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${access}` },
        body: JSON.stringify({ device_id: deviceId.trim(), device_name: "SURAKSHA Watch" }),
      });
      const result = await response.json();
      if (!response.ok) {
        if (response.status === 409) throw new Error("This watch is paired to a different account. Sign in to the account that owns it and unpair it there before pairing it here. No token was created.");
        throw new Error(result.error || "Could not generate the device token.");
      }
      setToken(result.device_token);
      setPair({ device_id: result.device_id, device_name: "SURAKSHA Watch", active: true, last_seen_at: pair?.last_seen_at ?? null, created_at: new Date().toISOString() });
      setNotice("Device paired. Copy this token now and paste it into the relay's local secrets.h file.");
    } catch (err) { setError(err instanceof Error ? err.message : "Device pairing failed."); }
    finally { setBusy(false); }
  }

  async function copyToken() {
    if (!token) return;
    try { await navigator.clipboard.writeText(token); setCopied(true); setNotice("Token copied. Keep it private and paste it into the relay's local secrets.h file."); }
    catch { setError("Clipboard access was blocked. Select and copy the token manually."); }
  }

  async function unpair() {
    if (!pair) return;
    if (!window.confirm("Unpair this watch from your account? Its current device token will stop working.")) return;
    setBusy(true); setError(""); setNotice("");
    const { data } = await supabase.auth.getUser();
    if (!data.user) { setError("Sign in again to unpair this watch."); setBusy(false); return; }
    const { error: updateError } = await supabase.from("device_pairs").update({ active: false }).eq("device_id", deviceId).eq("user_id", data.user.id);
    if (updateError) setError(updateError.message);
    else { setPair({ ...pair, active: false }); setToken(""); setNotice("Watch unpaired. Its existing token is no longer accepted."); }
    setBusy(false);
  }

  return <section className="panel pairing-panel">
    <div className="panel-heading"><div><div className="eyebrow">ACCOUNT DEVICE CREDENTIAL</div><h2>Device pairing & token</h2><p>Generate or rotate the authentication token for your watch directly from your account.</p></div><div className="pairing-heading-icon"><KeyRound size={21}/></div></div>
    <div className="pairing-form"><label className="device-port-label">Watch device ID<input value={deviceId} onChange={e=>setDeviceId(e.target.value)} maxLength={48} pattern="[A-Za-z0-9_-]{3,48}"/></label>
      <div className="pairing-actions"><button className="button button-primary" onClick={generateToken} disabled={busy||loading||!/^[A-Za-z0-9_-]{3,48}$/.test(deviceId.trim())}>{busy?"Generating…":pair?.active?"Generate new token":"Pair watch & generate token"}</button>
      <button className="button button-secondary" onClick={()=>void loadPair()} disabled={busy||loading}><RefreshCw size={15}/> Refresh</button>{pair?.active&&<button className="button button-secondary" onClick={unpair} disabled={busy}><Unplug size={15}/> Unpair</button>}</div>
    </div>
    {loading&&<p className="pairing-muted">Checking this account's device pairing…</p>}
    {!loading&&<div className="pairing-status"><span className={pair?.active?"live-tag":"offline-tag"}>{pair?.active?"PAIRED TO THIS ACCOUNT":"NOT PAIRED TO THIS ACCOUNT"}</span>{pair?.active&&<span className="pairing-muted">{pair.last_seen_at?`Last cloud contact: ${new Date(pair.last_seen_at).toLocaleString()}`:"No cloud event received from this watch yet."}</span>}</div>}
    {error&&<div className="device-feedback error" role="alert">{error}</div>}
    {notice&&<div className="device-feedback success" role="status"><CheckCircle2 size={15}/>{notice}</div>}
    {token&&<div className="token-reveal"><div className="token-reveal-heading"><div><strong>Your device token</strong><span>Shown now only. It cannot be retrieved later from the database.</span></div><ShieldCheck size={20}/></div>
      <textarea aria-label="Generated device token" readOnly value={token} rows={3} onFocus={e=>e.currentTarget.select()}/>
      <button className="button button-primary" onClick={copyToken}><Copy size={15}/>{copied?"Copied to clipboard":"Copy device token"}</button>
      <p className="form-note"><ShieldCheck size={13}/> Paste this value into DEVICE_TOKEN in your relay's local secrets.h. Never put it in GitHub or share it in screenshots.</p></div>}
    <div className="pairing-footnote"><LockKeyhole size={14}/><span>Only the signed-in account that owns a device can rotate or unpair its credential. If another account owns this ID, use that account to release it first.</span></div>
  </section>;
}
