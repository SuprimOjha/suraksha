import { useState } from "react";
import { CheckCircle2, Copy, Link2, ShieldCheck, WifiOff } from "lucide-react";
import { supabase } from "../lib/supabase";
import { deviceClient } from "../services/deviceClient";

export default function DevicePairing() {
  const [deviceId, setDeviceId] = useState("SURAKSHA-WATCH-01");
  const [token, setToken] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [bridgeNotice, setBridgeNotice] = useState("");
  const [done, setDone] = useState(false);

  async function pair() {
    setBusy(true);
    setError("");
    setBridgeNotice("");
    setToken("");
    setDone(false);
    try {
      const { data } = await supabase.auth.getSession();
      const access = data.session?.access_token;
      if (!access) throw new Error("Sign in again before pairing.");

      const response = await fetch("/.netlify/functions/pair-device", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${access}` },
        body: JSON.stringify({ device_id: deviceId, device_name: "SURAKSHA Watch" }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Device pairing failed.");

      setToken(result.device_token);
      setDone(true);

      // When this page is opened on the computer attached to the relay,
      // hand the freshly created credential to its local bridge. Pairing in
      // Supabase remains successful even if the bridge is not running yet.
      try {
        await deviceClient.configurePairToken(result.device_token);
        setBridgeNotice("This computer's USB bridge is now configured for cloud delivery.");
      } catch {
        setBridgeNotice("Account pairing succeeded. Start the USB bridge on this computer, then copy the token below into SURAKSHA_DEVICE_TOKEN and restart the bridge.");
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Pairing failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="panel" style={{ padding: 20, marginBottom: 16 }}>
      <div className="panel-heading">
        <div><div className="eyebrow">HARDWARE SECURITY</div><h2>Pair your SURAKSHA Watch</h2><p>Pair directly from this website. If the local USB bridge is running on this computer, its cloud forwarding token is configured automatically.</p></div>
        <ShieldCheck size={21} />
      </div>
      <label className="device-port-label">Device ID
        <input value={deviceId} onChange={e => setDeviceId(e.target.value)} maxLength={48} />
      </label>
      <button className="button button-primary" onClick={pair} disabled={busy || !deviceId.trim()}>
        {busy ? "Pairing…" : "Pair device"}
      </button>
      {error && <p className="gps-error">{error}</p>}
      {done && <div style={{ marginTop: 14 }}>
        <div className="device-feedback success"><CheckCircle2 size={15} />Device paired with your account.</div>
        <p>{bridgeNotice}</p>
        <strong>Keep this one-time token safe. It is displayed only here.</strong>
        <textarea readOnly value={token} rows={3} style={{ width: "100%", marginTop: 8 }} />
        <button className="button button-secondary" onClick={() => navigator.clipboard.writeText(token)}><Copy size={15} /> Copy device token</button>
        <p className="form-note">The token is sent to the local bridge only when you pair from the computer running it. It is not stored in the watch firmware or GitHub.</p>
      </div>}
    </section>
  );
}
