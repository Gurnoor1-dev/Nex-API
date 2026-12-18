import Link from "next/link";
import { requireUser, profile } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/server";
import { getNowMs } from "@/lib/clock";
import { AbsoluteCenter, Badge, Box, Button, Card, Flex, Heading, HStack, ProgressCircle, SimpleGrid, Stat, Text, VStack } from "@chakra-ui/react";
import { Activity, ArrowUpRight, AppWindow, Clock3, KeyRound, Plus, Zap } from "lucide-react";

export default async function Dashboard() {
  const user = await requireUser();
  const userProfile = await profile(user.id);
  if (!userProfile?.discord_username || !userProfile?.ifc_username) {
    return <Box><div className="nex-kicker">WELCOME TO NEX</div><Heading size="2xl" mt="3">Finish setting up your profile.</Heading><Text color="fg.muted" mt="2" maxW="520px">Add your Discord and Infinite Flight Community usernames before registering an API application.</Text><Card.Root className="nex-panel" mt="6" maxW="620px"><Card.Body gap="3"><Badge colorPalette="blue" w="fit-content">One-time setup</Badge><Heading size="md">Developer identity</Heading><Text color="fg.muted" fontSize="sm">Your profile details help administrators verify API client applications and contact you when needed.</Text><Link href="/dashboard/profile"><Button colorPalette="blue" w="fit-content">Complete profile <ArrowUpRight size={14}/></Button></Link></Card.Body></Card.Root></Box>;
  }
  const now = getNowMs();
  const db = createAdminClient();
  const weekAgo = new Date(now - 7 * 86400000).toISOString();
  const [{ data: clients }, { data: subscription }, { data: usage }, { data: logs }] = await Promise.all([
    db.from("oauth_clients").select("client_name,client_type,status,scopes").eq("owner_id", user.id),
    db.from("billing_subscriptions").select("status,current_period_end").eq("user_id", user.id).order("created_at", { ascending: false }).limit(1).maybeSingle(),
    db.from("api_user_rate_limit_windows").select("request_count").eq("user_id", user.id).eq("window_start", new Date(Math.floor(now / 60000) * 60000).toISOString()).maybeSingle(),
    db.from("api_request_logs").select("status_code,latency_ms").eq("user_id", user.id).gte("created_at", weekAgo).limit(500),
  ]);
  const rows = clients || [], activity = logs || [];
  const pro = subscription?.status === "active" && !!subscription.current_period_end && new Date(subscription.current_period_end).getTime() > now;
  const limit = pro ? 30 : 5, used = usage?.request_count || 0;
  const success = activity.filter((item) => item.status_code >= 200 && item.status_code < 300).length;
  const errors = activity.filter((item) => item.status_code >= 400).length;
  const averageLatency = activity.length ? Math.round(activity.reduce((sum, item) => sum + item.latency_ms, 0) / activity.length) : 0;
  const stats = [
    { label: "Applications", value: rows.length, icon: AppWindow, note: "Registered API clients" },
    { label: "Requests / minute", value: used + " / " + limit, icon: Zap, note: "Current account quota" },
    { label: "Requests this week", value: activity.length, icon: Activity, note: "Recorded API calls" },
  ];
  return (
    <Box>
      <Flex className="nex-page-heading" align="flex-end">
        <Box><div className="nex-kicker">DEVELOPER OVERVIEW</div><Heading as="h1">Welcome back.</Heading><Text color="fg.muted" fontSize="sm">Your applications, credentials and API activity at a glance.</Text></Box>
        <Link href="/dashboard/access"><Button colorPalette="blue"><Plus size={15}/> New application</Button></Link>
      </Flex>
      <SimpleGrid columns={{ base: 1, md: 3 }} gap="4" mb="5">
        {stats.map(({ label, value, icon: Icon, note }) => <Card.Root className="nex-panel" key={label}><Card.Body><HStack justify="space-between" align="flex-start"><Stat.Root><Stat.Label>{label}</Stat.Label><Stat.ValueText fontSize="2xl" fontWeight="800" letterSpacing="-.06em">{value}</Stat.ValueText><Stat.HelpText>{note}</Stat.HelpText></Stat.Root><Icon size={17} color="var(--nex-blue)"/></HStack></Card.Body></Card.Root>)}
      </SimpleGrid>
      <SimpleGrid columns={{ base: 1, xl: 2 }} gap="4">
        <Card.Root className="nex-panel">
          <Card.Header><HStack justify="space-between"><Heading size="md">API usage</Heading><Badge colorPalette={pro ? "purple" : "blue"}>{pro ? "NEX PRO" : userProfile.is_admin ? "ADMIN / FREE" : "FREE PLAN"}</Badge></HStack></Card.Header>
          <Card.Body pt="0">
            <HStack align="center" gap="5"><ProgressCircle.Root value={Math.min(100, (used / limit) * 100)} colorPalette={used >= limit ? "red" : "blue"} size="xl"><ProgressCircle.Circle><ProgressCircle.Track/><ProgressCircle.Range strokeLinecap="round"/></ProgressCircle.Circle><AbsoluteCenter><ProgressCircle.ValueText fontSize="sm" fontWeight="800"/></AbsoluteCenter></ProgressCircle.Root><Box><Text color="fg.muted" fontSize="xs">Requests in the current minute</Text><Heading size="2xl" mt="1">{used} / {limit}</Heading><Text color="fg.muted" fontSize="xs" mt="1">Quota shared across all owned applications.</Text></Box></HStack>
            <Text color="fg.muted" fontSize="xs" mt="3">Quota is shared across all applications owned by your account.</Text>
            <Link href="/dashboard/billing"><Button mt="4" variant="outline" size="sm">Manage plan <ArrowUpRight size={13}/></Button></Link>
          </Card.Body>
        </Card.Root>
        <Card.Root className="nex-panel">
          <Card.Header><Heading size="md">Request health · 7 days</Heading></Card.Header>
          <Card.Body pt="0">
            <SimpleGrid columns={3} gap="3">
              <Box><Text color="fg.muted" fontSize="xs">Successful</Text><Heading size="xl" mt="1">{success}</Heading></Box>
              <Box><Text color="fg.muted" fontSize="xs">Errors</Text><Heading size="xl" mt="1">{errors}</Heading></Box>
              <Box><Text color="fg.muted" fontSize="xs">Avg. latency</Text><Heading size="xl" mt="1">{averageLatency}<Text as="span" fontSize="xs" color="fg.muted"> ms</Text></Heading></Box>
            </SimpleGrid>
            <Link href="/dashboard/logs"><Button mt="4" variant="outline" size="sm">Open request logs <ArrowUpRight size={13}/></Button></Link>
          </Card.Body>
        </Card.Root>
      </SimpleGrid>
      <Card.Root className="nex-panel" mt="5">
        <Card.Header><Flex justify="space-between" align="center"><Heading size="md">Your applications</Heading><Link href="/dashboard/clients"><Button size="sm" variant="ghost">View all <ArrowUpRight size={13}/></Button></Link></Flex></Card.Header>
        <Card.Body pt="0">
          {rows.length ? <VStack align="stretch" divideY="1px" divideColor="border.subtle">{rows.map((client, index) => <Flex key={index} py="3" justify="space-between" align="center" gap="3"><Box><Text fontWeight="700" fontSize="sm">{client.client_name}</Text><Text color="fg.muted" fontSize="xs" mt="1">{client.client_type} · {client.scopes.join(", ")}</Text></Box><Badge colorPalette={client.status === "approved" ? "green" : client.status === "pending" ? "orange" : "gray"}>{client.status}</Badge></Flex>)}</VStack> : <Box py="6" textAlign="center"><KeyRound size={22} opacity=".45"/><Heading size="sm" mt="2">No applications yet</Heading><Text color="fg.muted" fontSize="xs" mt="1">Create your first OAuth client to start building.</Text><Link href="/dashboard/access"><Button colorPalette="blue" mt="4" size="sm">Create application <Plus size={13}/></Button></Link></Box>}
        </Card.Body>
      </Card.Root>
    </Box>
  );
}
