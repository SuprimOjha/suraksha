import { createClient } from "@supabase/supabase-js";
import { createHash, randomBytes } from "node:crypto";
const headers = { "Content-Type": "application/json", "Access-Control-Allow-Origin": process.env.URL || "*", "Access-Control-Allow-Headers": "authorization,content-type", "Access-Control-Allow-Methods": "POST,OPTIONS" };
export default async (request: Request) => {
  if (request.method === "OPTIONS") return new Response(null,{status:204,headers});
  if (request.method !== "POST") return new Response(JSON.stringify({error:"Method not allowed"}),{status:405,headers});
  const bearer = request.headers.get("authorization") || "";
  const jwt = bearer.replace(/^Bearer\s+/i,"");
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!jwt || !url || !serviceKey) return new Response(JSON.stringify({error:"Authentication or server configuration missing"}),{status:401,headers});
  try {
    const admin=createClient(url,serviceKey,{auth:{persistSession:false,autoRefreshToken:false}});
    const {data:{user},error:authError}=await admin.auth.getUser(jwt);
    if(authError || !user) return new Response(JSON.stringify({error:"Sign in again to pair a device"}),{status:401,headers});
    const body=await request.json() as Record<string,unknown>;
    const deviceId=typeof body.device_id==="string"?body.device_id.trim():"";
    const deviceName=typeof body.device_name==="string"?body.device_name.trim().slice(0,60):"SURAKSHA Watch";
    if(!/^[A-Za-z0-9_-]{3,48}$/.test(deviceId)) return new Response(JSON.stringify({error:"Invalid device ID"}),{status:400,headers});
    const {data:existing,error:existingError}=await admin.from("device_pairs").select("user_id").eq("device_id",deviceId).maybeSingle();
    if(existingError) throw existingError;
    if(existing && existing.user_id!==user.id) return new Response(JSON.stringify({error:"This device is already paired to another account. Unpair it from that account first."}),{status:409,headers});
    const token=randomBytes(32).toString("hex");
    const tokenHash=createHash("sha256").update(token).digest("hex");
    const write=existing
      ? await admin.from("device_pairs").update({device_name:deviceName,token_hash:tokenHash,active:true}).eq("device_id",deviceId).eq("user_id",user.id)
      : await admin.from("device_pairs").insert({user_id:user.id,device_id:deviceId,device_name:deviceName,token_hash:tokenHash,active:true});
    if(write.error) throw write.error;
    return new Response(JSON.stringify({ok:true,device_id:deviceId,device_token:token,warning:"Copy this token now. It will not be shown again."}),{status:200,headers});
  } catch(e) { return new Response(JSON.stringify({error:e instanceof Error?e.message:"Pairing failed"}),{status:400,headers}); }
};
