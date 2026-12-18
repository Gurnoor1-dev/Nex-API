import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/server";
import { Badge, Box, Card, Flex, Heading, HStack, SimpleGrid, Text } from "@chakra-ui/react";
import { ArrowUpRight, CalendarDays, RadioTower, ShieldCheck } from "lucide-react";

export default async function Admin() {
  await requireAdmin();
  const db = createAdminClient();
  const [{ count: events }, { count: schedule }, { count: pending }] = await Promise.all([
    db.from("events").select("*", { count: "exact", head: true }),
    db.from("atc_schedule_days").select("*", { count: "exact", head: true }),
    db.from("approval_requests").select("*", { count: "exact", head: true }).eq("status", "pending"),
  ]);
  const metrics = [
    { label: "Community events", value: events || 0, icon: CalendarDays, href: "/admin/events", detail: "Manage event listings and publishing" },
    { label: "Schedule days", value: schedule || 0, icon: RadioTower, href: "/admin/schedule", detail: "Maintain the monthly ATC calendar" },
    { label: "Pending applications", value: pending || 0, icon: ShieldCheck, href: "/dashboard/clients", detail: "OAuth client review queue" },
  ];
  return (
    <Box>
      <div className="nex-kicker">NEX / ADMINISTRATION</div>
      <Flex className="nex-page-heading"><Box><Heading as="h1">Control room</Heading><Text color="fg.muted" fontSize="sm">A clear view of platform operations and community data.</Text></Box><Badge colorPalette="green" px="3" py="2" borderRadius="full">All systems available</Badge></Flex>
      <SimpleGrid columns={{ base: 1, md: 3 }} gap="4" mb="6">
        {metrics.map(({ label, value, icon: Icon, href, detail }) => <Card.Root key={label} className="nex-panel"><Card.Body gap="3"><HStack justify="space-between"><Text color="fg.muted" fontSize="xs" fontWeight="600">{label}</Text><Box color="blue.500"><Icon size={18}/></Box></HStack><Heading size="2xl" letterSpacing="-.06em">{value}</Heading><Text color="fg.muted" fontSize="xs">{detail}</Text><Link href={href} style={{ color: "var(--nex-blue)", fontSize: 12, fontWeight: 700, display: "inline-flex", alignItems: "center", gap: 6 }}>Open workspace <ArrowUpRight size={13}/></Link></Card.Body></Card.Root>)}
      </SimpleGrid>
      <Card.Root className="nex-panel">
        <Card.Body>
          <HStack mb="2"><ShieldCheck size={17}/><Heading size="md">Administrator safeguards</Heading></HStack>
          <Text color="fg.muted" fontSize="sm" lineHeight="1.8">Administrative changes are protected by the verified Infinite Flight identity and server-side administrator role. API mutations are checked independently of the frontend.</Text>
        </Card.Body>
      </Card.Root>
    </Box>
  );
}
