import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { createAdminClient } from "@/lib/supabase/server";
import { headers } from "next/headers";
import {
  Badge, Box, Button, Card, Collapsible, Flex, Heading, HStack, Separator,
  SimpleGrid, Status as ChakraStatus, Text, Timeline, VStack,
} from "@chakra-ui/react";
import { Activity, ChevronDown, Clock3, Database, RadioTower, ShieldCheck } from "lucide-react";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const endpointRows = [
  { method: "GET" as const, path: "/v1/events", detail: "Community events" },
  { method: "GET" as const, path: "/v1/atc-schedule", detail: "IFATC schedule" },
  { method: "POST" as const, path: "/v1/events", detail: "Submit a community event · approved clients only" },
];

type Incident = { id: string; title: string; description: string; impact: string; status: string; started_at: string; resolved_at: string | null };
type Maintenance = { id: string; title: string; description: string; starts_at: string; ends_at: string; status: string };

async function checkDatabase() {
  const started = Date.now();
  try {
    const db = createAdminClient();
    const [events, schedule] = await Promise.all([
      db.from("events").select("id", { head: true, count: "exact" }).limit(1),
      db.from("atc_schedule_days").select("id", { head: true, count: "exact" }).limit(1),
    ]);
    if (events.error || schedule.error) throw new Error("Database health query failed");
    return { status: "operational" as const, latency: Date.now() - started };
  } catch {
    return { status: "unavailable" as const, latency: null };
  }
}

async function checkEndpoint(origin: string, method: "GET" | "POST", path: string) {
  try {
    const response = await fetch(origin + path, {
      method,
      headers: method === "POST" ? { "Content-Type": "application/json" } : undefined,
      body: method === "POST" ? "{}" : undefined,
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    return response.status === 401 || response.status === 403 || response.status === 429
      ? "operational" as const : "unavailable" as const;
  } catch { return "unavailable" as const; }
}

async function getStatusRecords(): Promise<{ ready: boolean; incidents: Incident[]; maintenance: Maintenance[] }> {
  try {
    const db = createAdminClient(), now = new Date().toISOString();
    const [incidents, maintenance] = await Promise.all([
      db.from("status_incidents").select("id,title,description,impact,status,started_at,resolved_at").order("started_at", { ascending: false }).limit(12),
      db.from("status_maintenance").select("id,title,description,starts_at,ends_at,status").in("status", ["scheduled", "in_progress"]).gt("ends_at", now).order("starts_at", { ascending: true }).limit(12),
    ]);
    if (incidents.error || maintenance.error) return { ready: false, incidents: [], maintenance: [] };
    return { ready: true, incidents: (incidents.data || []) as Incident[], maintenance: (maintenance.data || []) as Maintenance[] };
  } catch { return { ready: false, incidents: [], maintenance: [] }; }
}

function formatDate(value: string) {
  return new Date(value).toLocaleString("en-GB", { timeZone: "UTC", dateStyle: "medium", timeStyle: "short" }) + " UTC";
}

function StatusLine({ title, description, state }: { title: string; description: string; state: "operational" | "unavailable" | "unmonitored" }) {
  const palette = state === "operational" ? "green" : state === "unavailable" ? "red" : "gray";
  return <Flex justify="space-between" align="center" gap="3" py="3" borderBottomWidth="1px" borderColor="border.subtle" wrap="wrap">
    <Box><Text fontWeight="700" fontSize="sm">{title}</Text><Text color="fg.muted" fontSize="xs" mt="1">{description}</Text></Box>
    {state === "unmonitored" ? <Badge colorPalette="gray" variant="outline">Not monitored</Badge> : <ChakraStatus.Root colorPalette={palette}><ChakraStatus.Indicator/><ChakraStatus.Label fontSize="xs">{state === "operational" ? "Operational" : "Unavailable"}</ChakraStatus.Label></ChakraStatus.Root>}
  </Flex>;
}

export default async function Status() {
  const db = await checkDatabase();
  const requestHeaders = await headers();
  const host = requestHeaders.get("x-forwarded-host") || requestHeaders.get("host");
  const protocol = requestHeaders.get("x-forwarded-proto") || "https";
  const origin = host ? protocol + "://" + host : "https://nex.veyro-group.com";
  const [endpoints, records] = await Promise.all([
    Promise.all(endpointRows.map(async (item) => ({ ...item, status: await checkEndpoint(origin, item.method, item.path) }))),
    getStatusRecords(),
  ]);
  const allOperational = db.status === "operational" && endpoints.every((item) => item.status === "operational");
  const overall = allOperational ? "All systems operational" : "Service disruption detected";
  return <>
    <SiteHeader/>
    <main className="nex-page" style={{ paddingBottom: 72 }}>
      <Box py={{ base: "10", md: "16" }}>
        <div className="nex-kicker">NEX / SYSTEM STATUS</div>
        <Flex justify="space-between" align="flex-end" gap="4" wrap="wrap" mt="3" mb="7">
          <Box><Heading as="h1" fontSize={{ base: "3xl", md: "5xl" }} letterSpacing="-.07em">{overall}</Heading><Text color="fg.muted" fontSize="sm" mt="2">{allOperational ? "Live API route probes and core database checks are responding." : "One or more live checks could not complete. Some API functionality may be affected."}</Text></Box>
          <Badge colorPalette={allOperational ? "green" : "red"} px="3" py="2" borderRadius="full"><Activity size={12}/> LIVE CHECKS</Badge>
        </Flex>
        <HStack color="fg.muted" fontSize="xs" gap="2"><Clock3 size={13}/> Refreshed on each page load · All times shown in UTC</HStack>
      </Box>

      <Card.Root className="nex-panel" mb="5">
        <Card.Header><Flex justify="space-between" align="center"><Box><div className="nex-kicker">COMPONENTS</div><Heading size="md" mt="2">Service health</Heading></Box><Badge colorPalette={allOperational ? "green" : "red"}>{allOperational ? "Healthy" : "Degraded"}</Badge></Flex></Card.Header>
        <Card.Body pt="0">
          <StatusLine title="NEX API platform" description="API route probes and core database dependency" state={allOperational ? "operational" : "unavailable"}/>
          <StatusLine title="Supabase · PostgreSQL" description="Read access to events and ATC schedule tables" state={db.status}/>
          <StatusLine title="Vercel hosting" description="Hosting provider infrastructure" state="unmonitored"/>
          <StatusLine title="Infinite Flight upstream" description="External Infinite Flight services" state="unmonitored"/>
        </Card.Body>
      </Card.Root>

      <Card.Root className="nex-panel" mb="5">
        <Card.Header><Flex justify="space-between" align="center"><Box><div className="nex-kicker">API REFERENCE</div><Heading size="md" mt="2">Endpoint status</Heading><Text color="fg.muted" fontSize="xs" mt="1">Live unauthenticated route checks.</Text></Box><Badge colorPalette="green">3 routes</Badge></Flex></Card.Header>
        <Card.Body pt="0">
          <Collapsible.Root defaultOpen>
            <Collapsible.Trigger asChild><Button variant="outline" size="sm" w="full" justifyContent="space-between">Inspect endpoint probes <ChevronDown size={14}/></Button></Collapsible.Trigger>
            <Collapsible.Content>
              <VStack align="stretch" gap="0" mt="3">
                {endpoints.map((item) => <Flex key={item.method + item.path} justify="space-between" align="center" gap="3" py="3" borderBottomWidth="1px" borderColor="border.subtle" wrap="wrap">
                  <HStack gap="3"><Badge colorPalette={item.method === "GET" ? "green" : "blue"}>{item.method}</Badge><Box><Text fontFamily="mono" fontSize="xs">{item.path}</Text><Text color="fg.muted" fontSize="xs" mt="1">{item.detail}</Text></Box></HStack>
                  <ChakraStatus.Root colorPalette={item.status === "operational" ? "green" : "red"}><ChakraStatus.Indicator/><ChakraStatus.Label fontSize="xs">{item.status === "operational" ? "Operational" : "Unavailable"}</ChakraStatus.Label></ChakraStatus.Root>
                </Flex>)}
              </VStack>
            </Collapsible.Content>
          </Collapsible.Root>
          <Text color="fg.muted" fontSize="xs" mt="4">A 401, 403 or 429 response confirms the route and authorization guard are responding. This probe does not exercise authenticated business logic or prove every request will succeed.</Text>
        </Card.Body>
      </Card.Root>

      <SimpleGrid columns={{ base: 1, xl: 2 }} gap="5">
        <Card.Root className="nex-panel">
          <Card.Header><div className="nex-kicker">INCIDENTS</div><Heading size="md" mt="2">History of downtime</Heading></Card.Header>
          <Card.Body pt="0">
            {!records.ready ? <Text color="fg.muted" fontSize="sm">Incident records are temporarily unavailable.</Text> : records.incidents.length === 0 ? <Box py="5"><Badge colorPalette="green">No incidents recorded</Badge><Text color="fg.muted" fontSize="sm" mt="2">Verified incidents will appear here when formally recorded by the NEX team.</Text></Box> :
              <Timeline.Root size="sm" colorPalette="blue">{records.incidents.map((item) => <Timeline.Item key={item.id}>
                <Timeline.Connector><Timeline.Separator/><Timeline.Indicator><Activity size={12}/></Timeline.Indicator></Timeline.Connector>
                <Timeline.Content pb="5"><HStack justify="space-between" align="flex-start" wrap="wrap"><Timeline.Title fontSize="sm">{item.title}</Timeline.Title><Badge colorPalette={item.status === "resolved" ? "green" : "red"}>{item.status}</Badge></HStack><Timeline.Description>{formatDate(item.started_at)}{item.resolved_at ? " · Resolved " + formatDate(item.resolved_at) : ""}</Timeline.Description><Text color="fg.muted" fontSize="xs" mt="2">{item.description}</Text><Text color="fg.muted" fontSize="10px" mt="2">{item.impact.toUpperCase()} IMPACT</Text></Timeline.Content>
              </Timeline.Item>)}</Timeline.Root>}
          </Card.Body>
        </Card.Root>
        <Card.Root className="nex-panel">
          <Card.Header><div className="nex-kicker">SCHEDULED MAINTENANCE</div><Heading size="md" mt="2">Upcoming windows</Heading></Card.Header>
          <Card.Body pt="0">
            {!records.ready ? <Text color="fg.muted" fontSize="sm">Maintenance records are temporarily unavailable.</Text> : records.maintenance.length === 0 ? <Box py="5"><Badge colorPalette="green">No maintenance scheduled</Badge><Text color="fg.muted" fontSize="sm" mt="2">Planned maintenance windows will appear here when formally scheduled.</Text></Box> :
              <Timeline.Root size="sm" colorPalette="orange">{records.maintenance.map((item) => <Timeline.Item key={item.id}>
                <Timeline.Connector><Timeline.Separator/><Timeline.Indicator><RadioTower size={12}/></Timeline.Indicator></Timeline.Connector>
                <Timeline.Content pb="5"><HStack justify="space-between" align="flex-start" wrap="wrap"><Timeline.Title fontSize="sm">{item.title}</Timeline.Title><Badge colorPalette="orange">{item.status.replace("_", " ")}</Badge></HStack><Timeline.Description>{formatDate(item.starts_at)} – {formatDate(item.ends_at)}</Timeline.Description><Text color="fg.muted" fontSize="xs" mt="2">{item.description}</Text></Timeline.Content>
              </Timeline.Item>)}</Timeline.Root>}
          </Card.Body>
        </Card.Root>
      </SimpleGrid>

      <HStack color="fg.muted" fontSize="xs" mt="5" gap="2"><Database size={13}/> Database check latency: {db.latency === null ? "Unavailable" : db.latency + " ms"}. Single live sample, not historical uptime or latency.</HStack>
    </main>
    <SiteFooter/>
  </>;
}
