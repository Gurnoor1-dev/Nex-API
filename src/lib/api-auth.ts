import "server-only";
import {cookies} from "next/headers";
import {createAdminClient} from "@/lib/supabase/server";
import {hashCredential} from "@/lib/crypto";import {recordApiRequest} from "@/lib/record-api-request";
type RateLimitResult={allowed:boolean;request_limit:number;used:number;plan:"free"|"pro"|"invalid"};
export async function authorizeApi(req:Request,scope:"events"|"atc-schedule"|"events:write"){
 const started=Date.now();const jar=await cookies();const bearer=req.headers.get("authorization")?.match(/^Bearer\s+(.+)$/i)?.[1];const token=bearer||jar.get("nex_session")?.value;
 if(!token)return {ok:false as const,status:401,error:"A NEX API token is required.",required_scope:undefined};
 const db=createAdminClient();const {data}=await db.from("api_tokens").select("id,client_id,scopes,expires_at,revoked_at,oauth_clients!inner(id,status,owner_id,event_write_approved)").eq("token_hash",hashCredential(token)).maybeSingle();
 const client=data?.oauth_clients as unknown as {id:string;status:string;owner_id:string;event_write_approved:boolean}|undefined;
 if(!data||data.revoked_at||Date.parse(data.expires_at)<=Date.now()||client?.status!=="approved")return {ok:false as const,status:401,error:"Token is invalid, expired or revoked.",required_scope:undefined};
 if(!(data.scopes as string[]).includes(scope)){await recordApiRequest({user_id:client.owner_id,token_id:data.id,endpoint:new URL(req.url).pathname,method:req.method,status_code:403,started_at:started});return {ok:false as const,status:403,error:"Token lacks the required scope.",required_scope:scope};}
 const windowStart=new Date(Math.floor(Date.now()/60000)*60000).toISOString();
 const {data:limit,error}=await db.rpc("consume_nex_api_request",{p_token_id:data.id,p_window_start:windowStart}).single();
 const quota=limit as unknown as RateLimitResult|null;
 if(error||!quota){await recordApiRequest({user_id:client.owner_id,token_id:data.id,endpoint:new URL(req.url).pathname,method:req.method,status_code:503,started_at:started});return {ok:false as const,status:503,error:"Rate limiting is temporarily unavailable.",required_scope:undefined};}
 if(!quota.allowed){await recordApiRequest({user_id:client.owner_id,token_id:data.id,endpoint:new URL(req.url).pathname,method:req.method,status_code:429,started_at:started});return {ok:false as const,status:429,error:"Rate limit exceeded. Upgrade to NEX Pro for 30 requests per minute.",required_scope:undefined,rate_limit:quota.request_limit,used:quota.used,plan:quota.plan};}
 return {ok:true as const,rate_limit:quota.request_limit,remaining:Math.max(0,quota.request_limit-quota.used),plan:quota.plan,user_id:client.owner_id,token_id:data.id,client_id:client.id,event_write_approved:client.event_write_approved};
}
export function apiRateHeaders(a:{rate_limit:number;remaining:number;plan:string}):Record<string,string>{return {"X-RateLimit-Limit":String(a.rate_limit),"X-RateLimit-Remaining":String(a.remaining),"X-NEX-Plan":a.plan,"Cache-Control":"private, no-store"};}
export function apiError(error:string,status:number,extra:Record<string,unknown>={}){const headers:Record<string,string>={"Cache-Control":"no-store"};if(status===429){headers["Retry-After"]=String(Math.max(1,Math.ceil((60000-(Date.now()%60000))/1000)));headers["X-RateLimit-Limit"]=String(extra.rate_limit??5);headers["X-RateLimit-Remaining"]="0";headers["X-NEX-Plan"]=String(extra.plan??"free");}return Response.json({error,...extra},{status,headers});}
