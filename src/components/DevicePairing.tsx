import { useState } from "react";
import { Copy, Link2, ShieldCheck } from "lucide-react";
import { supabase } from "../lib/supabase";
export default function DevicePairing(){
 const [deviceId,setDeviceId]=useState("SURAKSHA-WATCH-01");
 const [token,setToken]=useState("");
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState("");
 const [done,setDone]=useState(false);
 async function pair(){
  setBusy(true);setError("");setToken("");setDone(false);
  try{
   const {data}=await supabase.auth.getSession();
   const access=data.session?.access_token;
   if(!access) throw new Error("Sign in again before pairing.");
   const response=await fetch("/.netlify/functions/pair-device",{method:"POST",headers:{"Content-Type":"application/json","Authorization":`Bearer ${access}`},body:JSON.stringify({device_id:deviceId,device_name:"SURAKSHA Watch"})});
   const result=await response.json();
   if(!response.ok) throw new Error(result.error||"Device pairing failed.");
   setToken(result.device_token);setDone(true);
  }catch(e){setError(e instanceof Error?e.message:"Pairing failed.");}
  finally{setBusy(false);}
 }
 return <section className="panel" style={{padding:20,marginBottom:16}}>
  <div className="panel-heading"><div><div className="eyebrow">HARDWARE SECURITY</div><h2>Pair your SURAKSHA Watch</h2><p>Generate a private device credential for this account.</p></div><ShieldCheck size={21}/></div>
  <label className="device-port-label">Device ID<input value={deviceId} onChange={e=>setDeviceId(e.target.value)} maxLength={48}/></label>
  <button className="button button-primary" onClick={pair} disabled={busy}>{busy?"Pairing…": "Pair device"}</button>
  {error&&<p className="gps-error">{error}</p>}
  {done&&<div style={{marginTop:14}}><strong>Copy this token now. It is shown only once.</strong><textarea readOnly value={token} rows={3} style={{width:"100%",marginTop:8}}/><button className="button button-secondary" onClick={()=>navigator.clipboard.writeText(token)}><Copy size={15}/> Copy device token</button><p className="form-note">Store it as SURAKSHA_DEVICE_TOKEN in the relay computer environment. Never put it in the watch firmware or public GitHub.</p></div>}
 </section>;
}
