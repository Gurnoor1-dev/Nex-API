import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/server";
import { UpgradeButton } from "./upgrade-button";
import { PortalButton } from "./portal-button";
import { getNowMs } from "@/lib/clock";
import { Badge, Box, Button, Card, Flex, Heading, HStack, Progress, SimpleGrid, Text } from "@chakra-ui/react";
import { ArrowUpRight, CreditCard, Zap } from "lucide-react";
export default async function Billing() {
  const user = await requireUser(), db = createAdminClient(), now = getNowMs();
  const { data: sub } = await db.from("billing_subscriptions").select("status,current_period_end,cancel_at_period_end,provider_customer_id").eq("user_id", user.id).order("created_at", { ascending: false }).limit(1).maybeSingle();
  const active = sub?.status === "active" && !!sub.current_period_end && new Date(sub.current_period_end).getTime() > now;
  const windowStart = new Date(Math.floor(now / 60000) * 60000).toISOString();
  const { data: window } = await db.from("api_user_rate_limit_windows").select("request_count").eq("user_id", user.id).eq("window_start", windowStart).maybeSingle();
  const used = window?.request_count || 0, limit = active ? 30 : 5;
  return <Box><div className="nex-kicker">ACCOUNT / BILLING</div><Heading as="h1" mt="3">Plan & usage</Heading><Text color="fg.muted" fontSize="sm" mt="2" mb="6">Understand your current API quota and manage your subscription.</Text>
    <Card.Root className="nex-panel" maxW="820px"><Card.Header><HStack justify="space-between"><HStack><CreditCard size={17}/><Heading size="md">Current plan</Heading></HStack><Badge colorPalette={active ? "purple" : "blue"}>{active ? "NEX PRO" : "NEX FREE"}</Badge></HStack></Card.Header><Card.Body pt="0" gap="4"><Heading size="2xl" letterSpacing="-.06em">{active ? "NEX Pro" : "NEX Free"}</Heading><Text color="fg.muted" fontSize="sm">{active ? "Your subscription is active." : "Your account currently has the Free limit."}</Text>
      <SimpleGrid columns={3} gap="3"><Box><Text color="fg.muted" fontSize="xs">Requests used</Text><Heading size="xl" mt="1">{used}</Heading></Box><Box><Text color="fg.muted" fontSize="xs">Remaining</Text><Heading size="xl" mt="1">{Math.max(0, limit - used)}</Heading></Box><Box><Text color="fg.muted" fontSize="xs">Limit / minute</Text><Heading size="xl" mt="1">{limit}</Heading></Box></SimpleGrid>
      <Progress.Root value={Math.min(100, used / limit * 100)} colorPalette={used >= limit ? "red" : "blue"}><Progress.Track><Progress.Range/></Progress.Track></Progress.Root>
      {active ? <Text color="fg.muted" fontSize="xs">Subscription period ends: {sub?.current_period_end ? new Date(sub.current_period_end).toLocaleDateString() : "not provided"}.</Text> : <UpgradeButton/>}
      {sub?.provider_customer_id && <PortalButton/>}
      <Text color="fg.muted" fontSize="xs">Free includes 5 requests/minute. Pro is $2.99/month for 30 requests/minute. Subscription status changes only after a verified Stripe webhook; checkout redirects alone never grant Pro access.</Text>
      <Link href="/pricing"><Button variant="outline" w="fit-content">Compare plans <ArrowUpRight size={14}/></Button></Link>
    </Card.Body></Card.Root>
  </Box>;
}
