import "server-only";
import {cookies} from "next/headers";
import {createAdminClient} from "@/lib/supabase/server";
import {hashCredential} from "@/lib/crypto";
export async function authorizeApi(req:Request,scope:"events"|"atc-schedule"){
 const jar=await cookies();const bearer=req.headers.get("authorization")?.match(/^Bearer\s+(.+)$/i)?.[1];const token=bearer||jar.get("nex_session")?.value;
 if(!token)return {ok:false as const,status:401,error:"A NEX API token is required.",required_scope:undefined};
 const db=createAdminClient();const {data}=await db.from("api_tokens").select("id,scopes,expires_at,revoked_at,oauth_clients!inner(status)").eq("token_hash",hashCredential(token)).maybeSingle();
 if(!data||data.revoked_at||Date.parse(data.expires_at)<=Date.now()||(data.oauth_clients as unknown as {status:string})?.status!=="approved")return {ok:false as const,status:401,error:"Token is invalid, expired or revoked.",required_scope:undefined};
 if(!(data.scopes as string[]).includes(scope))return {ok:false as const,status:403,error:"Token lacks the required scope.",required_scope:scope};
 const windowStart=new Date(Math.floor(Date.now()/60000)*60000).toISOString();
 const {data:limit,error}=await db.rpc("consume_nex_api_request",{p_token_id:data.id,p_window_start:windowStart}).single();
 if(error||!limit)return {ok:false as const,status:503,error:"Rate limiting is temporarily unavailable.",required_scope:undefined};
 if(!limit.allowed)return {ok:false as const,status:429,error:"Rate limit exceeded. Upgrade to NEX Pro for 30 requests per minute.",required_scope:undefined,rate_limit:limit.request_limit,used:limit.used,plan:limit.plan};
 return {ok:true as const,rate_limit:limit.request_limit,remaining:Math.max(0,limit.request_limit-limit.used),plan:limit.plan};
}
export function apiRateHeaders(a:{rate_limit:number;remaining:number;plan:string}):Record<string,string>{return {"X-RateLimit-Limit":String(a.rate_limit),"X-RateLimit-Remaining":String(a.remaining),"X-NEX-Plan":a.plan,"Cache-Control":"private, no-store"};}
export function apiError(error:string,status:number,extra:Record<string,unknown>={}){const headers:Record<string,string>={"Cache-Control":"no-store"};if(status===429){headers["Retry-After"]="60";headers["X-RateLimit-Limit"]=String(extra.rate_limit??5);headers["X-RateLimit-Remaining"]="0";headers["X-NEX-Plan"]=String(extra.plan??"free");}return Response.json({error,...extra},{status,headers});}
