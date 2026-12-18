"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AbsoluteCenter, Badge, Box, Button, Card, Field, Heading, HStack, Input, Spinner, Text, VStack } from "@chakra-ui/react";
import { Download, ShieldCheck } from "lucide-react";
import { CopyValue } from "@/components/docs/copy-value";
import { PasswordInput } from "@/components/ui/password-input";
import { toaster } from "@/components/ui/toaster";

type RevealData = { client_id: string; client_secret: string; base_url: string };

export default function Reveal({ params }: { params: Promise<{ token: string }> }) {
  const [data, setData] = useState<RevealData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const requested = useRef(false);
  useEffect(() => {
    if (requested.current) return;
    requested.current = true;
    let active = true;
    params.then(async ({ token }) => {
      try {
        const response = await fetch("/api/reveal/" + encodeURIComponent(token), { cache: "no-store" });
        const body = await response.json();
        if (!response.ok) throw new Error(body.error || "This one-time reveal link is unavailable.");
        if (active) setData(body as RevealData);
      } catch (reason) {
        if (active) {
          setError(true);
          toaster.create({ title: "Credential link unavailable", description: reason instanceof Error ? reason.message : "The link may have expired or already been used.", type: "error" });
        }
      } finally { if (active) setLoading(false); }
    });
    return () => { active = false; };
  }, [params]);

  function download() {
    if (!data) return;
    const body = "NEX_CLIENT_ID=" + data.client_id + "\nNEX_CLIENT_SECRET=" + data.client_secret + "\nNEX_API_BASE_URL=" + data.base_url + "\n";
    const url = URL.createObjectURL(new Blob([body], { type: "text/plain" }));
    const anchor = document.createElement("a");
    anchor.href = url; anchor.download = "nex.env.txt"; anchor.click();
    URL.revokeObjectURL(url);
    toaster.create({ title: "Credentials downloaded", description: "Store the file securely and remove it from shared or public locations.", type: "success" });
  }

  return <main className="nex-auth-wrap">
    <Card.Root className="nex-auth-card nex-panel" shadow="2xl">
      <Card.Body gap="5">
        <Link href="/" className="nex-brand"><img src="/images/nex-square.png" alt="NEX"/><span>NEX <Text as="span" color="fg.muted" fontSize="xs" fontWeight="500">/ DEVELOPER</Text></span></Link>
        <Box><div className="nex-kicker">ONE-TIME SECRET REVEAL</div><Heading size="xl" mt="3">Application credentials</Heading><Text color="fg.muted" fontSize="sm" mt="2">This secure link can only reveal your credentials once.</Text></Box>
        {loading ? <Box position="relative" minH="130px"><AbsoluteCenter><VStack><Spinner color="blue.500"/><Text color="fg.muted" fontSize="xs">Verifying one-time link…</Text></VStack></AbsoluteCenter></Box> : error || !data ? <Box py="5"><Badge colorPalette="red">Unavailable</Badge><Text color="fg.muted" fontSize="sm" mt="3">This link may have expired or already been consumed. Contact NEX support if you need credentials rotated.</Text></Box> : <>
          <Badge colorPalette="green" w="fit-content"><ShieldCheck size={12}/> One-time access verified</Badge>
          <Text color="fg.muted" fontSize="xs">Save these values before leaving this page. The reveal link has now been consumed.</Text>
          <Field.Root><Field.Label>Client ID</Field.Label><CopyValue value={data.client_id}/></Field.Root>
          <Field.Root><Field.Label>Client secret</Field.Label><PasswordInput value={data.client_secret} readOnly/><Text color="fg.muted" fontSize="xs">Use the eye control to reveal it. Never place this value in browser code or public repositories.</Text></Field.Root>
          <Field.Root><Field.Label>API base URL</Field.Label><CopyValue value={data.base_url}/></Field.Root>
          <Button colorPalette="blue" w="full" onClick={download}><Download size={15}/> Download environment file</Button>
        </>}
        <Link href="/" style={{ textAlign: "center", fontSize: 12, color: "var(--nex-blue)" }}>Return to NEX</Link>
      </Card.Body>
    </Card.Root>
  </main>;
}
