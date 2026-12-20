import Link from "next/link";
import { requireUser, profile } from "@/lib/auth";
import { ThemeToggle } from "@/components/site-header";
import { SpotlightNavbar } from "@/components/ui/spotlight-navbar";
import { Avatar, Badge, Box, Flex, HStack, Text } from "@chakra-ui/react";

const developerItems = [
  { href: "/dashboard", label: "Overview" },
  { href: "/dashboard/clients", label: "Applications" },
  { href: "/dashboard/access", label: "New application" },
  { href: "/dashboard/keys", label: "Credentials" },
  { href: "/dashboard/logs", label: "Request logs" },
  { href: "/dashboard/webhooks", label: "Webhooks" },
  { href: "/dashboard/billing", label: "Billing" },
  { href: "/dashboard/team", label: "Team" },
  { href: "/dashboard/settings", label: "Settings" },
  { href: "/dashboard/profile", label: "Profile" },
];

export default async function Layout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const userProfile = await profile(user.id);
  const accountLabel = String(user.user_metadata?.if_username || userProfile?.ifc_username || "Infinite Flight account");
  const avatarUrl = typeof user.user_metadata?.if_avatar_url === "string" ? user.user_metadata.if_avatar_url : "";
  const navigation = userProfile?.is_admin
    ? [...developerItems, { href: "/admin", label: "Control room" }]
    : developerItems;

  return (
    <Box minH="100vh" className="workspace-shell">
      <Flex className="nex-header" as="header">
        <Link href="/" className="nex-brand"><img src="/images/nex-square.png" alt="NEX"/><span>NEX <Text as="span" color="fg.muted" fontSize="xs" fontWeight="500">/ DEVELOPER</Text></span></Link>
        <HStack gap="3">
          <Badge colorPalette="green" variant="subtle" borderRadius="full" px="3" py="1">Developer workspace</Badge>
          <Avatar.Root size="sm"><Avatar.Fallback name={accountLabel}/>{avatarUrl&&<Avatar.Image src={avatarUrl}/>}</Avatar.Root>
          <Text hideBelow="md" fontSize="xs" fontWeight="600">{accountLabel}</Text>
          <ThemeToggle/>
        </HStack>
      </Flex>
      <Box className="workspace-nav-container">
        <SpotlightNavbar items={navigation} />
      </Box>
      <Box className="nex-page workspace-content">
        <Box className="nex-main" minW="0">{children}</Box>
      </Box>
      <footer className="nex-footer"><span>© VEYRO · NEX API</span><span>DEVELOPER WORKSPACE · nex.veyro-group.com/v1</span></footer>
    </Box>
  );
}
