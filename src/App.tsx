import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { supabase } from "./lib/supabase";
import IncidentMap from "./components/IncidentMap";
import LandingPage from "./components/landing/LandingPage";
import DevicePairing from "./components/DevicePairing";
import GPSDashboard from "./components/GPSDashboard";
import { Activity, Bell, Check, Clock3, Compass, Heart, LifeBuoy, LockKeyhole, LogOut, MapPin, Menu, Navigation, Plus, Radio, Shield, ShieldCheck, Siren, Timer, Users, Wifi, X, AlertTriangle, UserPlus, LocateFixed } from "lucide-react";

type User = { id: string; display_name: string; username: string; created_at: string };
type TrustedItem = { invite_id: string; status: "pending" | "accepted"; direction: "sent" | "received"; user: User | null };
type AlertItem = { user_id: string; event_id: string; from_name: string; from_username: string; type: "sos" | "missed_checkin"; created_at: string; latitude: number | null; longitude: number | null; gps_accuracy_m: number | null; gps_valid: boolean; message: string };
type TrackPoint = { user_id: string; latitude: number; longitude: number; accuracy_m: number | null; captured_at: string };
type LiveLocation = { username: string; display_name: string; latitude: number; longitude: number; accuracy_m: number | null; updated_at: string };
type Tab = "overview" | "circle" | "timer" | "alerts" | "device" | "gps";
const durations = [{ label: "1 min", seconds: 60 }, { label: "2 min", seconds: 120 }, { label: "5 min", seconds: 300 }, { label: "1 hour", seconds: 3600 }];

const fmt = (date: string) => new Date(date).toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
const mapUrl = (lat: number, lon: number) => `https://www.google.com/maps?q=${lat},${lon}`;

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authMode, setAuthMode] = useState<"login" | "register">("register");
  const [authName, setAuthName] = useState("");
  const [searchResults, setSearchResults] = useState<User[]>([]);
  const [authUsername, setAuthUsername] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<Tab>("overview");
  const [trusted, setTrusted] = useState<TrustedItem[]>([]);
  const [inviteUsername, setInviteUsername] = useState("");
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [locations, setLocations] = useState<LiveLocation[]>([]);
  const [tracks, setTracks] = useState<Record<string, TrackPoint[]>>({});
  const [toast, setToast] = useState<{ title: string; body: string; kind: string } | null>(null);
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission | "unsupported">("default");
  const [sharingLocation, setSharingLocation] = useState(false);
  const [myLocation, setMyLocation] = useState<{ latitude: number; longitude: number; accuracy: number } | null>(null);
  const [gpsError, setGpsError] = useState("");
  const [duration, setDuration] = useState(300);
  const [remaining, setRemaining] = useState(300);
  const [timerActive, setTimerActive] = useState(false);
  const [activeTimerId, setActiveTimerId] = useState<string | null>(null);
  const expirySent = useRef(false);
  const [sendingSOS, setSendingSOS] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [deviceStatus, setDeviceStatus] = useState<"offline" | "cloud-connected">("offline");

  const refreshData = useCallback(async () => {
    if (!user) return;
    const { data: invites, error: inviteError } = await supabase.from("trusted_invites").select("id,requester_id,addressee_id,status,created_at").or(`requester_id.eq.${user.id},addressee_id.eq.${user.id}`).order("created_at", { ascending: false });
    if (inviteError) throw inviteError;
    const rows = invites ?? [];
    const ids = [...new Set(rows.map(row => row.requester_id === user.id ? row.addressee_id : row.requester_id))];
    const { data: people, error: peopleError } = ids.length ? await supabase.from("profiles").select("id,username,display_name,created_at").in("id", ids) : { data: [], error: null };
    if (peopleError) throw peopleError;
    const profiles = new Map((people ?? []).map(person => [person.id, person]));
    setTrusted(rows.map(row => ({ invite_id: row.id, status: row.status, direction: row.requester_id === user.id ? "sent" : "received", user: profiles.get(row.requester_id === user.id ? row.addressee_id : row.requester_id) ?? null })));
    const { data: events, error: eventsError } = await supabase.from("safety_events").select("id,user_id,event_type,message,latitude,longitude,gps_accuracy_m,created_at").order("created_at", { ascending: false }).limit(50);
    if (eventsError) throw eventsError;
    const eventIds = [...new Set((events ?? []).map(row => row.user_id))];
    const { data: eventPeople } = eventIds.length ? await supabase.from("profiles").select("id,username,display_name").in("id", eventIds) : { data: [] };
    const eventProfiles = new Map((eventPeople ?? []).map(person => [person.id, person]));
    setAlerts((events ?? []).map(row => { const p = eventProfiles.get(row.user_id); return { user_id: row.user_id, event_id: row.id, from_name: p?.display_name ?? "SURAKSHA user", from_username: p?.username ?? "", type: row.event_type, created_at: row.created_at, latitude: row.latitude, longitude: row.longitude, gps_accuracy_m: row.gps_accuracy_m, gps_valid: row.latitude !== null && row.longitude !== null, message: row.message }; }));
    const { data: live, error: liveError } = await supabase.from("live_locations").select("user_id,latitude,longitude,accuracy_m,updated_at");
    if (liveError) throw liveError;
    const liveIds = [...new Set((live ?? []).map(row => row.user_id))];
    const { data: livePeople } = liveIds.length ? await supabase.from("profiles").select("id,username,display_name").in("id", liveIds) : { data: [] };
    const liveProfiles = new Map((livePeople ?? []).map(person => [person.id, person]));
    setLocations((live ?? []).flatMap(row => { const p = liveProfiles.get(row.user_id); return p ? [{ username: p.username, display_name: p.display_name, latitude: row.latitude, longitude: row.longitude, accuracy_m: row.accuracy_m, updated_at: row.updated_at }] : []; }));
    const { data: points } = eventIds.length ? await supabase.from("location_history").select("user_id,latitude,longitude,accuracy_m,captured_at").in("user_id", eventIds).order("captured_at", { ascending: true }).limit(1500) : { data: [] };
    const grouped: Record<string, TrackPoint[]> = {};
    for (const point of points ?? []) (grouped[point.user_id] ??= []).push(point);
    setTracks(grouped);
    const { data: activeTimer } = await supabase.from("safety_timers").select("id,expires_at").eq("user_id", user.id).eq("status", "active").order("created_at", { ascending: false }).limit(1).maybeSingle();
    if (activeTimer) {
      const secondsLeft = Math.max(0, Math.ceil((new Date(activeTimer.expires_at).getTime() - Date.now()) / 1000));
      setActiveTimerId(activeTimer.id);
      setRemaining(secondsLeft);
      setTimerActive(secondsLeft > 0);
    } else {
      setActiveTimerId(null);
      setTimerActive(false);
    }
    setDeviceStatus("cloud-connected");
  }, [user]);

  useEffect(() => {
    let alive = true;
    supabase.auth.getSession().then(async ({ data, error: sessionError }) => {
      if (sessionError) throw sessionError;
      if (!data.session) return;
      const { data: profile, error: profileError } = await supabase.from("profiles").select("id,username,display_name,created_at").eq("id", data.session.user.id).single();
      if (profileError) throw profileError;
      if (alive) setUser(profile);
    }).catch(e => { if (alive) setError(e instanceof Error ? e.message : "Could not connect to SURAKSHA cloud."); });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) { setUser(null); return; }
      window.setTimeout(async () => { const { data: profile } = await supabase.from("profiles").select("id,username,display_name,created_at").eq("id", session.user.id).single(); if (alive && profile) setUser(profile); }, 0);
    });
    if ("Notification" in window) setNotificationPermission(Notification.permission); else setNotificationPermission("unsupported");
    return () => { alive = false; listener.subscription.unsubscribe(); };
  }, []);

  useEffect(() => {
    if (!user) return;
    refreshData().catch(e => setError(e.message));
    const channel = supabase.channel("suraksha-dashboard")
      .on("postgres_changes", { event: "*", schema: "public", table: "trusted_invites" }, () => refreshData().catch(() => undefined))
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "safety_events" }, payload => {
        refreshData().catch(() => undefined);
        const row = payload.new as { user_id?: string; event_type?: string; message?: string };
        if (row.user_id && row.user_id !== user.id && "Notification" in window && Notification.permission === "granted") {
          new Notification(row.event_type === "sos" ? "SURAKSHA SOS alert" : "SURAKSHA safety timer", { body: row.message || "A trusted contact needs your attention." });
        }
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "live_locations" }, () => refreshData().catch(() => undefined))
      .on("postgres_changes", { event: "*", schema: "public", table: "location_history" }, () => refreshData().catch(() => undefined))
      .subscribe(status => setDeviceStatus(status === "SUBSCRIBED" ? "cloud-connected" : "offline"));
    return () => { supabase.removeChannel(channel); };
  }, [user, refreshData]);

  useEffect(() => {
    if (!user || inviteUsername.trim().length < 2) { setSearchResults([]); return; }
    let active = true;
    const timer = window.setTimeout(async () => {
      const term = inviteUsername.trim().replace(/[%_]/g, "");
      const { data } = await supabase.from("profiles").select("id,username,display_name,created_at").ilike("username", `${term}%`).neq("id", user.id).limit(8);
      if (active) setSearchResults(data ?? []);
    }, 250);
    return () => { active = false; window.clearTimeout(timer); };
  }, [inviteUsername, user]);

  useEffect(() => {
    if (!timerActive) return;
    const id = window.setInterval(() => setRemaining(value => {
      if (value <= 1) { setTimerActive(false); return 0; }
      return value - 1;
    }), 1000);
    return () => window.clearInterval(id);
  }, [timerActive]);

  useEffect(() => {
    if (timerActive || remaining !== 0 || expirySent.current || !activeTimerId || !user) return;
    expirySent.current = true;
    setToast({ title: "SAFETY TIMER EXPIRED", body: "The cloud timer is processing your trusted-circle alert.", kind: "danger" });
    refreshData().catch(() => undefined);
  }, [timerActive, remaining, activeTimerId, refreshData, user]);

  useEffect(() => {
    if (!sharingLocation || !user || !("geolocation" in navigator)) return;
    const watchId = navigator.geolocation.watchPosition(position => {
      const loc = { latitude: position.coords.latitude, longitude: position.coords.longitude, accuracy: position.coords.accuracy };
      setMyLocation(loc); setGpsError("");
      supabase.from("live_locations").upsert({ user_id: user.id, latitude: loc.latitude, longitude: loc.longitude, accuracy_m: loc.accuracy, updated_at: new Date().toISOString() }).then(({ error: locationError }) => { if (locationError) setGpsError(locationError.message); });
      supabase.from("location_history").insert({ user_id: user.id, latitude: loc.latitude, longitude: loc.longitude, accuracy_m: loc.accuracy, source: "website", captured_at: new Date().toISOString() }).then(({ error: historyError }) => { if (historyError) setGpsError(historyError.message); });
    }, e => setGpsError(e.message), { enableHighAccuracy: true, maximumAge: 5000, timeout: 15000 });
    return () => navigator.geolocation.clearWatch(watchId);
  }, [sharingLocation, user]);

  const acceptedCount = trusted.filter(item => item.status === "accepted").length;
  const pendingInvites = trusted.filter(item => item.direction === "received" && item.status === "pending");
  const timerLabel = useMemo(() => `${String(Math.floor(remaining / 60)).padStart(2, "0")}:${String(remaining % 60).padStart(2, "0")}`, [remaining]);

  async function submitAuth(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError("");
    try {
      const username = authUsername.trim().toLowerCase();
      if (!/^[a-z0-9_]{3,24}$/.test(username)) throw new Error("Username must be 3–24 characters using letters, numbers or underscores.");
      const internalIdentity = `${username}@users.suraksha.invalid`;
      if (authMode === "register") {
        const response = await fetch("/.netlify/functions/register", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username, display_name: authName.trim(), password: authPassword })
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(result.error || "Account registration failed.");
        const { error: signInError } = await supabase.auth.signInWithPassword({ email: internalIdentity, password: authPassword });
        if (signInError) throw signInError;
        setToast({ title: "ACCOUNT CREATED", body: "Your username-only SURAKSHA account is ready.", kind: "success" });
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({ email: internalIdentity, password: authPassword });
        if (signInError) throw signInError;
      }
      setAuthPassword("");
    } catch (e) { setError(e instanceof Error ? e.message : "Authentication failed."); }
    finally { setBusy(false); }
  }
  async function logout() {
    await supabase.auth.signOut();
    setUser(null); setTrusted([]); setAlerts([]); setLocations([]); setTab("overview");
  }
  async function invite(e: React.FormEvent) {
    e.preventDefault(); setError("");
    try {
      if (!user) throw new Error("Sign in to send an invitation.");
      const { data: target, error: findError } = await supabase.from("profiles").select("id,username").eq("username", inviteUsername.trim().toLowerCase()).maybeSingle();
      if (findError) throw findError;
      if (!target) throw new Error("No SURAKSHA account found with that username.");
      if (target.id === user.id) throw new Error("You cannot add your own account.");
      const { error: inviteError } = await supabase.from("trusted_invites").insert({ requester_id: user.id, addressee_id: target.id });
      if (inviteError) throw inviteError;
      setInviteUsername(""); setSearchResults([]); await refreshData();
      setToast({ title: "INVITATION SENT", body: `Your request to @${target.username} is waiting for acceptance.`, kind: "success" });
    } catch (e) { setError(e instanceof Error ? e.message : "Invitation failed."); }
  }
  async function acceptInvite(id: string) {
    try { const { error: acceptError } = await supabase.from("trusted_invites").update({ status: "accepted" }).eq("id", id); if (acceptError) throw acceptError; await refreshData(); }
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
    if (!user) return;
    setSendingSOS(true); setError("");
    try {
      const loc = await getPosition();
      const { error: eventError } = await supabase.from("safety_events").insert({ user_id: user.id, event_type: "sos", message: "SOS alert activated from website", ...(loc ? { latitude: loc.latitude, longitude: loc.longitude, gps_accuracy_m: loc.accuracy } : {}) });
      if (eventError) throw eventError;
      if (loc) { await supabase.from("live_locations").upsert({ user_id: user.id, latitude: loc.latitude, longitude: loc.longitude, accuracy_m: loc.accuracy, updated_at: new Date().toISOString() }); await supabase.from("location_history").insert({ user_id: user.id, latitude: loc.latitude, longitude: loc.longitude, accuracy_m: loc.accuracy, source: "website_sos", captured_at: new Date().toISOString() }); }
      setToast({ title: "SOS ALERT RECORDED", body: "Your accepted trusted circle can see this alert in SURAKSHA. This prototype does not contact emergency services.", kind: "danger" });
      await refreshData();
    } catch (e) { setError(e instanceof Error ? e.message : "SOS could not be sent."); }
    finally { setSendingSOS(false); }
  }
  async function startTimer() {
    if (!user) return;
    expirySent.current = false; setError("");
    const expiresAt = new Date(Date.now() + duration * 1000).toISOString();
    const { data, error: timerError } = await supabase.from("safety_timers").insert({ user_id: user.id, expires_at: expiresAt, status: "active" }).select("id").single();
    if (timerError) { setError(timerError.message); return; }
    setActiveTimerId(data.id); setRemaining(duration); setTimerActive(true);
  }
  async function checkIn() {
    expirySent.current = true;
    if (activeTimerId) {
      const { error: cancelError } = await supabase.from("safety_timers").update({ status: "checked_in", resolved_at: new Date().toISOString() }).eq("id", activeTimerId).eq("user_id", user?.id);
      if (cancelError) { setError(cancelError.message); return; }
    }
    setActiveTimerId(null); setTimerActive(false); setRemaining(duration);
    setToast({ title: "CHECK-IN CONFIRMED", body: "You marked yourself safe. The cloud timer has been cancelled.", kind: "success" });
  }

  if (!user && window.location.pathname !== "/login") return <LandingPage />;
  if (!user) return <div className="auth-shell"><div className="auth-card"><div className="auth-brand"><img src="/Suraksha%202.0%20Safety%20Shield%20Logo%20(1).png" alt="SURAKSHA logo"/></div><div className="auth-kicker"><ShieldCheck size={15}/> PRIVATE CLOUD SAFETY NETWORK</div><h1>{authMode === "register" ? "Create your safety account." : "Welcome back."}</h1><p className="auth-intro">Connect with people you trust and build your own safety circle. Your account is securely managed by SURAKSHA cloud authentication.</p><form onSubmit={submitAuth} className="auth-form">{authMode === "register" && <label>Your full name<input value={authName} onChange={e => setAuthName(e.target.value)} placeholder="e.g. Suprim Ojha" required minLength={2}/></label>}{authMode === "register" && <label>Choose username<input value={authUsername} onChange={e => setAuthUsername(e.target.value.toLowerCase())} placeholder="choose_a_username" required minLength={3} maxLength={24} pattern="[a-z0-9_]+"/></label>}{authMode === "login" && <label>Username<input value={authUsername} onChange={e => setAuthUsername(e.target.value.toLowerCase())} placeholder="your_username" required minLength={3} maxLength={24} pattern="[a-z0-9_]+"/></label>}<label>Password<input type="password" value={authPassword} onChange={e => setAuthPassword(e.target.value)} placeholder="At least 8 characters" required minLength={8}/></label>{error && <div className="app-error" role="alert">{error}</div>}<button className="button button-primary full-button" disabled={busy}>{busy ? "Please wait…" : authMode === "register" ? "Create account" : "Sign in"}</button></form><button className="auth-switch" onClick={() => { setAuthMode(authMode === "register" ? "login" : "register"); setError(""); }}>{authMode === "register" ? "Already registered? Sign in" : "New to SURAKSHA? Create an account"}</button><div className="auth-security"><LockKeyhole size={14}/> Secure sign-in powered by Supabase authentication.</div></div></div>;

  const nav: { id: Tab; label: string; icon: typeof Activity }[] = [{ id: "overview", label: "Overview", icon: Activity }, { id: "circle", label: "Trusted circle", icon: Users }, { id: "timer", label: "Safe timer", icon: Timer }, { id: "alerts", label: "Alerts", icon: Bell }, { id: "device", label: "Device", icon: Radio }, { id: "gps", label: "GPS tracking", icon: MapPin }];
  return <div className="app-shell">
    {mobileNav && <button className="sidebar-backdrop" aria-label="Close menu" onClick={() => setMobileNav(false)}/>}
    <aside className={`sidebar ${mobileNav ? "sidebar-open" : ""}`}>
      <div className="brand"><img className="brand-logo" src="/Suraksha%202.0%20Safety%20Shield%20Logo%20(1).png" alt="SURAKSHA logo"/></div>
      <div className="workspace-label">SAFETY WORKSPACE</div><nav>{nav.map(item => { const Icon = item.icon; return <button key={item.id} className={`nav-item ${tab === item.id ? "active" : ""}`} onClick={() => { setTab(item.id); setMobileNav(false); }}><Icon size={17}/><span>{item.label}</span>{item.id === "circle" && <em>{acceptedCount}</em>}</button>; })}</nav>
      <div className="sidebar-spacer"/>
      <div className="sidebar-help"><div className="help-icon"><LifeBuoy size={18}/></div><strong>Cloud connected</strong><p>Your account and trusted-circle data sync through SURAKSHA cloud.</p></div>
      <div className="profile"><div className="avatar user-avatar">{user.display_name.split(" ").map(x=>x[0]).slice(0,2).join("").toUpperCase()}</div><div className="profile-copy"><strong>{user.display_name}</strong><span>@{user.username}</span></div><button className="icon-button" onClick={logout} title="Sign out"><LogOut size={16}/></button></div>
    </aside>
    <main className="main-area">
      <header className="topbar"><button className="mobile-menu icon-button" onClick={() => setMobileNav(v=>!v)} aria-label="Toggle navigation"><Menu size={20}/></button><div className="breadcrumbs">SURAKSHA <span>/</span> <strong>{nav.find(n=>n.id===tab)?.label}</strong></div><div className="topbar-right"><span className={`network-pill ${deviceStatus}`}><i/>{deviceStatus === "cloud-connected" ? "Cloud connected" : "Connecting"}</span><button className="icon-button" onClick={requestNotifications} title="Enable notifications"><Bell size={18}/></button></div></header>
      <div className="page-content">
        <div className="page-heading"><div><div className="eyebrow">YOUR PRIVATE SAFETY NETWORK</div><h1>{tab === "overview" ? `Stay connected, ${user.display_name.split(" ")[0]}.` : nav.find(n=>n.id===tab)?.label}</h1><p>{tab === "overview" ? "Your trusted people, live location and safety check-ins in one place." : "Manage your personal safety network."}</p></div><div className="heading-actions"><button className="button button-secondary" onClick={()=>setTab("circle")}><Users size={16}/> Trusted circle</button><button className="button button-primary" onClick={sendSOS} disabled={sendingSOS}><Siren size={16}/>{sendingSOS ? "Sending…" : "Send SOS"}</button></div></div>
        {error && <div className="app-error page-error"><AlertTriangle size={16}/>{error}<button onClick={()=>setError("")}><X size={15}/></button></div>}
        {toast && <div className={`floating-alert ${toast.kind}`} role="status"><div className="floating-alert-icon"><Bell size={19}/></div><div><strong>{toast.title}</strong><span>{toast.body}</span></div><button onClick={()=>setToast(null)} aria-label="Dismiss"><X size={17}/></button></div>}
        {tab === "overview" && <>
          <div className="demo-banner"><div className="banner-icon"><Wifi size={17}/></div><div><strong>SURAKSHA cloud network</strong><span>Your dashboard syncs across devices through your secure cloud account.</span></div></div>
          <section className="metric-grid"><Metric icon={<Users size={18}/>} label="Trusted connections" value={String(acceptedCount).padStart(2,"0")} note="Accepted accounts"/><Metric icon={<Bell size={18}/>} label="Notifications" value={notificationPermission === "granted" ? "Enabled" : "Off"} note="Browser permission"/><Metric icon={<MapPin size={18}/>} label="Your GPS" value={myLocation ? "Live" : "Not shared"} note={myLocation ? `±${Math.round(myLocation.accuracy)} m accuracy` : "Enable location sharing"} /><Metric icon={<Radio size={18}/>} label="Network" value={deviceStatus === "cloud-connected" ? "Online" : "Connecting"} note="Supabase cloud status"/></section>
          <section className="overview-grid"><div className="panel sos-panel"><div className="panel-heading"><div><div className="eyebrow">EMERGENCY CONTROL</div><h2>Need help now?</h2><p>Send an SOS to your accepted trusted circle.</p></div><div className="shield-mini"><Shield size={19}/></div></div><button className="sos-button" onClick={sendSOS} disabled={sendingSOS}><span className="sos-ring"><Siren size={31}/></span><strong>{sendingSOS ? "SENDING SOS…" : "SEND SOS ALERT"}</strong><small>Records an alert for your accepted trusted circle</small></button><div className="sos-bottom"><span><LockKeyhole size={14}/> Cloud account delivery</span><span>{acceptedCount} connected accounts</span></div></div>
            <div className="panel location-panel"><div className="panel-heading"><div><div className="eyebrow">LIVE LOCATION</div><h2>Location sharing</h2><p>Share your browser GPS with accepted contacts.</p></div><span className={sharingLocation ? "live-tag" : "offline-tag"}>{sharingLocation ? "LIVE" : "PAUSED"}</span></div><div className="gps-card"><LocateFixed size={24}/><div><strong>{myLocation ? `${myLocation.latitude.toFixed(5)}, ${myLocation.longitude.toFixed(5)}` : "Waiting for GPS permission"}</strong><span>{myLocation ? `Accuracy ±${Math.round(myLocation.accuracy)} metres` : "Enable location sharing below"}</span></div></div>
              {(() => { const incident = alerts.find(a => a.type === "sos" && a.gps_valid && a.latitude !== null && a.longitude !== null); const live = incident ? (incident.from_username === user.username && myLocation ? { latitude: myLocation.latitude, longitude: myLocation.longitude } : locations.find(l => l.username === incident.from_username)) : null; const path = incident ? (tracks[incident.user_id] ?? []).filter(p => p.captured_at >= incident.created_at).map(p => [p.longitude, p.latitude] as [number, number]) : []; return incident ? <IncidentMap origin={[incident.longitude!, incident.latitude!]} current={live ? [live.longitude, live.latitude] : undefined} trail={path} /> : <p className="empty-inline">The map will show the SOS origin and subsequent GPS trail after the first location-tagged SOS.</p>; })()}{gpsError && <p className="gps-error">{gpsError}</p>}<button className={`button ${sharingLocation ? "button-secondary" : "button-primary"} full-button`} onClick={()=>setSharingLocation(v=>!v)}><MapPin size={16}/>{sharingLocation ? "Stop sharing location" : "Share my live location"}</button></div></section>
          <section className="lower-grid"><div className="panel"><div className="panel-heading"><div><h2>Your trusted circle</h2><p>People who can see your SOS alerts after accepting your invitation.</p></div><button className="text-button" onClick={()=>setTab("circle")}>Manage <Plus size={14}/></button></div>{trusted.filter(t=>t.status==="accepted").slice(0,4).map(t=><div className="mini-contact" key={t.invite_id}><div className="avatar">{t.user?.display_name.split(" ").map(x=>x[0]).slice(0,2).join("")}</div><span><strong>{t.user?.display_name}</strong><small>@{t.user?.username}</small></span><span className="live-tag">CONNECTED</span></div>)}{acceptedCount===0 && <p className="empty-inline">No trusted connections yet. Invite another registered account.</p>}</div><div className="panel"><div className="panel-heading"><div><h2>Safe timer</h2><p>Choose a check-in deadline.</p></div><Timer size={19}/></div><div className="timer-preview"><strong>{timerActive ? timerLabel : durations.find(d=>d.seconds===duration)?.label}</strong><span>{timerActive ? "Countdown running" : "Ready to start"}</span></div><button className="button button-secondary full-button" onClick={()=>setTab("timer")}>Configure safe timer</button></div></section>
          <section className="panel recent-panel"><div className="panel-heading"><div><h2>Recent alerts</h2><p>Activity from your trusted circle.</p></div><button className="text-button" onClick={()=>setTab("alerts")}>View all</button></div><AlertList alerts={alerts.slice(0,4)}/></section>
        </>}
        {tab === "circle" && <section className="content-grid contacts-layout"><div className="panel"><div className="panel-heading"><div><h2>Trusted circle</h2><p>Search usernames, send invitations, and accept requests to build your trusted circle.</p></div><span className="live-tag">{acceptedCount} CONNECTED</span></div>{pendingInvites.map(item=><div className="invite-row" key={item.invite_id}><div><strong>{item.user?.display_name}</strong><span>@{item.user?.username} invited you</span></div><button className="button button-primary" onClick={()=>acceptInvite(item.invite_id)}><Check size={15}/> Accept</button></div>)}{trusted.map(item=><div className="contact-row" key={item.invite_id}><div className="avatar">{item.user?.display_name.split(" ").map(x=>x[0]).slice(0,2).join("")}</div><div className="contact-info"><strong>{item.user?.display_name}</strong><span>@{item.user?.username} · {item.direction==="sent" ? "Invitation sent" : "Invited you"}</span></div><span className={item.status==="accepted" ? "live-tag" : "offline-tag"}>{item.status==="accepted" ? "CONNECTED" : "PENDING"}</span></div>)}{trusted.length===0 && <div className="empty-state"><Users size={25}/><strong>Your circle starts here</strong><span>Invite another registered SURAKSHA account.</span></div>}</div><form className="panel add-contact" onSubmit={invite}><div className="panel-heading"><div><h2>Connect a person</h2><p>Both people must have an account.</p></div><UserPlus size={20}/></div><label>Search username<input value={inviteUsername} onChange={e=>setInviteUsername(e.target.value.toLowerCase())} placeholder="Start typing a username…" pattern="[a-z0-9_]{0,24}" autoComplete="off" required/></label>{searchResults.length>0 && <div className="search-results">{searchResults.map(person=><button type="button" className="search-result" key={person.id} onClick={()=>setInviteUsername(person.username)}><span className="avatar">{person.display_name.split(" ").map(x=>x[0]).slice(0,2).join("").toUpperCase()}</span><span><strong>{person.display_name}</strong><small>@{person.username}</small></span><UserPlus size={16}/></button>)}</div>}<button className="button button-primary full-button"><Plus size={16}/> Send connection request</button><p className="form-note"><LockKeyhole size={13}/> The other person must accept before receiving your SOS alerts.</p></form></section>}
        {tab === "timer" && <section className="journey-page"><div className="panel journey-main"><div className="eyebrow">PERSONAL SAFETY CHECK-IN</div><div className="journey-orbit"><div className="orbit-inner"><Timer size={26}/><strong>{timerLabel}</strong><span>{timerActive ? "TIME REMAINING" : "READY TO START"}</span></div></div><h2>{timerActive ? "Your safety timer is active" : "Set your safe timer"}</h2><p>Choose when you expect to check in. If the timer reaches zero, SURAKSHA sends a missed-check-in alert to your accepted trusted circle.</p><div className="duration-options">{durations.map(item=><button key={item.seconds} className={duration===item.seconds ? "duration-option selected" : "duration-option"} disabled={timerActive} onClick={()=>{setDuration(item.seconds);setRemaining(item.seconds);}}>{item.label}</button>)}</div>{timerActive ? <div className="journey-actions"><button className="button button-primary" onClick={checkIn}><Check size={16}/> I'm safe — check in</button><button className="button button-secondary" onClick={async ()=>{if(activeTimerId) await supabase.from("safety_timers").update({status:"cancelled",resolved_at:new Date().toISOString()}).eq("id",activeTimerId);expirySent.current=true;setActiveTimerId(null);setTimerActive(false);setRemaining(duration);}}>Cancel timer</button></div> : <button className="button button-primary" onClick={startTimer}><Timer size={16}/> Start {durations.find(d=>d.seconds===duration)?.label} timer</button>}<div className="journey-footnote"><Shield size={15}/> Keep an internet connection available for cloud syncing. The cloud checks expiry even if you close this page. Keep an internet connection available for alerts.</div></div><div className="panel journey-side"><h3>How safe timer works</h3><div className="step-list"><div><b>01</b><span><strong>Choose your duration</strong><small>1 minute, 2 minutes, 5 minutes or 1 hour.</small></span></div><div><b>02</b><span><strong>Check in before time runs out</strong><small>Tap “I'm safe” to cancel escalation.</small></span></div><div><b>03</b><span><strong>Trusted circle gets notified</strong><small>If the countdown expires while this page is open, SURAKSHA records an alert in your cloud account.</small></span></div></div></div></section>}
        {tab === "alerts" && <section className="panel history-panel"><div className="panel-heading"><div><h2>Alert activity</h2><p>SOS and missed check-ins shared with your account.</p></div><span className="live-tag">LIVE UPDATES</span></div><AlertList alerts={alerts}/></section>}
        {tab === "gps" && <GPSDashboard username={user.username} myLocation={myLocation} sharingLocation={sharingLocation} onToggleSharing={()=>setSharingLocation(v=>!v)} gpsError={gpsError} locations={locations} alerts={alerts}/>}
        {tab === "device" && <section className="device-workspace">
          <div className="device-page-intro"><div className="device-page-icon"><Radio size={22}/></div><div><div className="eyebrow">HARDWARE MANAGEMENT</div><h2>Connect your SURAKSHA Watch</h2><p>Pair your watch to this account and copy its device credential to the Wi-Fi LoRa relay. The relay forwards watch events directly to the SURAKSHA cloud.</p></div></div>
          <DevicePairing/>
          <section className="device-architecture panel"><div className="panel-heading"><div><div className="eyebrow">CONNECTION OVERVIEW</div><h2>How your hardware connects</h2><p>The USB bridge is not required for the Wi-Fi relay setup.</p></div><Wifi size={21}/></div>
            <div className="architecture-flow"><div><Radio size={19}/><strong>Watch ESP32</strong><span>GPS + LoRa transmitter</span></div><b>LoRa</b><div><Wifi size={19}/><strong>Relay ESP32</strong><span>Wi-Fi + HTTPS gateway</span></div><b>Internet</b><div><ShieldCheck size={19}/><strong>SURAKSHA cloud</strong><span>Authenticated event storage</span></div></div>
            <p className="device-security-note"><LockKeyhole size={14}/> The device token is stored as a hash by the backend. The plaintext token is shown only immediately after you generate it. Keep your copied token private.</p>
          </section>
        </section>}
        <footer className="footer"><span>© 2026 SURAKSHA · Cloud-connected safety prototype</span><span><LockKeyhole size={12}/> Consent-based sharing</span></footer>
      </div>
    </main>
  </div>;
}

function Metric({ icon, label, value, note }: { icon: React.ReactNode; label: string; value: string; note: string }) { return <div className="panel metric-card"><div className="metric-icon blue">{icon}</div><span className="metric-label">{label}</span><strong className="metric-value">{value}</strong><small>{note}</small></div>; }
function AlertList({ alerts }: { alerts: AlertItem[] }) { return <div className="event-list">{alerts.map(alert=><div className="event-row" key={alert.event_id}><div className="event-dot dot-0"><Siren size={15}/></div><div className="event-copy"><strong>{alert.type==="sos" ? `SOS · ${alert.from_name}` : `Missed check-in · ${alert.from_name}`}</strong><span>{alert.message}</span>{alert.gps_valid && alert.latitude!==null && alert.longitude!==null && <a href={mapUrl(alert.latitude,alert.longitude)} target="_blank" rel="noreferrer">Open GPS location ↗</a>}</div><span className="event-time">{fmt(alert.created_at)}</span><span className="live-tag">RECEIVED</span></div>)}{alerts.length===0 && <div className="empty-inline">No alerts received yet.</div>}</div>; }
