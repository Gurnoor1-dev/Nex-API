import "server-only";
import {redirect} from "next/navigation";
import {createClient,createAdminClient} from "@/lib/supabase/server";
export async function requireUser(){const s=await createClient();const {data:{user}}=await s.auth.getUser();if(!user)redirect("/login");return user}
export async function profile(id:string){const {data}=await createAdminClient().from("profiles").select("*").eq("id",id).maybeSingle();return data}
export async function requireAdmin(){const user=await requireUser();const p=await profile(user.id);if(!p?.is_admin)redirect("/dashboard");return {user,profile:p}}
