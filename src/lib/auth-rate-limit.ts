import "server-only";
import {createAdminClient} from "@/lib/supabase/server";
import {hashCredential} from "@/lib/crypto";
type Result={allowed:boolean;request_limit:number;used:number};
export async function enforceAuthRateLimit(req:Request,limit=10):Promise<Response|null>{
 const ip=req.headers.get("x-real-ip")||req.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim()||"unknown";
 const bucket=hashCredential("nex-auth:"+ip),windowStart=new Date(Math.floor(Date.now()/60000)*60000).toISOString();
 const {data,error}=await createAdminClient().rpc("consume_nex_auth_request",{p_bucket_hash:bucket,p_window_start:windowStart,p_limit:limit}).single();
 const result=data as unknown as Result|null;
 if(error||!result)return Response.json({error:"Authentication throttling is temporarily unavailable."},{status:503,headers:{"Cache-Control":"no-store"}});
 if(!result.allowed)return Response.json({error:"Too many authentication attempts. Try again in the next minute."},{status:429,headers:{"Cache-Control":"no-store","Retry-After":"60","X-RateLimit-Limit":String(result.request_limit),"X-RateLimit-Remaining":"0"}});
 return null;
}
