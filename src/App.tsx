import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { Activity, AlertTriangle, ArrowDownRight, ArrowUpRight, Battery, Bell, Check, ChevronDown, Clock3, Compass, Heart, LifeBuoy, LockKeyhole, MapPin, Menu, MessageCircle, Navigation, Plus, Radio, Shield, ShieldCheck, Siren, Smartphone, Timer, Users, Wifi, X } from "lucide-react";
import StatusPill from "./components/StatusPill";
import { initialContacts, initialEvents } from "./data/mock";
import type { AlertEvent, Contact } from "./types";

type Tab = "overview" | "contacts" | "journey" | "history" | "device";
const nav: { id: Tab; label: string; icon: typeof Shield }[] = [
  { id: "overview", label: "Overview", icon: Activity },
  { id: "contacts", label: "Trusted circle", icon: Users },
  { id: "journey", label: "Journey mode", icon: Navigation },
  { id: "history", label: "Alert history", icon: Clock3 },
  { id: "device", label: "Device status", icon: Smartphone },
];

function readStored<T>(key: string, fallback: T): T {
  try { const value = localStorage.getItem(key); return value ? JSON.parse(value) as T : fallback; }
  catch { return fallback; }
}

export default function App() {
  const [tab, setTab] = useState<Tab>("overview");
  const [contacts, setContacts] = useState<Contact[]>(() => readStored("suraksha.contacts", initialContacts));
  const [events, setEvents] = useState<AlertEvent[]>(() => readStored("suraksha.events", initialEvents));
  const [sosOpen, setSosOpen] = useState(false);
  const [journeyActive, setJourneyActive] = useState(false);
  const [seconds, setSeconds] = useState(15 * 60);
  const [contactName, setContactName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactRelation, setContactRelation] = useState("Family");
  const [mobileNav, setMobileNav] = useState(false);

  useEffect(() => { localStorage.setItem("suraksha.contacts", JSON.stringify(contacts)); }, [contacts]);
  useEffect(() => { localStorage.setItem("suraksha.events", JSON.stringify(events)); }, [events]);
  useEffect(() => {
    if (!journeyActive) return;
    const id = window.setInterval(() => setSeconds(s => {
      if (s <= 1) { setJourneyActive(false); return 0; }
      return s - 1;
    }), 1000);
    return () => window.clearInterval(id);
  }, [journeyActive]);

  const timeLabel = useMemo(() => new Intl.DateTimeFormat("en", { hour: "numeric", minute: "2-digit" }).format(new Date()), []);
  const addEvent = (type: string, detail: string) => {
    setEvents(old => [{ id: crypto.randomUUID(), type, detail, time: `Today, ${timeLabel}`, status: "Demo" }, ...old]);
  };
  const triggerSOS = () => {
    addEvent("SOS simulation started", "Demo only · no message or call was sent");
    setSosOpen(true);
  };
  const addContact = (e: FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactPhone.trim()) return;
    setContacts(old => [...old, { id: crypto.randomUUID(), name: contactName.trim(), relation: contactRelation, phone: contactPhone.trim(), initials: contactName.trim().split(/\\s+/).slice(0,2).map(p => p[0]).join("").toUpperCase() }]);
    setContactName(""); setContactPhone("");
  };
  const startJourney = () => { setSeconds(15 * 60); setJourneyActive(true); addEvent("Journey timer started", "15-minute check-in timer · demo only"); };
  const checkIn = () => { setJourneyActive(false); setSeconds(15 * 60); addEvent("Journey check-in", "User marked safe · demo only"); };
  const formatTime = (n: number) => `${String(Math.floor(n / 60)).padStart(2, "0")}:${String(n % 60).padStart(2, "0")}`;

  return <div className="app-shell">
    <aside className={`sidebar ${mobileNav ? "sidebar-open" : ""}`}>
      <div className="brand"><div className="brand-mark"><ShieldCheck size={22}/></div><div><strong>SURAKSHA</strong><span>PERSONAL SAFETY NETWORK</span></div></div>
      <div className="workspace-label">WORKSPACE</div>
      <nav>{nav.map(item => { const Icon = item.icon; return <button key={item.id} className={`nav-item ${tab === item.id ? "active" : ""}`} onClick={() => { setTab(item.id); setMobileNav(false); }}><Icon size={17}/><span>{item.label}</span>{item.id === "contacts" && <em>{contacts.length}</em>}</button>; })}</nav>
      <div className="sidebar-spacer"/>
      <div className="sidebar-help"><div className="help-icon"><LifeBuoy size={18}/></div><strong>Need immediate help?</strong><p>This demo does not contact emergency services.</p><a href="https://www.nepalpolice.gov.np/" target="_blank" rel="noreferrer">Nepal Police website ↗</a></div>
      <div className="profile"><div className="avatar user-avatar">SO</div><div className="profile-copy"><strong>Demo account</strong><span>Local prototype</span></div><ChevronDown size={16}/></div>
    </aside>

    <main className="main-area">
      <header className="topbar"><button className="mobile-menu icon-button" onClick={() => setMobileNav(!mobileNav)} aria-label="Toggle navigation"><Menu size={20}/></button><div className="breadcrumbs">Workspace <span>/</span> <strong>{nav.find(n => n.id === tab)?.label}</strong></div><div className="topbar-right"><StatusPill tone="warn"><span className="pulse-dot"/> Demo environment</StatusPill><button className="icon-button notification-button" aria-label="Notifications"><Bell size={18}/><i/></button><div className="top-avatar">SO</div></div></header>
      <div className="page-content">
        <div className="page-heading"><div><div className="eyebrow">MONDAY, NOVEMBER 9, 2026</div><h1>{tab === "overview" ? "Your safety, at a glance." : nav.find(n => n.id === tab)?.label}</h1><p>{tab === "overview" ? "A calmer way to stay connected to the people who matter." : pageDescription(tab)}</p></div><div className="heading-actions"><button className="button button-secondary" onClick={() => setTab("contacts")}><Users size={16}/> Trusted circle</button><button className="button button-primary" onClick={triggerSOS}><Siren size={16}/> SOS demo</button></div></div>

        <div className="demo-banner"><div className="banner-icon"><AlertTriangle size={17}/></div><div><strong>Prototype mode</strong><span>All locations, alerts and device readings on this screen are simulated. No real emergency notification is sent.</span></div><StatusPill tone="warn">Not for emergencies</StatusPill></div>

        {tab === "overview" && <Overview contacts={contacts} events={events} journeyActive={journeyActive} seconds={seconds} formatTime={formatTime} onSOS={triggerSOS} onJourney={() => setTab("journey")} onContacts={() => setTab("contacts")} />}
        {tab === "contacts" && <section className="content-grid contacts-layout"><div className="panel"><div className="panel-heading"><div><h2>Your trusted circle</h2><p>People you choose to keep in the loop.</p></div><StatusPill tone="good">{contacts.length} contacts</StatusPill></div><div className="contact-list">{contacts.map(c => <div className="contact-row" key={c.id}><div className="avatar">{c.initials}</div><div className="contact-info"><strong>{c.name}</strong><span>{c.relation} · {c.phone}</span></div><StatusPill>Demo contact</StatusPill><button className="icon-button remove-button" onClick={() => setContacts(old => old.filter(x => x.id !== c.id))} aria-label={`Remove ${c.name}`}><X size={16}/></button></div>)}{contacts.length === 0 && <div className="empty-state"><Users size={25}/><strong>No contacts yet</strong><span>Add someone you trust to your circle.</span></div>}</div></div><form className="panel add-contact" onSubmit={addContact}><div className="panel-heading"><div><h2>Add a contact</h2><p>Stored only in this browser prototype.</p></div><div className="small-icon"><Plus size={17}/></div></div><label>Full name<input value={contactName} onChange={e => setContactName(e.target.value)} placeholder="e.g. Anisha Rai" required/></label><label>Phone number<input value={contactPhone} onChange={e => setContactPhone(e.target.value)} placeholder="+977 98XXXXXXXX" required/></label><label>Relationship<select value={contactRelation} onChange={e => setContactRelation(e.target.value)}><option>Family</option><option>Friend</option><option>Trusted neighbour</option><option>Other</option></select></label><button className="button button-primary full-button" type="submit"><Plus size={16}/> Add contact</button><p className="form-note"><LockKeyhole size={13}/> No verification or messages are sent in this prototype.</p></form></section>}
        {tab === "journey" && <section className="journey-page"><div className="panel journey-main"><div className="journey-orbit"><div className="orbit-inner"><Timer size={26}/><strong>{formatTime(seconds)}</strong><span>{journeyActive ? "CHECK-IN COUNTDOWN" : "READY WHEN YOU ARE"}</span></div></div><h2>{journeyActive ? "Your journey timer is running" : "Start a safety check-in"}</h2><p>Set a short check-in timer for a journey. If it expires, this demo records a missed check-in locally; it does not notify anyone.</p>{journeyActive ? <div className="journey-actions"><button className="button button-primary" onClick={checkIn}><Check size={16}/> I'm safe — check in</button><button className="button button-secondary" onClick={() => { setJourneyActive(false); setSeconds(15*60); addEvent("Journey cancelled", "User cancelled the demo timer"); }}>Cancel timer</button></div> : <button className="button button-primary" onClick={startJourney}><Timer size={16}/> Start 15-minute timer</button>}<div className="journey-footnote"><Shield size={15}/> Real escalation requires a tested backend and verified contact delivery.</div></div><div className="panel journey-side"><h3>How journey mode works</h3><div className="step-list"><div><b>01</b><span><strong>Start a timer</strong><small>Choose a check-in window before you leave.</small></span></div><div><b>02</b><span><strong>Check in safely</strong><small>Confirm you're okay before the timer ends.</small></span></div><div><b>03</b><span><strong>Plan for a missed check-in</strong><small>A future backend can follow your chosen escalation plan.</small></span></div></div></div></section>}
        {tab === "history" && <section className="panel history-panel"><div className="panel-heading"><div><h2>Activity timeline</h2><p>Local prototype events, newest first.</p></div><StatusPill>{events.length} events</StatusPill></div><EventList events={events}/></section>}
        {tab === "device" && <section className="device-grid"><div className="panel device-card"><div className="device-symbol"><Smartphone size={25}/></div><StatusPill tone="warn">Not connected</StatusPill><h2>SURAKSHA wearable</h2><p>Your ESP32-based device will appear here after the first pairing flow is implemented.</p><div className="device-metrics"><span><Battery size={16}/> Battery <b>—</b></span><span><MapPin size={16}/> GPS fix <b>Unavailable</b></span><span><Radio size={16}/> Radio <b>Offline</b></span></div></div><div className="panel"><div className="panel-heading"><div><h2>Integration checklist</h2><p>What we'll connect when hardware arrives.</p></div></div><div className="integration-list">{["ESP32 pairing and device identity","SOS button and debounce logic","Vibration confirmation","GPS fix quality and timestamp","Cellular delivery acknowledgement","Optional LoRa relay gateway"].map((x,i)=><div key={x}><span className="check-empty">{i+1}</span>{x}<StatusPill>Planned</StatusPill></div>)}</div></div></section>}
        <footer className="footer"><span>© 2026 SURAKSHA · Prototype build 0.1.0</span><span><LockKeyhole size={12}/> Privacy-first by design</span></footer>
      </div>
    </main>
    {sosOpen && <div className="modal-backdrop" role="presentation" onClick={() => setSosOpen(false)}><div className="sos-modal" role="dialog" aria-modal="true" aria-labelledby="sos-title" onClick={e => e.stopPropagation()}><button className="modal-close icon-button" onClick={() => setSosOpen(false)} aria-label="Close"><X size={19}/></button><div className="modal-symbol"><Siren size={26}/></div><StatusPill tone="warn">Simulation only</StatusPill><h2 id="sos-title">SOS demo activated</h2><p>This is a local interface simulation. No SMS, phone call, GPS transmission, or emergency-service request has been made.</p><div className="modal-checks"><div><Check size={15}/> Demo event added to activity history</div><div><AlertTriangle size={15}/> No real contacts have been notified</div><div><MapPin size={15}/> No live GPS location is available</div></div><button className="button button-primary full-button" onClick={() => setSosOpen(false)}>I understand</button></div></div>}
  </div>;
}

function pageDescription(tab: Tab) {
  const copy: Record<Tab,string> = { overview: "", contacts: "Choose who belongs in your personal support network.", journey: "A simple check-in timer for trips and everyday travel.", history: "A transparent record of activity in this local demo.", device: "Hardware readiness and future wearable integrations." };
  return copy[tab];
}

function Overview({ contacts, events, journeyActive, seconds, formatTime, onSOS, onJourney, onContacts }: { contacts: Contact[]; events: AlertEvent[]; journeyActive: boolean; seconds: number; formatTime: (n:number)=>string; onSOS:()=>void; onJourney:()=>void; onContacts:()=>void }) {
  return <>
    <section className="metric-grid"><Metric icon={<Users size={18}/>} label="Trusted contacts" value={String(contacts.length).padStart(2,"0")} note="Saved in this browser" tone="purple"/><Metric icon={<ShieldCheck size={18}/>} label="Device connection" value="Offline" note="Hardware not paired" tone="amber"/><Metric icon={<MapPin size={18}/>} label="Location status" value="Unavailable" note="Waiting for GPS hardware" tone="blue"/><Metric icon={<Activity size={18}/>} label="System readiness" value="Demo" note="Software prototype only" tone="green"/></section>
    <section className="overview-grid"><div className="panel sos-panel"><div className="panel-heading"><div><div className="eyebrow">EMERGENCY CONTROL</div><h2>Need someone by your side?</h2><p>Try the simulated emergency flow.</p></div><div className="shield-mini"><Shield size={19}/></div></div><button className="sos-button" onClick={onSOS}><span className="sos-ring"><Siren size={31}/></span><strong>SIMULATE SOS</strong><small>Tap to preview the alert flow</small></button><div className="sos-bottom"><span><LockKeyhole size={14}/> Demo only — no alert is sent</span><span>Always user-initiated</span></div></div>
      <div className="panel location-panel"><div className="panel-heading"><div><div className="eyebrow">LOCATION OVERVIEW</div><h2>Location sharing</h2><p>GPS connection will appear here.</p></div><StatusPill tone="warn">No GPS fix</StatusPill></div><div className="map-placeholder"><div className="map-grid"/><div className="map-road road-one"/><div className="map-road road-two"/><div className="map-road road-three"/><div className="map-pin"><MapPin size={19}/></div><div className="map-caption"><MapPin size={13}/> Location unavailable</div><span className="map-coordinates">GPS · NOT CONNECTED</span></div><div className="location-foot"><span>Last location update</span><strong>Not available</strong></div></div></section>
    <section className="lower-grid"><div className="panel"><div className="panel-heading"><div><h2>Trusted circle</h2><p>Your selected people.</p></div><button className="text-button" onClick={onContacts}>Manage <ArrowUpRight size={14}/></button></div><div className="mini-contact-list">{contacts.slice(0,3).map(c=><div className="mini-contact" key={c.id}><div className="avatar">{c.initials}</div><span><strong>{c.name}</strong><small>{c.relation}</small></span><StatusPill>Demo</StatusPill></div>)}{contacts.length===0 && <div className="empty-inline">No trusted contacts added yet.</div>}</div></div><div className="panel"><div className="panel-heading"><div><h2>Journey check-in</h2><p>Keep a simple safety timer.</p></div><div className="small-icon"><Compass size={17}/></div></div><div className="journey-widget"><div className="timer-icon"><Timer size={20}/></div><div><strong>{journeyActive ? formatTime(seconds) : "15 min check-in"}</strong><span>{journeyActive ? "Timer currently running" : "Start a simulated journey timer"}</span></div><button className="icon-button arrow-button" onClick={onJourney} aria-label="Open journey mode"><ArrowDownRight size={18}/></button></div><button className="button button-secondary full-button" onClick={onJourney}>{journeyActive ? "View active journey" : "Open journey mode"}</button></div></section>
    <section className="panel recent-panel"><div className="panel-heading"><div><h2>Recent activity</h2><p>Latest events recorded in this browser.</p></div><StatusPill>{events.length} total</StatusPill></div><EventList events={events.slice(0,3)}/></section>
  </>;
}

function Metric({ icon, label, value, note, tone }: { icon: ReactNode; label: string; value: string; note: string; tone: string }) {
  return <div className="panel metric-card"><div className={`metric-icon ${tone}`}>{icon}</div><span className="metric-label">{label}</span><strong className="metric-value">{value}</strong><small>{note}</small></div>;
}
function EventList({ events }: { events: AlertEvent[] }) {
  return <div className="event-list">{events.map((event,i)=><div className="event-row" key={event.id}><div className={`event-dot dot-${i%3}`}>{event.type.toLowerCase().includes("sos") ? <Siren size={15}/> : event.type.toLowerCase().includes("journey") ? <Navigation size={15}/> : <Activity size={15}/>}</div><div className="event-copy"><strong>{event.type}</strong><span>{event.detail}</span></div><span className="event-time">{event.time}</span><StatusPill>{event.status}</StatusPill></div>)}{events.length===0 && <div className="empty-inline">No activity yet. Your demo events will appear here.</div>}</div>;
}
