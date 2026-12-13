import { NextRequest } from "next/server";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { randomCredential, hashCredential, encryptSecret } from "@/lib/crypto";
export async function POST(req: NextRequest) {
 const auth = await createClient(); const { data: { user } } = await auth.auth.getUser();
 if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
 const body = await req.json().catch(() => null);
 if (!body || !body.client_name || !body.developer_name || !body.website_url || !Array.isArray(body.scopes) || !body.scopes.length) return Response.json({ error: "Invalid application details." }, { status: 400 });
 if (!["confidential","public"].includes(body.client_type) || body.scopes.some((s:string)=>!["events","atc-schedule"].includes(s))) return Response.json({ error: "Invalid client type or scope." }, { status: 400 });
 if (body.client_type === "public" && (!Array.isArray(body.redirect_uris) || !body.redirect_uris.length)) return Response.json({ error: "Public clients require redirect URIs." }, { status: 400 });
 const db = createAdminClient(); const { data: profile } = await db.from("profiles").select("is_admin,discord_username,ifc_username").eq("id",user.id).single();
 if (!profile?.discord_username || !profile?.ifc_username) return Response.json({ error: "Complete developer onboarding first." }, { status: 400 });
 const admin = !!profile.is_admin; const clientId = randomCredential("nex_client_");
 const { data: client, error } = await db.from("oauth_clients").insert({ client_id:clientId,owner_id:user.id,client_name:String(body.client_name).slice(0,80),developer_name:String(body.developer_name).slice(0,80),website_url:body.website_url,client_type:body.client_type,scopes:body.scopes,redirect_uris:body.redirect_uris||[],status:admin?"approved":"pending",approved_at:admin?new Date().toISOString():null }).select().single();
 if (error) return Response.json({ error:error.message }, { status:500 });
 if (!admin) { await db.from("approval_requests").insert({client_id:client.id}); return Response.json({ok:true,status:"pending",message:"Request recorded. Discord approval delivery must be configured."}); }
 if (client.client_type === "confidential") { const secret=randomCredential("nex_secret_"); const encrypted=encryptSecret(secret); await db.from("oauth_client_secrets").insert({client_id:client.id,secret_hash:hashCredential(secret),...encrypted}); const reveal=randomCredential("reveal_"); await db.from("one_time_secret_reveals").insert({client_id:client.id,token_hash:hashCredential(reveal),expires_at:new Date(Date.now()+1800000).toISOString()}); return Response.json({ok:true,status:"approved",client_id:clientId,reveal_url:process.env.NEXT_PUBLIC_APP_URL+"/reveal/"+reveal}); }
 return Response.json({ok:true,status:"approved",client_id:clientId});
}