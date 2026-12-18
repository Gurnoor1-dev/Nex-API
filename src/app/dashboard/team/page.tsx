import { requireUser } from "@/lib/auth";
import { Badge, Box, Card, Heading, Text } from "@chakra-ui/react";
import { Users } from "lucide-react";
export default async function Team() {
  await requireUser();
  return <Box><div className="nex-kicker">WORKSPACE / TEAM</div><Heading as="h1" mt="3">Team access</Heading><Text color="fg.muted" fontSize="sm" mt="2" mb="6">Manage collaboration across your developer workspace.</Text><Card.Root className="nex-panel" maxW="760px"><Card.Body py="10" gap="3"><Users size={25} color="var(--nex-blue)"/><Badge colorPalette="blue" w="fit-content">Coming soon</Badge><Heading size="md">Team workspaces are being designed.</Heading><Text color="fg.muted" fontSize="sm" lineHeight="1.8">Team invitations are not enabled yet. Planned roles include Owner, Admin, Developer and Billing-only, with every permission enforced on the server.</Text></Card.Body></Card.Root></Box>;
}
