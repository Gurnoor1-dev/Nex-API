import { requireUser } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/server";
import { RevokeToken } from "./revoke-token";
import { Badge, Box, Card, Heading, Table, Text } from "@chakra-ui/react";

export default async function Keys() {
  const user = await requireUser(), db = createAdminClient();
  const { data: clients } = await db.from("oauth_clients").select("id,client_name").eq("owner_id", user.id);
  const ids = (clients || []).map((client) => client.id);
  const names = new Map((clients || []).map((client) => [client.id, client.client_name]));
  const { data: tokens } = ids.length ? await db.from("api_tokens").select("id,client_id,scopes,expires_at,revoked_at,created_at").in("client_id", ids).order("created_at", { ascending: false }) : { data: [] };
  const rows = tokens || [];
  return <Box><div className="nex-kicker">DEVELOPER / CREDENTIALS</div><Heading as="h1" mt="3">API tokens</Heading><Text color="fg.muted" fontSize="sm" mt="2" mb="6" maxW="700px">Access tokens are shown only when issued. NEX stores token hashes, not reusable plaintext credentials. Revoke tokens immediately if compromised.</Text>
    <Card.Root className="nex-panel"><Card.Header><Heading size="md">Issued access tokens</Heading></Card.Header><Card.Body pt="0">{rows.length ? <Box overflowX="auto"><Table.Root size="sm"><Table.Header><Table.Row><Table.ColumnHeader>APPLICATION</Table.ColumnHeader><Table.ColumnHeader>SCOPES</Table.ColumnHeader><Table.ColumnHeader>CREATED</Table.ColumnHeader><Table.ColumnHeader>EXPIRES</Table.ColumnHeader><Table.ColumnHeader>STATUS</Table.ColumnHeader><Table.ColumnHeader>ACTION</Table.ColumnHeader></Table.Row></Table.Header><Table.Body>{rows.map((token) => { const expired = new Date(token.expires_at).getTime() <= Date.now(); const status = token.revoked_at ? "Revoked" : expired ? "Expired" : "Active"; return <Table.Row key={token.id}><Table.Cell>{names.get(token.client_id) || "Application"}</Table.Cell><Table.Cell><Text fontSize="xs">{(token.scopes || []).join(", ")}</Text></Table.Cell><Table.Cell><Text fontSize="xs" color="fg.muted">{new Date(token.created_at).toLocaleString()}</Text></Table.Cell><Table.Cell><Text fontSize="xs" color="fg.muted">{new Date(token.expires_at).toLocaleString()}</Text></Table.Cell><Table.Cell><Badge colorPalette={status === "Active" ? "green" : "gray"}>{status}</Badge></Table.Cell><Table.Cell>{!token.revoked_at && !expired ? <RevokeToken id={token.id}/> : "—"}</Table.Cell></Table.Row>; })}</Table.Body></Table.Root></Box> : <Box py="9" textAlign="center"><Heading size="sm">No access tokens issued</Heading><Text color="fg.muted" fontSize="sm" mt="2">Tokens appear here after an application completes its authentication flow.</Text></Box>}</Card.Body></Card.Root>
  </Box>;
}
