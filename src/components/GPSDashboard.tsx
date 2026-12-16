import { MapPin, Navigation, Radio, ShieldCheck } from "lucide-react";
import IncidentMap from "./IncidentMap";

type Location = { username: string; display_name: string; latitude: number; longitude: number; accuracy_m: number | null; updated_at: string };
type Alert = { event_id: string; from_name: string; type: "sos" | "missed_checkin"; created_at: string; latitude: number | null; longitude: number | null; gps_accuracy_m: number | null; gps_valid: boolean };
type Props = { username: string; myLocation: { latitude: number; longitude: number; accuracy: number } | null; sharingLocation: boolean; onToggleSharing: () => void; gpsError: string; locations: Location[]; alerts: Alert[] };
const mapsUrl = (lat: number, lon: number) => `https://www.google.com/maps?q=${lat},${lon}`;

export default function GPSDashboard({ username, myLocation, sharingLocation, onToggleSharing, gpsError, locations, alerts }: Props) {
  const ownCloudLocation = locations.find(location => location.username === username);
  const otherLocations = locations.filter(location => location.username !== username);
  const gpsAlerts = alerts.filter(alert => alert.gps_valid && alert.latitude !== null && alert.longitude !== null).slice(0, 8);
  const displayLocation = myLocation ?? (ownCloudLocation ? { latitude: ownCloudLocation.latitude, longitude: ownCloudLocation.longitude, accuracy: ownCloudLocation.accuracy_m ?? 0 } : null);

  return <div className="gps-workspace">
    <section className="gps-summary-grid">
      <article className="panel gps-summary-card"><span className="gps-summary-icon"><Navigation size={18}/></span><span className="gps-summary-label">Your location fix</span><strong>{displayLocation?"Location available":"No location fix"}</strong><small>{displayLocation?`±${Math.round(displayLocation.accuracy)} m reported accuracy`:"Enable browser location or wait for a watch update."}</small></article>
      <article className="panel gps-summary-card"><span className="gps-summary-icon"><Radio size={18}/></span><span className="gps-summary-label">Trusted live locations</span><strong>{otherLocations.length} sharing</strong><small>Locations visible to your account</small></article>
      <article className="panel gps-summary-card"><span className="gps-summary-icon"><ShieldCheck size={18}/></span><span className="gps-summary-label">Location sharing</span><strong>{sharingLocation?"Browser sharing on":"Browser sharing off"}</strong><small>Browser GPS permission is separate from the watch GPS.</small></article>
    </section>
    <section className="gps-main-grid">
      <div className="panel gps-map-panel"><div className="panel-heading"><div><div className="eyebrow">LATEST LOCATION</div><h2>GPS position</h2><p>Map of the latest location available to this dashboard.</p></div><span className={displayLocation?"live-tag":"offline-tag"}>{displayLocation?"FIX AVAILABLE":"NO FIX"}</span></div>
        {displayLocation?<><div className="gps-coordinate-row"><strong>{displayLocation.latitude.toFixed(6)}, {displayLocation.longitude.toFixed(6)}</strong><span>Accuracy ±{Math.round(displayLocation.accuracy)} m</span></div>
          <IncidentMap origin={[displayLocation.longitude,displayLocation.latitude]} current={[displayLocation.longitude,displayLocation.latitude]}/>
          <a className="gps-external-map" href={mapsUrl(displayLocation.latitude,displayLocation.longitude)} target="_blank" rel="noreferrer"><MapPin size={15}/> Open in Google Maps</a>
        </>:<div className="gps-empty"><MapPin size={27}/><strong>Waiting for a GPS fix</strong><span>Share browser location or bring the paired watch online outdoors with a clear view of the sky.</span></div>}
        <div className="gps-share-controls"><div><strong>Share browser location</strong><span>This uses your computer or phone's location permission.</span></div><button className={sharingLocation?"button button-secondary":"button button-primary"} onClick={onToggleSharing}>{sharingLocation?"Stop sharing":"Enable sharing"}</button></div>
        {gpsError&&<p className="gps-error" role="alert">{gpsError}</p>}
      </div>
      <div className="panel gps-contacts-panel"><div className="panel-heading"><div><div className="eyebrow">TRUSTED CIRCLE</div><h2>Shared locations</h2><p>Latest location records available to your account.</p></div><Radio size={20}/></div>
        {otherLocations.length?otherLocations.map(location=><div className="gps-contact-row" key={location.username}><div className="gps-contact-icon"><MapPin size={16}/></div><div className="gps-contact-copy"><strong>{location.display_name}</strong><span>{location.latitude.toFixed(5)}, {location.longitude.toFixed(5)}</span><small>±{Math.round(location.accuracy_m??0)} m · {new Date(location.updated_at).toLocaleString()}</small></div><a href={mapsUrl(location.latitude,location.longitude)} target="_blank" rel="noreferrer">Map</a></div>):<div className="gps-empty compact"><MapPin size={23}/><strong>No shared locations</strong><span>Trusted contacts' locations appear here when they enable sharing.</span></div>}
      </div>
    </section>
    <section className="panel gps-alerts-panel"><div className="panel-heading"><div><div className="eyebrow">LOCATION HISTORY</div><h2>GPS-tagged alerts</h2><p>Recent safety alerts that included coordinates.</p></div><span className="live-tag">{gpsAlerts.length} RECORDS</span></div>
      {gpsAlerts.length?gpsAlerts.map(alert=><div className="gps-alert-row" key={alert.event_id}><div><strong>{alert.type==="sos"?"SOS location":"Missed check-in location"}</strong><span>{alert.from_name} · {new Date(alert.created_at).toLocaleString()}</span></div><a href={mapsUrl(alert.latitude!,alert.longitude!)} target="_blank" rel="noreferrer">View coordinates</a></div>):<p className="empty-inline">No GPS-tagged safety alerts have been recorded yet.</p>}
    </section>
  </div>;
}
