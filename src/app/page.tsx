import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { AccessLink } from "@/components/access-link";
import { Badge, Box, Button, Card, Flex, Heading, HStack, Separator, SimpleGrid, Text, VStack } from "@chakra-ui/react";
import { ArrowRight, ArrowUpRight, CalendarDays, Check, Code2, RadioTower, ShieldCheck, Terminal } from "lucide-react";

const features = [
  { icon: CalendarDays, number: "01", title: "Community events", description: "A reliable, date-aware feed for community events, briefings and group flights.", href: "/docs/events", tag: "GET /events" },
  { icon: RadioTower, number: "02", title: "IFATC schedules", description: "Structured daily featured-airport data for flight planning and controller discovery.", href: "/docs/atc-schedule", tag: "GET /atc-schedule" },
  { icon: ShieldCheck, number: "03", title: "Scoped access", description: "OAuth 2.0 clients, short-lived credentials and permissions designed around your app.", href: "/docs/authorization", tag: "OAUTH 2.0" },
];

export default function Home() {
  return (
    <>
      <SiteHeader/>
      <main>
        <Box position="relative" overflow="hidden">
          <Box position="absolute" inset="0" className="nex-grid-bg" pointerEvents="none"/>
          <Box className="nex-page" position="relative" pt={{ base: "16", md: "24" }} pb={{ base: "16", md: "24" }}>
            <SimpleGrid columns={{ base: 1, lg: 2 }} gap={{ base: "12", lg: "16" }} alignItems="center">
              <Box maxW="660px">
                <HStack mb="6" gap="3"><Badge colorPalette="blue" variant="subtle" px="3" py="1.5" borderRadius="full">DEVELOPER PLATFORM</Badge><Text color="fg.muted" fontSize="xs" fontFamily="mono">VEYRO PRODUCT / 001</Text></HStack>
                <Heading className="nex-display" as="h1">The data layer for <Text as="span" className="nex-gradient-text">Infinite Flight.</Text></Heading>
                <Text mt="6" maxW="560px" color="fg.muted" fontSize={{ base: "md", md: "lg" }} lineHeight="1.85">Build better tools for the flight simulation community. NEX brings events and ATC schedules into one consistent, developer-first API.</Text>
                <Flex mt="8" gap="3" wrap="wrap">
                  <AccessLink>Create your API client ↗</AccessLink>
                  <Link href="/docs"><Button size="lg" variant="outline">Explore documentation <ArrowRight size={16}/></Button></Link>
                </Flex>
                <HStack mt="8" gap="5" color="fg.muted" fontSize="xs" wrap="wrap">
                  <HStack><Check size={14} color="var(--nex-blue)"/> Predictable JSON</HStack>
                  <HStack><Check size={14} color="var(--nex-blue)"/> OAuth 2.0</HStack>
                  <HStack><Check size={14} color="var(--nex-blue)"/> Free developer tier</HStack>
                </HStack>
              </Box>
              <Card.Root className="nex-panel" overflow="hidden" shadow="2xl" borderRadius="2xl">
                <Card.Header bg="bg.subtle" borderBottomWidth="1px" borderColor="border">
                  <Flex justify="space-between" align="center"><HStack><Terminal size={16}/><Text fontSize="xs" fontWeight="700">NEX / API EXPLORER</Text></HStack><Badge colorPalette="green" variant="subtle">OPERATIONAL</Badge></Flex>
                </Card.Header>
                <Card.Body p="0">
                  <Box px="5" py="4"><HStack justify="space-between"><HStack><Badge colorPalette="green">GET</Badge><Text fontFamily="mono" fontSize="xs">/v1/events</Text></HStack><Badge colorPalette="green" variant="subtle">200 OK</Badge></HStack></Box>
                  <Separator/>
                  <Box className="nex-code" border="0" borderRadius="0" p="6">
                    <Text color="#83d5ff">{"{"}</Text>
                    <Text pl="4"><Text as="span" color="#9be6b3">"StartDate"</Text>: <Text as="span" color="#f3c989">"2026-12-18T00:00:00Z"</Text>,</Text>
                    <Text pl="4"><Text as="span" color="#9be6b3">"NumberOfEvents"</Text>: <Text as="span" color="#b6a4ff">3</Text>,</Text>
                    <Text pl="4"><Text as="span" color="#9be6b3">"Events"</Text>: [</Text>
                    <Text pl="8" color="#8da0b8">{"{ "event_name": "Community Fly-in", ... }"}</Text>
                    <Text pl="4">]</Text>
                    <Text color="#83d5ff">{"}"}</Text>
                  </Box>
                  <Flex px="5" py="3" justify="space-between" bg="bg.subtle" fontSize="10px" color="fg.muted"><Text fontFamily="mono">JSON · UTF-8</Text><Text fontFamily="mono">NEX API V1</Text></Flex>
                </Card.Body>
              </Card.Root>
            </SimpleGrid>
            <HStack mt={{ base: "12", md: "20" }} pt="5" borderTopWidth="1px" borderColor="border" justify="space-between" wrap="wrap" gap="3">
              <Text fontSize="10px" color="fg.muted" fontFamily="mono" letterSpacing=".12em">BUILT FOR THE FLIGHT SIMULATION COMMUNITY</Text>
              <HStack gap="5" color="fg.muted" fontSize="xs"><Text>Events</Text><Text>ATC schedules</Text><Text>Developer tools</Text></HStack>
            </HStack>
          </Box>
        </Box>

        <Box className="nex-page" py={{ base: "16", md: "24" }}>
          <Flex justify="space-between" align={{ base: "flex-start", md: "end" }} direction={{ base: "column", md: "row" }} gap="5" mb="9">
            <Box><div className="nex-kicker">THE PLATFORM</div><Heading fontSize={{ base: "3xl", md: "5xl" }} letterSpacing="-.07em" mt="3">One connection.<br/><Text as="span" className="nex-gradient-text">More possibilities.</Text></Heading></Box>
            <Text color="fg.muted" maxW="380px" fontSize="sm" lineHeight="1.8">Less time collecting scattered information. More time building the experiences pilots and controllers actually use.</Text>
          </Flex>
          <SimpleGrid columns={{ base: 1, md: 3 }} gap="4">
            {features.map(({ icon: Icon, number, title, description, href, tag }) => <Card.Root key={number} className="nex-panel" transition="transform .2s, border-color .2s" _hover={{ transform: "translateY(-4px)", borderColor: "blue.300" }}>
              <Card.Body p="6" gap="4">
                <Flex justify="space-between" align="center"><Box p="3" bg="blue.subtle" color="blue.fg" borderRadius="xl"><Icon size={19}/></Box><Text fontFamily="mono" color="fg.subtle" fontSize="xs">{number} / 03</Text></Flex>
                <Box><Heading size="md">{title}</Heading><Text color="fg.muted" fontSize="sm" lineHeight="1.8" mt="2">{description}</Text></Box>
                <Flex justify="space-between" align="center" mt="auto" pt="3"><Badge variant="outline" fontFamily="mono">{tag}</Badge><Link href={href} aria-label={"Explore " + title}><ArrowUpRight size={17}/></Link></Flex>
              </Card.Body>
            </Card.Root>)}
          </SimpleGrid>
        </Box>

        <Box bg="bg.subtle" borderYWidth="1px" borderColor="border">
          <Box className="nex-page" py={{ base: "16", md: "20" }}>
            <SimpleGrid columns={{ base: 1, md: 2 }} gap="12" alignItems="center">
              <Box><div className="nex-kicker">A DEVELOPER-FIRST API</div><Heading fontSize={{ base: "3xl", md: "5xl" }} letterSpacing="-.07em" mt="3">From first request<br/>to production.</Heading><Text color="fg.muted" mt="4" maxW="440px" lineHeight="1.8">Clear authentication, predictable responses and practical documentation. Start free and scale when your integration needs more headroom.</Text><Link href="/docs/quickstart"><Button mt="6" colorPalette="blue">Make your first request <ArrowUpRight size={15}/></Button></Link></Box>
              <Card.Root className="nex-panel" overflow="hidden"><Card.Header bg="bg.panel" borderBottomWidth="1px" borderColor="border"><HStack justify="space-between"><HStack><Code2 size={15}/><Text fontSize="xs" fontWeight="700">TERMINAL / QUICKSTART</Text></HStack><Badge colorPalette="green">LIVE</Badge></HStack></Card.Header><Card.Body className="nex-code"><Text color="#9be6b3">$ curl https://nex.veyro-group.com/v1/events \</Text><Text pl="4" color="#9be6b3">-H "Authorization: Bearer YOUR_NEX_TOKEN"</Text><Text mt="4" color="#8294aa">{"// HTTP 200 · application/json"}</Text></Card.Body></Card.Root>
            </SimpleGrid>
          </Box>
        </Box>

        <Box className="nex-page" py={{ base: "16", md: "24" }} textAlign="center">
          <div className="nex-kicker">YOUR NEXT BUILD STARTS HERE</div>
          <Heading fontSize={{ base: "3xl", md: "5xl" }} letterSpacing="-.07em" mt="4">Make the community<br/><Text as="span" className="nex-gradient-text">more connected.</Text></Heading>
          <Text color="fg.muted" mt="4" fontSize="sm">Start building with the data your aviation community already creates.</Text>
          <Box mt="7"><AccessLink/></Box>
        </Box>
      </main>
      <SiteFooter/>
    </>
  );
}
