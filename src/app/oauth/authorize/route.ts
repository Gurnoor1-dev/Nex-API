import {NextRequest,NextResponse} from "next/server";import {createClient,createAdminClient} from "@/lib/supabase/server";import {randomCredential,hashCredential} from "@/lib/crypto";import {z} from "zod";import {enforceAuthRateLimit} from "@/lib/auth-rate-limit";
const requestSchema=z.object({client_id:z.string().min(8).max(160),redirect_uri:z.string().url().max(2048),response_type:z.literal("code"),scope:z.string().min(1).max(256),state:z.string().min(16).max(256),code_challenge:z.string().regex(/^[A-Za-z0-9_-]{43}$/),code_challenge_method:z.literal("S256")}).strict();
function validClient(c:{client_type:string;status:string;redirect_uris:string[];scopes:string[];event_write_approved:boolean}|null,uri:string,scope:string[]){return !!c&&c.client_type==="public"&&c.status==="approved"&&c.redirect_uris.includes(uri)&&scope.length>0&&scope.every(s=>c.scopes.includes(s))&&(!scope.includes("events:write")||c.event_write_approved);}
function validRedirect(uri:string){try{const u=new URL(uri);return u.protocol==="https:"||(u.protocol==="http:"&&(u.hostname==="localhost"||u.hostname==="127.0.0.1"))}catch{return false}}
export async function GET(req:NextRequest){
 const throttled=await enforceAuthRateLimit(req);if(throttled)return throttled;
 const p=req.nextUrl.searchParams,clientId=p.get("client_id")||"",uri=p.get("redirect_uri")||"",challenge=p.get("code_challenge")||"",state=p.get("state")||"",scope=(p.get("scope")||"").split(" ").filter(Boolean);
 if(p.get("response_type")!=="code"||p.get("code_challenge_method")!=="S256"||! /^[A-Za-z0-9_-]{43}$/.test(challenge)||state.length<16||state.length>256||!validRedirect(uri)||scope.length===0||scope.length>3)return Response.json({error:"Authorization Code with PKCE S256, state and an exact HTTPS redirect URI are required."},{status:400});
 const {data:c}=await createAdminClient().from("oauth_clients").select("client_name,client_type,status,redirect_uris,scopes,event_write_approved").eq("client_id",clientId).maybeSingle();
 if(!c||!validClient(c,uri,scope))return Response.json({error:"Invalid client, redirect URI or requested scope."},{status:400});
 const s=await createClient();const {data:{user}}=await s.auth.getUser();if(!user)return NextResponse.redirect(new URL("/login?next="+encodeURIComponent(req.nextUrl.pathname+req.nextUrl.search),req.url));
 const consent=new URL("/oauth/consent",req.url);for(const [k,v] of p.entries())consent.searchParams.set(k,v);return NextResponse.redirect(consent);
}
export async function POST(req:NextRequest){
 const throttled=await enforceAuthRateLimit(req);if(throttled)return throttled;
 const origin=req.headers.get("origin");if(!origin||origin!==req.nextUrl.origin)return Response.json({error:"Invalid request origin."},{status:403});
 const s=await createClient();const {data:{user}}=await s.auth.getUser();if(!user)return Response.json({error:"Sign in to authorize this application."},{status:401});
 const length=Number(req.headers.get("content-length")||0);if(length>8192)return Response.json({error:"Request body too large."},{status:413});
 const parsed=requestSchema.extend({decision:z.literal("approve")}).safeParse(await req.json().catch(()=>null));if(!parsed.success)return Response.json({error:"Invalid authorization request."},{status:400});
 const b=parsed.data,scope=b.scope.split(" ").filter(Boolean);if(!validRedirect(b.redirect_uri))return Response.json({error:"Invalid redirect URI."},{status:400});
 const db=createAdminClient();const {data:c}=await db.from("oauth_clients").select("id,client_type,status,redirect_uris,scopes,event_write_approved").eq("client_id",b.client_id).maybeSingle();
 if(!c||!validClient(c,b.redirect_uri,scope))return Response.json({error:"Invalid client, redirect URI or requested scope."},{status:400});
 const code=randomCredential("nex_code_");const {error}=await db.from("oauth_codes").insert({code_hash:hashCredential(code),client_id:c.id,user_id:user.id,redirect_uri:b.redirect_uri,code_challenge:b.code_challenge,code_challenge_method:"S256",scopes:scope,expires_at:new Date(Date.now()+300000).toISOString()});
 if(error)return Response.json({error:"Could not issue authorization code."},{status:500});
 const target=new URL(b.redirect_uri);target.searchParams.set("code",code);target.searchParams.set("state",b.state);return Response.json({redirect_url:target.toString()},{headers:{"Cache-Control":"no-store","Pragma":"no-cache"}});
}
