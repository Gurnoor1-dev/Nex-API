import { createAdminClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/auth";
import { ConsentView } from "./consent-view";

export default async function Consent({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requireUser();
  const params = await searchParams;
  const clientId = params.client_id || "", redirectUri = params.redirect_uri || "";
  const challenge = params.code_challenge || "", state = params.state || "";
  const scope = (params.scope || "").split(" ").filter(Boolean);
  const { data: client } = await createAdminClient().from("oauth_clients").select("client_name,website_url,client_type,status,redirect_uris,scopes").eq("client_id", clientId).maybeSingle();
  const valid = !!client && client.client_type === "public" && client.status === "approved" &&
    (client.redirect_uris as string[]).includes(redirectUri) && scope.length > 0 &&
    scope.every((value) => (client.scopes as string[]).includes(value)) &&
    params.response_type === "code" && params.code_challenge_method === "S256" &&
    /^[A-Za-z0-9_-]{43}$/.test(challenge) && state.length >= 16 && state.length <= 256;
  return <ConsentView valid={valid} clientName={client?.client_name || ""} website={client?.website_url || ""} scopes={scope} params={{
    client_id: clientId, redirect_uri: redirectUri, response_type: "code", code_challenge: challenge,
    code_challenge_method: "S256", state, scope: scope.join(" "),
  }}/>;
}
