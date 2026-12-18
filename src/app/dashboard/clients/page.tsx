import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/server";
import { Badge, Box, Button, Card, Flex, Heading, HStack, Table, Text } from "@chakra-ui/react";
import { ArrowUpRight, Plus } from "lucide-react";

export default async function Clients() {
  const user = await requireUser();
  const { data } = await createAdminClient().from("oauth_clients").select("id,client_name,client_type,status,scopes,created_at").eq("owner_id", user.id).order("created_at", { ascending: false });
  const rows = data || [];
  return <Box><Flex className="nex-page-heading"><Box><div className="nex-kicker">DEVELOPER / APPLICATIONS</div><Heading as="h1">Your clients</Heading><Text color="fg.muted" fontSize="sm">Separate credentials and permissions for every integration.</Text></Box><Link href="/dashboard/access"><Button colorPalette="blue"><Plus size={14}/> Create application</Button></Link></Flex>
    <Card.Root className="nex-panel"><Card.Header><HStack justify="space-between"><Heading size="md">Registered applications</Heading><Badge>{rows.length} total</Badge></HStack></Card.Header><Card.Body pt="0">
      {rows.length ? <Box overflowX="auto"><Table.Root size="sm"><Table.Header><Table.Row><Table.ColumnHeader>APPLICATION</Table.ColumnHeader><Table.ColumnHeader>TYPE</Table.ColumnHeader><Table.ColumnHeader>STATUS</Table.ColumnHeader><Table.ColumnHeader>SCOPES</Table.ColumnHeader><Table.ColumnHeader>CREATED</Table.ColumnHeader></Table.Row></Table.Header><Table.Body>{rows.map((client) => <Table.Row key={client.id}><Table.Cell><Text fontWeight="700">{client.client_name}</Text></Table.Cell><Table.Cell><Badge variant="outline">{client.client_type}</Badge></Table.Cell><Table.Cell><Badge colorPalette={client.status === "approved" ? "green" : client.status === "pending" ? "orange" : "gray"}>{client.status}</Badge></Table.Cell><Table.Cell><Text fontSize="xs" color="fg.muted">{client.scopes.join(", ")}</Text></Table.Cell><Table.Cell><Text fontSize="xs" color="fg.muted">{new Date(client.created_at).toLocaleDateString()}</Text></Table.Cell></Table.Row>)}</Table.Body></Table.Root></Box> : <Box py="10" textAlign="center"><Heading size="sm">No applications yet</Heading><Text color="fg.muted" fontSize="sm" mt="2">Create an OAuth client to connect your integration to NEX.</Text><Link href="/dashboard/access"><Button mt="4" colorPalette="blue" size="sm">Register your first client <ArrowUpRight size={13}/></Button></Link></Box>}
    </Card.Body></Card.Root>
  </Box>;
}
