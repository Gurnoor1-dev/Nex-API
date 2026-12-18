"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Badge, Box, Button, Card, Heading, HStack, Text, VStack } from "@chakra-ui/react";
import { ArrowLeft, Globe, ShieldCheck } from "lucide-react";
import ConsentActions from "./consent-actions";
import { toaster } from "@/components/ui/toaster";

const scopeInfo: Record<string, string> = {
  events: "Read community event listings and event details.",
  "atc-schedule": "Read the IFATC featured-airport schedule.",
  "events:write": "Submit community events. This permission requires separate administrator approval.",
};

export function ConsentView({ valid, clientName, website, scopes, params }: {
  valid: boolean; clientName: string; website: string; scopes: string[]; params: Record<string, string>;
}) {
  useEffect(() => {
    if (!valid) toaster.create({ title: "Invalid authorization request", description: "The application request is expired, malformed or not approved for these permissions.", type: "error" });
  }, [valid]);
  return <main className="nex-auth-wrap">
    <Card.Root className="nex-auth-card nex-panel" shadow="2xl">
      <Card.Body gap="5">
        <Link href="/" className="nex-brand"><img src="/images/nex-square.png" alt="NEX"/><span>NEX <Text as="span" color="fg.muted" fontSize="xs" fontWeight="500">/ AUTHORIZATION</Text></span></Link>
        <Box><div className="nex-kicker">OAUTH / CONSENT</div><Heading size="xl" mt="3">Authorize access?</Heading><Text color="fg.muted" fontSize="sm" mt="2">Review what this application can access before continuing.</Text></Box>
        {valid ? <>
          <Card.Root bg="bg.subtle" borderWidth="1px" borderColor="border"><Card.Body gap="2"><HStack><Globe size={16}/><Text fontWeight="700" fontSize="sm">{clientName}</Text></HStack><Text color="fg.muted" fontSize="xs">{website}</Text><Badge colorPalette="blue" w="fit-content">Public OAuth client</Badge></Card.Body></Card.Root>
          <Box><Text fontSize="xs" fontWeight="700" mb="3">REQUESTED PERMISSIONS</Text><VStack align="stretch" gap="2">{scopes.map((scope) => <HStack key={scope} align="flex-start" borderWidth="1px" borderColor="border" borderRadius="lg" p="3"><ShieldCheck size={15} color="var(--nex-blue)"/><Box><Text fontSize="sm" fontWeight="700">{scope}</Text><Text color="fg.muted" fontSize="xs" mt="1">{scopeInfo[scope] || "Access to the requested NEX API resource."}</Text></Box></HStack>)}</VStack></Box>
          <Text color="fg.muted" fontSize="xs">You can revoke access later by revoking this client or its active NEX tokens.</Text>
          <ConsentActions params={params}/>
        </> : <Box py="3"><Badge colorPalette="red">Request not trusted</Badge><Text color="fg.muted" fontSize="sm" mt="3">Return to your application and start the authorization flow again.</Text></Box>}
        <Link href="/dashboard"><Button variant="ghost" w="full"><ArrowLeft size={14}/> Cancel and return to dashboard</Button></Link>
      </Card.Body>
    </Card.Root>
  </main>;
}
