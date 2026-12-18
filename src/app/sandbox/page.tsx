"use client";

import { useMemo, useState } from "react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Badge, Box, Button, Card, Flex, Heading, HStack, NativeSelect, Separator, SimpleGrid, Text, VStack } from "@chakra-ui/react";
import { CodeSnippet } from "@/components/docs/code-snippet";
import { toaster } from "@/components/ui/toaster";
import { FlaskConical, Play, ShieldCheck } from "lucide-react";

const samples = {
  events: {
    StartDate: "2026-12-18T00:00:00.000Z",
    EndDate: "2027-01-18T23:59:59.999Z",
    NumberOfEvents: 1,
    Events: [{ EventID: "sample-event-id", EventName: "Example community fly-in", EventDescription: "Illustrative sandbox data.", EventStartTime: "2026-12-20T17:00:00.000Z", EventEndTime: "2026-12-20T19:00:00.000Z" }],
  },
  schedule: {
    StartDate: "2026-12-18",
    EndDate: "2027-01-18",
    AtcSchedule: { "2026-12-18": { Departure: "EGLL — London Heathrow", Arrival: "EDDF — Frankfurt Airport", FeaturedAirports: "EGLL, EDDF", Notes: "Illustrative schedule entry." } },
  },
};

export default function Sandbox() {
  const [endpoint, setEndpoint] = useState<"events" | "schedule">("events");
  const [ran, setRan] = useState(false);
  const response = useMemo(() => samples[endpoint], [endpoint]);
  const path = endpoint === "events" ? "/v1/events" : "/v1/atc-schedule";
  function run() {
    setRan(true);
    toaster.create({ title: "Example response ready", description: "This is mock data. No production request was sent.", type: "success" });
  }
  return <>
    <SiteHeader/>
    <main className="nex-page">
      <section className="page-hero"><div className="nex-kicker">DEVELOPER TOOLS / API PLAYGROUND</div><h1>Try a request.<br/><em>See the response.</em></h1><p>Explore NEX response shapes before writing your integration. This playground uses sample data only and never calls production endpoints.</p></section>
      <section className="content-section">
        <Card.Root className="nex-panel">
          <Card.Header><Flex justify="space-between" align="center" wrap="wrap" gap="3"><Box><HStack><FlaskConical size={17}/><Heading size="md">Request builder</Heading></HStack><Text color="fg.muted" fontSize="xs" mt="1">Choose a resource and run a local mock request.</Text></Box><Badge colorPalette="orange">MOCK ENVIRONMENT</Badge></Flex></Card.Header>
          <Card.Body pt="0" gap="4">
            <SimpleGrid columns={{ base: 1, md: 2 }} gap="4">
              <Box><Text fontSize="xs" fontWeight="700" mb="2">HTTP METHOD</Text><HStack><Badge colorPalette="green" px="3" py="2">GET</Badge><Text color="fg.muted" fontSize="xs">Read-only sample</Text></HStack></Box>
              <Box><Text fontSize="xs" fontWeight="700" mb="2">ENDPOINT</Text><NativeSelect.Root><NativeSelect.Field value={endpoint} onChange={(event) => { setEndpoint(event.target.value as "events" | "schedule"); setRan(false); }}><option value="events">Community events</option><option value="schedule">IFATC schedule</option></NativeSelect.Field><NativeSelect.Indicator/></NativeSelect.Root></Box>
            </SimpleGrid>
            <Box p="3" borderWidth="1px" borderColor="border" borderRadius="lg" bg="bg.subtle"><Text color="fg.muted" fontSize="10px" fontWeight="700" mb="1">REQUEST URL</Text><Text fontFamily="mono" fontSize="sm" overflowWrap="anywhere">https://nex.veyro-group.com{path}</Text></Box>
            <HStack justify="space-between" wrap="wrap"><HStack color="fg.muted" fontSize="xs"><ShieldCheck size={13}/> No account or token required for mock data</HStack><Button colorPalette="blue" onClick={run}><Play size={14}/> Run example</Button></HStack>
          </Card.Body>
        </Card.Root>
        {ran && <Card.Root className="nex-panel">
          <Card.Header><HStack justify="space-between"><Box><Heading size="md">Response preview</Heading><Text color="fg.muted" fontSize="xs" mt="1">The response shape returned by this sample.</Text></Box><Badge colorPalette="green">200 OK</Badge></HStack></Card.Header>
          <Card.Body pt="0"><CodeSnippet title="application/json · Mock response" language="json" highlightLines={[1,2]} focusedLineNumbers={[2]} code={JSON.stringify(response,null,2)}/></Card.Body>
        </Card.Root>}
        <Card.Root className="nex-panel"><Card.Body><Heading size="sm">Ready for production?</Heading><Text color="fg.muted" fontSize="sm" mt="2">Register a client, select its scopes and use a real access token when you integrate NEX into your application.</Text><HStack mt="4" wrap="wrap"><a className="btn primary" href="/dashboard/access">Create API client ↗</a><a className="btn" href="/docs/quickstart">Read quickstart ↗</a></HStack></Card.Body></Card.Root>
      </section>
    </main>
    <SiteFooter/>
  </>;
}
