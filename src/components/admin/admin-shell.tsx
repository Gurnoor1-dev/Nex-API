"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Avatar, Badge, Box, Button, Flex, HStack, Separator, Text, VStack } from "@chakra-ui/react";
import { Activity, ArrowLeft, CalendarDays, LayoutDashboard, RadioTower, ShieldCheck } from "lucide-react";

const nav = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/events", label: "Community events", icon: CalendarDays },
  { href: "/admin/schedule", label: "ATC schedule", icon: RadioTower },
];

export function AdminShell({ children, userName, avatarUrl }: { children: React.ReactNode; userName: string; avatarUrl?: string }) {
  const pathname = usePathname();
  return (
    <Box minH="100vh">
      <Flex className="nex-header" as="header">
        <Link href="/" className="nex-brand"><img src="/images/nex-square.png" alt="NEX" /><span>NEX <Text as="span" color="fg.muted" fontSize="xs" fontWeight="500">/ CONTROL</Text></span></Link>
        <HStack gap="3">
          <Badge colorPalette="blue" variant="subtle" px="3" py="1" borderRadius="full"><ShieldCheck size={12}/> ADMIN WORKSPACE</Badge>
          <Avatar.Root size="sm"><Avatar.Fallback name={userName}/>{avatarUrl&&<Avatar.Image src={avatarUrl}/>}</Avatar.Root>
          <Text hideBelow="md" fontSize="xs" fontWeight="600">{userName}</Text>
          <Link href="/dashboard"><Button size="sm" variant="outline"><ArrowLeft size={14}/> Dashboard</Button></Link>
        </HStack>
      </Flex>
      <Box className="nex-page">
        <Box className="nex-sidebar-layout">
          <VStack className="nex-sidebar nex-panel" align="stretch" gap="1">
            <Box px="3" py="3"><Text fontSize="xs" fontWeight="800" letterSpacing="-.03em">Control room</Text><Text color="fg.muted" fontSize="xs" mt="1">Manage the NEX platform</Text></Box>
            <Separator />
            <Box className="nex-sidebar-group">Workspace</Box>
            {nav.map(({href,label,icon:Icon}) => <Link key={href} href={href} aria-current={pathname===href?"page":undefined}><Icon size={16}/>{label}</Link>)}
            <Separator my="3"/>
            <Box className="nex-sidebar-group">Platform status</Box>
            <HStack px="3" py="2" color="fg.muted"><Activity size={15}/><Text fontSize="xs">API services operational</Text><Badge colorPalette="green" ml="auto">Live</Badge></HStack>
          </VStack>
          <Box className="nex-main" minW="0">{children}</Box>
        </Box>
      </Box>
      <footer className="nex-footer"><span>© VEYRO · NEX API</span><span>ADMINISTRATOR CONSOLE · SECURE SESSION</span></footer>
    </Box>
  );
}
