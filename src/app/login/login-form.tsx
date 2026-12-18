"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { Badge, Box, Button, Card, Heading, HStack, Text, VStack } from "@chakra-ui/react";
import { ArrowUpRight, ShieldCheck } from "lucide-react";
import { toaster } from "@/components/ui/toaster";

export default function LoginForm() {
  const search = useSearchParams();
  const requested = search.get("next") || "/dashboard";
  const next = requested.startsWith("/") && !requested.startsWith("//") ? requested : "/dashboard";
  const error = search.get("error");
  useEffect(() => {
    const message = error === "access_denied" ? "Infinite Flight authorization was cancelled." : error === "oauth_callback" ? "Infinite Flight sign-in could not be completed. Please try again." : error ? "Infinite Flight sign-in failed. Please try again." : "";
    if (message) toaster.create({ title: "Sign-in unsuccessful", description: message, type: "error" });
  }, [error]);
  return (
    <main className="nex-auth-wrap">
      <Card.Root className="nex-auth-card nex-panel" shadow="2xl">
        <Card.Body gap="5">
          <Link href="/" className="nex-brand"><img src="/images/nex-square.png" alt="NEX"/><span>NEX <Text as="span" color="fg.muted" fontSize="xs" fontWeight="500">/ DEVELOPER</Text></span></Link>
          <VStack align="stretch" gap="2" mt="3">
            <Badge colorPalette="blue" w="fit-content" variant="subtle">DEVELOPER PORTAL</Badge>
            <Heading size="2xl" letterSpacing="-.06em">Welcome to NEX.</Heading>
            <Text color="fg.muted" fontSize="sm" lineHeight="1.8">Use your Infinite Flight account to access applications, credentials and developer tools.</Text>
          </VStack>
          <a href={"/auth/infinite-flight?next=" + encodeURIComponent(next)}>
            <Button colorPalette="blue" size="lg" w="full">
              <Box w="28px" h="28px" bg="#101318" borderRadius="md" p="5px" display="grid" placeItems="center"><img src="https://webcdn.infiniteflight.com/static/svgs/logo_white.svg" alt="" width="100%" height="100%"/></Box>
              Continue with Infinite Flight <ArrowUpRight size={15}/>
            </Button>
          </a>
          <HStack color="fg.muted" fontSize="xs" justify="center"><ShieldCheck size={14}/><Text>Secure OAuth sign-in · No password stored by NEX</Text></HStack>
          <Text color="fg.muted" fontSize="xs" lineHeight="1.7" textAlign="center">New to NEX? Your developer account is created automatically after your first Infinite Flight sign-in.</Text>
          <Link href="/" style={{ textAlign: "center", fontSize: 12, color: "var(--nex-blue)" }}>Back to NEX API</Link>
        </Card.Body>
      </Card.Root>
    </main>
  );
}
