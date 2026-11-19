import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Activity, Bell, Check, Clock3, Compass, Heart, LifeBuoy, LockKeyhole, LogOut, MapPin, Menu, Navigation, Plus, Radio, Shield, ShieldCheck, Siren, Timer, Users, Wifi, X, AlertTriangle, UserPlus, LocateFixed } from "lucide-react";

type User = { id: string; display_name: string; username: string; created_at: string };
type TrustedItem = { invite_id: string; status: "pending" | "accepted"; direction: "sent" | "received"; user: User | null };
type AlertItem = { event_id: string; from_name: string; from_username: string; type: "sos" | "missed_checkin"; created_at: string; latitude: number | null; longitude: number | null; gps_accuracy_m: number | null; gps_valid: boolean; message: string };
type LiveLocation = { username: string; display_name: string; latitude: number; longitude: number; accuracy_m: number | null; updated_at: string };
type Tab = "overview" | "circle" | "timer" | "alerts" | "device";
const API = "";
const durations = [{ label: "1 min", seconds: 60 }, { label: "2 min", seconds: 120 }, { label: "5 min", seconds: 300 }, { label: "1 hour", seconds: 3600 }];

async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(API + path, { ...init, credentials: "include", headers: { "content-type": "application/json", ...(init.headers ?? {}) } });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error ?? `Request failed (${response.status})`);
  return data as T;
}
const fmt = (date: string) => new Date(date).toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
const mapUrl = (lat: number, lon: number) => `https://www.google.com/maps?q=${lat},${lon}`;

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authMode, setAuthMode] = useState<"login" | "register">("register");
  const [authName, setAuthName] = useState("");
  const [authUsername, setAuthUsername] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<Tab>("overview");
  const [trusted, setTrusted] = useState<TrustedItem[]>([]);
  const [inviteUsername, setInviteUsername] = useState("");
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [locations, setLocations] = useState<LiveLocation[]>([]);
  const [toast, setToast] = useState<{ title: string; body: string; kind: string } | null>(null);
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission | "unsupported">("default");
  const [sharingLocation, setSharingLocation] = useState(false);
  const [myLocation, setMyLocation] = useState<{ latitude: number; longitude: number; accuracy: number } | null>(null);
  const [gpsError, setGpsError] = useState("");
  const [duration, setDuration] = useState(300);
  const [remaining, setRemaining] = useState(300);
  const [timerActive, setTimerActive] = useState(false);
  const expirySent = useRef(false);
  const [sendingSOS, setSendingSOS] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [deviceStatus, setDeviceStatus] = useState<"offline" | "local-server">("offline");

  const refreshData = useCallback(async () => {
    const [circle, history, live] = await Promise.all([
      api<TrustedItem[]>("/api/v1/trusted"),
      api<AlertItem[]>("/api/v1/alerts"),
      api<LiveLocation[]>("/api/v1/location")
    ]);
    setTrusted(circle); setAlerts(history); setLocations(live);
  }, []);

  useEffect(() => {
    api<{ user: User | null }>("/api/v1/auth/me").then(result => setUser(result.user)).catch(() => setError("Could not reach the local SURAKSHA server."));
    if ("Notification" in window) setNotificationPermission(Notification.permission);
    else setNotificationPermission("unsupported");
  }, []);

  useEffect(() => {
    if (!user) return;
    refreshData().catch(e => setError(e.message));
    const stream = new EventSource("/events", { withCredentials: true });
    stream.onopen = () => setDeviceStatus("local-server");
    stream.onerror = () => setDeviceStatus("offline");
    stream.onmessage = event => {
      try {
        const message = JSON.parse(event.data);
        if (message.type === "alert" && message.alert) {
          const alert = message.alert as AlertItem;
          setAlerts(old => [alert, ...old.filter(a => a.event_id !== alert.event_id)]);
          setToast({ title: alert.type === "sos" ? "SOS ALERT" : "MISSED SAFETY CHECK-IN", body: `${alert.from_name} · ${alert.message}`, kind: "danger" });
          if ("Notification" in window && Notification.permission === "granted") {
            new Notification(alert.type === "sos" ? "SURAKSHA SOS ALERT" : "SURAKSHA missed check-in", { body: `${alert.from_name}: ${alert.message}`, tag: alert.event_id, icon: "/Suraksha%202.0%20Safety%20Shield%20Logo%20(1).png" });
          }
        } else if (message.type === "invite") {
          setToast({ title: "TRUSTED CIRCLE INVITATION", body: `${message.invite.from.display_name} wants to connect with you.`, kind: "info" });
          refreshData().catch(() => undefined);
        } else if (message.type === "location" && message.location) {
          const location = message.location as LiveLocation;
          setLocations(old => [location, ...old.filter(item => item.username !== location.username)]);
        } else if (message.type === "trusted_connected") {
          setToast({ title: "TRUSTED CIRCLE UPDATED", body: `You are now connected with @${message.username}.`, kind: "success" });
          refreshData().catch(() => undefined);
        }
      } catch { /* Ignore malformed live events. */ }
    };
    return () => stream.close();
  }, [user, refreshData]);

  useEffect(() => {
    if (!timerActive) return;
    const id = window.setInterval(() => setRemaining(value => {
      if (value <= 1) { setTimerActive(false); return 0; }
      return value - 1;
    }), 1000);
    return () => window.clearInterval(id);
  }, [timerActive]);

  useEffect(() => {
    if (timerActive || remaining !== 0 || expirySent.current) return;
    expirySent.current = true;
    api("/api/v1/alerts", { method: "POST", body: JSON.stringify({ type: "missed_checkin", ...(myLocation ? { gps_valid: true, latitude: myLocation.latitude, longitude: myLocation.longitude, gps_accuracy_m: myLocation.accuracy } : {}) }) })
      .then(() => { setToast({ title: "SAFETY TIMER EXPIRED", body: "Your trusted circle has been alerted on this local network.", kind: "danger" }); refreshData().catch(() => undefined); })
      .catch(e => setError(`Timer expired, but the local server could not be reached: ${e.message}`));
  }, [timerActive, remaining, myLocation, refreshData]);

  useEffect(() => {
    if (!sharingLocation || !user || !("geolocation" in navigator)) return;
    const watchId = navigator.geolocation.watchPosition(position => {
      const loc = { latitude: position.coords.latitude, longitude: position.coords.longitude, accuracy: position.coords.accuracy };
      setMyLocation(loc); setGpsError("");
      api("/api/v1/location", { method: "POST", body: JSON.stringify({ ...loc, accuracy_m: loc.accuracy }) }).catch(e => setGpsError(e.message));
    }, e => setGpsError(e.message), { enableHighAccuracy: true, maximumAge: 5000, timeout: 15000 });
    return () => navigator.geolocation.clearWatch(watchId);
  }, [sharingLocation, user]);

  const acceptedCount = trusted.filter(item => item.status === "accepted").length;
  const pendingInvites = trusted.filter(item => item.direction === "received" && item.status === "pending");
  const timerLabel = useMemo(() => `${String(Math.floor(remaining / 60)).padStart(2, "0")}:${String(remaining % 60).padStart(2, "0")}`, [remaining]);

  async function submitAuth(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError("");
    try {
      const result = await api<{ user: User }>(`/api/v1/auth/${authMode}`, { method: "POST", body: JSON.stringify({ display_name: authName, username: authUsername, password: authPassword }) });
      setUser(result.user); setAuthPassword("");
    } catch (e) { setError(e instanceof Error ? e.message : "Could not create account."); }
    finally { setBusy(false); }
  }
  async function logout() {
    await api("/api/v1/auth/logout", { method: "POST", body: "{}" }).catch(() => undefined);
    setUser(null); setTrusted([]); setAlerts([]); setLocations([]); setTab("overview");
  }
  async function invite(e: React.FormEvent) {
    e.preventDefault(); setError("");
    try { await api("/api/v1/trusted/invite", { method: "POST", body: JSON.stringify({ username: inviteUsername }) }); setInviteUsername(""); await refreshData(); setToast({ title: "INVITATION SENT", body: "Your request is waiting for the other person to accept.", kind: "success" }); }
    catch (e) { setError(e instanceof Error ? e.message : "Invitation failed."); }
  }
  async function acceptInvite(id: string) {
    try { await api(`/api/v1/trusted/${id}/accept`, { method: "POST", body: "{}" }); await refreshData(); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not accept invitation."); }
  }
  async function requestNotifications() {
    if (!("Notification" in window)) { setNotificationPermission("unsupported"); return; }
    const permission = await Notification.requestPermission(); setNotificationPermission(permission);
  }
  function getPosition(): Promise<{ latitude: number; longitude: number; accuracy: number } | null> {
    return new Promise(resolve => {
      if (!navigator.geolocation) { setGpsError("This browser does not support GPS location."); resolve(null); return; }
      navigator.geolocation.getCurrentPosition(p => resolve({ latitude: p.coords.latitude, longitude: p.coords.longitude, accuracy: p.coords.accuracy }), e => { setGpsError(e.message); resolve(null); }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 5000 });
    });
  }
  async function sendSOS() {
    setSendingSOS(true); setError("");
    try {
      const loc = await getPosition();
      const result = await api<{ notified_connected_users: number }>("/api/v1/alerts", { method: "POST", body: JSON.stringify({ type: "sos", gps_valid: !!loc, latitude: loc?.latitude, longitude: loc?.longitude, gps_accuracy_m: loc?.accuracy }) });
      setToast({ title: "SOS SENT TO LOCAL NETWORK", body: `Server accepted alert. ${result.notified_connected_users} trusted connection(s) can receive it while connected.`, kind: "danger" });
      await refreshData();
    } catch (e) { setError(e instanceof Error ? e.message : "SOS could not be sent."); }
    finally { setSendingSOS(false); }
  }
  function startTimer() { expirySent.current = false; setRemaining(duration); setTimerActive(true); setError(""); }
  async function checkIn() {
    expirySent.current = true;
    setTimerActive(false); setRemaining(duration);
    setToast({ title: "CHECK-IN CONFIRMED", body: "You marked yourself safe. No missed-check-in alert was sent.", kind: "success" });
  }

  if (!user) return <div className="auth-shell"><div className="auth-card"><div className="auth-brand"><img src="/Suraksha%202.0%20Safety%20Shield%20Logo%20(1).png" alt="SURAKSHA logo"/><div><strong>SURAKSHA</strong><span>PERSONAL SAFETY NETWORK</span></div></div><div className="auth-kicker"><ShieldCheck size={15}/> PRIVATE LOCAL SAFETY NETWORK</div><h1>{authMode === "register" ? "Create your safety account." : "Welcome back."}</h1><p className="auth-intro">Connect with people you trust and build your own safety circle. Accounts are stored on this local SURAKSHA server.</p><form onSubmit={submitAuth} className="auth-form">{authMode === "register" && <label>Your full name<input value={authName} onChange={e => setAuthName(e.target.value)} placeholder="e.g. Suprim Ojha" required minLength={2}/></label>}<label>Username<input value={authUsername} onChange={e => setAuthUsername(e.target.value.toLowerCase())} placeholder="choose_a_username" required minLength={3} maxLength={24} pattern="[a-z0-9_]+"/></label><label>Password<input type="password" value={authPassword} onChange={e => setAuthPassword(e.target.value)} placeholder="At least 8 characters" required minLength={8}/></label>{error && <div className="app-error" role="alert">{error}</div>}<button className="button button-primary full-button" disabled={busy}>{busy ? "Please wait…" : authMode === "register" ? "Create account" : "Sign in"}</button></form><button className="auth-switch" onClick={() => { setAuthMode(authMode === "register" ? "login" : "register"); setError(""); }}>{authMode === "register" ? "Already registered? Sign in" : "New to SURAKSHA? Create an account"}</button><div className="auth-security"><LockKeyhole size={14}/> Passwords are hashed. This local prototype does not use a cloud identity provider.</div></div></div>;

  const nav: { id: Tab; label: string; icon: typeof Activity }[] = [{ id: "overview", label: "Overview", icon: Activity }, { id: "circle", label: "Trusted circle", icon: Users }, { id: "timer", label: "Safe timer", icon: Timer }, { id: "alerts", label: "Alerts", icon: Bell }, { id: "device", label: "Device & GPS", icon: Radio }];
  return <div className="app-shell">
    {mobileNav && <button className="sidebar-backdrop" aria-label="Close menu" onClick={() => setMobileNav(false)}/>}
    <aside className={`sidebar ${mobileNav ? "sidebar-open" : ""}`}>
      <div className="brand"><img className="brand-logo" src="/Suraksha%202.0%20Safety%20Shield%20Logo%20(1).png" alt="SURAKSHA logo"/><div className="brand-copy"><strong>SURAKSHA</strong><span>PERSONAL SAFETY NETWORK</span></div></div>
      <div className="workspace-label">SAFETY WORKSPACE</div><nav>{nav.map(item => { const Icon = item.icon; return <button key={item.id} className={`nav-item ${tab === item.id ? "active" : ""}`} onClick={() => { setTab(item.id); setMobileNav(false); }}><Icon size={17}/><span>{item.label}</span>{item.id === "circle" && <em>{acceptedCount}</em>}</button>; })}</nav>
      <div className="sidebar-spacer"/>
      <div className="sidebar-help"><div className="help-icon"><LifeBuoy size={18}/></div><strong>Local network mode</strong><p>Both phones must stay on the same Wi-Fi network. No internet push is available offline.</p></div>
      <div className="profile"><div className="avatar user-avatar">{user.display_name.split(" ").map(x=>x[0]).slice(0,2).join("").toUpperCase()}</div><div className="profile-copy"><strong>{user.display_name}</strong><span>@{user.username}</span></div><button className="icon-button" onClick={logout} title="Sign out"><LogOut size={16}/></button></div>
    </aside>
    <main className="main-area">
      <header className="topbar"><button className="mobile-menu icon-button" onClick={() => setMobileNav(v=>!v)} aria-label="Toggle navigation"><Menu size={20}/></button><div className="breadcrumbs">SURAKSHA <span>/</span> <strong>{nav.find(n=>n.id===tab)?.label}</strong></div><div className="topbar-right"><span className={`network-pill ${deviceStatus}`}><i/>{deviceStatus === "local-server" ? "Local server connected" : "Reconnecting"}</span><button className="icon-button" onClick={requestNotifications} title="Enable notifications"><Bell size={18}/></button></div></header>
      <div className="page-content">
        <div className="page-heading"><div><div className="eyebrow">YOUR PRIVATE SAFETY NETWORK</div><h1>{tab === "overview" ? `Stay connected, ${user.display_name.split(" ")[0]}.` : nav.find(n=>n.id===tab)?.label}</h1><p>{tab === "overview" ? "Your trusted people, live location and safety check-ins in one place." : "Manage your personal safety network."}</p></div><div className="heading-actions"><button className="button button-secondary" onClick={()=>setTab("circle")}><Users size={16}/> Trusted circle</button><button className="button button-primary" onClick={sendSOS} disabled={sendingSOS}><Siren size={16}/>{sendingSOS ? "Sending…" : "Send SOS"}</button></div></div>
        {error && <div className="app-error page-error"><AlertTriangle size={16}/>{error}<button onClick={()=>setError("")}><X size={15}/></button></div>}
        {toast && <div className={`floating-alert ${toast.kind}`} role="status"><div className="floating-alert-icon"><Bell size={19}/></div><div><strong>{toast.title}</strong><span>{toast.body}</span></div><button onClick={()=>setToast(null)} aria-label="Dismiss"><X size={17}/></button></div>}
        {tab === "overview" && <>
          <div className="demo-banner"><div className="banner-icon"><Wifi size={17}/></div><div><strong>Offline local network</strong><span>Live app-to-app updates work while both phones are connected to this SURAKSHA server over the same Wi-Fi LAN.</span></div></div>
          <section className="metric-grid"><Metric icon={<Users size={18}/>} label="Trusted connections" value={String(acceptedCount).padStart(2,"0")} note="Accepted accounts"/><Metric icon={<Bell size={18}/>} label="Notifications" value={notificationPermission === "granted" ? "Enabled" : "Off"} note="Browser permission"/><Metric icon={<MapPin size={18}/>} label="Your GPS" value={myLocation ? "Live" : "Not shared"} note={myLocation ? `±${Math.round(myLocation.accuracy)} m accuracy` : "Enable location sharing"} /><Metric icon={<Radio size={18}/>} label="Network" value={deviceStatus === "local-server" ? "Online" : "Offline"} note="Local server status"/></section>
          <section className="overview-grid"><div className="panel sos-panel"><div className="panel-heading"><div><div className="eyebrow">EMERGENCY CONTROL</div><h2>Need help now?</h2><p>Send an SOS to your accepted trusted circle.</p></div><div className="shield-mini"><Shield size={19}/></div></div><button className="sos-button" onClick={sendSOS} disabled={sendingSOS}><span className="sos-ring"><Siren size={31}/></span><strong>{sendingSOS ? "SENDING SOS…" : "SEND SOS ALERT"}</strong><small>Notifies connected trusted-circle apps</small></button><div className="sos-bottom"><span><LockKeyhole size={14}/> Local network delivery</span><span>{acceptedCount} connected accounts</span></div></div>
            <div className="panel location-panel"><div className="panel-heading"><div><div className="eyebrow">LIVE LOCATION</div><h2>Location sharing</h2><p>Share your browser GPS with accepted contacts.</p></div><span className={sharingLocation ? "live-tag" : "offline-tag"}>{sharingLocation ? "LIVE" : "PAUSED"}</span></div><div className="gps-card"><LocateFixed size={24}/><div><strong>{myLocation ? `${myLocation.latitude.toFixed(5)}, ${myLocation.longitude.toFixed(5)}` : "Waiting for GPS permission"}</strong><span>{myLocation ? `Accuracy ±${Math.round(myLocation.accuracy)} metres` : "Enable location sharing below"}</span></div></div>{gpsError && <p className="gps-error">{gpsError}</p>}<button className={`button ${sharingLocation ? "button-secondary" : "button-primary"} full-button`} onClick={()=>setSharingLocation(v=>!v)}><MapPin size={16}/>{sharingLocation ? "Stop sharing location" : "Share my live location"}</button></div></section>
          <section className="lower-grid"><div className="panel"><div className="panel-heading"><div><h2>Your trusted circle</h2><p>People who can receive your local SOS.</p></div><button className="text-button" onClick={()=>setTab("circle")}>Manage <Plus size={14}/></button></div>{trusted.filter(t=>t.status==="accepted").slice(0,4).map(t=><div className="mini-contact" key={t.invite_id}><div className="avatar">{t.user?.display_name.split(" ").map(x=>x[0]).slice(0,2).join("")}</div><span><strong>{t.user?.display_name}</strong><small>@{t.user?.username}</small></span><span className="live-tag">CONNECTED</span></div>)}{acceptedCount===0 && <p className="empty-inline">No trusted connections yet. Invite another registered account.</p>}</div><div className="panel"><div className="panel-heading"><div><h2>Safe timer</h2><p>Choose a check-in deadline.</p></div><Timer size={19}/></div><div className="timer-preview"><strong>{timerActive ? timerLabel : durations.find(d=>d.seconds===duration)?.label}</strong><span>{timerActive ? "Countdown running" : "Ready to start"}</span></div><button className="button button-secondary full-button" onClick={()=>setTab("timer")}>Configure safe timer</button></div></section>
          <section className="panel recent-panel"><div className="panel-heading"><div><h2>Recent alerts</h2><p>Activity from your trusted circle.</p></div><button className="text-button" onClick={()=>setTab("alerts")}>View all</button></div><AlertList alerts={alerts.slice(0,4)}/></section>
        </>}
        {tab === "circle" && <section className="content-grid contacts-layout"><div className="panel"><div className="panel-heading"><div><h2>Trusted circle</h2><p>Only accepted connections receive your alerts.</p></div><span className="live-tag">{acceptedCount} CONNECTED</span></div>{pendingInvites.map(item=><div className="invite-row" key={item.invite_id}><div><strong>{item.user?.display_name}</strong><span>@{item.user?.username} invited you</span></div><button className="button button-primary" onClick={()=>acceptInvite(item.invite_id)}><Check size={15}/> Accept</button></div>)}{trusted.map(item=><div className="contact-row" key={item.invite_id}><div className="avatar">{item.user?.display_name.split(" ").map(x=>x[0]).slice(0,2).join("")}</div><div className="contact-info"><strong>{item.user?.display_name}</strong><span>@{item.user?.username} · {item.direction==="sent" ? "Invitation sent" : "Invited you"}</span></div><span className={item.status==="accepted" ? "live-tag" : "offline-tag"}>{item.status==="accepted" ? "CONNECTED" : "PENDING"}</span></div>)}{trusted.length===0 && <div className="empty-state"><Users size={25}/><strong>Your circle starts here</strong><span>Invite another registered SURAKSHA account.</span></div>}</div><form className="panel add-contact" onSubmit={invite}><div className="panel-heading"><div><h2>Connect a person</h2><p>Both people must have an account.</p></div><UserPlus size={20}/></div><label>SURAKSHA username<input value={inviteUsername} onChange={e=>setInviteUsername(e.target.value.toLowerCase())} placeholder="e.g. anisha_rai" pattern="[a-z0-9_]{3,24}" required/></label><button className="button button-primary full-button"><Plus size={16}/> Send connection request</button><p className="form-note"><LockKeyhole size={13}/> The other person must accept before receiving your SOS alerts.</p></form></section>}
        {tab === "timer" && <section className="journey-page"><div className="panel journey-main"><div className="eyebrow">PERSONAL SAFETY CHECK-IN</div><div className="journey-orbit"><div className="orbit-inner"><Timer size={26}/><strong>{timerLabel}</strong><span>{timerActive ? "TIME REMAINING" : "READY TO START"}</span></div></div><h2>{timerActive ? "Your safety timer is active" : "Set your safe timer"}</h2><p>Choose when you expect to check in. If the timer reaches zero, SURAKSHA sends a missed-check-in alert to your accepted trusted circle.</p><div className="duration-options">{durations.map(item=><button key={item.seconds} className={duration===item.seconds ? "duration-option selected" : "duration-option"} disabled={timerActive} onClick={()=>{setDuration(item.seconds);setRemaining(item.seconds);}}>{item.label}</button>)}</div>{timerActive ? <div className="journey-actions"><button className="button button-primary" onClick={checkIn}><Check size={16}/> I'm safe — check in</button><button className="button button-secondary" onClick={()=>{expirySent.current=true;setTimerActive(false);setRemaining(duration);}}>Cancel timer</button></div> : <button className="button button-primary" onClick={startTimer}><Timer size={16}/> Start {durations.find(d=>d.seconds===duration)?.label} timer</button>}<div className="journey-footnote"><Shield size={15}/> Keep this app connected to the local network for timely alert delivery.</div></div><div className="panel journey-side"><h3>How safe timer works</h3><div className="step-list"><div><b>01</b><span><strong>Choose your duration</strong><small>1 minute, 2 minutes, 5 minutes or 1 hour.</small></span></div><div><b>02</b><span><strong>Check in before time runs out</strong><small>Tap “I'm safe” to cancel escalation.</small></span></div><div><b>03</b><span><strong>Trusted circle gets notified</strong><small>If the countdown expires, the server sends a missed-check-in alert.</small></span></div></div></div></section>}
        {tab === "alerts" && <section className="panel history-panel"><div className="panel-heading"><div><h2>Alert activity</h2><p>SOS and missed check-ins shared with your account.</p></div><span className="live-tag">LIVE UPDATES</span></div><AlertList alerts={alerts}/></section>}
        {tab === "device" && <section className="device-grid"><div className="panel device-card"><div className="device-symbol"><Radio size={22}/></div><h2>LoRa gateway integration</h2><p>The account and app notification path is ready for local network events. Hardware radio forwarding still needs to be connected and tested.</p><div className="device-metrics"><span><Wifi size={14}/> Local server <b>{deviceStatus==="local-server" ? "Connected" : "Disconnected"}</b></span><span><Radio size={14}/> LoRa gateway <b>Not paired</b></span><span><MapPin size={14}/> Browser GPS <b>{myLocation ? "Available" : "Not shared"}</b></span></div></div><div className="panel"><h2>Trusted circle live locations</h2>{locations.map(loc=><div className="contact-row" key={loc.username}><div className="avatar"><MapPin size={16}/></div><div className="contact-info"><strong>{loc.display_name}</strong><span>{loc.latitude.toFixed(5)}, {loc.longitude.toFixed(5)} · ±{Math.round(loc.accuracy_m ?? 0)}m</span></div><a className="text-button" href={mapUrl(loc.latitude,loc.longitude)} target="_blank" rel="noreferrer">Map ↗</a></div>)}{locations.length===0 && <p className="empty-inline">No trusted contacts are sharing live location right now.</p>}</div></section>}
        <footer className="footer"><span>© 2026 SURAKSHA · Local safety network prototype</span><span><LockKeyhole size={12}/> Consent-based sharing</span></footer>
      </div>
    </main>
  </div>;
}

function Metric({ icon, label, value, note }: { icon: React.ReactNode; label: string; value: string; note: string }) { return <div className="panel metric-card"><div className="metric-icon blue">{icon}</div><span className="metric-label">{label}</span><strong className="metric-value">{value}</strong><small>{note}</small></div>; }
function AlertList({ alerts }: { alerts: AlertItem[] }) { return <div className="event-list">{alerts.map(alert=><div className="event-row" key={alert.event_id}><div className="event-dot dot-0"><Siren size={15}/></div><div className="event-copy"><strong>{alert.type==="sos" ? `SOS · ${alert.from_name}` : `Missed check-in · ${alert.from_name}`}</strong><span>{alert.message}</span>{alert.gps_valid && alert.latitude!==null && alert.longitude!==null && <a href={mapUrl(alert.latitude,alert.longitude)} target="_blank" rel="noreferrer">Open GPS location ↗</a>}</div><span className="event-time">{fmt(alert.created_at)}</span><span className="live-tag">RECEIVED</span></div>)}{alerts.length===0 && <div className="empty-inline">No alerts received yet.</div>}</div>; }
