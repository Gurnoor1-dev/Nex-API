import {NextRequest} from "next/server";
import {createHash,timingSafeEqual} from "node:crypto";
import {z} from "zod";
import {createAdminClient} from "@/lib/supabase/server";
import {hashCredential} from "@/lib/crypto";
import {issueToken} from "@/lib/issue-token";
import {enforceAuthRateLimit} from "@/lib/auth-rate-limit";
const schema=z.object({grant_type:z.enum(["client_credentials","authorization_code"]),client_id:z.string().min(8).max(160),client_secret:z.string().min(20).max(256).optional(),scope:z.string().max(256).optional(),redirect_uri:z.string().url().max(2048).optional(),code:z.string().min(20).max(512).optional(),code_verifier:z.string().min(43).max(128).regex(/^[A-Za-z0-9._~-]+$/).optional()}).strict();
function matchesHash(stored:string,candidate:string){try{const a=Buffer.from(stored,"hex"),b=Buffer.from(candidate,"hex");return a.length===32&&b.length===32&&timingSafeEqual(a,b)}catch{return false}}
export async function POST(req:NextRequest){
 const throttled=await enforceAuthRateLimit(req);if(throttled)return throttled;
 const length=Number(req.headers.get("content-length")||0);if(length>8192)return Response.json({error:"Request body too large."},{status:413});
 if(!req.headers.get("content-type")?.toLowerCase().startsWith("application/json"))return Response.json({error:"Content-Type must be application/json."},{status:415});
 const parsed=schema.safeParse(await req.json().catch(()=>null));if(!parsed.success)return Response.json({error:"Invalid token request."},{status:400});
 const b=parsed.data,db=createAdminClient();
 if(b.grant_type==="client_credentials"){
  if(!b.client_secret)return Response.json({error:"Invalid client credentials."},{status:401});
  const {data:c}=await db.from("oauth_clients").select("id,scopes,status,client_type,event_write_approved").eq("client_id",b.client_id).maybeSingle();
  if(!c||c.status!=="approved"||c.client_type!=="confidential")return Response.json({error:"Invalid client credentials."},{status:401});
  const {data:s}=await db.from("oauth_client_secrets").select("secret_hash").eq("client_id",c.id).maybeSingle();
  if(!s||!matchesHash(s.secret_hash,hashCredential(b.client_secret)))return Response.json({error:"Invalid client credentials."},{status:401});
  const scopes=(b.scope||c.scopes.join(" ")).split(/[ ,]+/).filter(Boolean);if(!scopes.length||scopes.some((x:string)=>!(c.scopes as string[]).includes(x))||(scopes.includes("events:write")&&!c.event_write_approved))return Response.json({error:"Invalid scope."},{status:400});
  try{return Response.json(await issueToken(c.id,scopes),{headers:{"Cache-Control":"no-store","Pragma":"no-cache"}})}catch{return Response.json({error:"Token issuance failed."},{status:500});}
 }
 if(!b.code||!b.code_verifier||!b.redirect_uri)return Response.json({error:"Authorization code, verifier and redirect URI are required."},{status:400});
 const {data:c}=await db.from("oauth_clients").select("id,status,client_type,redirect_uris,event_write_approved").eq("client_id",b.client_id).maybeSingle();
 if(!c||c.status!=="approved"||c.client_type!=="public"||!(c.redirect_uris as string[]).includes(b.redirect_uri))return Response.json({error:"Invalid public client or redirect URI."},{status:401});
 const {data:row}=await db.from("oauth_codes").select("*").eq("code_hash",hashCredential(b.code)).eq("client_id",c.id).eq("redirect_uri",b.redirect_uri).is("consumed_at",null).gt("expires_at",new Date().toISOString()).maybeSingle();
 if(!row)return Response.json({error:"Authorization code is invalid, expired or consumed."},{status:400});\n if((row.scopes as string[]).includes("events:write")&&!c.event_write_approved)return Response.json({error:"The requested endpoint permission is no longer approved."},{status:403});
 const computed=createHash("sha256").update(b.code_verifier).digest("base64url");if(computed!==row.code_challenge)return Response.json({error:"PKCE verification failed."},{status:400});
 const {data:consumed}=await db.from("oauth_codes").update({consumed_at:new Date().toISOString()}).eq("id",row.id).is("consumed_at",null).select("id").maybeSingle();
 if(!consumed)return Response.json({error:"Authorization code has already been used."},{status:400});
 try{return Response.json(await issueToken(c.id,row.scopes,row.user_id),{headers:{"Cache-Control":"no-store","Pragma":"no-cache"}})}catch{return Response.json({error:"Token issuance failed."},{status:500});}
}
