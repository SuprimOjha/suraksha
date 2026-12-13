import { useCallback, useEffect, useState } from "react";
import { Activity, Cable, CheckCircle2, CircleAlert, LoaderCircle, Radio, RefreshCw, Send, Unplug } from "lucide-react";
import StatusPill from "./StatusPill";
import { deviceClient, type DeviceStatus } from "../services/deviceClient";

export default function DeviceConnection() {
  const [status, setStatus] = useState<DeviceStatus | null>(null);
  const [selectedPort, setSelectedPort] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const refresh = useCallback(async () => {
    try {
      const next = await deviceClient.status();
      setStatus(next);
      setSelectedPort(current => current || next.port || next.available_ports[0]?.device || "");
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Cannot reach the local device bridge.");
    }
  }, []);

  useEffect(() => {
    void refresh();
    const timer = window.setInterval(() => void refresh(), 3000);
    return () => window.clearInterval(timer);
  }, [refresh]);

  const connect = async () => {
    if (!selectedPort) { setError("Connect the ESP32 and select its serial port."); return; }
    setBusy(true); setError(""); setNotice("");
    try { setStatus(await deviceClient.connect(selectedPort)); setNotice("Serial connection opened."); }
    catch (err) { setError(err instanceof Error ? err.message : "Connection failed."); }
    finally { setBusy(false); }
  };

  const disconnect = async () => {
    setBusy(true); setError(""); setNotice("");
    try { setStatus(await deviceClient.disconnect()); setNotice("Device disconnected."); }
    catch (err) { setError(err instanceof Error ? err.message : "Disconnect failed."); }
    finally { setBusy(false); }
  };

  const ping = async () => {
    setBusy(true); setError(""); setNotice("");
    try { await deviceClient.ping(); setNotice("Ping command sent. Check the latest device response."); }
    catch (err) { setError(err instanceof Error ? err.message : "Ping failed."); }
    finally { setBusy(false); }
  };

  const device = status?.device ?? {};
  const recentEvents = status?.recent_events ?? [];

  return <section className="device-connection-layout">
    <div className="panel device-connection-card">
      <div className="panel-heading">
        <div><div className="eyebrow">LOCAL USB RELAY LINK</div><h2>ESP32 connection</h2><p>The hosted SURAKSHA website connects to the relay ESP32 through the USB bridge running on this same computer.</p></div>
        <StatusPill tone={status?.connected ? "good" : "warn"}>{status?.connected ? (status.telemetry_stale ? "Telemetry stale" : "Connected") : "Disconnected"}</StatusPill>
      </div>
      <div className="device-connection-state">
        <div className={`device-connection-icon ${status?.connected ? "is-connected" : ""}`}><Cable size={25}/></div>
        <div><strong>{status?.connected ? String(device.device_id ?? "ESP32 device") : "No active device"}</strong><span>{status?.connected ? `Port ${status.port} · ${status.baud_rate} baud${status.telemetry_stale ? " · no recent device data" : ""}` : "Connect a board running SURAKSHA firmware."}</span></div>
      </div>
      <label className="device-port-label">Serial port
        <select value={selectedPort} onChange={e => setSelectedPort(e.target.value)} disabled={!!status?.connected || busy}>
          <option value="">Select a detected port</option>
          {(status?.available_ports ?? []).map(port => <option key={port.device} value={port.device}>{port.device} — {port.description}</option>)}
        </select>
      </label>
      <div className="device-connection-actions">
        {!status?.connected ? <button className="button button-primary" onClick={connect} disabled={busy || !selectedPort}>{busy ? <LoaderCircle size={16}/> : <Cable size={16}/>} Connect device</button> : <>
          <button className="button button-secondary" onClick={ping} disabled={busy}><Send size={16}/> Send ping</button>
          <button className="button button-secondary" onClick={disconnect} disabled={busy}><Unplug size={16}/> Disconnect</button>
        </>}
        <button className="icon-button" onClick={() => void refresh()} disabled={busy} aria-label="Refresh device status"><RefreshCw size={17}/></button>
      </div>
      {error && <div className="device-feedback error"><CircleAlert size={15}/>{error}</div>}
      {notice && <div className="device-feedback success"><CheckCircle2 size={15}/>{notice}</div>}
      <div className="device-telemetry">
        <div><span>Button state</span><strong>{String(device.button ?? "—")}</strong></div>
        <div><span>Uptime</span><strong>{typeof device.uptime_ms === "number" ? `${Math.floor(device.uptime_ms / 1000)} sec` : "—"}</strong></div>
        <div><span>Last serial data</span><strong>{status?.last_seen ? new Date(status.last_seen).toLocaleTimeString() : "—"}</strong></div>
      </div>
    </div>
    <div className="panel device-events-card">
      <div className="panel-heading"><div><h2>Hardware events</h2><p>Events received by this local bridge.</p></div><StatusPill>{recentEvents.length} received</StatusPill></div>
      {recentEvents.length ? <div className="device-event-list">{recentEvents.slice().reverse().map((event, index) => <div className="device-event-row" key={`${event.received_at ?? "event"}-${index}`}><div className="device-event-symbol"><Activity size={16}/></div><div><strong>{event.type === "sos" ? "Physical SOS button pressed" : "Hardware event"}</strong><span>{event.device_id ?? "Unknown device"} · {event.trigger ?? "Serial event"}</span></div><time>{event.received_at ? new Date(event.received_at).toLocaleTimeString() : "Just now"}</time></div>)}</div> : <div className="empty-state"><Radio size={25}/><strong>No hardware events yet</strong><span>Press the ESP32 button after connecting the board.</span></div>}
      <p className="device-bridge-note">This panel reports the local USB link only. Cloud delivery also requires a paired device token and a working relay-to-Netlify connection. A received packet is not proof that a trusted contact has been notified.</p>
    </div>
  </section>;
}
