import "server-only";
import {createAdminClient} from "@/lib/supabase/server";
import {randomCredential,hashCredential} from "@/lib/crypto";
export async function issueToken(clientId:string,scopes:string[],userId?:string){const token=randomCredential("nex_");const expires=new Date(Date.now()+43200000).toISOString();const {error}=await createAdminClient().from("api_tokens").insert({token_hash:hashCredential(token),client_id:clientId,user_id:userId||null,scopes,expires_at:expires});if(error)throw error;return {access_token:token,token_type:"Bearer",expires_in:43200,expires_at:expires,scope:scopes.join(" ")}}
