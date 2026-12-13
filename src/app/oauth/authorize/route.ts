import { NextRequest, NextResponse } from "next/server";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { randomCredential, hashCredential } from "@/lib/crypto";
export async function GET(req:NextRequest){
 const p=req.nextUrl.searchParams; const clientId=p.get("client_id")||""; const redirectUri=p.get("redirect_uri")||""; const challenge=p.get("code_challenge")||""; const state=p.get("state")||""; const scope=(p.get("scope")||"").split(" ").filter(Boolean);
 if(p.get("response_type")!=="code"||p.get("code_challenge_method")!=="S256"||!challenge||!state)return Response.json({error:"Authorization Code with PKCE S256 and state are required."},{status:400});
 const db=createAdminClient(); const {data:c}=await db.from("oauth_clients").select("id,client_type,status,redirect_uris,scopes").eq("client_id",clientId).maybeSingle();
 if(!c||c.client_type!=="public"||c.status!=="approved"||!(c.redirect_uris as string[]).includes(redirectUri)||scope.some(s=>!(c.scopes as string[]).includes(s)))return Response.json({error:"Invalid client, redirect URI, or requested scope."},{status:400});
 const supa=await createClient();const {data:{user}}=await supa.auth.getUser();if(!user){const next=req.nextUrl.pathname+req.nextUrl.search;return NextResponse.redirect(new URL("/login?next="+encodeURIComponent(next),req.url));}
 const code=randomCredential("nex_code_");const {error}=await db.from("oauth_codes").insert({code_hash:hashCredential(code),client_id:c.id,user_id:user.id,redirect_uri:redirectUri,code_challenge:challenge,code_challenge_method:"S256",scopes:scope,expires_at:new Date(Date.now()+300000).toISOString()});if(error)return Response.json({error:"Could not issue authorization code."},{status:500});const target=new URL(redirectUri);target.searchParams.set("code",code);target.searchParams.set("state",state);return NextResponse.redirect(target);
}