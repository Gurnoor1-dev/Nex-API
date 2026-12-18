"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Badge, Box, Button, Card, CheckboxCard, Clipboard, Field, Flex, Heading, HStack,
  Input, Separator, SimpleGrid, Steps, Text, Textarea, VStack,
} from "@chakra-ui/react";
import { ArrowLeft, ArrowRight, Check, ClipboardCopy, Globe, KeyRound, ShieldCheck } from "lucide-react";
import { toaster } from "@/components/ui/toaster";

const stepNames = ["Application details", "OAuth configuration", "Permissions & review"];
const scopeOptions = [
  { id: "events", title: "Community events", description: "Read event listings, descriptions and schedules." },
  { id: "atc-schedule", title: "IFATC schedules", description: "Read the featured-airport ATC calendar." },
  { id: "events:write", title: "Submit events", description: "Request restricted POST access. Administrator approval required." },
];

export default function Access() {
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [developer, setDeveloper] = useState("");
  const [website, setWebsite] = useState("");
  const [type, setType] = useState<"confidential" | "public">("confidential");
  const [redirects, setRedirects] = useState("");
  const [scopes, setScopes] = useState<string[]>(["events", "atc-schedule"]);
  const [reason, setReason] = useState("");
  const [position, setPosition] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ status: string; clientId?: string; revealUrl?: string } | null>(null);

  const wantsWrite = scopes.includes("events:write");
  const validStep = (index: number) => {
    if (index === 0) return name.trim().length >= 2 && developer.trim().length >= 2 && /^https:\/\//i.test(website);
    if (index === 1) return type === "confidential" || redirects.split("\n").some((value) => value.trim().length > 0);
    return scopes.length > 0 && (!wantsWrite || (reason.trim().length >= 20 && position.trim().length >= 3));
  };
  function toggleScope(scope: string, checked: boolean) {
    setScopes((current) => checked ? [...current.filter((value) => value !== scope), scope] : current.filter((value) => value !== scope));
  }
  function next() {
    if (!validStep(step)) {
      toaster.create({ title: "Complete this step first", description: step === 0 ? "Enter a valid application name, developer name and HTTPS website." : step === 1 ? "Public clients need at least one secure redirect URI." : "Choose at least one permission and complete any restricted-access details.", type: "error" });
      return;
    }
    setStep((current) => Math.min(2, current + 1));
  }
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!validStep(2)) {
      toaster.create({ title: "Application details incomplete", description: "Choose at least one scope and complete the restricted endpoint request if selected.", type: "error" });
      return;
    }
    setBusy(true); setResult(null);
    try {
      const response = await fetch("/api/clients", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          client_name: name.trim(), developer_name: developer.trim(), website_url: website.trim(),
          client_type: type, scopes,
          redirect_uris: redirects.split("\n").map((value) => value.trim()).filter(Boolean),
          event_write_reason: reason.trim(), ifc_community_position: position.trim(),
        }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Application submission failed.");
      setResult({ status: body.status || "pending", clientId: body.client_id, revealUrl: body.reveal_url });
      toaster.create({ title: body.status === "approved" ? "Application created" : "Application submitted", description: body.status === "approved" ? "Your NEX client is ready." : "Your application is awaiting administrator review.", type: "success" });
    } catch (error) {
      toaster.create({ title: "Could not submit application", description: error instanceof Error ? error.message : "Please retry.", type: "error" });
    } finally { setBusy(false); }
  }

  if (result) return (
    <Box>
      <div className="nex-kicker">APPLICATION / COMPLETE</div>
      <Heading as="h1" mt="3">You're all set.</Heading>
      <Card.Root className="nex-panel" mt="6" maxW="700px">
        <Card.Body gap="4">
          <Badge colorPalette={result.status === "approved" ? "green" : "orange"} w="fit-content">{result.status === "approved" ? "Approved" : "Pending review"}</Badge>
          <Heading size="lg">{name}</Heading>
          <Text color="fg.muted" fontSize="sm">{result.status === "approved" ? "Your application has been created. Store the credentials securely." : "Your application is saved and has been sent for administrator review. You will be notified when it is reviewed."}</Text>
          {result.clientId && <Box><Text fontSize="xs" fontWeight="700" mb="2">CLIENT ID</Text><Clipboard.Root value={result.clientId}><HStack><Input readOnly value={result.clientId} fontFamily="mono" fontSize="xs"/><Clipboard.Trigger asChild><Button variant="outline"><ClipboardCopy size={14}/> Copy</Button></Clipboard.Trigger></HStack></Clipboard.Root></Box>}
          {result.revealUrl && <Box><Text fontSize="xs" fontWeight="700" mb="2">ONE-TIME SECRET REVEAL</Text><Text color="fg.muted" fontSize="xs" mb="2">Open the secure reveal link once and store the secret immediately. It expires in 30 minutes.</Text><Link href={result.revealUrl}><Button colorPalette="blue">Reveal credentials <ArrowRight size={14}/></Button></Link></Box>}
          <Separator/>
          <HStack wrap="wrap"><Link href="/dashboard/clients"><Button variant="outline">View applications</Button></Link><Link href="/dashboard"><Button colorPalette="blue">Back to dashboard</Button></Link></HStack>
        </Card.Body>
      </Card.Root>
    </Box>
  );

  return (
    <Box>
      <div className="nex-kicker">DEVELOPER / APPLICATION ACCESS</div>
      <Heading as="h1" mt="3">Register an application.</Heading>
      <Text color="fg.muted" fontSize="sm" mt="2" maxW="640px">Create an OAuth client for your integration. The three-step application keeps credentials, redirect configuration and permissions clear.</Text>
      <Card.Root className="nex-panel" mt="6">
        <Card.Body p={{ base: "4", md: "7" }}>
          <Steps.Root step={step} onStepChange={(details) => setStep(details.step)} count={3} linear colorPalette="blue" size="md" isStepValid={validStep} onStepInvalid={() => toaster.create({ title: "This step needs attention", description: "Complete the required fields before continuing.", type: "warning" })}>
            <Steps.List mb="7">
              {stepNames.map((title, index) => <Steps.Item key={title} index={index} flex="1">
                <Steps.Trigger>
                  <Steps.Indicator/>
                  <Box textAlign="left" hideBelow="sm"><Steps.Title>{title}</Steps.Title><Steps.Description>{index === 0 ? "Identity" : index === 1 ? "Client type" : "API access"}</Steps.Description></Box>
                </Steps.Trigger>
                <Steps.Separator/>
              </Steps.Item>)}
            </Steps.List>
            <form onSubmit={submit}>
              <Steps.Content index={0}>
                <VStack align="stretch" gap="4">
                  <Box><Heading size="md">Tell us about your application</Heading><Text color="fg.muted" fontSize="sm" mt="1">Use the public name and website visitors will recognize.</Text></Box>
                  <SimpleGrid columns={{ base: 1, md: 2 }} gap="4">
                    <Field.Root required><Field.Label>Application name</Field.Label><Input value={name} onChange={(e) => setName(e.target.value)} minLength={2} maxLength={80} placeholder="My aviation dashboard"/></Field.Root>
                    <Field.Root required><Field.Label>Developer / organization</Field.Label><Input value={developer} onChange={(e) => setDeveloper(e.target.value)} minLength={2} maxLength={80} placeholder="Your name or organization"/></Field.Root>
                    <Field.Root required gridColumn={{ md: "1 / -1" }}><Field.Label>Website URL</Field.Label><Input type="url" value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="https://your-app.example"/><Field.HelperText>Use the HTTPS origin where your integration is hosted.</Field.HelperText></Field.Root>
                  </SimpleGrid>
                </VStack>
              </Steps.Content>
              <Steps.Content index={1}>
                <VStack align="stretch" gap="4">
                  <Box><Heading size="md">Choose your OAuth client</Heading><Text color="fg.muted" fontSize="sm" mt="1">Select the type that matches where your app runs.</Text></Box>
                  <SimpleGrid columns={{ base: 1, md: 2 }} gap="3">
                    <Button type="button" variant="outline" h="auto" w="full" p="4" display="flex" flexDirection="column" alignItems="stretch" textAlign="left" borderColor={type === "confidential" ? "blue.500" : "border"} bg={type === "confidential" ? "blue.subtle" : "bg.panel"} onClick={() => setType("confidential")}>
                      <HStack justify="space-between"><KeyRound size={19}/>{type === "confidential"&&<Badge colorPalette="blue">Selected</Badge>}</HStack><Heading size="sm" mt="3">Confidential</Heading><Text color="fg.muted" fontSize="xs" mt="1">Server-side apps. Client secret is stored on your backend.</Text>
                    </Button>
                    <Button type="button" variant="outline" h="auto" w="full" p="4" display="flex" flexDirection="column" alignItems="stretch" textAlign="left" borderColor={type === "public" ? "blue.500" : "border"} bg={type === "public" ? "blue.subtle" : "bg.panel"} onClick={() => setType("public")}>
                      <HStack justify="space-between"><Globe size={19}/>{type === "public"&&<Badge colorPalette="blue">Selected</Badge>}</HStack><Heading size="sm" mt="3">Public PKCE</Heading><Text color="fg.muted" fontSize="xs" mt="1">Browser, mobile and desktop apps. No client secret.</Text>
                    </Button>
                  </SimpleGrid>
                  {type === "public" && <Field.Root required><Field.Label>Redirect URIs</Field.Label><Textarea value={redirects} onChange={(e) => setRedirects(e.target.value)} rows={4} placeholder={"https://your-app.example/auth/callback\nhttps://staging.your-app.example/auth/callback"}/><Field.HelperText>One HTTPS callback URL per line. Localhost is allowed for development.</Field.HelperText></Field.Root>}
                  {type === "confidential" && <Badge colorPalette="green" w="fit-content" variant="subtle">Client secret generated securely after approval</Badge>}
                </VStack>
              </Steps.Content>
              <Steps.Content index={2}>
                <VStack align="stretch" gap="4">
                  <Box><Heading size="md">Choose API permissions</Heading><Text color="fg.muted" fontSize="sm" mt="1">Only request the data your integration actually needs.</Text></Box>
                  <VStack align="stretch" gap="2">
                    {scopeOptions.map((scope) => <CheckboxCard.Root key={scope.id} checked={scopes.includes(scope.id)} onCheckedChange={(details) => toggleScope(scope.id, !!details.checked)} colorPalette="blue" variant="outline">
                      <CheckboxCard.HiddenInput/>
                      <CheckboxCard.Control>
                        <CheckboxCard.Content><CheckboxCard.Label>{scope.title}</CheckboxCard.Label><CheckboxCard.Description>{scope.description}</CheckboxCard.Description></CheckboxCard.Content>
                        <CheckboxCard.Indicator/>
                      </CheckboxCard.Control>
                    </CheckboxCard.Root>)}
                  </VStack>
                  {wantsWrite && <Card.Root bg="bg.subtle" borderWidth="1px" borderColor="border"><Card.Body gap="3"><Badge colorPalette="orange" w="fit-content">Restricted endpoint request</Badge><Text color="fg.muted" fontSize="xs">POST /v1/events is reviewed separately. Explain the purpose of your integration and your role in the Infinite Flight Community.</Text><Field.Root required><Field.Label>Why does your app need to submit events?</Field.Label><Textarea value={reason} onChange={(e) => setReason(e.target.value)} minLength={20} maxLength={1200} rows={3} placeholder="Describe the events you manage, who will use this integration and why API submission is required."/></Field.Root><Field.Root required><Field.Label>Your Infinite Flight Community position</Field.Label><Input value={position} onChange={(e) => setPosition(e.target.value)} minLength={3} maxLength={300} placeholder="Event coordinator, organization staff, event host…"/></Field.Root></Card.Body></Card.Root>}
                  <Card.Root bg="bg.subtle" borderWidth="1px" borderColor="border"><Card.Body gap="2"><Text fontWeight="700" fontSize="xs">APPLICATION SUMMARY</Text><HStack justify="space-between"><Text color="fg.muted" fontSize="xs">Name</Text><Text fontSize="xs" fontWeight="600">{name || "—"}</Text></HStack><HStack justify="space-between"><Text color="fg.muted" fontSize="xs">Client type</Text><Badge>{type}</Badge></HStack><HStack justify="space-between"><Text color="fg.muted" fontSize="xs">Scopes</Text><Text fontSize="xs">{scopes.length} selected</Text></HStack></Card.Body></Card.Root>
                </VStack>
              </Steps.Content>
              <Steps.CompletedContent><Text>Application completed.</Text></Steps.CompletedContent>
              <Separator my="6"/>
              <Flex justify="space-between" gap="3">
                <Button variant="outline" onClick={() => setStep((current) => Math.max(0, current - 1))} disabled={step === 0}><ArrowLeft size={14}/> Back</Button>
                {step < 2 ? <Button colorPalette="blue" onClick={next}>Continue <ArrowRight size={14}/></Button> : <Button colorPalette="blue" type="submit" loading={busy}><Check size={14}/> Submit application</Button>}
              </Flex>
            </form>
          </Steps.Root>
        </Card.Body>
      </Card.Root>
    </Box>
  );
}
