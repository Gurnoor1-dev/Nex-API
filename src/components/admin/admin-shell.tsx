"use client";

import Link from "next/link";
import { Avatar, Badge, Box, Button, Flex, HStack, Text } from "@chakra-ui/react";
import { Activity, ArrowLeft, ShieldCheck } from "lucide-react";
import { SpotlightNavbar } from "@/components/ui/spotlight-navbar";

const adminItems = [
  { label: "Overview", href: "/admin" },
  { label: "Community events", href: "/admin/events" },
  { label: "ATC schedule", href: "/admin/schedule" },
];

export function AdminShell({ children, userName, avatarUrl }: { children: React.ReactNode; userName: string; avatarUrl?: string }) {
  return (
    <Box minH="100vh" className="workspace-shell">
      <Flex className="nex-header" as="header">
        <Link href="/" className="nex-brand"><img src="/images/nex-square.png" alt="NEX" /><span>NEX <Text as="span" color="fg.muted" fontSize="xs" fontWeight="500">/ CONTROL</Text></span></Link>
        <HStack gap="3">
          <Badge colorPalette="green" variant="subtle" px="3" py="1" borderRadius="full"><ShieldCheck size={12}/> ADMIN WORKSPACE</Badge>
          <Avatar.Root size="sm"><Avatar.Fallback name={userName}/>{avatarUrl&&<Avatar.Image src={avatarUrl}/>}</Avatar.Root>
          <Text hideBelow="md" fontSize="xs" fontWeight="600">{userName}</Text>
          <Link href="/dashboard"><Button size="sm" variant="outline"><ArrowLeft size={14}/> Developer panel</Button></Link>
        </HStack>
      </Flex>
      <Box className="workspace-nav-container">
        <SpotlightNavbar items={adminItems} />
      </Box>
      <Box className="nex-page workspace-content">
        <Box className="nex-main" minW="0">{children}</Box>
      </Box>
      <footer className="nex-footer"><span>© VEYRO · NEX API</span><span>ADMINISTRATOR CONSOLE · SECURE SESSION</span></footer>
    </Box>
  );
}
