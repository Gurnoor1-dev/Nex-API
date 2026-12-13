import "server-only";
import {cookies} from "next/headers";
import {createAdminClient} from "@/lib/supabase/server";
import {hashCredential} from "@/lib/crypto";
export async function authorizeApi(req:Request,scope:"events"|"atc-schedule"){const jar=await cookies();const token=req.headers.get("authorization")?.match(/^Bearer\\s+(.+)$/i)?.[1]||jar.get("nex_session")?.value;if(!token)return {ok:false as const,status:401,error:"A NEX API token is required."};const db=createAdminClient();const {data}=await db.from("api_tokens").select("id,scopes,expires_at,revoked_at,oauth_clients!inner(status)").eq("token_hash",hashCredential(token)).maybeSingle();if(!data||data.revoked_at||Date.parse(data.expires_at)<=Date.now()||(data.oauth_clients as any)?.status!=="approved")return {ok:false as const,status:401,error:"Token is invalid, expired or revoked."};if(!(data.scopes as string[]).includes(scope))return {ok:false as const,status:403,error:"Token lacks the required scope.",required_scope:scope};return {ok:true as const}}
export function apiError(error:string,status:number,extra:Record<string,unknown>={}){return Response.json({error,...extra},{status,headers:{"Cache-Control":"no-store"}})}
export function apiError(error:string,status:number,extra:Record<string,unknown>={}){return Response.json({error,...extra},{status,headers:{"Cache-Control":"no-store"}})}
