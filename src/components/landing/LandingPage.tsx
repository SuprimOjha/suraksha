import { useState } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight, Check, ChevronDown, CircleHelp, Cpu, Globe2, HeartHandshake, LockKeyhole, MapPin, Menu, Radio, Shield, ShieldCheck, Smartphone, Users, Watch, Wifi, X, Zap } from "lucide-react";
import "./landing.css";

const setup = [
  { n: "01", title: "Create your account", text: "Open your SURAKSHA account using your name, username and password. Keep your login details private." },
  { n: "02", title: "Prepare your watch", text: "Charge the watch, check its hardware revision and install only the firmware supplied for that exact revision." },
  { n: "03", title: "Power the LoRa relay", text: "Connect the relay station, its antenna and a stable power source. Keep it within the radio range verified for your setup." },
  { n: "04", title: "Start the device bridge", text: "Connect the relay to the supported computer or gateway and start the SURAKSHA serial bridge with the correct port and settings." },
  { n: "05", title: "Check device data", text: "Sign in and open Device & GPS. Confirm that a new packet timestamp appears before considering the connection established." },
  { n: "06", title: "Invite your trusted people", text: "Search for trusted contacts by username and send invitations. Make sure each person accepts and understands the test process." }
];

const faqs = [
  ["Does my watch connect directly to the website?", "No. In the intended LoRa setup, the watch sends radio packets to a nearby relay station. A supported serial bridge forwards received data to the SURAKSHA service."],
  ["Do I need a relay station?", "Yes, for the LoRa-based connection path. The relay needs compatible radio settings and firmware with the watch."],
  ["Why is my device not appearing?", "Check watch and relay power, antenna connections, matching radio settings, firmware compatibility, serial port and bridge logs. Then check whether fresh telemetry reaches Device & GPS."],
  ["Will GPS always give an exact location?", "No. GPS needs a suitable satellite view and can be less reliable indoors or around tall buildings. Accuracy varies by environment and hardware."],
  ["Can SURAKSHA work without internet?", "The local radio link may operate independently, but remote syncing to the cloud dashboard and trusted-circle updates need the bridge to have internet access."],
  ["Does SURAKSHA automatically call emergency services?", "No. The current project is a developing prototype. It is not a certified emergency-response service and does not automatically contact police, ambulance or other emergency services."]
];

function Brand() {
  return <a className="sr-brand" href="#home" aria-label="SURAKSHA home"><span className="sr-brand-mark"><ShieldCheck size={22}/></span><span>SURAKSHA<span className="sr-brand-dot">.</span></span></a>;
}

export default function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);
  return <main className="sr-site" id="home">
    <header className="sr-header">
      <div className="sr-header-inner">
        <Brand/>
        <button className="sr-menu-toggle" aria-label={menuOpen ? "Close navigation" : "Open navigation"} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X/> : <Menu/>}</button>
        <nav className={menuOpen ? "sr-nav sr-nav-open" : "sr-nav"} aria-label="Main navigation">
          <a href="#platform" onClick={closeMenu}>Platform</a><a href="#connection" onClick={closeMenu}>How it works</a><a href="#setup" onClick={closeMenu}>Setup guide</a><a href="#faq" onClick={closeMenu}>FAQ</a>
          <a className="sr-nav-login" href="/login" onClick={closeMenu}>Sign in <ArrowUpRight size={15}/></a>
        </nav>
      </div>
    </header>

    <section className="sr-hero">
      <div className="sr-hero-grid">
        <div className="sr-hero-copy">
          <div className="sr-eyebrow"><span className="sr-eyebrow-line"/> A CONNECTED SAFETY PROJECT <span className="sr-eyebrow-tag">SURAKSHA 2.0</span></div>
          <h1>Stay close to<br/>your <span>people.</span></h1>
          <p className="sr-hero-lede">A wearable-led safety concept that brings a watch, a local relay and a trusted circle into one considered experience.</p>
          <div className="sr-hero-actions"><a className="sr-btn sr-btn-lime" href="/login">Enter your safety space <ArrowUpRight size={17}/></a><a className="sr-link-light" href="#connection">Explore the system <ArrowDown size={15}/></a></div>
          <div className="sr-hero-meta"><span><Shield size={15}/> Built around trusted connections</span><span><LockKeyhole size={14}/> Consent-led sharing</span></div>
        </div>
        <div className="sr-hero-visual" aria-label="Illustration of the SURAKSHA wearable">
          <div className="sr-visual-orbit sr-orbit-a"/><div className="sr-visual-orbit sr-orbit-b"/>
          <div className="sr-device-shadow"/>
          <div className="sr-watch">
            <div className="sr-watch-strap sr-strap-top"/><div className="sr-watch-case"><div className="sr-watch-screen"><div className="sr-watch-topline"><span>SURAKSHA</span><span className="sr-watch-dot"/></div><div className="sr-watch-shield"><ShieldCheck size={36}/></div><strong>09:41</strong><small>YOUR SIGNAL MATTERS</small><div className="sr-watch-sos">SOS</div></div></div><div className="sr-watch-strap sr-strap-bottom"/>
          </div>
          <div className="sr-float sr-float-a"><span className="sr-float-icon"><Radio size={17}/></span><span><b>Local radio link</b><small>Watch ↔ relay</small></span></div>
          <div className="sr-float sr-float-b"><span className="sr-live-dot"/><span><b>People you choose</b><small>Your trusted circle</small></span></div>
          <div className="sr-visual-caption">A SAFER WAY TO STAY CONNECTED</div>
        </div>
      </div>
      <div className="sr-hero-bottom"><span>01 / PERSONAL SAFETY</span><span>DESIGNED FOR PEOPLE, NOT JUST DEVICES</span><span>SCROLL TO EXPLORE ↓</span></div>
    </section>

    <section className="sr-intro-band" id="platform"><div className="sr-intro-label">THE IDEA</div><p>Good safety technology should feel <em>clear, considered and connected.</em> SURAKSHA brings the pieces together — while keeping setup, limitations and the people in your circle visible.</p><div className="sr-intro-stamp"><ShieldCheck size={24}/><span>SAFETY<br/>THROUGH<br/>CONNECTION</span></div></section>

    <section className="sr-platform sr-section">
      <div className="sr-section-head"><div><div className="sr-kicker">02 / THE PLATFORM</div><h2>One thoughtful<br/><em>ecosystem.</em></h2></div><p>Each part has a role. The experience is only as reliable as the connection between them, so SURAKSHA makes the path easy to understand and verify.</p></div>
      <div className="sr-feature-grid">
        <article className="sr-feature sr-feature-large"><div className="sr-feature-icon"><Watch size={23}/></div><span className="sr-feature-no">01 — WEARABLE</span><h3>A signal<br/>within reach.</h3><p>The watch is designed around a simple SOS interaction and location data when a valid GPS fix is available.</p><div className="sr-feature-art sr-art-watch"><div className="sr-mini-watch"><span/><b>09:41</b><small>SOS</small></div></div></article>
        <article className="sr-feature sr-feature-dark"><div className="sr-feature-icon"><Radio size={23}/></div><span className="sr-feature-no">02 — LOCAL LINK</span><h3>A relay<br/>between worlds.</h3><p>The LoRa relay receives compatible radio packets from the watch and passes them towards the bridge.</p><div className="sr-radio-rings"><i/><i/><i/><Radio size={32}/></div></article>
        <article className="sr-feature"><div className="sr-feature-icon"><MapPin size={23}/></div><span className="sr-feature-no">03 — LOCATION</span><h3>Context when<br/>available.</h3><p>GPS coordinates can provide location context when the receiver has a valid fix. Accuracy can vary.</p><div className="sr-feature-map"><div className="sr-map-grid"/><span className="sr-map-pin"><MapPin size={20}/></span><span className="sr-map-ring"/></div></article>
        <article className="sr-feature"><div className="sr-feature-icon"><Users size={23}/></div><span className="sr-feature-no">04 — YOUR CIRCLE</span><h3>People you<br/>choose.</h3><p>Invite trusted people by username and build a circle with clear acceptance and consent.</p><div className="sr-people-art"><i>Y</i><i>M</i><i>A</i><b>+</b></div></article>
      </div>
    </section>

    <section className="sr-connection" id="connection"><div className="sr-connection-inner">
      <div className="sr-kicker sr-kicker-light">03 / HOW THE SYSTEM WORKS</div><div className="sr-connection-heading"><h2>From your wrist<br/>to your <em>circle.</em></h2><p>The watch does not connect directly to the website over LoRa. Here is the intended data path, one step at a time.</p></div>
      <div className="sr-flow">
        {[["01","WATCH","SOS + GPS"],["02","LORA RELAY","Receives radio"],["03","SERIAL BRIDGE","Forwards data"],["04","CLOUD","Stores updates"],["05","TRUSTED CIRCLE","Views shared info"]].map((n,i)=><div className="sr-flow-item" key={n[0]}><div className="sr-flow-icon">{[<Watch/>,<Radio/>,<Cpu/>,<Globe2/>,<HeartHandshake/>][i]}</div><span>{n[0]} / {n[1]}</span><b>{n[2]}</b>{i!==4&&<ArrowRight className="sr-flow-arrow" size={17}/>}</div>)}
      </div>
      <div className="sr-connection-note"><span className="sr-note-pulse"/><p>A connection is confirmed only after the dashboard receives fresh data — not simply because a device is powered on.</p></div>
    </div></section>

    <section className="sr-setup sr-section" id="setup">
      <div className="sr-kicker">04 / FIRST-TIME SETUP</div><div className="sr-section-head"><div><h2>Make the first<br/><em>connection count.</em></h2></div><p>Already have a SURAKSHA-compatible watch? Follow this preparation checklist with the relay station supplied for your device.</p></div>
      <div className="sr-setup-layout"><div className="sr-setup-list">{setup.map(s=><article className="sr-setup-step" key={s.n}><span className="sr-step-number">{s.n}</span><div><h3>{s.title}</h3><p>{s.text}</p></div><Check size={17}/></article>)}</div>
        <aside className="sr-setup-aside"><div className="sr-aside-icon"><CircleHelp size={24}/></div><div className="sr-kicker">BEFORE YOU BEGIN</div><h3>Compatibility<br/>comes first.</h3><p>Your watch and relay must use compatible hardware, firmware, radio frequency and packet settings. Do not mix firmware from different hardware revisions.</p><a href="#faq">Read setup questions <ArrowUpRight size={15}/></a><div className="sr-aside-lines"><span/><span/><span/><span/><span/></div></aside>
      </div>
    </section>

    <section className="sr-bridge"><div className="sr-bridge-copy"><div className="sr-kicker sr-kicker-light">05 / THE RELAY STATION</div><h2>The quiet link<br/>that connects<br/><em>the system.</em></h2><p>The relay station listens for compatible LoRa packets. A connected bridge then forwards received data to the cloud service. Keep antennas connected and verify the bridge logs during setup.</p><ul><li><Check size={15}/> Stable power and correct antenna</li><li><Check size={15}/> Matching radio parameters</li><li><Check size={15}/> Supported serial port and baud rate</li><li><Check size={15}/> Fresh telemetry visible in the dashboard</li></ul></div><div className="sr-console"><div className="sr-console-top"><span><i/><i/><i/></span><b>DEVICE LINK / EXAMPLE</b><small>DEMO VIEW</small></div><div className="sr-console-body"><p><span>01</span><b>RADIO</b><em>waiting for compatible packet</em></p><p><span>02</span><b>RELAY</b><em>receiver path configured</em></p><p><span>03</span><b>BRIDGE</b><em>serial service required</em></p><p><span>04</span><b>CLOUD</b><em>awaiting verified upload</em></p></div><div className="sr-console-foot"><span/> ILLUSTRATIVE STATUS — NOT LIVE DEVICE TELEMETRY</div></div></section>

    <section className="sr-circle sr-section"><div className="sr-circle-art"><div className="sr-circle-orbit"/><div className="sr-circle-center"><ShieldCheck size={35}/><b>YOU</b></div><i className="sr-person p1">Y</i><i className="sr-person p2">M</i><i className="sr-person p3">A</i><i className="sr-person p4">+</i></div><div className="sr-circle-copy"><div className="sr-kicker">06 / YOUR TRUSTED CIRCLE</div><h2>Safety is<br/>a <em>shared effort.</em></h2><p>Create your account, choose a username and invite the people you trust. Invitations need to be accepted before a person joins your circle. Sharing should always be intentional.</p><a className="sr-btn sr-btn-dark" href="/login">Create your account <ArrowUpRight size={16}/></a></div></section>

    <section className="sr-faq-section sr-section" id="faq"><div className="sr-faq-heading"><div className="sr-kicker">07 / QUESTIONS, ANSWERED</div><h2>Know before<br/><em>you connect.</em></h2><p>Clear answers for setup, location and what the current prototype can — and cannot — do.</p></div><div className="sr-faq-list">{faqs.map(([q,a])=><details key={q}><summary>{q}<ChevronDown size={18}/></summary><p>{a}</p></details>)}</div></section>

    <section className="sr-disclaimer"><div className="sr-disclaimer-icon"><Shield size={20}/></div><div><b>A prototype, not an emergency service.</b><p>SURAKSHA is a developing project, not a certified emergency-response system. It does not guarantee delivery, GPS accuracy or continuous availability, and does not automatically contact emergency services. Do not rely on it as your only way to seek help. In an emergency, contact local emergency services directly.</p></div></section>

    <section className="sr-final"><div className="sr-kicker sr-kicker-light">YOUR NEXT STEP</div><h2>Build your circle.<br/><em>Stay connected.</em></h2><p>Sign in to explore the SURAKSHA prototype and its current features.</p><a className="sr-btn sr-btn-lime" href="/login">Open SURAKSHA <ArrowUpRight size={17}/></a><span className="sr-final-orb sr-final-orb-one"/><span className="sr-final-orb sr-final-orb-two"/></section>
    <footer className="sr-footer"><Brand/><p>Thoughtful technology. Trusted connections.</p><div><a href="#platform">Platform</a><a href="#connection">How it works</a><a href="#setup">Setup</a><a href="#faq">FAQ</a><a href="/login">Sign in</a></div><small>© {new Date().getFullYear()} SURAKSHA 2.0 · Student-built safety prototype</small></footer>
  </main>;
}
