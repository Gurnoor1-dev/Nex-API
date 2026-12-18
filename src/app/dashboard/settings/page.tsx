import Link from "next/link";
import { requireUser, profile } from "@/lib/auth";
import { Avatar, Badge, Box, Button, Card, Heading, HStack, Text } from "@chakra-ui/react";
import { ArrowUpRight, ShieldCheck } from "lucide-react";
export default async function Settings() {
  const user = await requireUser(), userProfile = await profile(user.id);
  const username = String(user.user_metadata?.if_username || userProfile?.ifc_username || "Infinite Flight account");
  const avatar = typeof user.user_metadata?.if_avatar_url === "string" ? user.user_metadata.if_avatar_url : "";
  return <Box><div className="nex-kicker">ACCOUNT / SETTINGS</div><Heading as="h1" mt="3">Account settings</Heading><Text color="fg.muted" fontSize="sm" mt="2" mb="6">Your identity and security preferences.</Text>
    <Card.Root className="nex-panel" maxW="760px"><Card.Body gap="4"><HStack><Avatar.Root size="lg"><Avatar.Fallback name={username}/>{avatar&&<Avatar.Image src={avatar}/>}</Avatar.Root><Box><Heading size="md">{username}</Heading><Badge colorPalette="green" mt="1"><ShieldCheck size={11}/> Infinite Flight verified</Badge></Box></HStack><Text color="fg.muted" fontSize="sm">Authentication is provided exclusively by Infinite Flight. NEX does not use email/password sign-in.</Text><Link href="/dashboard/profile"><Button variant="outline" w="fit-content">Edit developer profile <ArrowUpRight size={14}/></Button></Link><Text color="fg.muted" fontSize="xs">Multi-factor authentication and active-session management are controlled by the connected identity provider; NEX does not claim these features are enabled here.</Text></Card.Body></Card.Root>
  </Box>;
}
