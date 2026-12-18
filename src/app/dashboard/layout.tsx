import Link from "next/link";
import { requireUser, profile } from "@/lib/auth";
import { ThemeToggle } from "@/components/site-header";
import { Avatar, Badge, Box, Button, Flex, HStack, Separator, Text, VStack } from "@chakra-ui/react";
import { Activity, AppWindow, BookOpen, CreditCard, KeyRound, LayoutDashboard, Settings, ShieldCheck, Users, Webhook } from "lucide-react";

const navigation = [
  { title: "WORKSPACE", items: [{ href: "/dashboard", label: "Overview", icon: LayoutDashboard }, { href: "/dashboard/clients", label: "Applications", icon: AppWindow }, { href: "/dashboard/access", label: "New application", icon: ShieldCheck }] },
  { title: "DEVELOPER TOOLS", items: [{ href: "/dashboard/keys", label: "Credentials", icon: KeyRound }, { href: "/dashboard/logs", label: "Request logs", icon: Activity }, { href: "/dashboard/webhooks", label: "Webhooks", icon: Webhook }] },
  { title: "ACCOUNT", items: [{ href: "/dashboard/billing", label: "Billing & usage", icon: CreditCard }, { href: "/dashboard/team", label: "Team", icon: Users }, { href: "/dashboard/settings", label: "Settings", icon: Settings }, { href: "/dashboard/profile", label: "Profile", icon: Users }] },
];

export default async function Layout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const userProfile = await profile(user.id);
  const accountLabel = String(user.user_metadata?.if_username || userProfile?.ifc_username || "Infinite Flight account");
  const avatarUrl = typeof user.user_metadata?.if_avatar_url === "string" ? user.user_metadata.if_avatar_url : "";
  return (
    <Box minH="100vh">
      <Flex className="nex-header" as="header">
        <Link href="/" className="nex-brand"><img src="/images/nex-square.png" alt="NEX"/><span>NEX <Text as="span" color="fg.muted" fontSize="xs" fontWeight="500">/ DEVELOPER</Text></span></Link>
        <HStack gap="3">
          <Badge colorPalette="green" variant="subtle" borderRadius="full" px="3" py="1">Developer workspace</Badge>
          <Avatar.Root size="sm"><Avatar.Fallback name={accountLabel}/>{avatarUrl&&<Avatar.Image src={avatarUrl}/>}</Avatar.Root>
          <Text hideBelow="md" fontSize="xs" fontWeight="600">{accountLabel}</Text>
          <ThemeToggle/>
        </HStack>
      </Flex>
      <Box className="nex-page">
        <Box className="nex-sidebar-layout">
          <VStack className="nex-sidebar nex-panel" align="stretch" gap="1">
            <Box px="3" py="3"><HStack><Avatar.Root size="md"><Avatar.Fallback name={accountLabel}/>{avatarUrl&&<Avatar.Image src={avatarUrl}/>}</Avatar.Root><Box minW="0"><Text fontSize="xs" fontWeight="800" truncate>{accountLabel}</Text><Text color="fg.muted" fontSize="10px">Infinite Flight account</Text></Box></HStack></Box>
            <Separator/>
            {navigation.map((group)=><Box key={group.title}><Box className="nex-sidebar-group">{group.title}</Box>{group.items.map(({href,label,icon:Icon})=><Link key={href} href={href} aria-current="page" style={{}}><Icon size={15}/>{label}</Link>)}</Box>)}
            {userProfile?.is_admin && <Box><Box className="nex-sidebar-group">ADMINISTRATION</Box><Link href="/admin"><ShieldCheck size={15}/>Control room</Link><Link href="/admin/events"><BookOpen size={15}/>Community events</Link><Link href="/admin/schedule"><Activity size={15}/>ATC schedule</Link></Box>}
            <Separator my="2"/>
            <Link href="/docs"><BookOpen size={15}/>API documentation</Link>
          </VStack>
          <Box className="nex-main" minW="0">{children}</Box>
        </Box>
      </Box>
      <footer className="nex-footer"><span>© VEYRO · NEX API</span><span>DEVELOPER WORKSPACE · nex.veyro-group.com/v1</span></footer>
    </Box>
  );
}
