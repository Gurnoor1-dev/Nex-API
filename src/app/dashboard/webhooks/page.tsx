import { requireUser } from "@/lib/auth";
import { Badge, Box, Card, Heading, Text } from "@chakra-ui/react";
import { Webhook } from "lucide-react";
export default async function Webhooks() {
  await requireUser();
  return <Box><div className="nex-kicker">DEVELOPER / WEBHOOKS</div><Heading as="h1" mt="3">Webhook endpoints</Heading><Text color="fg.muted" fontSize="sm" mt="2" mb="6">Event-driven delivery for your NEX integrations.</Text><Card.Root className="nex-panel" maxW="760px"><Card.Body py="10" gap="3"><Webhook size={25} color="var(--nex-blue)"/><Badge colorPalette="blue" w="fit-content">Planned</Badge><Heading size="md">Reliable event delivery is on the roadmap.</Heading><Text color="fg.muted" fontSize="sm" lineHeight="1.8">Webhook registration is not active yet. The planned system includes signed payloads, endpoint verification, bounded retries, delivery history and manual replay controls. No webhook is represented as enabled before those protections are available.</Text></Card.Body></Card.Root></Box>;
}
