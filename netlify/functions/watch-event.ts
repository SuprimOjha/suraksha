import { createClient } from "@supabase/supabase-js";
import { createHash, timingSafeEqual } from "node:crypto";
const headers={"Content-Type":"application/json","Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization,content-type","Access-Control-Allow-Methods":"POST,OPTIONS"};
const valid=(n:unknown,min:number,max:number):n is number=>typeof n==="number"&&Number.isFinite(n)&&n>=min&&n<=max;
export default async (request:Request)=>{
 if(request.method==="OPTIONS") return new Response(null,{status:204,headers});
 if(request.method!=="POST") return new Response(JSON.stringify({error:"Method not allowed"}),{status:405,headers});
 const token=(request.headers.get("authorization")||"").replace(/^Bearer\s+/i,"");
 if(!token) return new Response(JSON.stringify({error:"Device token required"}),{status:401,headers});
 try{
  const body=await request.json() as Record<string,unknown>;
  const deviceId=typeof body.device_id==="string"?body.device_id:"";
  if((body.event!=="sos"&&body.event!=="heartbeat")||!deviceId) return new Response(JSON.stringify({error:"Invalid device event"}),{status:400,headers});
  const url=process.env.SUPABASE_URL||process.env.VITE_SUPABASE_URL, key=process.env.SUPABASE_SERVICE_ROLE_KEY;
  if(!url||!key) return new Response(JSON.stringify({error:"Server not configured"}),{status:503,headers});
  const admin=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
  const hash=createHash("sha256").update(token).digest();
  const {data:pair,error}=await admin.from("device_pairs").select("user_id,token_hash,active").eq("device_id",deviceId).maybeSingle();
  if(error) throw error;
  if(!pair||!pair.active||!pair.token_hash) return new Response(JSON.stringify({error:"Device is not paired"}),{status:403,headers});
  const stored=Buffer.from(pair.token_hash,"hex");
  if(stored.length!==hash.length||!timingSafeEqual(stored,hash)) return new Response(JSON.stringify({error:"Invalid device token"}),{status:403,headers});
  const gps=body.gps_valid===true&&valid(body.latitude,-90,90)&&valid(body.longitude,-180,180);
  const now=new Date().toISOString();
  if(body.event==="sos"){
   const {error:eventError}=await admin.from("safety_events").insert({user_id:pair.user_id,event_type:"sos",message:"SOS alert received from paired SURAKSHA Watch",...(gps?{latitude:body.latitude,longitude:body.longitude,gps_accuracy_m:valid(body.gps_accuracy_m,0,10000)?body.gps_accuracy_m:null}:{})});
   if(eventError) throw eventError;
  }
  if(gps){
   await admin.from("live_locations").upsert({user_id:pair.user_id,latitude:body.latitude,longitude:body.longitude,accuracy_m:valid(body.gps_accuracy_m,0,10000)?body.gps_accuracy_m:null,updated_at:now});
   await admin.from("location_history").insert({user_id:pair.user_id,latitude:body.latitude,longitude:body.longitude,accuracy_m:valid(body.gps_accuracy_m,0,10000)?body.gps_accuracy_m:null,source:"watch",captured_at:now});
  }
  await admin.from("device_pairs").update({last_seen_at:now}).eq("device_id",deviceId);
  return new Response(JSON.stringify({accepted:true,gps_received:gps,event:body.event}),{status:202,headers});
 }catch(e){return new Response(JSON.stringify({error:e instanceof Error?e.message:"Could not accept device event"}),{status:400,headers});}
};
